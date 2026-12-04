# Routes and journeys

## Roles

- A student is created through registration. Registration must never offer or grant a shop role.
- A shop user is a Django user with `is_staff = true`, provisioned through administration.
- Public pages may be visited without a token. Student and shop pages must be guarded before rendering protected content.

## Route inventory

| Route | Access | Required outcome |
|---|---|---|
| `/welcome` | Public | Product introduction, optional print demo, sign-in entry. |
| `/login` | Public | Login, explain invalid credentials and unverified accounts, link to resend verification. |
| `/register` | Public | Create a student, validate fields, then show a check-email state even when delivery needs retry. |
| `/resend-verification` | Public | Request a new link with a generic result that preserves account privacy. |
| `/verify/:uid/:token` | Public | Show verifying, verified, already verified, invalid/expired, and retry/resend states. |
| `/` | Student | My Orders with token, status, paid state, estimated ready time, and eligible edit/delete actions. |
| `/orders/:id` | Owner student | Print settings, private PDF download, pickup token, and pending-only changes. |
| `/orders/new` | Student | Choose upload or handout, print options, and need-by time. Preview the quote and disclose cash at pickup. |
| `/orders/:id/edit` | Owner student | Edit a pending order without changing the file or handout. Display the recalculated server price. |
| `/handouts` | Student | Search by course code, upload a handout, order a copy, and delete an eligible owned handout. |
| `/handouts/new` | Student | Upload a course PDF and share it with classmates. |
| `/notifications` | Signed in | View notification history and mark individual items read. |
| `/shop` | Shop | Need-by-sorted printable queue, handout batches, downloads, and forward-only status actions. |
| `/shop/prices` | Shop | Read and update all positive price settings. |
| `/shop/stats` | Shop | Seven-day paid revenue and order counts using accessible CSS-based charts. |
| `*` | Public | Useful 404 with a route back into the application. |

## Student journey

On successful sign-in, send students to `/` and staff to `/shop`. Rehydrate the session before rendering protected content. Anonymous protected requests go to sign-in, and a signed-in student requesting the shop sees a forbidden state.

Registration and verification lead to login, never directly to privileged state. New Order must make the two source modes explicit: upload one PDF or choose one shared handout. Recalculate a quote after relevant inputs settle and discard stale responses.

My Orders is the recovery point after refresh or network interruption. Derive actions from current status and display the returned `is_paid` value.

## Shop journey

The queue contains `pending` or `printing` orders, ordered by `need_by`, then creation time. Make urgency legible without relying on color alone. Batch summaries group pending handout orders. Use the shop order list or another real API surface to expose ready orders for collection.

Status controls must expose only the next valid transition and prevent duplicate submissions. File download remains authenticated. A cash order becomes paid only when collected according to the server response.

## Shared components

Prefer small components with product meaning: `Navbar`, `ProtectedRoute`, `ShopRoute`, `NotificationBell`, `FormError`, `Loader`, `EmptyState`, status badge, order summary, and an accessible CSS bar chart. Extract a component when it carries repeated behavior or accessibility semantics, not merely to reduce line count.
