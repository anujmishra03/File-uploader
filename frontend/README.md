# Vaultly — Secure File Management Frontend

A React + Vite + Tailwind CSS v3 frontend for the existing **File Upload Service** REST API. This application is standalone and makes all requests to the deployed backend; it contains no mock APIs and no backend credentials.

## Setup

```bash
npm install
cp .env.example .env.local   # already provided with the deployed API URL
npm run dev
```

Environment variable:

```env
VITE_API_BASE_URL=https://file-uploader-3kkz.onrender.com
```

Production build:

```bash
npm run build
npm run preview
```

## Stack

- React 18 + Vite 5
- Tailwind CSS v3
- React Router v6
- Axios (centralized client with auth and error interceptors)
- Context API for authentication state and toast notifications

## Structure

| Folder | Purpose |
|---|---|
| `src/api/` | Axios client, auth API, file API (including authenticated blob download) |
| `src/context/` | `AuthContext`, `ToastContext` |
| `src/hooks/` | `useFiles` (list/filter/pagination), `useFileActions` (download/delete/details) |
| `src/components/ui/` | Reusable buttons, inputs, modals, skeletons, states, pagination |
| `src/components/layout/` | App shell, sidebar, auth layout |
| `src/components/files/` | Dropzone, table, grid, toolbar, details modal, action dialogs |
| `src/pages/` | Landing, Login, Register, Dashboard, Upload, My Files, Profile, 404 |
| `src/routes/` | `ProtectedRoute`, `PublicRoute` |
| `src/constants/` | Endpoints, allowed formats, size limit, sort/filter options |
| `src/utils/` | Formatting, client-side pre-validation, JWT expiry decode |

## Backend integration notes

- Registration (`POST /api/auth/register`) does not return a token; the UI redirects to Login afterwards to stay within the 5-request / 15-minute auth rate limit.
- Login (`POST /api/auth/login`) returns `{ token, user }`, stored locally for session persistence. Sign out clears the local token (the API has no logout/revocation endpoint).
- Uploads use `POST /api/upload` with `multipart/form-data` field `file`, `Authorization: Bearer <token>`, PNG/JPG/JPEG/PDF only, max 5 MB. The backend's binary signature validation remains authoritative.
- File listing uses `GET /api/upload` with `page`, `limit` (1–50), `search`, `format`, `sort`, and derives counters from `totalFiles`.
- Download calls `GET /api/upload/download/:id` with the Bearer header, follows the 302 to Cloudinary, and saves the blob under `originalName`. If the browser blocks the cross-origin fetch, a toast offers an honest "Open file in new tab" fallback.
- Delete calls `DELETE /api/upload/:id` after an explicit confirmation dialog.
- The API has no profile update, password change, `/me`, storage quota, or bulk-delete endpoints; those features are intentionally not simulated.
- Both auth (5 / 15 min) and file endpoints (10 / 15 min) are rate limited per IP, so the frontend avoids polling and debounces search.
