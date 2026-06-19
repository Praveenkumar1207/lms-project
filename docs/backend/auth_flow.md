# Auth Flow

---

## Token Strategy

The API uses a dual-token scheme:

| Token | TTL | Secret env var | Storage (client) |
|-------|-----|---------------|-----------------|
| Access token (JWT) | 15 minutes | `JWT_ACCESS_SECRET` | Memory / Redux store |
| Refresh token (JWT) | 7 days | `JWT_REFRESH_SECRET` | `localStorage` |

The access token is short-lived so a compromised token expires quickly. The refresh token is longer-lived but is also stored in the database (`refreshTokens` collection) so it can be revoked on logout or rotation.

---

## Registration & Login Flow

```
Client                                   Server
  │                                        │
  │── POST /auth/register ──────────────►  │
  │   { name, email, password, tenantSlug} │
  │                                        │  1. Hash password (bcrypt)
  │                                        │  2. Create User doc
  │                                        │  3. Sign accessToken (15m)
  │                                        │  4. Sign refreshToken (7d)
  │                                        │  5. Store refreshToken in DB
  │◄── 201 { accessToken, refreshToken, user } ──│
  │                                        │
  │  Client stores:                        │
  │  - accessToken → Redux (memory only)   │
  │  - refreshToken → localStorage         │
```

`/auth/login` follows the same path from step 3 onward.

---

## Authenticated Request Flow

```
Client                                   Server
  │                                        │
  │── GET /some-protected-route ────────►  │
  │   Authorization: Bearer <accessToken>  │
  │                                        │  authenticateMiddleware:
  │                                        │  1. Extract token from header
  │                                        │  2. jwt.verify(token, JWT_ACCESS_SECRET)
  │                                        │  3. Load user from DB
  │                                        │  4. Check user.isDeleted === false
  │                                        │  5. Check user.isActive === true
  │                                        │  6. If not superadmin: check tenant.status === 'active'
  │                                        │  7. Attach req.user = { id, role, tenantId }
  │◄── 200 data ───────────────────────── │
```

---

## Token Refresh Flow

When the access token expires the frontend intercepts the 401 and transparently refreshes:

```
Client (Axios interceptor)               Server
  │                                        │
  │── Any request ──────────────────────►  │
  │◄── 401 Unauthorized ────────────────── │
  │                                        │
  │── POST /auth/refresh ───────────────►  │
  │   { refreshToken }                     │
  │                                        │  1. Verify refreshToken signature
  │                                        │  2. Look up token in DB
  │                                        │  3. Check token is not revoked / expired
  │                                        │  4. Revoke old token (isRevoked = true)
  │                                        │  5. Issue new accessToken + new refreshToken
  │                                        │  6. Store new refreshToken in DB
  │◄── 200 { accessToken, refreshToken, user } ──│
  │                                        │
  │  Client updates:                       │
  │  - Redux store: new accessToken        │
  │  - localStorage: new refreshToken      │
  │                                        │
  │── Retry original request ───────────►  │
```

Rotation: every refresh call invalidates the old refresh token and issues a new one, so a stolen refresh token can only be used once before it becomes invalid.

---

## Logout Flow

```
Client                                   Server
  │                                        │
  │── POST /auth/logout ────────────────►  │
  │   { refreshToken }                     │
  │                                        │  1. Find token in DB
  │                                        │  2. Set isRevoked = true
  │◄── 200 ─────────────────────────────── │
  │                                        │
  │  Client clears:                        │
  │  - Redux store (accessToken = null)    │
  │  - localStorage (refreshToken removed) │
```

---

## Google OAuth Flow

```
Client                                   Server
  │                                        │
  │  User clicks "Login with Google"       │
  │  Google returns idToken to client      │
  │                                        │
  │── POST /auth/google ────────────────►  │
  │   { idToken, tenantSlug? }             │
  │                                        │  1. Verify idToken with Google
  │                                        │  2. Extract email + googleId
  │                                        │  3. Find or create User
  │                                        │  4. Issue accessToken + refreshToken
  │◄── 200 { accessToken, refreshToken, user } ──│
```

---

## Password Reset (OTP) Flow

```
1. POST /auth/forgot-password { email }
   → Server generates a 6-digit OTP, stores a SHA-256 hash of it + expiry (2 min) on User doc
   → Sends the raw OTP to the user via Brevo email (raw OTP is never stored — only the hash)

2. POST /auth/reset-password { email, otp, password }
   → Server hashes the submitted OTP and compares it to the stored hash
   → Verifies expiry
   → Hashes new password, saves it
   → Clears OTP fields on User doc
```

---

## RBAC — Role-Based Access Control

The `authorizeMiddleware` runs after `authenticateMiddleware`. It is applied per-route:

```javascript
router.post('/courses', authenticate, authorize('teacher'), createCourse)
router.patch('/courses/:id/status', authenticate, authorize('tenantadmin'), setCourseStatus)
```

The middleware compares `req.user.role` against the allowed roles list and returns **403 Forbidden** if there is no match.

### Role Hierarchy (informational, not enforced as inheritance)

```
superadmin          — platform-wide, no tenantId
  └── tenantadmin   — manages one tenant
        ├── teacher — creates & delivers courses within a tenant
        └── student — consumes content within a tenant
```

### Route Access Matrix

| Action | superadmin | tenantadmin | teacher | student |
|--------|:---------:|:-----------:|:-------:|:-------:|
| Manage tenants | ✓ | | | |
| Approve tenant requests | ✓ | | | |
| View platform users | ✓ | | | |
| Create teachers/students | | ✓ | | |
| Manage tenant settings | | ✓ | | |
| Create/edit courses | | | ✓ (own) | |
| Publish/archive courses | | ✓ | | |
| Create quizzes & questions | | ✓ | ✓ (own) | |
| Grade short-answer quizzes | | | ✓ (own) | |
| Enrol in course | | | | ✓ |
| Complete lessons / take quiz | | | | ✓ |
| View own progress & certificates | | | | ✓ |
| View enrolment stats (course) | | ✓ | ✓ (own) | |
| Audit logs | ✓ (all) | ✓ (own tenant) | | |

### Ownership Check (courses)

Teacher routes for mutating a course first verify that `course.teacherId === req.user.id` or that the caller is a tenantadmin of the same tenant. This check is implemented via `requireOwnershipMiddleware` which inspects `req.resource` populated by a course pre-loader middleware.

---

## Where Tokens Are Stored

| Location | What is stored | Cleared on |
|----------|---------------|------------|
| Redux store (memory) | `accessToken` | Logout, `clearCredentials` dispatch |
| `localStorage` | `accessToken`, `refreshToken` | Logout (`clearStoredTokens()`) |
| MongoDB `refreshTokens` collection | Refresh token + expiry + isRevoked | Logout, rotation, TTL expiry |

Both tokens are written to `localStorage` by `setStoredTokens()`. On page load, if `accessToken` is present in `localStorage` but `user` is null in the Redux store, `App.jsx` immediately calls `GET /auth/me` to re-hydrate the user — it does not rely on the 401 interceptor for initial page-load hydration.

---

## Security Notes

- Passwords are hashed with **bcrypt** before storage — `passwordHash` field, never raw.
- OTPs expire and are cleared after use.
- Refresh tokens have a **TTL index** in MongoDB — expired documents are automatically deleted even if logout was never called.
- Auth routes are protected by **express-rate-limit** to slow brute-force attempts.
- The `Helmet` middleware sets security-related HTTP headers on all responses.
- CORS is restricted to `FRONTEND_URL` from environment config.
