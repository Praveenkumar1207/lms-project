# Multi-Tenant Learning Management System (LMS)

A production-grade **Multi-Tenant Learning Management Platform** designed to allow independent organizations (tenants) to operate on shared infrastructure with complete logical isolation. 

The platform supports four roles: Super Admin, Tenant Admin, Teacher (Educator), and Student (Learner).

---

## 🚀 Live Deployed Environments

- **Frontend Client Interface:** [https://lms-frontend-tv3g.onrender.com/](https://lms-frontend-tv3g.onrender.com/)

---

## 📚 Technical Documentation Suite

For in-depth explanations of specific domains, refer to the documents in the [docs/](lms/docs) folder:

| Document | Purpose |
|----------|---------|
| 🌐 [product_overview.md](./docs/product_overview.md) | High-level system overview, tech stack, and user roles |
| 🛠️ [installation.md](./docs/installation.md) | Quickstart guide for setting up and running locally |
| 📡 [api_reference.md](./docs/backend/api_reference.md) | REST API endpoints, routing tables, and request/response payloads |
| 💾 [data_model.md](./docs/backend/data_model.md) | Mongoose collection structures, indexes, and relationships |
| 🔑 [auth_flow.md](./docs/backend/auth_flow.md) | Custom JWT rotated tokens, authentication logic, and refresh cycles |
| 👤 [user_guide.md](./docs/user_guide.md) | Multi-role user guides and functional workflows |
| ☁️ [deployment.md](./docs/backend/deployment.md) | Cloud build instructions for Render, Vercel, and Atlas |
| ⚠️ [error_handling.md](./docs/backend/error_handling.md) | Global error handling standards and status codes |
| 🧩 [components.md](./docs/frontend/components.md) | Frontend layout, shell structure, and key UI components |
| 🚦 [routing.md](./docs/frontend/routing.md) | React Router v6 guards, routes, and layout hierarchies |
| 📦 [state.md](./docs/frontend/state.md) | Frontend state management, Redux slices, and context logic |
| ✨ [features.md](./features.md) | Detailed capability lists for students, teachers, and admins |

---

## 🛠️ Technology Stack

- **Frontend Client:** React 19 (Vite compilation), Redux Toolkit (global state), Axios client (token interceptors), Tailwind CSS v4, and Ant Design component interfaces.
- **Backend API Server:** Node.js, Express.js (v5), and Mongoose ODM.
- **Database Tier:** MongoDB Atlas (NoSQL cloud hosting).
- **Integrations:** Cloudinary CDN (signed media uploads), Brevo Node SDK (transactional email alerts), and `pdfkit` (completion certificate generator).
- **Security:** Hashed rotating JWT access + refresh tokens, bcryptjs, Helmet headers, CORS filters, and Express rate-limiters.

---

## 📂 Project Structure

```
lms-workspace/
├── lms-backend/                    # Node.js + Express API Server
│   ├── config/                     # Configuration definitions
│   ├── connections/                # MongoDB connections
│   ├── controllers/                # Request parsing & responses
│   ├── middleware/                 # Auth & tenant scope validations
│   ├── models/                     # Mongoose database schemas
│   ├── routes/                     # REST API routers
│   ├── services/                   # Business logic layers (Quizzes, Brevo)
│   ├── validations/                # Joi/express-validator schemas
│   └── app.js                      # Server entry point
│
├── lms-frontend/                   # React 19 Client SPA
│   ├── src/
│   │   ├── app/                    # Redux store configuration
│   │   ├── components/             # Reusable common UI widgets
│   │   ├── features/               # Role-specific dashboard layouts
│   │   ├── routes/                 # Nested SPA route tables
│   │   ├── services/               # Axios API calling modules
│   │   └── main.jsx                # Vite loader entry point
│
└── docs/                           # Markdown documentation suite
```

---

## ⚡ Quick Start Cheat Sheet

For complete local parameters, review the [Installation Guide](./docs/installation.md).

### 1. Database & Backend API Setup
```bash
cd lms-backend
npm install

# Seed default workspace settings, mock tenants, and role accounts
npm run seed

# Run the API server locally on port 5001
npm run dev
```

### 2. Frontend Client Setup
```bash
cd ../lms-frontend
npm install

# Run Vite dev server locally on port 5173
npm run dev

# Or build and test the production preview server:
npm run build && npm start
```

---

## 👥 Roles & Access Scopes

- **Super Admin:** Platform-wide oversight. Creates organization workspaces, resets passwords, and monitors platform metrics.
- **Tenant Admin:** Organization workspace operations. Invites/invokes teachers & students, manages catalog publishing, and monitors organization audit logs.
- **Teacher:** Content author. Builds course curriculums, uploads lectures, creates quizzes, grades attempts, and posts course announcements.
- **Student:** Learner. Enrolls in courses, streams lecture videos, attempts quizzes, and downloads completion certificates.
