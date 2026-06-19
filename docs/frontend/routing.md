# Routing & Route Guards

React Router v6. Route constants are in `src/constants/routes.js`. The router itself is in `src/App.jsx` (or the root routing file).

---

## Route Guards

**File:** `src/routes/protectedRoutes.jsx`

Every role-specific section is wrapped in a `<ProtectedRoute>` component. When a user hits a guarded route, the component does:

1. **Is the user authenticated?** — Check `auth.user` and `auth.accessToken` from the Redux store. If not, redirect to `/login`. Note: while `App.jsx` is resolving the initial `GET /auth/me` call, an `isInitializing` flag is `true` and a spinner is shown — `ProtectedRoute` is not evaluated until that resolves.
2. **Does the user's role match?** — Check `auth.user.role` against the `roles` prop. If not, redirect to `/unauthorized`.

```jsx
// Usage in the router
<Route element={<ProtectedRoute roles={[ROLES.TEACHER]} />}>
  <Route path={TEACHER_ROUTES.DASHBOARD} element={<DashboardPage />} />
  ...
</Route>
```

Public routes (login, register, verify certificate) are accessible without authentication.

---

## Route Map

### Public Routes

| Constant | Path | Component |
|----------|------|-----------|
| `HOME` | `/` | Landing page |
| `LOGIN` | `/login` | Login |
| `REGISTER` | `/register` | Student self-registration |
| `FORGOT_PASSWORD` | `/forgot-password` | OTP request |
| `RESET_PASSWORD` | `/reset-password` | OTP + new password |
| `VERIFY_CERT` | `/verify/:verificationCode` | Certificate verification |
| `UNAUTHORIZED` | `/unauthorized` | 403 page |
| `NOT_FOUND` | `*` | 404 page |

---

### SuperAdmin Routes
Guard: `roles={[ROLES.SUPERADMIN]}`  
Layout: `DashboardLayout`

| Constant | Path | Component |
|----------|------|-----------|
| `ROOT` | `/superadmin` | Redirects to `DASHBOARD` |
| `DASHBOARD` | `/superadmin/dashboard` | `SuperAdminDashboardPage` |
| `TENANTS` | `/superadmin/tenants` | `TenantsPage` |
| `TENANT_NEW` | `/superadmin/tenants/new` | `PlaceholderPage` |
| `TENANT_DETAIL` | `/superadmin/tenants/:tenantId` | `TenantDetailPage` |
| `USERS` | `/superadmin/users` | `UsersPage` |
| `USER_DETAIL` | `/superadmin/users/:userId` | `UserDetailPage` |
| `COURSES` | `/superadmin/courses` | `CoursesPage` (read-only view) |
| `COURSE_DETAIL` | `/superadmin/courses/:courseId` | `CourseDetailPage` |
| `PROFILE` | `/superadmin/profile` | `PlaceholderPage` |
| `AUDIT_LOGS` | `/superadmin/audit-logs` | `AuditLogsPage` |

---

### TenantAdmin Routes
Guard: `roles={[ROLES.TENANTADMIN]}`  
Layout: `DashboardLayout`

| Constant | Path | Component |
|----------|------|-----------|
| `ROOT` | `/admin` | Redirects to `DASHBOARD` |
| `DASHBOARD` | `/admin/dashboard` | `DashboardPage` |
| `USERS` | `/admin/users` | `UsersPage` |
| `USER_NEW` | `/admin/users/new` | `PlaceholderPage` |
| `COURSES` | `/admin/courses` | `CoursesPage` |
| `COURSE_DETAIL` | `/admin/courses/:courseId` | `CourseDetailPage` |
| `ENROLMENTS` | `/admin/enrolments` | `EnrolmentsPage` |
| `CATEGORIES` | `/admin/categories` | `CategoriesPage` |
| `ANNOUNCEMENTS` | `/admin/announcements` | `AnnouncementsPage` |
| `SETTINGS` | `/admin/settings` | `SettingsPage` |
| `PROFILE` | `/admin/profile` | `PlaceholderPage` |
| `AUDIT_LOGS` | `/admin/audit-logs` | `AuditLogsPage` |

---

### Teacher Routes
Guard: `roles={[ROLES.TEACHER]}`  
Layout: `DashboardLayout`

| Constant | Path | Component |
|----------|------|-----------|
| `ROOT` | `/teacher` | Redirects to `DASHBOARD` |
| `DASHBOARD` | `/teacher/dashboard` | `DashboardPage` |
| `COURSES` | `/teacher/courses` | `CoursesPage` |
| `COURSE_NEW` | `/teacher/courses/new` | `CourseNewPage` |
| `COURSE_EDIT` | `/teacher/courses/:courseId/edit` | `CourseEditPage` |
| `COURSE_BUILD` | `/teacher/courses/:courseId/build` | `CourseBuilderPage` |
| `LESSON_EDIT` | `/teacher/courses/:courseId/modules/:moduleId/lessons/:lessonId/edit` | `LessonEditorPage` |
| `COURSE_QUIZZES` | `/teacher/courses/:courseId/quizzes` | `QuizBuilderPage` |
| `COURSE_STUDENTS` | `/teacher/courses/:courseId/students` | `CourseStudentsPage` |
| `COURSE_ANNOUNCEMENTS` | `/teacher/courses/:courseId/announcements` | `CourseAnnouncementsPage` |
| `QUIZ_ATTEMPTS` | `/teacher/quizzes/:quizId/attempts` | `QuizAttemptsPage` |
| `PROFILE` | `/teacher/profile` | `PlaceholderPage` |

---

### Student Routes
Guard: `roles={[ROLES.STUDENT]}`  
Layout: `DashboardLayout`

| Constant | Path | Component |
|----------|------|-----------|
| `ROOT` | `/learn` | `HomePage` (student landing page — not a redirect) |
| `DASHBOARD` | `/learn/dashboard` | `DashboardPage` |
| `COURSES` | `/learn/courses` | `CoursesPage` |
| `COURSE_DETAIL` | `/learn/courses/:courseId` | `CourseDetailPage` |
| `COURSE_LEARN` | `/learn/courses/:courseId/learn` | `LearnPage` |
| `LESSON_LEARN` | `/learn/courses/:courseId/learn/:lessonId` | `LearnPage` (same component, lessonId from params) |
| `QUIZ_ATTEMPT` | `/learn/courses/:courseId/quiz/:quizId` | `QuizAttemptPage` |
| `QUIZ_RESULT` | `/learn/courses/:courseId/quiz/:quizId/result` | `QuizResultPage` |
| `PROGRESS` | `/learn/progress` | `ProgressPage` |
| `CERTIFICATES` | `/learn/certificates` | `CertificatesPage` |
| `PROFILE` | `/learn/profile` | `PlaceholderPage` |

---

### Shared Routes
Accessible to any authenticated user.

| Constant | Path | Component |
|----------|------|-----------|
| `PROFILE` | `/profile` | Profile |
| `CHANGE_PASSWORD` | `/profile/change-password` | ChangePassword |

---

## Post-Login Redirect

After a successful login the app redirects based on the user's role:

| Role | Redirected to |
|------|--------------|
| `superadmin` | `/superadmin/dashboard` |
| `tenantadmin` | `/admin/dashboard` |
| `teacher` | `/teacher/dashboard` |
| `student` | `/learn` |

---

## Navigation Between Routes

Import route constants rather than hardcoding paths:

```javascript
import { TEACHER_ROUTES } from '../constants/routes'
import { useNavigate } from 'react-router-dom'

const navigate = useNavigate()
navigate(TEACHER_ROUTES.COURSE_BUILD.replace(':courseId', id))
```

For `<Link>` components:
```jsx
import { STUDENT_ROUTES } from '../constants/routes'
<Link to={STUDENT_ROUTES.COURSE_DETAIL.replace(':courseId', course._id)}>
  {course.title}
</Link>
```

---

## API Path Constants

All API paths are defined in `src/constants/api.js` and exported as `API_PATHS`. Paths are plain string constants (including param placeholders like `:courseId`); services replace params inline using string interpolation or `.replace()`. Example:

```javascript
export const API_PATHS = {
  AUTH: {
    LOGIN: '/auth/login',
    ME: '/auth/me',
  },
  COURSES: {
    LIST: '/courses',
    DETAIL: '/courses/:courseId',
    STATUS: '/courses/:courseId/status',
  },
}
```

Services import from `src/constants/api.js` so no path string is ever repeated.

---

## Navigation Items Configuration

**File:** `src/constants/navigation.jsx`

Role-based navigation menu configurations for the sidebar and navbar are declared in `src/constants/navigation.jsx`. The file exposes `getNavItems(role)` which returns an array of route definitions including labels, paths, and icons:

```javascript
import {getNavItems} from '../../constants/navigation';

const navItems = getNavItems(user.role);
```

