# LMS Platform Frontend

This is the React client-side application for the production-grade **Multi-Tenant Learning Management Platform (LMS)**. Built on **React 18** and **Vite**, it implements tailored dashboards and workflows for Super Admins, Tenant Admins, Teachers, and Students.

---

## 🚀 Tech Stack

*   **Framework**: React 18 (with Vite bundler)
*   **Styling**: Vanilla CSS with Tailwind CSS for layout & styling controls, and Ant Design components
*   **State Management**: Redux Toolkit for global context (Auth status, user tokens) and standard `useState`/`useReducer` hooks for local state
*   **Routing**: React Router v6
*   **HTTP Client**: Axios with interceptors (for auth token attachment and token refresh rotation)

---

## 📂 Project Structure

The frontend codebase is organized by **Feature Slices** to ensure scalability:

```text
lms-frontend/
├── src/
│   ├── config/         # Redux store and navigation configurations
│   ├── constants/      # API endpoints, route mappings, and role constants
│   ├── features/       # Feature modules containing pages, hooks, and specific slices
│   │   ├── auth/       # Registration, Login, Reset/Forgot password, and AuthSlice
│   │   ├── student/    # Course catalog, lesson player, quiz attempts, and certificates
│   │   ├── teacher/    # Curriculum builder, quiz builder, grading workspace, and announcements
│   │   ├── tenantAdmin/# User management, bulk student enrolment, categories, and settings
│   │   ├── superadmin/ # Platform stats, tenant setup, request handling, and user tables
│   │   └── shared/     # Audit logs, profile pages, and shared UI components
│   ├── layouts/        # Layout wrappers (AuthLayout, DashboardLayout)
│   ├── routes/         # Role-based route configurations and protected router guards
│   ├── services/       # Modular API client calls mapped one-to-one with backend modules
│   ├── App.jsx         # App routes manager and initial authentication checker
│   ├── main.jsx        # Root entry file mapping React to DOM
│   └── index.css       # Global stylesheets and Ant Design dark-theme overrides
```

---

## 🔒 Feature Scopes & Roles

The frontend dynamically changes UI sidebars, tables, and actions based on the logged-in user's role:
*   **Super Admin**: Platform-wide settings, creating tenant organizations, resolving registration requests, and reviewing global audits.
*   **Tenant Admin**: Specific tenant setup, department categories, user onboarding (teachers/students), and bulk enrolments.
*   **Teacher**: Course catalog creation, lessons builder (video uploads/content), quiz setups, student progress views, and grading essay questions.
*   **Student**: Viewing enrolled courses, learning workspace (video player and progress tracker), quiz attempts, and downloading completion certificates.

---

## 🔧 Installation & Setup

1.  Navigate to the frontend directory:
    ```bash
    cd lms-frontend
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Configure your environment variables. Create a `.env` file in the root of the frontend directory:
    ```ini
    VITE_API_URL=http://localhost:5000/api/v1
    ```

---

## ⚙️ Available Scripts

*   **Start Local Development Server** (Uses Vite HMR):
    ```bash
    npm run dev
    ```
*   **Build Production Bundle**:
    ```bash
    npm run build
    ```
*   **Preview Production Build Locally**:
    ```bash
    npm run preview
    ```
*   **Lint Checks**:
    ```bash
    npm run lint
    ```

---

## 📝 Frontend Development Guidelines

1.  **Strict Axios Separation**: Never call Axios directly inside components. Put all API client request configurations inside `src/services/` (e.g. `courseService.js`).
2.  **State Placement**: Use Redux slices for global shared contexts only (e.g., current login details, tokens). Everything else (component visibility, lists, inputs, filters) should reside in React local state.
3.  **Components Size**: Focus on reusability and keep components slim (target 50–150 lines). Split massive pages into modular component parts.
4.  **Route Protection**: Add new pages to `src/routes/appRoutes.jsx` and wrap the path configuration inside the appropriate role arrays to enable auth-guard validation.
