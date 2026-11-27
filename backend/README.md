# Irrigate Porous Website and API

## Local setup

1. Install Node.js 20+ and MongoDB Community Server, then start MongoDB.
2. In `backend/`, copy `.env.example` to `.env`.
3. Generate two different secrets and replace the example values:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
   ```

4. In `backend/`, run `npm install` once, then `npm run dev`.
5. In another terminal, enter `frontend/`, run `npm install` once and `npm run dev`.
6. Open the URL Vite prints (usually `http://localhost:5173`).

Create an administrator:

```powershell
cd backend
npm run create-admin -- "Admin Name" "admin@example.com" "Use-A-Unique-Password-12+" "Super Admin"
```

Admin login: `http://localhost:5173/admin/login`

The frontend API base URL is configured with `frontend/.env` using `VITE_API_BASE_URL`; it defaults to `http://localhost:5000/api/v1`.

## API

- `GET /api/v1/health` reports API and MongoDB availability.
- `POST /api/v1/enquiries` validates and stores website enquiries in MongoDB.
- `GET /api/v1/enquiries?page=1&limit=25` returns a paginated enquiry list for authenticated Admin/Super Admin accounts.
- `POST /api/v1/subscribers` validates and stores newsletter subscriptions.
- `GET /api/v1/products` and `GET /api/v1/products/:slug` return published products.
- `GET /api/v1/auth/me`, `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, and `POST /api/v1/auth/logout` manage administrator sessions.

The API uses an explicit CORS origin allowlist, request-size limits, endpoint rate limits, secure HTTP headers, strict input whitelisting, and HttpOnly/SameSite administrator cookies. In production, set `NODE_ENV=production`, use HTTPS origins in `CLIENT_URL`, and keep the database and JWT secrets private. Never commit `.env`.

Run backend validation tests with `npm test` from `backend/`.
