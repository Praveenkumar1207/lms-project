# Multi-Tenant LMS Feature Catalog

A detailed breakdown of all user capabilities, role-specific workflows, and backend mechanics implemented in the Multi-Tenant Learning Management Platform.

---

## Table of Contents

1. [Core Architecture & Multi-Tenancy](#1-core-architecture--multi-tenancy)
2. [Authentication & Identity Management](#2-authentication--identity-management)
3. [Course & Curriculum Authoring (Teacher)](#3-course--curriculum-authoring-teacher)
4. [Student Learning Experience](#4-student-learning-experience)
5. [Assessments & Quizzes](#5-assessments--quizzes)
6. [Certificates & Public Verification](#6-certificates--public-verification)
7. [Communications & Announcements](#7-communications--announcements)
8. [Administration & Platform Metrics](#8-administration--platform-metrics)
9. [Auditing & Security Logs](#9-auditing--security-logs)

---

## 1. Core Architecture & Multi-Tenancy

The platform hosts multiple organizations (tenants) on a single database cluster and deployment, enforcing strict data isolation at the application level.

*   **Logical Isolation:** All organization-specific collections (users, courses, enrollments, certificates, logs, announcements) include a `tenantId` field. Every database read/write is automatically scoped by this ID.
*   **Organization Customization:** Tenant admins can toggle organization-wide permissions:
    *   `allowStudentSignup`: Enables or disables student registration from the portal homepage.
    *   `allowSelfEnrolment`: Enables or disables self-enrollment into free/open courses by students.
*   **Self-Serve Tenant Registration:** External organizations can submit a setup request with organization details and desired tenant slug.

---

## 2. Authentication & Identity Management

A secure, role-based authentication flow with token rotation and third-party provider integration.

*   **JWT Token Rotation:** Dual-token JWT system:
    *   *Access Token:* Expiring in 15 minutes, used for authenticating request headers.
    *   *Refresh Token:* Hashed, stored in the database, expiring in 7 days. Automatic rotation on expiry.
*   **Google Sign-In:** Allows users to log in instantly using their Google accounts via server-side verification of Google ID tokens.
*   **Role-Based Access Control (RBAC):** Restricts frontend routes (via React Router guards) and backend routes (via Express middleware) to four distinct roles:
    *   `superAdmin` (Platform operator)
    *   `tenantAdmin` (Organization admin)
    *   `teacher` (Course creator)
    *   `student` (Learner)
*   **Self-Serve Password Reset:** Email password recovery via 6-digit OTP (One-Time Password) generation, dispatched using the **Brevo Node SDK**.
*   **Profile Management:** Allow users to update names, upload avatars, and change passwords.

---

## 3. Course & Curriculum Authoring (Teacher)

Educators have a complete toolbox to build and organize structured e-learning curricula.

*   **Course Outlines:** Set course title, tags, description, category, difficulty levels (Beginner, Intermediate, Advanced), and course pricing.
*   **Modular Curriculum:** Group course content into ordered **Modules**, which can contain ordered **Lessons**. Modules and lessons can be reordered via drag-and-drop interfaces.
*   **Mixed-Media Lessons:** Supported lesson types:
    *   *Video Lectures:* Uploaded to Cloudinary, with automatic streaming.
    *   *Text Lessons:* Structured text explanations.
    *   *Resource Attachments:* Downloadable PDF worksheets, slides, or code files.
*   **Free Previews:** Toggling a lesson as "Free Preview" allows non-enrolled students and visitors to view the lecture.
*   **Access Control Scopes:**
    *   *Sale Scope:* Scoped to "tenant" (visible only to org students) or "platform" (accessible for global catalog cross-tenant purchases).
    *   *Access Type:* Scoped to "free_all", "paid_all", or "paid_tenants".

---

## 4. Student Learning Experience

Learners are provided with a self-service, distraction-free environment to study.

*   **Course Directory & Search:** Browse active, published courses within their tenant organization, filtered by search query, difficulty, or category.
*   **Course Progress Tracking:** Automatically records completed lessons. Visual percentage bars display course completion progress.
*   **Video Resume Support:** Tracks student video watch time (in seconds) to let students resume lectures from where they left off.
*   **Personal Notes:** Create, edit, and delete personal text notes linked directly to specific course lessons.
*   **Bookmarks:** Bookmark specific lessons for quick access later.

---

## 5. Assessments & Quizzes

Interactive assessments to evaluate understanding and enforce learning.

*   **Quiz Builder:** Teachers can attach quizzes to modules, configuring:
    *   Pass mark threshold (e.g., 60%).
    *   Retake allowance.
    *   Time limit (in minutes).
*   **Multi-Type Questions:** Support for:
    *   *MCQ (Multiple Choice)* with configurable option labels (A, B, C, D) and explanations.
    *   *True/False* questions.
    *   *Short Answer* text questions.
*   **Automated & Manual Grading:** MCQ and True/False questions are graded instantly upon submission. Short-answer questions can be graded manually by the course teacher.
*   **Attempt History:** Displays score summaries, correct/incorrect selections, and grading explanations.

---

## 6. Certificates & Public Verification

Enforce completion and provide verified PDF accomplishments.

*   **Automatic Issuance:** Issued dynamically when a student reaches 100% lesson completion and passes all attached course quizzes.
*   **PDF Generation:** Generated server-side using `pdfkit` and saved directly to Cloudinary.
*   **Unique Verification Code:** Each certificate receives a unique UUIDv4 verification code and a certificate number (e.g., `LMS-2024-00042`).
*   **Public Verify Portal:** A non-authenticated route (`/verify/:verificationCode`) allows employers and third parties to verify certificate validity and details (student name, course name, issuer, issue date) without signing in.

---

## 7. Communications & Announcements

One-way broadcast communication tools for courses and organizations.

*   **Course-scoped Announcements:** Teachers can broadcast messages containing course updates, tips, or resource notes to all enrolled students.
*   **Organization-scoped Announcements:** Tenant admins can broadcast company-wide or university-wide announcements, visible on the dashboard of every member of the tenant.

---

## 8. Administration & Platform Metrics

High-level dashboards representing core performance indicators.

*   **Super Admin Controls:**
    *   Review pending tenant requests, approve organizations, and configure tenant slugs.
    *   Monitor platform stats (total tenants, active users, total courses, global enrollments).
    *   Manage tenant status (suspend or activate organization accounts).
*   **Tenant Admin Controls:**
    *   Monitor tenant stats (enrolled students, active courses, registration count).
    *   Create and invite new teachers and students, or suspend accounts.
    *   Bulk-enroll students into specific courses.
    *   Review course draft submissions and publish them.

---

## 9. Auditing & Security Logs

Comprehensive accountability trails for security compliance and transparency.

*   **Audit Logging:** Automatically captures administrative changes (tenant registration approvals, course status updates, settings overrides, user suspensions).
*   **Data Diffs:** Records the Operator ID, action description, timestamp, and the detailed before/after object state differences in the `AuditLog` collection.
*   **Scope Isolation:** Tenant admins can only review their organization's logs; Super Admins have access to the platform-wide audit log.
