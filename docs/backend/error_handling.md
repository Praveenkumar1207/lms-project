# Error & Validation Conventions

---

## Standard Response Shape

All API responses — success and error — follow the same envelope:

```json
{
  "success": true | false,
  "message": "Human-readable description",
  "data": { }
}
```

On errors, `data` is absent (or `null`). On validation errors, a top-level `errors` array is included instead:

```json
{
  "success": false,
  "message": "Validation failed. Please verify your inputs.",
  "errors": [
    { "field": "email", "message": "Must be a valid email address" },
    { "field": "password", "message": "Must be at least 8 characters" }
  ]
}
```

---

## HTTP Status Codes

| Code | When used |
|------|-----------|
| 200 | Successful GET, PATCH, DELETE |
| 201 | Successful POST (resource created) |
| 400 | Bad request — malformed body or business-rule violation |
| 401 | Missing, invalid, or expired access token |
| 403 | Token is valid but the role is not allowed for this route |
| 404 | Resource not found |
| 409 | Conflict — duplicate unique key (e.g. email already registered) |
| 422 | Unprocessable entity — field-level validation errors |
| 500 | Unexpected server error |

---

## Validation Library

Input validation uses **express-validator** (v7.x). Validation rule chains live in `validations/` and are imported as middleware arrays into routes:

```javascript
// routes/v1/authRoutes.js
router.post('/register', validateRegister, authController.register)
```

`validateRegister` (in `validations/authValidation.js`) is an array of express-validator rule chains followed by a call to `validateMiddleware`. `validateMiddleware` (in `middleware/validateMiddleware.js`) runs `validationResult(req)` and — if there are errors — returns **422** with the `errors` array immediately, before the controller runs.

---

## Validation Rules by Domain

### Auth

| Field | Rules |
|-------|-------|
| name | Required, 2–100 chars |
| email | Required, valid email format |
| password (register) | Required, min 8 chars |
| password (login) | Required, min 6 chars |
| newPassword | Required, min 8 chars, must differ from oldPassword |
| otp | Required, exactly 6 digits |
| tenantSlug | Required, slug format (lowercase letters, numbers, hyphens) |

### Course

| Field | Rules |
|-------|-------|
| title | Required, trimmed |
| description | Required |
| difficulty | Optional, enum: `beginner`, `intermediate`, `advanced` |
| status | Enum: `draft`, `published`, `archived` |
| price | Non-negative number |
| saleScope | Enum: `tenant`, `platform` |
| accessType | Enum: `free_all`, `paid_all`, `paid_tenants` |

### Module / Lesson

| Field | Rules |
|-------|-------|
| title | Required, trimmed |
| order | Required, positive integer |
| type (lesson) | Required, enum: `video`, `text`, `resource`, `mixed` |

### Quiz / Question

| Field | Rules |
|-------|-------|
| title | Required |
| passMark | Number 0–100 |
| timeLimit | Non-negative integer (minutes, 0 = unlimited) |
| type (question) | Required, enum: `mcq`, `true_false`, `short_answer` |
| text (question) | Required |
| marks | Positive integer, min 1 |
| correctOption | String label e.g. `"A"` |
| correctBool | Boolean |

### Announcement

| Field | Rules |
|-------|-------|
| title | Required |
| body | Required |
| scope | Required, enum: `org`, `course` |

---

## Global Error Middleware

`middleware/errorMiddleware.js` is mounted as the last handler in `app.js`. It translates known Mongoose and JWT errors into clean HTTP responses:

| Error type | HTTP | Message |
|-----------|------|---------|
| `CastError` | 404 | "Resource not found with id of \<value\>" |
| Duplicate key (`code 11000`) | 409 | "Duplicate value entered for \<field\> field." |
| Mongoose `ValidationError` | 400 | Joined string of all field-level error messages |
| `JsonWebTokenError` | 401 | "Invalid token" |
| `TokenExpiredError` | 401 | "Token expired" |
| Anything else | 500 | "Internal server error" |

Controllers use a custom `ApiError` class (or plain `new Error()` with a `statusCode` property) to signal expected error states. The global handler picks up the `statusCode` if present, otherwise defaults to 500.

---

## Business-Rule Errors (400 / 403 / 404)

These are thrown directly from controllers or services — not from express-validator — when:

- A resource is not found (404): `throw new ApiError(404, 'Course not found')`
- A caller lacks ownership (403): `throw new ApiError(403, 'You do not own this course')`
- A business constraint is violated (400): e.g. student is already enrolled, quiz already published, course is not published

---

## Error Logging

All errors — regardless of status code — are written to the application log (Winston in `logs/`). Morgan logs all HTTP requests (access log). The error middleware calls `logger.error(...)` for every error that passes through it, including 4xx client errors.
