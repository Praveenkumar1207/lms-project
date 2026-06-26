# LMS Platform Backend

This is the backend service for the production-grade **Multi-Tenant Learning Management Platform (LMS)**. Built with **Node.js** and **Express.js**, it powers organizations (tenants), courses, assessments, progress tracking, auditing, and certification.

---

## 🚀 Tech Stack

*   **Runtime**: Node.js
*   **Web Framework**: Express.js
*   **Database**: MongoDB Atlas with Mongoose ODM
*   **Authentication**: JSON Web Token (JWT) — Access Tokens (15 min) + Refresh Tokens (7 days, rotated)
*   **Media Storage**: Cloudinary (video upload, adaptive streaming, image storage)
*   **Logging**: Centralized Winston Logger (logging to console and local files under `logs/`)
*   **Validation**: `express-validator` middleware

---

## 📂 Project Structure

The project follows a clean **Controller-Service-Model** architectural separation:

```text
lms-backend/
├── config/             # Config variables loader (dotenv)
├── connections/        # Database and Cloudinary client initializations
├── controllers/        # Request handling and response dispatching (Max 50-100 lines)
├── middleware/         # Auth verification, RBAC, tenant isolation, validation, and error middleware
├── models/             # Mongoose Schemas (Tenant, User, Course, Enrolment, etc.)
├── routes/             # Express routes grouped by resource (under v1Router)
├── services/           # core business logic (auth, certificates, enrolments)
├── utils/              # Helper utilities (PDF generation, slug generation, logger)
├── validations/        # Route schemas using express-validator
├── logs/               # Output error and combined winston logs (gitignored)
├── app.js              # Express app bootstrap and startup logic
└── seed.js             # Sandbox database seeding script
```

---

## 🔧 Installation & Setup

1.  Navigate to the backend directory:
    ```bash
    cd lms-backend
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Configure your environment variables. Create a `.env` file in the root of the backend directory using the provided `.env.example`:
    ```ini
    PORT=5000
    NODE_ENV=development
    MONGODB_URI=mongodb+srv://your_username:your_password@cluster.mongodb.net/database
    JWT_ACCESS_SECRET=your_jwt_access_secret_key
    JWT_REFRESH_SECRET=your_jwt_refresh_secret_key
    JWT_ACCESS_EXPIRES_IN=15m
    JWT_REFRESH_EXPIRES_IN=7d
    CLOUDINARY_CLOUD_NAME=your_cloud_name
    CLOUDINARY_API_KEY=your_api_key
    CLOUDINARY_API_SECRET=your_api_secret
    FRONTEND_URL=http://localhost:5173
    GOOGLE_CLIENT_ID=your_google_client_id
    BREVO_API_KEY=your_brevo_api_key
    BREVO_SENDER_EMAIL=no-reply@yourlms.com
    BREVO_SENDER_NAME="LMS Platform"
    ```

---

## ⚙️ Available Scripts

*   **Start Development Server** (Uses nodemon with hot-reloading):
    ```bash
    npm run dev
    ```
*   **Start Production Server**:
    ```bash
    npm start
    ```
*   **Clear and Seed Database**:
    Purges all collections and inserts a default Super Admin (`admin@platform.com` / `admin@123`):
    ```bash
    npm run seed
    ```
*   **Lint Checks**:
    ```bash
    npm run lint
    ```
*   **Lint Autofix**:
    ```bash
    npm run lint:fix
    ```

---

## 🔒 Security & Architecture Rules

1.  **Multi-Tenant Isolation**: Every tenant resource contains a `tenantId`. Non-superadmin queries are scoped strictly to the requester's `tenantId`. Tenant isolation is enforced automatically via `requireTenantScopeMiddleware.js`.
2.  **Centralized Error Handling**: Uncaught runtime errors are forwarded to `middleware/errorMiddleware.js`. Services throw custom `ApiError` instances.
3.  **Password Safety**: Passwords are automatically hashed with `bcryptjs` (10 rounds) using Mongoose pre-save hooks.
4.  **Logging**: `logger.info`, `logger.warn`, and `logger.error` are utilized throughout the codebase. Log dumps are written to `logs/combined.log` and `logs/error.log`.
