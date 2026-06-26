# Component Reference

Reusable UI components live in `src/components/common/`. Feature-specific components live under `src/features/<role>/`. This document covers the shared common components that are used across features.

---

## DataTable

**File:** `src/components/common/DataTable.jsx`

A wrapper around Ant Design's `Table` with project-specific defaults (pagination, sorting, loading state). Use this whenever you need to display a list of records with columns.

**Props:**

| Prop | Type | Required | Notes |
|------|------|----------|-------|
| columns | array | Yes | Ant Design column definitions |
| dataSource | array | Yes | Row data |
| loading | boolean | | Shows skeleton loader |
| total | number | | Total record count for pagination; if omitted, pagination is disabled |
| page | number | | Current page (default `1`) |
| pageSize | number | | Rows per page (default `20`) |
| onPageChange | function | | Called with `(page, pageSize)` on pagination change |
| rowKey | string\|function | | Default `"_id"` |
| emptyText | string | | Empty-state message (default `"No records found."`) |
| onRow | function | | Called with record to attach row click handlers |

**When to use:** Any list view — users, courses, enrolments, audit logs.  
**When not to use:** Card/grid layouts — build a custom grid instead.

---

## StatusBadge

**File:** `src/components/common/StatusBadge.jsx`

Renders a colour-coded pill label for status values.

**Props:**

| Prop | Type | Required | Notes |
|------|------|----------|-------|
| status | string | Yes | Value is mapped to colour; also used as label unless `label` is provided |
| label | string | | Overrides the auto-capitalised display label |

**Status → colour mapping:**

| Status value | Colour |
|-------------|--------|
| `active` | green |
| `published` | green |
| `completed` | green |
| `approved` | green |
| `passed` | green |
| `enrolled` | blue |
| `suspended` | red |
| `dropped` | red |
| `rejected` | red |
| `failed` | red |
| `draft` | orange |
| `pending` | orange |
| `archived` | default (grey) |
| `inactive` | default (grey) |

Pass any other value and the badge renders it with a neutral (default) style.

---

## EmptyState

**File:** `src/components/common/EmptyState.jsx`

Placeholder rendered inside a list or table when there is no data.

**Props:**

| Prop | Type | Required | Notes |
|------|------|----------|-------|
| title | string | | Defaults to `"Nothing here yet"` |
| description | string | | Defaults to `"Get started by adding your first item."` |
| icon | ReactNode | | Overrides the default inbox icon |
| actionLabel | string | | Label for the CTA button; button only renders if both `actionLabel` and `onAction` are provided |
| onAction | function | | Click handler for the CTA button |

**When to use:** Every list view should render `<EmptyState />` when `dataSource.length === 0`.

---

## ConfirmModal

**File:** `src/components/common/ConfirmModal.jsx`

A reusable confirmation dialog for destructive actions (delete, drop, revoke).

**Props:**

| Prop | Type | Required | Notes |
|------|------|----------|-------|
| open | boolean | Yes | Controls visibility |
| title | string | | Modal heading; defaults to `"Are you sure?"` |
| description | string | | Supporting text; defaults to `"This action cannot be undone."` |
| onConfirm | function | Yes | Called when user clicks OK |
| onCancel | function | Yes | Called when user dismisses |
| confirmLabel | string | | Button label; defaults to `"Confirm"` |
| danger | boolean | | Renders confirm button in red; **defaults to `true`** |
| loading | boolean | | Disables confirm button while async action runs |

**Pattern:**
```jsx
const [open, setOpen] = useState(false)

<ConfirmModal
  open={open}
  title="Delete this course?"
  description="This cannot be undone."
  danger
  onConfirm={handleDelete}
  onCancel={() => setOpen(false)}
/>
```

---

## StatCard

**File:** `src/components/common/StatCard.jsx`

Dashboard summary tile showing a metric with an icon and optional trend indicator.

**Props:**

| Prop | Type | Required | Notes |
|------|------|----------|-------|
| label | string | Yes | Metric label |
| value | string\|number | Yes | The number to display |
| icon | ReactNode | | Icon component |
| color | string | | Tailwind/CSS colour class (default `text-primary`) |
| trend | number | | Optional percentage change, positive = up arrow |
| loading | boolean | | Shows Ant Design Card skeleton while data loads |

**When to use:** Dashboard pages. Each role's dashboard composes 3–6 `StatCard`s.

---

## PageHeader

**File:** `src/components/common/PageHeader.jsx`

Consistent page title area with optional subtitle and action slot.

**Props:**

| Prop | Type | Required | Notes |
|------|------|----------|-------|
| title | string | Yes | Page heading |
| subtitle | string | | Subtitle / context line |
| action | ReactNode | | Right-aligned button or control (singular) |

**Pattern:**
```jsx
<PageHeader
  title="Courses"
  subtitle="Manage courses for your organisation"
  action={<Button onClick={...}>New Course</Button>}
/>
```

---

## Feature Components (by role)

These are not shared library components but are worth knowing about when navigating the codebase.

### Auth (`src/features/auth/`)
| Component | Purpose |
|-----------|---------|
| `LoginPage.jsx` | Email/password + Google login form |
| `RegisterPage.jsx` | Student self-registration |
| `ForgotPasswordPage.jsx` | OTP request form |
| `ResetPasswordPage.jsx` | OTP + new password form |
| `LandingPage.jsx` | Public marketing landing page |

### Student (`src/features/student/`)
| Component | Purpose |
|-----------|---------|
| `HomePage.jsx` | Student landing page at `/learn` |
| `DashboardPage.jsx` | Welcome stats + recent enrolments |
| `CoursesPage.jsx` | Browse / search available courses |
| `CourseDetailPage.jsx` | Course overview + enrol CTA |
| `LearnPage.jsx` | Lesson player shell + video/text/resource viewer (handles both `/learn` and `/learn/:lessonId`) |
| `QuizAttemptPage.jsx` | Timed quiz-taking UI |
| `QuizResultPage.jsx` | Score and answer review |
| `ProgressPage.jsx` | Cross-course progress overview |
| `CertificatesPage.jsx` | Certificate list + download |

### Teacher (`src/features/teacher/`)
| Component | Purpose |
|-----------|---------|
| `DashboardPage.jsx` | Course stats |
| `CoursesPage.jsx` | Course list |
| `CourseNewPage.jsx` | Create a new course |
| `CourseEditPage.jsx` | Edit course metadata |
| `CourseBuilderPage.jsx` | Module/lesson organiser |
| `LessonEditorPage.jsx` | Lesson content editor |
| `QuizBuilderPage.jsx` | Quiz + question CRUD |
| `QuizAttemptsPage.jsx` | Student attempt list + grading |
| `CourseStudentsPage.jsx` | Enrolled student list |
| `CourseAnnouncementsPage.jsx` | Announcement CRUD |

### TenantAdmin (`src/features/tenantAdmin/`)
| Component | Purpose |
|-----------|---------|
| `DashboardPage.jsx` | Tenant KPIs |
| `UsersPage.jsx` | Create / manage teachers & students |
| `CoursesPage.jsx` | Publish / archive / view all courses |
| `CourseDetailPage.jsx` | Single course detail |
| `EnrolmentsPage.jsx` | View + bulk-enrol |
| `CategoriesPage.jsx` | Category CRUD |
| `AnnouncementsPage.jsx` | Org-level announcements |
| `SettingsPage.jsx` | allowSelfEnrolment etc. |

### SuperAdmin (`src/features/superadmin/`)
| Component | Purpose |
|-----------|---------|
| `SuperAdminDashboardPage.jsx` | Platform KPIs |
| `TenantsPage.jsx` | All tenants + status controls |
| `TenantDetailPage.jsx` | Single tenant deep-view |
| `TenantDashboardPage.jsx` | Tenant-scoped dashboard view |
| `UsersPage.jsx` | Platform-wide user list |
| `UserDetailPage.jsx` | Single user deep-view |
| `CoursesPage.jsx` | Platform-wide course list (read-only) |
| `CourseDetailPage.jsx` | Single course detail (read-only) |

### Shared (`src/features/shared/`)
| Component | Purpose |
|-----------|---------|
| `ProfilePage.jsx` | Edit own profile, upload avatar |
| `ChangePasswordPage.jsx` | Change password form |
| `VerifyCertificatePage.jsx` | Public certificate verification page |
| `AuditLogsPage.jsx` | Paginated audit log table |

---

## ErrorBoundary

**File:** `src/components/ErrorBoundary.jsx`

Class-based React error boundary. Wraps the entire app in `main.jsx`. Catches any uncaught render-phase errors and prevents a blank page crash. No props — it wraps `children` automatically.

---

## Layouts

| Layout | File | Used by |
|--------|------|---------|
| `DashboardLayout` | `src/layouts/DashboardLayout/DashboardLayout.jsx` | all four role groups (superadmin, tenantadmin, teacher, student) |
| `AdminLayout` | `src/layouts/AdminLayout/AdminLayout.jsx` | defined but not currently used in `App.jsx` routing |
| `AuthLayout` | `src/layouts/AuthLayout/` | login, register, forgot-password |

Each layout provides the outer shell (sidebar nav, topbar, content area). The sidebar items rendered are determined by the user's role pulled from the Redux auth slice.
