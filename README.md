# Local BFSY backend — Request manager

This backend accompanies the request assignment; students implement the frontend and the backend is not assessed as their work. Requires Node.js 20 or newer and npm, but no Docker or database server.

## Start and reset

In this directory run `npm run setup` and then `npm start`. The setup installs locked dependencies from the public npm registry. The service runs at `http://127.0.0.1:3003`; Swagger UI is at `/api-docs/` and OpenAPI at `/openapi.json`. Start the frontend in a second terminal. Stop with Ctrl+C. If the port is occupied, stop the other service or set `PORT` and update the frontend URL. Run one server instance. `npm test` checks this backend; it does not replace student frontend tests.

Fixtures in `data/requests.json` contain fictional records. Changes persist to `data/runtime/requests.json` and survive restart; sessions are held in memory and do not. To reset, stop the server and delete only this backend's runtime file; do not modify source data or password hashes.

## Accounts and authentication

`alice` and `bob` are editors; `viewer` has read-only access. All use the exercise password `demo-pass`. `POST /auth/login` accepts JSON `{username,password}` and returns `{token,expiresAt,user}`. `GET /auth/me` returns verified identity and role. `POST /auth/logout`, without a body, returns 204 and revokes the session. The opaque bearer token is not JWT; the session lasts 15 minutes. Send `Authorization: Bearer TOKEN` on protected requests. Missing, expired or revoked tokens return 401 `UNAUTHENTICATED`.

Editors can modify only their own records. The viewer can read their own seeded records but cannot write. The server enforces roles and ownership, rejects client-supplied `ownerId`, and returns the same 404 `NOT_FOUND` for foreign and nonexistent records. A 403 `FORBIDDEN` must not log the user out.

## API contract

The request DTO is `{id,title,description,status}`; the server determines ownership and does not return `ownerId` in this DTO.

| Operation | Behavior |
|---|---|
| `GET /requests` | 200, array of own requests. |
| `POST /requests` | Editor: `title` required, `description` and `status` optional; 201 and created record. Defaults: empty description, `open` status. |
| `GET /requests/{id}` | 200 own record; otherwise indistinguishable 404. |
| `PATCH /requests/{id}` | Editor and owner: nonempty partial change to `title`, `description` or `status`; 200 updated record. |
| `DELETE /requests/{id}` | Editor and owner, no body; 204; later detail returns 404. |

Title is 1–120 characters with at least one non-whitespace character; description 0–1000; status `open` or `closed`. Unexpected attributes or query parameters return 400 `INVALID_INPUT`. IDs have 1–64 letters, digits or hyphens. Body endpoints require `application/json` (otherwise 415 `UNSUPPORTED_MEDIA_TYPE`); body limit is 4 KiB. Errors are `{errorCode}`; validation errors can include `details` with path, code and message, without passwords or tokens. A malformed login is 400; correct shape with wrong credentials is 401 `INVALID_CREDENTIALS`.

The backend retains `/exports` operations for compatibility; these are outside this workshop and need not be used. The supplied OpenAPI describes both sets. See the code and OpenAPI for full operation details. Do not send real secrets or modify backend permissions for the exercise.
