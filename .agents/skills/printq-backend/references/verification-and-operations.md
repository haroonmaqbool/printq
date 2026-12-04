# Backend verification and operations

## Required settings

- `TIME_ZONE = "Asia/Karachi"`, `USE_TZ = True`.
- SQLite database for the course deployment.
- `FRONTEND_URL` drives the exact allowed CORS origin.
- DRF TokenAuthentication and authenticated default permission.
- private `MEDIA_ROOT`; do not expose it as a public production route.
- environment keys: `DJANGO_SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, `FRONTEND_URL`, and email credentials.
- Console email backend is acceptable in local development; SMTP credentials remain external for demo/deployment.

Run deployment checks with `DEBUG=False`, explicit allowed hosts, and a non-default secret. Verify persistent SQLite and media storage and outbound SMTP when deployment is in scope.

## Migrations and admin

Create a migration for every model/constraint change and inspect it before applying. Run `makemigrations --check` in verification. Register domain models in Django admin with useful list/search fields, but do not use admin exposure as a substitute for API permissions.

## Demo data

The `seed_demo` command should be repeatable or fail clearly without corrupting data. It creates a shop account, three verified students, price settings, two handouts, roughly twenty historical collected orders with realistic timestamps, and several pending queue/batch examples. Do not commit real credentials or sensitive PDFs.

Because `auto_now_add` ignores creation-time values, set historical timestamps with a deliberate post-create update. Seed both varied `pages * copies` values for regression and paid revenue across the seven-day chart window. Document demo logins in the project README only if they are non-production fixtures.

## Test matrix

### Accounts

Registration forces student role; uniqueness/password validation; verification valid/expired/already used; resend non-enumeration; inactive login rejected; login token created; logout revoked; `/me` correct.

### Orders and handouts

Price math including inclusive ranges, copies, color, and each binding; historical price stability; token local-day reset; valid/invalid PDFs; one-source invariant; range/copies/future need-by; owner/staff access; edit/delete state restrictions; file cleanup; private downloads; active handout deletion block.

### Queue and lifecycle

Ordering by need-by then creation time, forward-only status, timestamps, cash collection paid state, batch grouping, notification recipients and duplicate prevention.

### Prediction

Test regression coefficients with known samples, fallback under five or equal-x samples, one-minute clamp, and cumulative queue estimate.

### Stats and failures

Seven local days, zero-filled dates, paid-only revenue, decimal serialization, staff-only access, malformed input, missing files, and JSON responses with `DEBUG=False`.

## Commands

From `backend/`, use the environment's Python executable:

```text
python manage.py makemigrations --check
python manage.py migrate
python manage.py check
python manage.py test
```

When deployment settings exist, also run `python manage.py check --deploy` with production-like environment values. Run only present project tooling; do not add a formatter/test framework solely for appearances. Report the exact checks run, failures, and any environmental limitation.
