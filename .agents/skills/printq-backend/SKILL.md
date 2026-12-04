---
name: printq-backend
description: Build, change, or review the PrintQ Django REST backend, including authentication, orders, PDF handling, handouts, queueing, notifications, prediction, permissions, migrations, seed data, testing, and deployment settings. Use for backend work in this repository.
---

# PrintQ FCCU backend

Implement a small, explainable Django REST API whose server-side rules protect student documents, pricing, payment state, and shop workflow.

## Establish context

Inspect `backend/`, migrations, settings, URLs, models, serializers, views, tests, and any repository `PROJECT.md` before editing. Reconcile the current implementation with this skill's intended product contract. Preserve valid existing behavior; surface material contradictions rather than silently changing public API behavior.

Use `README.md`, Django settings and URLconf, migrations, and serializers for the current release. The original `PROJECT.md`, available in Git history, provides historical course and product context. Follow the mounted app split of `accounts`, `orders`, `handouts`, `shop`, and `notifications`. Verify each slice’s routes and role/validation behavior before handing it to the frontend.

The stack is Django, Django REST Framework, SQLite, `django-cors-headers`, `pypdf`, and `python-dotenv`. Do not add Celery, Channels, websockets, an ML library, Docker, or another data/service layer. Prefer readable Django/DRF code that can be explained in a course viva.

## Implementation approach

1. Map the request to models, authorization, validation, business rules, side effects, API representation, and failure behavior.
2. Put price, token, queue, and prediction calculations in small plain functions. Keep serializers/views responsible for orchestration, validation, and permissions rather than duplicating domain logic.
3. Use database transactions when one action updates multiple durable records or creates dependent notifications/payment state.
4. Treat the authenticated user and server records as authoritative. Never accept client-supplied ownership, price, paid state, token, timestamps, or status transitions at face value.
5. Add migrations for schema changes; never rewrite applied migration history casually.
6. Test authorization boundaries and invalid transitions as seriously as happy paths.

## Non-negotiable invariants

- Registration creates students only and starts them inactive until email verification. Shop users come from administration and are identified by `is_staff`.
- Students can query only their own orders and notifications. Shop-only endpoints require staff permission. Object lookup must not leak another student's records.
- Uploaded PDFs are private and downloaded through authorized API views, not public media URLs.
- An order uses either its own PDF or one handout, never both or neither.
- Price is calculated on create/edit from the current price settings and stored on the order. Later price changes do not alter historical orders.
- New orders are `pending` and unpaid. Students may edit/delete only their own pending orders.
- Status advances only `pending -> printing -> ready -> collected`. The release uses cash at pickup, and collecting an order marks it paid.
- Queue order is `need_by`, then `created_at`; only printable pending/printing orders belong in it.
- File parsing and email failures return controlled API responses without exposing secrets or stack traces.

## Read the relevant reference

- For models, calculations, lifecycle, queueing, notifications, and prediction, read [references/domain-rules.md](references/domain-rules.md).
- For endpoint behavior and authorization, read [references/api-contract.md](references/api-contract.md).
- For validation, security, private files, and failure handling, read [references/security-and-validation.md](references/security-and-validation.md).
- For migrations, settings, demo data, tests, and deployment readiness, read [references/verification-and-operations.md](references/verification-and-operations.md).

## Completion gate

Backend work is complete only when migrations are coherent, Django system checks pass, affected tests cover success and denied/invalid cases, secrets remain external, private files remain protected, and API behavior is compatible with the frontend contract. Report any checks not run and why.
