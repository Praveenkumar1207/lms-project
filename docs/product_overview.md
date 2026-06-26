# Product Overview

**Two-minute read.** What this is, who it's for, and what it does.

---

## What Is It?

A **multi-tenant Learning Management System (LMS)** that enables independent organizations (e.g., companies, coding bootcamps) to host isolated e-learning portals on a single shared infrastructure. Each tenant organization gets complete data isolation: their users, courses, enrollments, settings, and audit logs are invisible to other organizations.

---

## Problem Statement

Most open-source LMS systems are single-tenant, requiring separate deployments and database instances for every organization. This LMS solves the operational overhead by supporting hard per-tenant data isolation within a single database cluster and deployment, minimizing maintenance costs while offering dedicated portal experiences.

---

## The Four Roles

### 1. Student (Learner)
* Belong to one tenant organization.
* Browse and self-enroll in free courses, or purchase/access paid courses.
* Learn sequentially: watch videos, read text lessons, download files, write personal notes, and bookmark lectures.
* Take automated assessments (MCQ, True/False) and review quiz scores.
* Download unique, verifiable PDF completion certificates.

### 2. Teacher (Educator)
* Author courses, modules, lessons, and quizzes.
* Upload video lectures to Cloudinary and specify free-preview lessons.
* Set quiz pass marks, time limits, and retake policies.
* Monitor student progress metrics and post course announcements.

### 3. Tenant Admin
* Manage their specific organization dashboard, users, and settings.
* Invite and assign roles (Student or Teacher) to users.
* Approve and publish educator course drafts, or archive old courses.
* Toggle organization-level features (e.g., allowing self-signup).
* Review full tenant audit logs of configuration changes.

### 4. Super Admin
* Oversee the entire platform across all organizations.
* Approve or reject tenant registration requests.
* Activate or suspend tenant organizations globally.
* View aggregate metrics and platform-wide logs.

---

## Core Multi-Tenancy Design

* **Shared-DB Isolation:** A single MongoDB cluster is shared across all tenants.
* **Implicit Scoping:** Every organization-specific document stores a `tenantId`. Services and middleware automatically filter reads/writes by this ID.
* **Global Access:** Super Admin controls bypass tenant scopes for platform oversight.

---

## Explicitly Out of Scope

* **Synchronous Learning:** No video calls or live scheduling.
* **Forums:** No student-to-student discussion threads.
* **Assignments:** No file-upload homework workflows.
* **Manual Grading:** Quiz attempts are auto-graded (except for simple short-answer questions).
* **Live Payments:** Purchases are simulated with demo transaction records rather than live payment gateways.
* **Native Apps:** Web-only interface.
