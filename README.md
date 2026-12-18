# Record Versions – Frontend (React + Vite)

Frontend for the Version-Controlled Record Management System (FSD-43).

## Run locally

```bash
npm install
cp .env.example .env     # set VITE_API_URL to your backend URL
npm run dev              # http://localhost:5173
```

The backend must be running (default `http://localhost:3000`). Its CORS config currently allows
only `http://localhost:5173`; add your deployed frontend URL there before deploying.

Build for production: `npm run build` (output in `dist/`).
On Vercel/Netlify set `VITE_API_URL` to the live backend URL and add an SPA rewrite to `index.html`.

## Frontend routes

| Route | Access | Backend calls |
|---|---|---|
| `/login` | public | `POST /login` |
| `/register` | public | `POST /register` |
| `/editor` | EDITOR | `GET /records`, `GET /users` |
| `/editor/records/new` | EDITOR | `GET /users`, `POST /records` |
| `/editor/records/:id` | EDITOR | `GET /records`, `GET /records/:id/versions`, `PUT /records/:id` |
| `/editor/requests` | EDITOR | `GET /profile-change-requests`, `PATCH /profile-change-requests/:id` |
| `/viewer` | VIEWER | `GET /records` |
| `/viewer/records/:id` | VIEWER | `GET /records`, `GET /records/:id/versions` |
| `/viewer/profile` | VIEWER | `GET /profile`, `GET/POST /profile-change-requests` |

## Versioning behaviour in the UI

- Versions come from `GET /records/:id/versions` (ascending) and are displayed newest first.
- Only the highest version number is marked **Latest · editable**; all others show **Read-only** and have no edit controls.
- Saving sends `PUT /records/:id`, creating version N+1. The page then reloads from the database.
- Only the record's creator sees the edit form (the backend enforces this too).
- The JWT is stored in `localStorage`, decoded client-side only to read `userId` and `role`, and sent as a `Bearer` token.
