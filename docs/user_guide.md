# Multi-Tenant LMS — User Guide & Project Documentation

> A full-stack Learning Management System supporting multi-role access (students, educators, admins), course management, video-based learning, quiz assessment, and multi-tenant organization boundaries.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [High-Level Architecture](#3-high-level-architecture)
4. [Key Features](#4-key-features)
5. [Project Structure](#5-project-structure)
6. [Detailed Workflow](#6-detailed-workflow)
7. [Third-Party Services](#7-third-party-services)
8. [Setup Overview](#8-setup-overview)
9. [User Guide](#9-user-guide)
10. [Security Notes](#10-security-notes)
11. [Documentation Map](#11-documentation-map)

---

## 1. Project Overview

EduHub is a multi-tenant Learning Management System (LMS) that allows independent organizations to run their own branded e-learning portal on shared infrastructure. Using role-based access control (RBAC), the platform isolates users, courses, enrollments, and logs within each organization (tenant).

**Project snapshot:**

| Property | Value |
|---|---|
| Project type | Multi-tenant Learning Management System (LMS) |
| Core domains | Organization isolation, course authoring, video learning, quiz assessments, certificates |
| Architecture style | React SPA (Vite) + Express REST API (NodeJS) |
| Primary data system | MongoDB (Mongoose ODM) |
| Key integrations | Brevo (transactional emails), Cloudinary (media assets), Google OAuth |

---

## 2. Technology Stack

### Frontend (lms-frontend/)

| Technology | Purpose |
|---|---|
| React 18 + Vite | Modern UI library and fast development tooling |
| React Router v6 | Client-side routing with role-based Route Guards |
| Redux Toolkit | Global client-side state management (Auth session, global UI) |
| Tailwind CSS | Utility-first responsive styling |
| Ant Design (Antd) | Component library for UI elements and feedback messages |
| Recharts | Dynamic dashboards data visualization |

### Backend (lms-backend/)

| Technology | Purpose |
|---|---|
| Node.js + Express.js | Runtime and API routing framework |
| Mongoose | MongoDB ODM and schema validation/modeling |
| JSON Web Tokens (JWT) | Access tokens (15m expiry) and rotated Refresh tokens (7d expiry) |
| Google Auth Library | Server-side Google ID Token validation |
| Brevo Node SDK (`@getbrevo/brevo`) | Direct transactional and reset-password email sending |
| Cloudinary | Cloud media hosting for course thumbnails and lecture videos |
| Multer | Middleware handling multipart/form-data uploads |
| Winston | Centralized application logging (`logs/app.log`) |
| express-validator | Request payload body validation middleware |
| pdfkit | Server-side PDF generation for course certificates |

---

## 3. High-Level Architecture

```
┌────────────────────────────────────────────────────┐
│                  Browser (SPA)                     │
│  React 18 + Vite + React Router + Redux Toolkit    │
│  Ant Design + Tailwind CSS + LearnPage Playback    │
└──────────────────────┬─────────────────────────────┘
                       │ HTTP REST (JSON / Multipart)
┌──────────────────────▼─────────────────────────────┐
│             Backend (Node.js / Express)            │
│  Routes → Middlewares → Controllers → Services     │
│  Middlewares: Auth, Tenant Validation, Multer      │
└────────┬──────────────┬────────────────┬───────────┘
         │              │                │
   ┌─────▼─────┐  ┌─────▼──────┐  ┌────▼────────┐
   │  MongoDB  │  │ Cloudinary │  │  Brevo SDK  │
   │ (Mongoose)│  │ (Media)    │  │  (Emails)   │
   └───────────┘  └────────────┘  └─────────────┘
```

### Data and Request Flow

1. **Authentication**: Users sign in with their email/password or Google Sign-In. The backend verifies credentials and issues an Access Token (returned in body/headers) and a Refresh Token (hashed and saved in the DB).
2. **Tenant Isolation**: Non-superAdmin users carry a `tenantId` in their JWT. The `tenant.middleware.js` verifies that every requested resource matches `req.user.tenantId`.
3. **Media Pipeline**: Course thumbnails and lecture videos are uploaded via `multer` to the Express backend, then uploaded by `cloudinary.service.js` to Cloudinary.
4. **Email Dispatches**: Transactional emails (welcome, enrollment, password reset OTPs) are triggered from services and dispatched using the Brevo Node SDK.
5. **Auditing**: Admin and tenant actions are tracked via the `AuditLog` mongoose model, documenting user activity with previous/updated field states.

---

## 4. Key Features

### Authentication & Tenant Isolation
- Custom JWT auth with automatic token refreshing via Axios interceptors.
- Google Sign-In support.
- Password reset using 6-digit OTP verification codes delivered via email.
- strict organizational boundary matching using `tenantId` checks on MongoDB collections.

### Course Authoring & Curriculum Management
- Educators can create courses with title, tags, description, category, pricing, and access types.
- Structuring of courses into ordered **Modules** and **Lessons**.
- Mixed lesson support: Video lectures (Cloudinary), rich text content, and downloadable resource attachments.
- Free-preview toggles for lessons.

### Student Experience & Video Progress
- Structured curriculum viewer and custom video progress tracking.
- Completing lessons updates `LessonProgress` records to show progress percent.
- Personal notes and bookmarks per course lesson.

### Quizzes & Attempts
- Educators can build quizzes with questions (MCQ, True/False, short answers), setting pass marks, retake policies, and time limits.
- Autograding logic for MCQs and True/False, with manual grading support for short answers.

### Certificate Issuance & Public Verification
- Course certificates are issued upon 100% completion.
- Dynamic PDF generation via `pdfkit` sent to Cloudinary.
- Each certificate receives a unique `verificationCode` verifiable publicly without login.

### Organization Configuration & Audit Logging
- Tenant admins can configure self-signup and self-enrollment settings.
- Organization activity logs show who performed an action, what resource changed, and the detailed changes.

---

## 5. Project Structure

```
lms-project/
├── lms-frontend/                   # React SPA (Vite)
│   ├── src/
│   │   ├── assets/                 # Static files (brand assets, global CSS, images)
│   │   ├── components/             
│   │   │   ├── common/             # Reusable UI library (Button, Input, Modal, Loader)
│   │   │   └── ErrorBoundary.jsx   # Global React error catcher to prevent app crashes
│   │   ├── config/                 # Environment logic, Axios instances, and base URLs
│   │   ├── constants/              # Hardcoded app constants (route names, roles, API paths)
│   │   ├── features/               # DOMAIN LOGIC: Grouped by feature/persona
│   │   │   ├── auth/               # Login, Registration, Password reset workflows
│   │   │   ├── errors/             # Global 404 NotFound, 401 Unauthorized pages
│   │   │   ├── shared/             # Components shared across roles (Audit logs, Profiles)
│   │   │   ├── student/            # Student domain (HomePage, LearnPage, QuizAttempt)
│   │   │   ├── teacher/            # Teacher domain (CourseAnnouncements, CourseBuilder)
│   │   │   └── tenantAdmin/        # Admin domain (Tenant dashboards, user management)
│   │   ├── hooks/                  # Custom React hooks (e.g., useAnnouncements, useAuth)
│   │   ├── layouts/                # Structural wrappers (AuthLayout, DashboardLayout)
│   │   ├── routes/                 # Route definitions and ProtectedRoute wrappers
│   │   ├── services/               # API clients grouped by domain (courseService.js)
│   │   ├── store/                  # Global state management (Redux Toolkit slices/store)
│   │   ├── utils/                  # Pure helper functions (formatDate, calculateProgress)
│   │   ├── App.jsx                 # Main routing wrapper and global providers
│   │   └── main.jsx                # React DOM entry point
│   ├── package.json
│   └── vite.config.js              # Vite bundler
│
└── lms-backend/                    # Node.js + Express API
    ├── config/                     # Environment configuration exports
    ├── connections/                # Mongoose database & Cloudinary setup
    ├── controllers/                # Request handling logic mapping to services
    ├── logs/                       # Winston application log files
    ├── middleware/                 # JWT verification, Role checks, Tenant isolation
    ├── models/                     # Mongoose models (User, Course, Quiz, etc.)
    ├── routes/                     # Route endpoints (auth, courses, tenants, etc.)
    ├── services/                   # Business logic (emailService, cloudinaryService, etc.)
    ├── uploads/                    # Temporary multer file storage
    ├── utils/                      # Password helpers, AppError class, Winston logger
    ├── validations/                # express-validator schemas per route
    ├── app.js                      # Application main entry point
    └── package.json
```

---

## 6. Detailed Workflow

### Authentication & Token Rotation
1. The user logs in via email/password or Google. 
2. The backend responds with `{ accessToken, refreshToken, user }`. The frontend stores the access token in Redux state and the tokens in local storage.
3. If the access token expires (15m), the Axios interceptor catches the `401` error, requests `/auth/refresh` using the refresh token, updates credentials, and retries the original request seamlessly.

### Course Creation & Publication
1. An Educator fills out course details on the frontend. The thumbnail is uploaded as `multipart/form-data`.
2. The backend controller parses the file and calls `cloudinaryService.upload()` to retrieve a Cloudinary URL, saving the course in a `draft` status.
3. The Educator structures modules, adds lessons, and creates quizzes.
4. The Tenant Admin reviews the course and changes its status to `published`.

### Enrollment & Learning Progress
1. A Student enrolls in a published course.
2. The student launches `LearnPage` to view text, files, and watch videos.
3. Once a student marks a lesson completed, a request is dispatched to `/progress/lessons/:lessonId/complete`, which updates their `CourseProgress`.
4. When progress hits 100%, the backend issues a `Certificate` document and uploads the generated PDF to Cloudinary.

### Tenant Request & Onboarding
1. An organization manager visits the registration portal and submits a tenant request.
2. The request is visible in the Super Admin dashboard.
3. Once approved, the backend initializes the `Tenant` record, creates the `tenantAdmin` account, and notifies the admin by email with login details.

---

## 7. Third-Party Services

| Service | Purpose | Notes |
|---|---|---|
| **Cloudinary** | Media Storage | Stores course thumbnails and video lectures with support for streaming. |
| **Brevo** | Email Delivery | Delivers password reset OTPs, welcome emails, and enrollment confirmations. |
| **Google Console** | OAuth Logins | Handles authentication verification via client Google ID tokens on the backend. |

---

## 8. Setup Overview

### Prerequisites
- Node.js (v18 or higher)
- MongoDB running locally or a MongoDB Atlas URI
- Cloudinary cloud credentials
- Brevo SMTP/API credentials
- Google API OAuth credentials

### Environment Variables

**Frontend (`lms-frontend/.env`):**
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```

**Backend (`lms-backend/.env`):**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/lms
JWT_ACCESS_SECRET=your_super_secret_access_key
JWT_REFRESH_SECRET=your_super_secret_refresh_key
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
FRONTEND_URL=http://localhost:5173
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=no-reply@lms.com
BREVO_SENDER_NAME=LMS Platform
```

### Startup Sequence

1. **MongoDB**: Start your MongoDB daemon.
2. **Backend**:
   ```bash
   cd lms-backend
   npm install
   npm run dev
   ```
3. **Frontend**:
   ```bash
   cd lms-frontend
   npm install
   npm run dev
   ```

---

## 9. User Guide

### Student (Learner)
1. **Onboarding**: Register under your organization's specific slug, or sign up directly if self-signup is enabled.
2. **Enrollment**: Browse your tenant's course catalog. Self-enroll in free courses or request access.
3. **Learning**: Open the curriculum, watch videos, read materials, and record notes per lesson.
4. **Quizzes**: Complete assessments at the end of modules to unlock certificate steps.
5. **Certificates**: Download your verified course certificate in PDF format when progress reaches 100%.

### Teacher (Educator)
1. **Course Authoring**: Create course outlines and configure difficulty levels.
2. **Curriculum Design**: Group lessons into modules. Drag/reorder lessons.
3. **Asset Upload**: Add lecture videos and attach files.
4. **Quiz Builder**: Write multiple-choice, true/false, or short-answer questions.
5. **Announcements**: Broadcast course-specific announcements to students.
6. **Student Progress**: Inspect enrollment lists and track student lesson completion levels.

### Tenant Admin
1. **Dashboard**: View overall organization stats, courses list, and members count.
2. **User Control**: Create and invite Teachers or Students; toggle user active/suspend status.
3. **Course Control**: Approve educator draft courses to publish, or archive stale ones.
4. **Audit Review**: Browse organization audit logs to track configuration modifications.
5. **Organization Settings**: Toggle student self-signup and self-enrollment privileges.

### Super Admin
1. **Platform Metrics**: View global active organizations, users, and aggregate statistics.
2. **Tenant Lifecycle**: Approve pending tenant requests, activate or suspend tenant organizations.
3. **User Management**: View platform-wide users, reset passwords, or create new Tenant Admins.
4. **Global Audit Logs**: Monitor system-wide event audit logs.

---

## 10. Security Notes

- **Password Security**: Hashed via `bcryptjs` before storage. No plaintext passwords stored.
- **Access Isolation**: Every backend query for user/course/module content implicitly scopes on `tenantId` resolved from the request JWT.
- **Cross-Site Protection**: Access Tokens are validated securely on request headers. Rate limits are applied to sensitive endpoints (auth routes) to prevent brute-force attacks.
- **Audit Trails**: Security actions (logins, creations, suspensions) write immutable documents to the `AuditLog` collection.

---

## 11. Documentation Map

| Area | Location |
|---|---|
| API Endpoints | [docs/backend/api_reference.md](./backend/api_reference.md) |
| Auth JWT Lifecycle | [docs/backend/auth_flow.md](./backend/auth_flow.md) |
| MongoDB Schema Definitions | [docs/backend/data_model.md](./backend/data_model.md) |
| React UI Routing Guards | [docs/frontend/routing.md](./frontend/routing.md) |
| React Context & Redux State | [docs/frontend/state.md](./frontend/state.md) |
| Layout Shells & Components | [docs/frontend/components.md](./frontend/components.md) |
