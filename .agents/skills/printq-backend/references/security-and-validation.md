# Security and validation

## Authorization boundaries

- Default DRF authentication is TokenAuthentication and default permission is authenticated.
- Explicitly opt public auth endpoints out of the default permission; do not make whole routers public.
- Filter student querysets by `request.user` before object lookup. Add staff branches deliberately.
- Set `student`, `uploaded_by`, and notification recipient from server context, never request payloads.
- Require `is_staff` for queue, batches, status, price mutation, and stats.
- Registration always forces non-staff/non-superuser values.

## Input validation

### Accounts

Username and email are required and unique; normalize email consistently. Require a valid email and password of at least eight characters, including confirmation agreement. Resend responses must not reveal account existence.

### PDFs and handouts

Limit uploads to 10 MB before expensive parsing. Do not trust extension or declared MIME type: rewind/open with `pypdf`, reject encrypted/unreadable/zero-page documents with a controlled 400, and close resources. Generate storage names safely; never use a user path directly. Handout titles are required and at most 100 characters; course code matches letters-dash-numbers and is stored uppercase.

### Orders and prices

Require exactly one of file or handout at creation. Enforce `1 <= page_from <= page_to <= total_pages`, copies 1-50, a future need-by time, and the allowed binding and status values. All price settings must be positive decimals.

Cross-field and state-dependent rules belong in serializer/service validation where they can return useful errors. Add database constraints for invariants that remain meaningful under all write paths.

## Private file delivery

Do not expose `MEDIA_URL` publicly in production or serialize raw file URLs. Resolve authorization first, then stream with `FileResponse`, a safe basename, `Content-Type: application/pdf`, and an attachment disposition. Handle a missing file as a controlled 404. Avoid loading a whole PDF into memory.

Delete files only after confirming ownership/state and a successful durable delete. Use transaction callbacks or carefully ordered cleanup so a rolled-back database action does not orphan references. Shared handout files are not deleted with orders.

## Secrets and external failures

Keep Django and email secrets in `.env` and commit only `.env.example`. Avoid logging Authorization headers or verification tokens.

Catch email transport failures without revealing credentials. With `DEBUG=False`, API clients must receive JSON rather than Django debug pages.

## Common abuse cases to test

- Student requests another student's order, file, notification, edit, or delete.
- Non-staff invokes queue, stats, price mutation, or status transition.
- Client submits price, paid flag, token, owner, timestamps, or skips a status.
- Uploaded extension says PDF but contents are invalid, oversized, empty, encrypted, or truncated.
- Resend endpoint is used to enumerate email addresses.
- Handout deletion races with creation of an active order.
