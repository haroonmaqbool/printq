# Frontend API integration

All API paths are under the base URL from `VITE_API_URL`, normally `http://localhost:8000/api` in development.

## Fetch helper contract

Keep one helper responsible for base URL joining, token headers, JSON serialization, `FormData`, response parsing, and normalized errors. Do not set `Content-Type` for `FormData`. Accept successful empty responses. Parse DRF field-error objects without discarding useful field names.

Distinguish:

- `400`: validation or invalid transition; preserve field details.
- `401`: token missing/expired; clear local auth and redirect to login.
- `403`: authenticated but wrong role/ownership; show a forbidden outcome.
- `404`: missing or inaccessible resource.
- `5xx`: server unavailable; explain how to retry.
- Network failure: show that the server cannot be reached and retain recoverable form input.

Avoid logging tokens, passwords, or uploaded document contents.

## Endpoint map

### Authentication

- `POST /auth/register/`
- `GET /auth/verify/<uid>/<token>/`
- `POST /auth/resend-verification/`
- `POST /auth/login/`
- `POST /auth/logout/`
- `GET /auth/me/`

Store only the token and the minimum current-user data needed for routing. Rehydrate identity with `/auth/me/` on startup; do not trust a stored `is_staff` flag as fresh authorization.

### Orders

- `GET|POST /orders/`
- `GET|PUT|DELETE /orders/<id>/`
- `GET /orders/<id>/file/`
- `POST /orders/quote/`
- `POST /orders/check-pdf/` accepts multipart `file` for students and returns `total_pages` before ordering.

Use a Blob download flow for authenticated files. For quotes, discard stale responses when inputs change while a request is in flight. After create/edit/status actions, replace local records with the API response or refetch.

### Handouts

- `GET /handouts/?course=CS-301`
- `POST /handouts/`
- `GET /handouts/<id>/file/`
- `DELETE /handouts/<id>/`

Normalize course codes to uppercase for display/search convenience, but keep server validation authoritative. Surface blocked deletion when active orders still depend on a handout.

### Notifications and shop

- `GET /notifications/?unread=true`
- `PATCH /notifications/<id>/read/`
- `GET /shop/queue/`
- `GET /shop/batches/`
- `PATCH /shop/orders/<id>/status/`
- `GET|PUT /shop/prices/`
- `GET /shop/stats/`

Use a five-second interval for notifications and queue refresh. Start it only when authenticated and relevant, abort or ignore stale calls during unmount, prevent overlapping polls, and refresh immediately when the view becomes active. Announce genuinely new notifications without repeatedly announcing the same records.
