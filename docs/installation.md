# Installation Guide

This guide provides step-by-step instructions for setting up the backend API and frontend client applications locally.

---

## 1. Repository Links

The source code is split into two repositories:

*   **Backend Repository:** [https://gitlab.com/praveenkumarviswanadhapalli-group/lms-backend.git](https://gitlab.com/praveenkumarviswanadhapalli-group/lms-backend.git)
*   **Frontend Repository:** [https://gitlab.com/praveenkumarviswanadhapalli-group/lms-frontend.git](https://gitlab.com/praveenkumarviswanadhapalli-group/lms-frontend.git)

---

## 2. Prerequisites

Ensure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/) (v18 or higher recommended)
*   [MongoDB](https://www.mongodb.com/try/download/community) (running locally or a MongoDB Atlas connection URI)
*   [Git](https://git-scm.com/)

---

## 3. Backend Setup

### Step 3.1: Clone the Backend Repository
Clone the backend repository and navigate into the project directory:
```bash
git clone https://gitlab.com/praveenkumarviswanadhapalli-group/lms-backend.git
cd lms-backend
```

### Step 3.2: Install Dependencies
Install all package dependencies:
```bash
npm install
```

### Step 3.3: Environment Variables Setup
Create a `.env` file in the root of the `lms-backend` directory based on the `.env.example` template:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/lms

# JWT configuration keys (use strong secret strings)
JWT_ACCESS_SECRET=your_super_secret_access_key
JWT_REFRESH_SECRET=your_super_secret_refresh_key
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Cloudinary credentials (for course thumbnails/lectures)
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# CORS config (where the frontend client resides)
FRONTEND_URL=http://localhost:5173

# Google OAuth Client ID (for Google Sign-In verification)
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com

# Brevo transactional email configuration
BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=no-reply@lms.com
BREVO_SENDER_NAME=LMS Platform
```

### Step 3.4: Run the Backend Server
Start the backend server in development mode (which utilizes `nodemon` to watch for file changes):
```bash
npm run dev
```
The backend API server should now be running locally at `http://localhost:5000`.

---

## 4. Frontend Setup

### Step 4.1: Clone the Frontend Repository
Clone the frontend repository and navigate into the project directory:
```bash
git clone https://gitlab.com/praveenkumarviswanadhapalli-group/lms-frontend.git
cd lms-frontend
```

### Step 4.2: Install Dependencies
Install all package dependencies:
```bash
npm install
```

### Step 4.3: Environment Variables Setup
Create a `.env` file in the root of the `lms-frontend` directory based on the `.env.example` template:
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```

### Step 4.4: Run the Frontend Client
Start the Vite development server:
```bash
npm run dev
```
The application should now be accessible in your web browser at `http://localhost:5173`.

---

## 5. Verification

1. **Verify Backend Connection:** Open your browser and navigate to `http://localhost:5000/`. You should receive a JSON response confirming the server is online:
   ```json
   {
     "ok": true,
     "message": "Multi-Tenant LMS API is active"
   }
   ```
2. **Verify Frontend Interface:** Navigate to `http://localhost:5173/` and verify that the landing page loads successfully. You can register a new tenant or login if the database is seeded/populated.
