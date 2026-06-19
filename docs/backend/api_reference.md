# API Reference

**Base URL:** `https://lms-backend-y3cy.onrender.com/api/v1`  
**Local:** `http://localhost:5000/api/v1`

All protected routes require `Authorization: Bearer <accessToken>` in the request header.

All responses follow the shape:
```json
{ "success": true|false, "message": "...", "data": { ... } }
```
See [error_handling.md](error_handling.md) for error shapes and status codes.

---

## Auth

### POST /auth/register
Create a new student account under a tenant.

**Auth:** None

**Body:**
| Field | Type | Rules |
|-------|------|-------|
| name | string | 2–100 chars |
| email | string | valid email |
| password | string | 8+ chars |
| tenantSlug | string | slug format |

**Response 201:**
```json
{
  "accessToken": "...",
  "refreshToken": "...",
  "user": { "id", "name", "email", "role", "tenantId", "tenantName", "avatarUrl" }
}
```

---

### POST /auth/login
**Auth:** None

**Body:** `{ email, password }` (password min 6 chars)

**Response 200:** Same shape as register.

---

### POST /auth/google
**Auth:** None

**Body:** `{ idToken, tenantSlug? }`

**Response 200:** Same shape as register.

---

### POST /auth/forgot-password
Sends a 6-digit OTP to the provided email address.

**Auth:** None  
**Body:** `{ email }`  
**Response 200:** `{ message: "A password reset link has been successfully sent to your email address." }`

---

### POST /auth/reset-password
**Auth:** None

**Body:**
| Field | Rules |
|-------|-------|
| email | valid email |
| otp | exactly 6 digits |
| password | 8+ chars |

**Response 200:** `{ message: "Password has been successfully reset. You can now log in." }`

---

### POST /auth/refresh
Rotate refresh token and get a new access token.

**Auth:** None  
**Body:** `{ refreshToken }`  
**Response 200:** `{ accessToken, refreshToken, user }`

---

### POST /auth/logout
**Auth:** Required  
**Body:** `{ refreshToken }`  
**Response 200:** `{ message: "Logout successful." }`

---

### GET /auth/me
**Auth:** Required  
**Response 200:** `{ user }` with tenant info populated.

---

### PATCH /auth/me
**Auth:** Required  
**Body (all optional):** `{ name, avatarUrl }`  
**Response 200:** `{ user }`

---

### POST /auth/me/change-password
**Auth:** Required

**Body:**
| Field | Rules |
|-------|-------|
| oldPassword | current password |
| newPassword | 8+ chars, must differ from oldPassword |

**Response 200:** `{ message: "Password changed successfully." }`

---

## Tenants (Public)

### POST /tenants/register
Register a new tenant (self-serve).

**Auth:** None  
**Body:** `{ tenantName, tenantSlug, adminName, adminEmail, adminPassword }`

---

### GET /tenants/public
List all active tenants for the login/register dropdown.

**Auth:** None  
**Response 200:** `{ data: [{ id, name, slug }] }`

---

### POST /tenants/request
Submit a new-tenant request for superadmin approval.

**Auth:** None  
**Body:** `{ tenantName, tenantSlug, adminName, adminEmail, adminPassword }`

---

## Certificates (Public)

### GET /verify/:verificationCode
Verify a certificate without logging in.

**Auth:** None  
**Response 200:** `{ certificate: { studentName, courseName, tenantName, issuedAt, ... } }`

---

## SuperAdmin Routes
> All routes require `role = superadmin`.

### Tenants

| Method | Path | Description |
|--------|------|-------------|
| GET | /admin/tenants | List all tenants |
| POST | /admin/tenants | Create tenant |
| GET | /admin/tenants/:tenantId | Get tenant |
| PATCH | /admin/tenants/:tenantId | Update tenant |
| DELETE | /admin/tenants/:tenantId | Delete tenant |
| GET | /admin/tenants/:tenantId/status | Get tenant status |
| PATCH | /admin/tenants/:tenantId/status | Set status (`active`\|`suspended`) |

**PATCH /admin/tenants/:tenantId/status body:** `{ status: "active" | "suspended" }`

### Tenant Requests

| Method | Path | Description |
|--------|------|-------------|
| GET | /admin/tenant-requests | List pending requests |
| POST | /admin/tenant-requests/:requestId/resolve | Approve or reject |

**POST resolve body:** `{ status: "approved" | "rejected" }`

### Users (Platform-Wide)

| Method | Path | Description |
|--------|------|-------------|
| POST | /admin/users/tenant-admin | Create a tenant admin |
| GET | /admin/users | List all users |
| GET | /admin/users/:userId | Get user |
| PATCH | /admin/users/:userId | Update user |
| GET | /admin/users/:userId/status | Get user status |
| PATCH | /admin/users/:userId/status | Toggle active/suspended |
| POST | /admin/users/:userId/reset-password | Reset password |

**POST reset-password body:** `{ newPassword }`

### System

| Method | Path | Description |
|--------|------|-------------|
| GET | /admin/health | Platform health check |
| GET | /admin/stats | Platform-wide stats |
| GET | /admin/audit-logs | All audit logs |

---

## TenantAdmin Routes
> All routes require `role = tenantadmin`. All data is scoped to the caller's `tenantId`.

### Profile & Settings

| Method | Path | Description |
|--------|------|-------------|
| GET | /tenant/profile | Get tenant profile |
| PATCH | /tenant/profile | Update tenant profile |
| GET | /tenant/settings | Get tenant settings |
| PATCH | /tenant/settings | Update settings (`allowSelfEnrolment`, `allowStudentSignup`) |

### User Management

| Method | Path | Description |
|--------|------|-------------|
| GET | /tenant/users | List all tenant users |
| POST | /tenant/users/teachers | Create teacher |
| POST | /tenant/users/students | Create student |
| GET | /tenant/users/:userId | Get user |
| PATCH | /tenant/users/:userId/status | Toggle active/suspended |
| POST | /tenant/users/:userId/reset-password | Reset password |

**Create teacher/student body:** `{ name, email, password? }`

### Enrolments

| Method | Path | Description |
|--------|------|-------------|
| GET | /tenant/enrolments | List enrolments |
| POST | /tenant/enrolments/bulk | Bulk enrol students |
| DELETE | /tenant/enrolments/:enrolmentId | Admin drop enrolment |

**Bulk enrol body:** `{ courseId, studentIds: ["..."] }`

### Stats & Audit

| Method | Path | Description |
|--------|------|-------------|
| GET | /tenant/stats | Tenant statistics |
| GET | /tenant/audit-logs | Tenant audit logs |

---

## Categories
> Auth required. Write operations require `tenantadmin`.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /categories | Any authenticated | List categories |
| POST | /categories | tenantadmin | Create category |
| PATCH | /categories/:categoryId | tenantadmin | Update category |
| DELETE | /categories/:categoryId | tenantadmin | Delete category |

**POST/PATCH body:** `{ name, slug, description? }`

---

## Courses
> Auth required.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /courses | Any authenticated | List courses (role-scoped) |
| GET | /courses/educators | teacher, tenantadmin | List educators |
| GET | /courses/:courseId | Any authenticated | Get course |
| POST | /courses | teacher | Create course |
| PATCH | /courses/:courseId | teacher (owner), tenantadmin | Update course |
| PATCH | /courses/:courseId/status | tenantadmin | Change status |
| DELETE | /courses/:courseId | tenantadmin | Delete course |
| POST | /courses/:courseId/purchase | student | Purchase course |

**GET /courses query params:** `difficulty`, `categoryId`, `teacherId`, `status`, `search`, `page`, `limit`

**POST/PATCH body (multipart/form-data):**
```
title, slug, description, thumbnail (file?), tags (JSON array?),
educators (JSON array?), difficulty, categoryId, price, currency,
saleScope ("tenant"|"platform"), accessType ("free_all"|"paid_all"|"paid_tenants")
```

**PATCH status body:** `{ status: "draft" | "published" | "archived" }`

**POST purchase body:** `{ paymentId }`

---

## Modules
Base: `/courses/:courseId/modules`  
Auth: Required. Write operations: teacher (owner) or tenantadmin.

| Method | Path | Description |
|--------|------|-------------|
| GET | / | List modules |
| POST | / | Create module |
| PATCH | /reorder | Reorder modules |
| PATCH | /:moduleId | Update module |
| DELETE | /:moduleId | Delete module |

**POST/PATCH body:** `{ title, description?, order }`

**PATCH /reorder body:** `{ order: [{ moduleId, order }] }`

---

## Lessons
Base: `/courses/:courseId/modules/:moduleId/lessons`  
Auth: Required. Write operations: teacher (owner) or tenantadmin.

| Method | Path | Description |
|--------|------|-------------|
| GET | / | List lessons |
| GET | /:lessonId | Get lesson |
| POST | / | Create lesson |
| PATCH | /reorder | Reorder lessons |
| PATCH | /:lessonId | Update lesson |
| DELETE | /:lessonId | Delete lesson |

**POST/PATCH body (multipart/form-data):**
```
title, order, type ("video"|"text"|"resource"|"mixed"),
videoUrl?, video (file?), textContent?, resources (JSON array?), isFreePreview (bool?)
```

**PATCH /reorder body:** `{ order: [{ lessonId, order }] }`

---

## Enrolments

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /enrolments | student | List own enrolments |
| POST | /courses/:courseId/enrol | student | Enrol in course |
| DELETE | /courses/:courseId/enrol | student | Drop course |
| GET | /courses/:courseId/students | teacher, tenantadmin, superadmin | List students |

---

## Progress

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /progress/lessons/:lessonId/complete | student | Mark lesson complete |
| POST | /progress/lessons/:lessonId/watch | student | Record watch time |
| GET | /progress/courses/:courseId | student | Get own course progress |
| GET | /courses/:courseId/students/:studentId/progress | teacher, tenantadmin | Get student's progress |

**POST /watch body:** `{ watchedSeconds }`

---

## Quizzes

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /courses/:courseId/quizzes | Any auth | List quizzes |
| POST | /courses/:courseId/quizzes | teacher (owner), tenantadmin | Create quiz |
| GET | /quizzes/:quizId | Any auth | Get quiz |
| PATCH | /quizzes/:quizId | teacher (owner), tenantadmin | Update quiz |
| POST | /quizzes/:quizId/publish | teacher (owner), tenantadmin | Publish quiz |
| DELETE | /quizzes/:quizId | teacher (owner), tenantadmin | Delete quiz |

**POST/PATCH body:** `{ title, description?, passMark?, allowRetake?, timeLimit? }`

---

## Questions
Base: `/quizzes/:quizId/questions`  
Auth: teacher (owner) or tenantadmin.

| Method | Path | Description |
|--------|------|-------------|
| POST | / | Add question |
| PATCH | /reorder | Reorder questions |
| PATCH | /:questionId | Update question |
| DELETE | /:questionId | Delete question |

**POST/PATCH body:**
```json
{
  "type": "mcq" | "true_false" | "short_answer",
  "text": "Question text",
  "options": [{ "label": "A", "text": "..." }],
  "correctOption": "A",
  "correctBool": true,
  "marks": 1,
  "explanation": "..."
}
```

**PATCH /reorder body:** `{ order: [{ questionId, order }] }`

---

## Quiz Attempts

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /quizzes/:quizId/attempt | student | Submit attempt |
| GET | /quizzes/:quizId/attempt/me | student | Get own attempt |
| GET | /quizzes/:quizId/attempts | teacher (owner), tenantadmin | List all attempts |
| PATCH | /quizzes/:quizId/attempts/:attemptId/grade | teacher (owner) | Grade short answers |

**POST attempt body:**
```json
{
  "answers": [
    { "questionId": "...", "selectedOption": "A", "selectedBool": null, "textAnswer": null }
  ]
}
```

**PATCH grade body:** `{ answers: [{ questionId, marksAwarded }] }`

---

## Certificates

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /certificates | student | List own certificates |
| GET | /certificates/:certificateId | student | Get certificate |
| GET | /certificates/:certificateId/download | student | Download PDF |

---

## Announcements

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /announcements | Any auth | List org announcements |
| POST | /announcements | tenantadmin | Create org announcement |
| PATCH | /announcements/:announcementId | tenantadmin | Update |
| DELETE | /announcements/:announcementId | tenantadmin | Delete |
| GET | /courses/:courseId/announcements | Any auth | List course announcements |
| POST | /courses/:courseId/announcements | teacher (owner), tenantadmin | Create |
| PATCH | /courses/:courseId/announcements/:announcementId | teacher (owner), tenantadmin | Update |
| DELETE | /courses/:courseId/announcements/:announcementId | teacher (owner), tenantadmin | Delete |

**POST/PATCH body:** `{ title, body, scope: "org" | "course" }`

---

## Media
> Auth required. Teacher or tenantadmin only.

| Method | Path | Description |
|--------|------|-------------|
| POST | /media/sign | Get Cloudinary signed upload parameters |
| GET | /media/videos | List tenant's uploaded videos |
| POST | /media/video | Upload a video (multipart/form-data, field: `video`) |

---

## Stats

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /stats | Any auth | Role-scoped stats |

---

## Support

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /support/contact | Required | Submit support request |

**Body:** `{ name, email, message }`

---

## Health Check

**GET /**  
No auth.  
**Response:** `{ ok: true, message: "Multi-Tenant LMS API is active" }`
