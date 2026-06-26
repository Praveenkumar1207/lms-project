# Environment & Deployment

---

## Live Environments

| Environment | URL |
|------------|-----|
| Backend API | https://lms-backend-y3cy.onrender.com/api/v1 |
| Frontend | https://lms-frontend-tv3g.onrender.com |
| Database | MongoDB Atlas (cloud) |
| Media / CDN | Cloudinary |
| Email | Brevo (transactional SMTP) |


## Environment Variables

Create a `.env` file in `lms-backend/` based on this template.

### Server

| Variable | Example | Notes |
|----------|---------|-------|
| `PORT` | `5000` | HTTP port Express listens on |
| `NODE_ENV` | `development` | `development` or `production` |

### Database

| Variable | Example |
|----------|---------|
| `MONGODB_URI` | `mongodb://localhost:27017/lms` |

For production use a MongoDB Atlas connection string with a database user, e.g.:
`mongodb+srv://<user>:<pass>@cluster.mongodb.net/lms?retryWrites=true&w=majority`

### JWT

| Variable | Example | Notes |
|----------|---------|-------|
| `JWT_ACCESS_SECRET` | long random string | Used to sign 15-minute access tokens |
| `JWT_REFRESH_SECRET` | different long random string | Used to sign 7-day refresh tokens |
| `JWT_ACCESS_EXPIRES_IN` | `15m` | Parsed by jsonwebtoken |
| `JWT_REFRESH_EXPIRES_IN` | `7d` | Parsed by jsonwebtoken |

### Cloudinary

| Variable | Notes |
|----------|-------|
| `CLOUDINARY_CLOUD_NAME` | From Cloudinary dashboard |
| `CLOUDINARY_API_KEY` | From Cloudinary dashboard |
| `CLOUDINARY_API_SECRET` | From Cloudinary dashboard |

Videos are uploaded to the `lms/videos` folder. Images go to `lms/images`. Signed uploads are used so the client never sees the API secret.

### CORS

| Variable | Example | Notes |
|----------|---------|-------|
| `FRONTEND_URL` | `https://lms-frontend-tv3g.onrender.com` | Set `*` in dev to allow any origin |

### Google OAuth

| Variable | Notes |
|----------|-------|
| `GOOGLE_CLIENT_ID` | Web client ID from Google Cloud Console |

### Email (Brevo)

| Variable | Example |
|----------|---------|
| `BREVO_API_KEY` | `xkeysib-...` |
| `BREVO_SENDER_EMAIL` | `no-reply@lms.com` |
| `BREVO_SENDER_NAME` | `LMS Platform` |

---

## Running Locally

```bash
# 1. Clone the repository
git clone <repo-url>
cd lms-backend

# 2. Install dependencies
npm install

# 3. Copy and fill in environment variables
cp .env.example .env
# Edit .env with your values

# 4. Start the server (development with nodemon)
npm run dev

# 5. The API is now available at http://localhost:5000/api/v1
```

Health check:
```bash
curl http://localhost:5000/api/v1/
# → {"ok":true,"message":"Multi-Tenant LMS API is active"}
```

---

## NPM Scripts

| Script | Command | Notes |
|--------|---------|-------|
| `npm run dev` | `nodemon app.js` | Auto-restart on file changes |
| `npm start` | `node app.js` | Production start |
| `npm run seed` | `node seed.js` | Seed default tenants, roles, and sample data |
| `npm run lint` | `eslint` | Run ESLint |
| `npm run lint:fix` | `eslint --fix` | Run ESLint and auto-fix |

---

## Render Deployment (Backend)

Render is the current production host. Key settings:

| Setting | Value |
|---------|-------|
| Build command | `npm install` |
| Start command | `npm start` |
| Node version | 18+ |
| Health check path | `/api/v1/` |

All environment variables above must be set in Render's **Environment** tab. The Render service URL (`https://lms-backend-y3cy.onrender.com`) is what the frontend's `VITE_API_BASE_URL` points to.

---

## Frontend Environment Variable

The frontend only needs one env var pointed at the backend:

```
VITE_API_BASE_URL=https://lms-backend-y3cy.onrender.com/api/v1
```

For local development:
```
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

---

## MongoDB Atlas Setup

1. Create a free cluster on MongoDB Atlas.
2. Create a database user with read/write access.
3. Whitelist the Render server IP (or use `0.0.0.0/0` for simplicity during development).
4. Copy the connection string into `MONGODB_URI`.

Indexes are created automatically by Mongoose on startup (`autoIndex: true` in dev; set to `false` in production if you pre-create them for performance).

---

## Cloudinary Setup

1. Create a free Cloudinary account.
2. Copy Cloud Name, API Key, and API Secret from the dashboard.
3. Videos uploaded via `/media/video` are stored under `lms/videos`.
4. Thumbnail images are stored under `lms/images`.
5. Signed upload credentials are returned by `POST /media/sign` so the browser can upload directly to Cloudinary without routing through the backend.

---

## Logs

Access and error logs are written to `logs/` via Morgan (HTTP) and a custom Winston logger. In production on Render these appear in the service's log stream.
