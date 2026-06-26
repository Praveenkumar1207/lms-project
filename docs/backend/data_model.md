# Database / Data Model

MongoDB + Mongoose. Every document that belongs to a tenant carries a `tenantId` field, and every query in the service layer filters by `tenantId` — this is how multi-tenancy is enforced at the data level, not the route level.

---

## Collections at a Glance

| Collection | Purpose | Tenant-scoped? |
|------------|---------|----------------|
| users | All platform users (all roles) | Yes (null for superadmin) |
| tenants | Organisations using the platform | — |
| tenantRequests | New-tenant signup requests | — |
| courses | Course catalogue entries | Yes |
| categories | Course categories | Yes |
| modules | Ordered sections inside a course | Yes |
| lessons | Individual content units inside a module | Yes |
| enrolments | Student ↔ course membership | Yes |
| lessonProgress | Per-lesson watch/completion tracking | Yes |
| quizzes | Quiz definitions | Yes |
| questions | Questions belonging to a quiz | No (keyed by quizId) |
| quizAttempts | Student quiz submissions and grades | Yes |
| certificates | Issued course-completion certificates | Yes |
| announcements | Org-level and course-level messages | Yes |
| mediaAssets | Cloudinary-hosted video/image metadata | Yes |
| refreshTokens | Active JWT refresh tokens | — |
| purchases | Course purchase records | Yes |
| auditLogs | Immutable action log | Yes (null for platform actions) |
| supportRequests | Contact-form submissions | — |
| counter | Auto-increment sequences (certificate numbers) | — |

---

## Schemas

### users

| Field | Type | Notes |
|-------|------|-------|
| _id | ObjectId | |
| tenantId | ObjectId → Tenant | `null` for superadmin |
| role | enum | `superadmin`, `tenantadmin`, `teacher`, `student` |
| name | String | required, trimmed |
| email | String | required, unique, lowercase, indexed |
| passwordHash | String | required; bcrypt hash |
| avatarUrl | String | default `''` |
| isActive | Boolean | default `true` |
| isDeleted | Boolean | soft-delete flag |
| deletedAt | Date | set on soft-delete |
| signupOtp | String | ephemeral, cleared after use |
| signupOtpExpiresAt | Date | |
| forgotPasswordOtp | String | ephemeral |
| forgotPasswordOtpExpiresAt | Date | |
| googleId | String | set for Google-auth users |
| lastLoginAt | Date | |
| createdAt / updatedAt | Date | Mongoose timestamps |

**Indexes:** `email` (unique), `googleId`, `isActive`, `isDeleted`, `{tenantId, role}`, `{tenantId, isActive}`

**Instance methods:** `comparePassword()`, `softDelete()`, `clearSignupOtp()`, `clearForgotPasswordOtp()`

---

### tenants

| Field | Type | Notes |
|-------|------|-------|
| _id | ObjectId | |
| name | String | required, trimmed |
| slug | String | required, unique, lowercase — used in URLs and tenant lookup |
| logoUrl | String | |
| primaryContact | String | email of main contact |
| plan | enum | `free`, `basic`, `pro` |
| status | enum | `active`, `suspended` |
| settings.allowSelfEnrolment | Boolean | default `true` |
| settings.allowStudentSignup | Boolean | default `true` |
| createdAt / updatedAt | Date | |

**Indexes:** `slug` (unique), `status`

---

### courses

| Field | Type | Notes |
|-------|------|-------|
| _id | ObjectId | |
| tenantId | ObjectId → Tenant | required |
| teacherId | ObjectId → User | required; primary author |
| educators | [ObjectId] → User | co-instructors |
| price | Number | default 0 |
| currency | String | default `USD` |
| saleScope | enum | `tenant`, `platform` |
| accessType | enum | `free_all`, `paid_all`, `paid_tenants` |
| allowedTenants | [ObjectId] | relevant when `accessType = paid_tenants` |
| freeAccessEmails | [String] | bypass payment for specific emails |
| categoryId | ObjectId → Category | |
| title | String | required |
| slug | String | required; unique per tenant |
| description | String | required |
| thumbnailUrl | String | Cloudinary URL |
| tags | [String] | |
| difficulty | enum | `beginner`, `intermediate`, `advanced` |
| status | enum | `draft`, `published`, `archived` |
| totalLessons | Number | denormalized counter |
| tenantName, teacherName, educatorNames | String/[String] | snapshot fields, avoid joins |
| publishedAt, archivedAt | Date | |
| isDeleted | Boolean | soft-delete |
| createdAt / updatedAt | Date | |

**Indexes:** `{slug, tenantId}` (unique), `{tenantId, status}`, `{tenantId, teacherId}`, `{tenantId, categoryId}`, full-text on `title` + `description`

---

### categories

| Field | Type | Notes |
|-------|------|-------|
| tenantId | ObjectId → Tenant | required |
| name | String | required |
| slug | String | unique per tenant |
| description | String | |

**Index:** `{tenantId, slug}` (unique)

---

### modules

| Field | Type | Notes |
|-------|------|-------|
| tenantId | ObjectId → Tenant | |
| courseId | ObjectId → Course | required |
| title | String | required |
| description | String | |
| order | Number | required; determines display sequence |
| totalLessons | Number | denormalized counter |
| isDeleted | Boolean | |

**Indexes:** `{courseId, order}`, `{tenantId, courseId}`

---

### lessons

| Field | Type | Notes |
|-------|------|-------|
| tenantId | ObjectId → Tenant | |
| courseId | ObjectId → Course | |
| moduleId | ObjectId → Module | |
| title | String | required |
| order | Number | required |
| type | enum | `video`, `text`, `resource`, `mixed` |
| videoUrl | String | Cloudinary streaming URL |
| mediaAssetId | ObjectId → MediaAsset | |
| videoDuration | Number | seconds |
| textContent | String | rich text / markdown |
| resources | [{label, url, type}] | file attachments; `type` enum: `file`, `link` |
| isFreePreview | Boolean | visible without enrolment |
| isDeleted | Boolean | |

**Indexes:** `{moduleId, order}`, `{tenantId, courseId}`, `mediaAssetId`

---

### enrolments

| Field | Type | Notes |
|-------|------|-------|
| tenantId | ObjectId → Tenant | |
| courseId | ObjectId → Course | |
| studentId | ObjectId → User | |
| status | enum | `active`, `completed`, `dropped` |
| progressPercent | Number | 0–100 |
| completedLessons | Number | denormalized counter |
| lastAccessedLessonId | ObjectId → Lesson | |
| enrolledAt | Date | |
| completedAt / droppedAt | Date | |
| enrolledBy | ObjectId → User | admin-enrolled vs self |

**Indexes:** `{studentId, courseId}` (unique — prevents duplicate enrolment), `{tenantId, courseId}`, `{tenantId, studentId}`, `{tenantId, status}`

---

### lessonProgress

| Field | Type | Notes |
|-------|------|-------|
| tenantId | ObjectId → Tenant | |
| enrolmentId | ObjectId → Enrolment | |
| lessonId | ObjectId → Lesson | |
| studentId | ObjectId → User | |
| courseId | ObjectId → Course | |
| isCompleted | Boolean | |
| watchedSeconds | Number | video position in seconds |
| firstAccessedAt | Date | |
| completedAt | Date | |

**Indexes:** `{enrolmentId, lessonId}` (unique), `{tenantId, studentId}`, `{enrolmentId, isCompleted}`

---

### quizzes

| Field | Type | Notes |
|-------|------|-------|
| tenantId | ObjectId → Tenant | |
| courseId | ObjectId → Course | |
| lessonId | ObjectId → Lesson | `null` = standalone quiz |
| moduleId | ObjectId → Module | |
| title | String | required |
| description | String | |
| passMark | Number | required; 0–100, default 80 |
| allowRetake | Boolean | default false |
| timeLimit | Number | minutes, 0 = no limit |
| isPublished | Boolean | students can only see published quizzes |

**Index:** `{tenantId, courseId}`

---

### questions

| Field | Type | Notes |
|-------|------|-------|
| quizId | ObjectId → Quiz | required |
| order | Number | display sequence |
| type | enum | `mcq`, `true_false`, `short_answer` |
| text | String | question body |
| options | [{label, text}] | e.g. `{label: "A", text: "Paris"}` |
| correctOption | String | e.g. `"A"` — for MCQ |
| correctBool | Boolean | for true/false |
| marks | Number | default 1 |
| explanation | String | shown after grading |

**Index:** `{quizId, order}`

---

### quizAttempts

| Field | Type | Notes |
|-------|------|-------|
| tenantId | ObjectId → Tenant | |
| quizId | ObjectId → Quiz | |
| studentId | ObjectId → User | |
| enrolmentId | ObjectId → Enrolment | required |
| answers | [studentAnswerSchema] | see below |
| totalMarks | Number | sum of all question marks |
| earnedMarks | Number | |
| scorePercent | Number | |
| status | enum | `submitted`, `grading`, `graded` |
| isPassed | Boolean | |
| submittedAt | Date | |
| gradedAt | Date | |

**studentAnswerSchema fields:** `questionId`, `selectedOption`, `selectedBool`, `textAnswer`, `isCorrect`, `marksAwarded`, `gradedBy`, `gradedAt`

**Indexes:** `{tenantId, quizId}`, `{tenantId, studentId}`

---

### certificates

| Field | Type | Notes |
|-------|------|-------|
| tenantId | ObjectId → Tenant | |
| courseId | ObjectId → Course | |
| studentId | ObjectId → User | |
| enrolmentId | ObjectId → Enrolment | required |
| teacherId | ObjectId → User | required |
| certificateNumber | String | unique, human-readable |
| verificationCode | String | unique, used for public verify URL |
| issuedAt | Date | |
| pdfUrl | String | Cloudinary URL |
| studentName, courseName, tenantName | String | required; snapshot to survive renames |

**Indexes:** `{tenantId, courseId}`, `studentId`

---

### announcements

| Field | Type | Notes |
|-------|------|-------|
| tenantId | ObjectId → Tenant | |
| scope | enum | `org`, `course` |
| courseId | ObjectId → Course | `null` when scope is `org` |
| authorId | ObjectId → User | |
| title | String | |
| body | String | |
| isDeleted | Boolean | |

**Indexes:** `{tenantId, scope}`, `{tenantId, courseId}`

---

### mediaAssets

| Field | Type | Notes |
|-------|------|-------|
| tenantId | ObjectId → Tenant | |
| uploadedBy | ObjectId → User | |
| resourceType | enum | `video`, `image`, `raw` |
| publicId | String | Cloudinary public ID |
| url | String | delivery URL |
| duration | Number | seconds (video) |
| bytes | Number | file size |
| format | String | e.g. `mp4` |
| folder | String | Cloudinary folder |
| originalFilename | String | |
| isDeleted | Boolean | |

**Indexes:** `{tenantId, resourceType, createdAt}`, `{tenantId, publicId}` (unique)

---

### refreshTokens

| Field | Type | Notes |
|-------|------|-------|
| userId | ObjectId → User | |
| token | String | unique, indexed |
| expiresAt | Date | TTL index — MongoDB auto-deletes expired documents |
| isRevoked | Boolean | set to true on logout or rotation |

**Indexes:** `userId`, TTL on `expiresAt`

---

### purchases

| Field | Type | Notes |
|-------|------|-------|
| tenantId | ObjectId → Tenant | |
| studentId | ObjectId → User | |
| courseId | ObjectId → Course | |
| amount | Number | required |
| currency | String | default `INR` |
| paymentId | String | required; unique, from payment gateway |
| paymentStatus | enum | `pending`, `completed`, `failed`; default `completed` |
| isDemo | Boolean | test/demo purchase flag |
| purchasedAt | Date | |

**Indexes:** `{studentId, courseId}` (unique — one purchase per student per course), `tenantId`, `studentId`, `courseId`

---

### auditLogs

| Field | Type | Notes |
|-------|------|-------|
| tenantId | ObjectId → Tenant | `null` for superadmin actions |
| userId | ObjectId → User | actor |
| userName | String | snapshot |
| userRole | String | snapshot |
| action | String | e.g. `course.create`, `user.login` |
| targetType | String | e.g. `Course`, `User` |
| targetId | ObjectId | the affected document |
| description | String | human-readable summary |
| changes | Mixed | before/after diff for updates |
| ipAddress | String | |
| userAgent | String | |
| createdAt | Date | no updatedAt — logs are immutable |

**Index:** `{tenantId, createdAt: -1}`

---

### tenantRequests

| Field | Type | Notes |
|-------|------|-------|
| tenantName | String | |
| tenantSlug | String | |
| adminName | String | |
| adminEmail | String | |
| adminPassword | String | stored hashed |
| status | enum | `pending`, `approved`, `rejected` |
| createdAt / updatedAt | Date | Mongoose timestamps |

---

### supportRequests

| Field | Type |
|-------|------|
| name | String |
| email | String |
| message | String |
| createdAt / updatedAt | Date |

---

### counter

Used for auto-incrementing certificate sequence numbers. Not tenant-scoped.

| Field | Type | Notes |
|-------|------|-------|
| _id | String | sequence name (e.g. `certificate`) |
| seq | Number | current counter value |

---

## Relationships Diagram (Text)

```
Tenant
  ├── Users (tenantId)
  │     └── Teacher → Course (teacherId)
  ├── Categories (tenantId)
  └── Courses (tenantId)
        ├── Modules (courseId)
        │     └── Lessons (moduleId)
        │           └── MediaAsset (mediaAssetId)
        ├── Enrolments (courseId)
        │     ├── LessonProgress (enrolmentId)
        │     └── QuizAttempts (enrolmentId)
        │           └── Certificate (enrolmentId)
        ├── Quizzes (courseId)
        │     └── Questions (quizId)
        └── Announcements (courseId or scope=org)
```

---

## Multi-Tenancy Enforcement

1. Every write-capable service method receives the caller's `tenantId` from `req.user`.
2. All queries that read tenant data include `{ tenantId: req.user.tenantId }` in the filter.
3. Superadmin routes are prefixed `/admin/` and bypass tenant scoping.
4. Cross-tenant access is prevented at the query layer — there is no shared view that spans tenants.
5. Snapshot fields (`tenantName`, `teacherName`, etc.) are written at creation time so reads never need to join across tenant boundaries.
