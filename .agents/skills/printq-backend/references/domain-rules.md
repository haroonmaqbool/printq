# Backend domain rules

## Models

### PriceSetting

Maintain one effective row, conventionally primary key 1, containing positive decimal PKR values for black-and-white per page, color per page, staple per copy, and spiral per copy, plus `updated_at`. Use `Decimal`, never floating-point currency.

### Handout

Fields: uploader, uppercase course code, title, private PDF, total pages from `pypdf`, and creation time. Course codes follow a letters-dash-numbers shape such as `CS-301`. Refuse deletion while pending, printing, or ready orders still reference the handout. Historical collected orders may retain a nullable `SET_NULL` relationship.

### Order

Fields include student, nullable private file, nullable handout, total pages, inclusive page range, copies, color, double-sided, binding (`none`, `staple`, `spiral`), future need-by time, stored decimal price, daily token, status (`pending`, `printing`, `ready`, `collected`), cash payment flag, printing start, ready time, and creation/update timestamps.

Use constraints/serializer validation where they protect durable invariants, but keep user-friendly errors in serializers. Ownership and server-controlled fields are read-only in public serializers.

### Notification

Fields include user, optional order, message, read flag, and creation time. Query only by recipient. Notify students when printing starts or an order is ready. Notify shop staff of new orders.

## Price and token

Use:

```text
pages = page_to - page_from + 1
rate = color_per_page if color else bw_per_page
binding_cost = staple_price, spiral_price, or zero
price = pages * copies * rate + binding_cost * copies
```

Ignore any price sent by the client. Recalculate on editable order changes. Existing orders retain their stored price when settings change.

The token is one more than the maximum existing token on the current `Asia/Karachi` calendar day, with 1 as the starting value. Keep any future uniqueness constraint scoped to the local day and account for concurrency if changing this allocation.

## Lifecycle and queue

- Creation: `pending`, `is_paid = false`.
- Student mutation: owner only, while pending. The file or handout cannot change on edit. Delete the owned uploaded file when deleting the order and preserve shared handout files.
- Shop transitions: only the next state. Set `printing_started_at` on printing and `ready_at` on ready. Mark a cash order paid on collected.
- Queue: pending or printing orders, ordered by need-by then creation time.
- Batches: pending orders grouped by handout with order count and total copies.

## Notifications

Create notifications from the service or action that commits the triggering state. Notify the student when printing starts and when ready. Notify each shop user when a new order is created. Avoid duplicates when a transition is retried.

## Ready-time prediction

Implement plain least-squares regression over completed orders with both printing and ready timestamps:

- `x = selected_pages * copies`
- `y = elapsed printing minutes`
- `b = sum((x-x_mean)*(y-y_mean)) / sum((x-x_mean)^2)`
- `a = y_mean - b*x_mean`
- prediction is `a + b*x`, clamped to at least one minute.

With fewer than five samples or no variation in `x`, use `1 + 0.05*x` minutes. Estimate an order's ready time by adding predicted durations for eligible work ahead in the queue and the order itself. Keep this output computed/read-only; do not store a promise that becomes stale.
