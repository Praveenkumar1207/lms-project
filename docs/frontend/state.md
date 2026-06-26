# State Management

Redux Toolkit + React Redux. The store is configured in `src/store/store.js`.

---

## Store Structure

```javascript
{
  auth: authState   // The only slice. Everything else is local component state or server state via service calls.
}
```

The app does not use any additional global slices. Server data (courses, users, enrolments, etc.) is fetched inside components using `useEffect` + service functions and held in local `useState`. There is no caching layer beyond what React re-renders provide.

---

## Auth Slice

**File:** `src/features/auth/authSlice.js`

### State Shape

```javascript
{
  user: null | {
    id: string,
    name: string,
    email: string,
    role: 'superadmin' | 'tenantadmin' | 'teacher' | 'student',
    tenantId: string | null,
    tenantName: string | null,
    avatarUrl: string
  },
  accessToken: null | string,   // initialised from localStorage via getStoredAccessToken()
  status: 'idle' | 'loading' | 'succeeded' | 'failed',
  error: null | string
}
```

`user` starts as `null`. `accessToken` is pre-populated from `localStorage` on page load — if a token is stored from a previous session, the slice initialises with it. `App.jsx` then calls `GET /auth/me` if `accessToken` is set but `user` is null, re-hydrating the user object directly (not via the 401 refresh interceptor).

### Actions

| Action | Payload | Effect |
|--------|---------|--------|
| `setCredentials` | `{ user?, accessToken?, refreshToken }` | Merges provided fields into state; also sets `status = 'succeeded'`, `error = null`, and calls `setStoredTokens()` to persist both tokens to `localStorage` |
| `setAuthStatus` | `'idle' \| 'loading' \| 'succeeded' \| 'failed'` | Sets `status` |
| `setAuthError` | `string \| null` | Sets `status = 'failed'` AND `error` |
| `clearCredentials` | — | Sets `user` and `accessToken` to `null`, resets status/error, calls `clearStoredTokens()` |

### Usage Pattern

```javascript
import { useDispatch, useSelector } from 'react-redux'
import { setCredentials, clearCredentials } from '../features/auth/authSlice'

// Read
const { user, accessToken } = useSelector(state => state.auth)

// Write (login)
dispatch(setCredentials({ user, accessToken, refreshToken }))

// Logout
dispatch(clearCredentials())
```

---

## Axios Instance & Token Wiring

**File:** `src/services/api.js`

The Axios instance is the bridge between the Redux auth slice and the API:

```
Request interceptor:
  reads accessToken from localStorage → sets Authorization: Bearer header

Response interceptor (401):
  1. reads refreshToken from localStorage
  2. calls POST /auth/refresh
  3. writes new accessToken + refreshToken directly to localStorage
  4. dispatches setCredentials with new user, accessToken, and refreshToken
  5. retries the original request
  6. if refresh also fails → removes tokens from localStorage,
     dispatches clearCredentials,
     then calls window.location.href = '/login' (hard redirect)
```

The Redux store reference is injected at app startup via `setAuthStore(store, { setCredentials, clearCredentials })`. This allows the Axios interceptor to dispatch actions without creating a circular import.

---

## Local State Conventions

Components that own their own data follow this pattern:

```javascript
const [data, setData] = useState([])
const [loading, setLoading] = useState(false)
const [error, setError] = useState(null)

useEffect(() => {
  setLoading(true)
  courseService.getCourses()
    .then(res => setData(res.data.data))
    .catch(err => setError(err.message))
    .finally(() => setLoading(false))
}, [])
```

There are no React Query, SWR, or other third-party data-fetching libraries in use. For complex data-fetching flows, feature-specific custom hooks in `src/hooks/` (e.g. `useCourseBuilder`, `useQuizBuilder`, `useLessonEditor`) encapsulate `useEffect`/`useState` fetch logic. Simpler components fetch inline. Refetches are triggered by changing a local `refresh` counter or remounting the component.

---

## localStorage Keys

| Key | Content | Written by | Read by |
|-----|---------|-----------|---------|
| `accessToken` | JWT string | `setStoredTokens()`, Axios 401 handler | Axios request interceptor, `authSlice` initialState |
| `refreshToken` | JWT string | `setStoredTokens()`, Axios 401 handler | Axios 401 interceptor |

Both keys are cleared by `clearStoredTokens()` which is called inside `clearCredentials`.

On page load, `authSlice` reads `accessToken` from `localStorage` via `getStoredAccessToken()`. If `accessToken` is present but `user` is null, `App.jsx` (on mount) calls `GET /auth/me` directly to re-populate `user`. Only after that resolves does the router render role-specific routes.

---

## Data Flow Summary

```
User action (click, form submit)
  │
  ▼
Service function (e.g. courseService.createCourse)
  │
  ▼
Axios instance
  │   ← request interceptor attaches Bearer token
  ▼
Backend API
  │
  ▼
Axios instance
  │   ← 401? response interceptor refreshes token & retries
  ▼
Service function returns data
  │
  ▼
Component setState / dispatch(setCredentials)
  │
  ▼
React re-render
```

---

## Configuration & Environment Variables

**File:** `src/config/index.js`

All frontend environment variables are centralized and loaded in `src/config/index.js` to avoid direct calls to `import.meta.env` across different files in the codebase.

The configuration object shape:
```javascript
export const env = {
  API_URL: import.meta.env.VITE_API_URL || '',
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  GOOGLE_CLIENT_ID: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
};
```

Other components, services, and constants (like `src/services/api.js` and `src/constants/api.js`) must import `env` from `src/config/index.js` directly:
```javascript
import {env} from '../config/index.js';
```

