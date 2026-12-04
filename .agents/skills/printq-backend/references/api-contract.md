# Backend API contract

All endpoints are rooted at `/api/`. Token-authenticated requests use `Authorization: Token <token>`. Public exceptions are registration, verification, resend verification, and login.

## Authentication

| Method and path | Access | Contract |
|---|---|---|
| `POST /auth/register/` | Public | Validate unique username/email and password; create inactive non-staff student; attempt verification email. |
| `GET /auth/verify/<uid>/<token>/` | Public | Activate a valid inactive account; return a stable result for already-active and invalid/expired links. |
| `POST /auth/resend-verification/` | Public | Return the same outward response whether the email exists; send only when appropriate. |
| `POST /auth/login/` | Public | Reject inactive users with a verification-specific message; return DRF token for valid active users. |
| `POST /auth/logout/` | Authenticated | Delete/revoke the current token idempotently. |
| `GET /auth/me/` | Authenticated | Return minimum identity including `is_staff`. |

Email delivery failure during registration must not crash or roll back an otherwise valid account; return a response that enables resend.

## Orders

| Method and path | Access | Contract |
|---|---|---|
| `GET /orders/` | Authenticated | Student gets own orders; shop may get all according to the view contract. |
| `POST /orders/` | Student | Create from one upload or handout, calculate pages/price/token, and notify shops. |
| `GET /orders/<id>/` | Owner or shop | Include computed `estimated_ready_at`; conceal inaccessible records appropriately. |
| `PUT /orders/<id>/` | Owner student | Pending only; keep the file or handout unchanged and recalculate price. |
| `DELETE /orders/<id>/` | Owner student | Pending only; delete owned uploaded file safely. |
| `GET /orders/<id>/file/` | Owner or shop | Stream the order upload or selected handout with safe content headers. |
| `POST /orders/quote/` | Authenticated | Validate quote inputs and return a server calculation without creating an order. |
| `POST /orders/check-pdf/` | Student | Accept multipart `file`, reuse PDF validation, return `total_pages`, and persist nothing. |

Use serializers that make ownership, price, token, paid state, timestamps, and prediction read-only. Avoid mass-assignment from `request.data`.

## Handouts

| Method and path | Access | Contract |
|---|---|---|
| `GET /handouts/?course=CS-301` | Authenticated | Search normalized course codes without exposing private file URLs. |
| `POST /handouts/` | Student | Validate and parse one PDF; set uploader from request. |
| `GET /handouts/<id>/file/` | Authenticated | Authorized streaming download. |
| `DELETE /handouts/<id>/` | Uploader | Refuse while active orders depend on it; remove the file only after successful deletion. |

## Notifications and shop

| Method and path | Access | Contract |
|---|---|---|
| `GET /notifications/?unread=true` | Authenticated | Recipient's notifications only, newest first. |
| `PATCH /notifications/<id>/read/` | Recipient | Mark one notification read idempotently. |
| `GET /shop/queue/` | Shop | Printable pending/printing orders sorted by need-by then created. |
| `GET /shop/batches/` | Shop | Order counts and total copies for pending handout orders. |
| `PATCH /shop/orders/<id>/status/` | Shop | Accept the next legal transition. Collection records cash payment. |
| `GET /shop/prices/` | Authenticated | Current effective prices. |
| `PUT /shop/prices/` | Shop | Replace validated positive settings. |
| `GET /shop/stats/` | Shop | Last seven local calendar days of order count and paid revenue, including zero days. |

Return consistent JSON errors. Use 400 for invalid data or transitions, 401 for unauthenticated requests, 403 for forbidden roles, and 404 for absent or inaccessible objects as appropriate.
