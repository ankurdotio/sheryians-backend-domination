# Express Authentication API

An authentication-only Express and TypeScript API backed by MongoDB.

## Run locally

Requires Node.js 20.19+ and MongoDB. Start MongoDB, then run:

```sh
npm ci
cp .env.example .env
```

In `.env`, set `MONGODB_URI` for your instance and fill in `ACCESS_TOKEN_SECRET` and
`REFRESH_TOKEN_SECRET` with two independently generated values. Run
`openssl rand -hex 32` separately for each. Do not commit `.env`.

```sh
npm run dev
# Or compile and run:
npm run build
npm start
```

To run the integration tests, point `TEST_MONGODB_URI` at a test MongoDB instance.
The tests create and drop a uniquely named database.

```sh
TEST_MONGODB_URI=mongodb://127.0.0.1:27017 npm test
```

For a Vite frontend, proxy the API and use relative URLs such as `/api/v1/auth/login`:

```ts
// vite.config.ts
import { defineConfig } from "vite";

export default defineConfig({
  server: {
    proxy: { "/api": "http://localhost:3000" },
  },
});
```

## Authentication endpoints

All paths start with `/api/v1/auth`. Send JSON for registration and login.

| Method and path | Example request | Response |
| --- | --- | --- |
| `POST /register` | `{"name":"Sam Lee","email":"sam@example.com","password":"example1password"}` | `201` session, message `Registration successful` |
| `POST /login` | `{"email":"sam@example.com","password":"example1password"}` | `200` session, message `Login successful` |
| `POST /refresh` | No body; send `Cookie: refreshToken=<refresh JWT>` | `200` session with a rotated cookie, message `Session refreshed` |
| `POST /logout` | No body; send `Cookie: refreshToken=<refresh JWT>` | `200` `{"success":true,"message":"Logout successful","data":{}}` |
| `GET /me` | `Authorization: Bearer <access JWT>` | `200` `{"success":true,"message":"Profile retrieved","data":{"user":{"id":"...","name":"Sam Lee","email":"sam@example.com"}}}` |

Example session response:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": "...", "name": "Sam Lee", "email": "sam@example.com" },
    "accessToken": "<access JWT>"
  }
}
```

Example validation error (`422`):

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [{ "field": "email", "message": "Enter a valid email address" }]
}
```

Incorrect, unknown, and malformed login credentials all return `401` with
`"message":"Invalid credentials"` and `"errors":[]`. Non-production error
responses may include a `stack` field.

Access tokens expire after 15 minutes. The seven-day refresh JWT is sent only in
an HTTP-only, `SameSite=Strict` cookie, scoped to `/api/v1/auth`. Production
sets `Secure`, so serve the API over HTTPS. Browsers send the cookie on eligible
same-origin requests; frontend JavaScript does not read it.

Bearer authentication does not query MongoDB. `/me` returns the public profile
from the signed access token, so it reflects the profile at token issuance.
If an older access token lacks the profile claims, refresh it or log in again.

Refresh tokens are stored only in the HTTP-only cookie, never in the user model
or another server-side store. Refresh verifies the JWT and checks that its user
still exists before issuing a new pair. Login and refresh do not invalidate
previous refresh tokens, so replay protection and single-session enforcement are
not available. Logout clears the browser cookie but does not revoke tokens:
previously issued refresh and access JWTs remain valid until their own expiry.
Discard the access token client-side on logout.
