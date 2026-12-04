# PrintQ: Project Spec

Repo: https://github.com/haroonmaqbool/printq
Course: Web Application Development (final project)
Team: Haroon Maqbool, Muhammad

## 0. In one paragraph

PrintQ is a web app for the campus photocopy shop. A student uploads a PDF (or picks a class handout someone already uploaded), chooses pages, copies, colour and binding, sees the price, pays online or chooses cash, and gets a token number. The shopkeeper sees a queue sorted by when students need their prints, prints them, and marks them ready. The student gets a notification and an estimated ready time, and only walks to the shop when the order is ready. Built with React + Django REST Framework + SQLite, exactly as the course requires.

## 1. The problem and what makes PrintQ different

Students wait in long lines at the campus photocopy shop, especially before exams. Often the whole class is printing the same lab manual, one by one.

What makes PrintQ different from a normal "ordering system":

1. **Shared class handouts.** One student (usually the CR) uploads a lab manual once with a course code (e.g. `CS-301`). Classmates search the code and tap "Order my copy". The shop sees them grouped as a batch, e.g. "CS-301 Lab Manual: 23 copies", and prints them in one go.
2. **Need-by time.** Students say when they need the prints (e.g. before a 10:00 class). The queue is sorted by need-by time, not first come first served.
3. **Page range.** Print only pages 5 to 12, not the whole 80-page PDF. The price updates immediately.
4. **Predicted ready time.** The app learns from past orders how long printing takes and tells the student roughly when the order will be ready.

## 2. Users and how they use the app

There are two kinds of users.

- **Student**: anyone who registers through the app.
- **Shop**: a Django user with `is_staff = True`, created with `python manage.py createsuperuser` or from the Django admin. The register page only creates students, so nobody can sign up as the shop.

### Student journey
1. Registers, gets a verification email, clicks the link, logs in.
2. Goes to New Order, uploads a PDF or picks a handout by course code.
3. Picks page range, copies, colour, double-sided, binding and need-by time. The price updates live.
4. Chooses "Cash at pickup" or "Pay online". Online goes to Stripe's test checkout and back.
5. Gets a token number. My Orders shows status, paid/unpaid and estimated ready time.
6. Gets a notification when the shop starts printing and when it is ready.
7. Collects the prints and shows the token.

### Shop journey
1. Logs in and sees the queue, sorted by need-by time, with paid/unpaid badges.
2. Sees handout batches ("CS-301 Lab Manual: 23 copies").
3. Gets a notification when a new order comes in.
4. Downloads the file, prints it, and moves the order: printing, then ready, then collected.
5. Edits prices and views charts of orders and revenue per day.

## 3. Team and work split

The course says all members must contribute equally. Work is split by feature, not frontend/backend, so each person builds both the Django and the React side of their features and can explain both in the viva.

| Haroon | Muhammad |
|---|---|
| Project setup (Django, React, CORS, `.env`) | Shop queue, status updates, batch view |
| Register, login, logout, protected routes | Handouts: upload, search, "Order my copy" |
| Email verification | Notifications (bell, polling, created on events) |
| Orders: upload, page count, price, quote, My Orders | Charts (stats endpoint and CSS bar charts) |
| Payment (Stripe checkout, success and cancel pages) | AI/ML ready-time prediction |
| Deployment | Responsive CSS pass across all pages |

Shared: seed data, README, screenshots, testing each other's features.

Rules:
- Each person works on their own branch and merges through a pull request, so GitHub shows both people's commits.
- Both of us must be able to explain the whole project, not only our own part.

## 4. Tech stack (exactly what the PDF lists)

- Frontend: React JS, CSS3, Fetch API, React Router
- Backend: Django, Django REST Framework
- Database: SQLite
- Version control: Git and GitHub

Only these extra Python packages, each needed for a listed requirement:
- `django-cors-headers`: lets React call the API (API integration)
- `pypdf`: reads the page count and checks the file is a real PDF (file uploading)
- `stripe`: online payment in test mode (payment integration)
- `python-dotenv`: loads secrets from `.env`
- `requests`: only if we switch from Stripe to Safepay (Safepay has no official Python package, so we call its API directly)

Nothing else: no Tailwind, Bootstrap, Axios, Redux, chart libraries, ML libraries, Channels or Celery. React is created with Vite.

Our own code only. The PDF prohibits copying from online repositories, so no cloned templates or boilerplates. Official docs are fine as reference.

## 5. Requirements checklist (every line of the PDF)

### Mandatory features (8 of 8)

| PDF requirement | How PrintQ does it | Where |
|---|---|---|
| User Authentication (Login/Register) | Register, login, logout with DRF token auth; student and shop roles | `accounts/`, `/login`, `/register` |
| Responsive Design | Mobile-first CSS3 with flexbox, grid, media queries (breakpoints at 600px and 1000px); tables become cards on phones; tested at phone, tablet and laptop widths | `frontend/src/*.css` |
| CRUD Operations | Orders: create, read, update, delete. Handouts: create, read, delete. Prices: read, update. Notifications: read, update (mark read) | `orders/views.py` |
| API Integration | React calls the DRF REST API through one `fetch` helper | `frontend/src/api.js` |
| Database Connectivity | SQLite through Django models and migrations | `orders/models.py` |
| Form Validation | Every form checked in React (messages under each field) and again in DRF serializers | Section 8 |
| Navigation Routing | React Router with public, student-only and shop-only routes, plus 404 | `App.jsx` |
| Error Handling | Field errors, API error messages, network error message, loading and empty states, 401 sends user to login, 403 page for wrong role, 404 page, payment cancel page | `api.js`, pages |

### Optional features (6 of 6)

| PDF optional feature | How PrintQ does it |
|---|---|
| Email Verification | New accounts are inactive until the emailed link is clicked; login is blocked until then; resend option |
| Payment Integration | Stripe Checkout in test mode (Safepay sandbox as backup), verified on the server; cash at pickup as the other option |
| Charts & Graphs | Shop stats page: orders per day and revenue per day for the last 7 days (CSS bar charts) |
| Real-time Notifications | Bell with unread count, refreshed every 5 seconds; students notified on status changes, shop notified on new orders |
| File Uploading | PDF upload for orders and handouts, with type, size and page checks |
| AI/ML Features | Linear regression (least squares) on past orders predicts each order's ready time |

### Other PDF points

| PDF point | How we meet it |
|---|---|
| Max 2 members, equal contribution | 2 members, feature split in section 3, both visible in Git history |
| No copying from online repositories | Own code only (section 4) |
| "Design, develop, and deploy" | Deployment step in section 15 |
| Version control: Git & GitHub | Repo above, branches and pull requests |
| Submission: GitHub link, screenshots, member names | Section 18 |

## 6. Data models

`accounts` uses Django's built-in `User`. Everything else is in the `orders` app. All models are also registered in Django admin.

### PriceSetting (only one row, pk = 1)
- `bw_per_page`, `color_per_page`: decimal (PKR)
- `staple_price`, `spiral_price`: decimal (PKR)
- `updated_at`: datetime

### Handout
- `uploaded_by`: FK User
- `course_code`: char, saved in uppercase (e.g. `CS-301`)
- `title`: char
- `file`: FileField (`handouts/`)
- `total_pages`: int (read with pypdf on upload)
- `created_at`: datetime

### Order
- `student`: FK User
- `file`: FileField (`orders/`), nullable
- `handout`: FK Handout, nullable, `on_delete=SET_NULL` (the delete endpoint refuses to delete a handout that still has pending, printing or ready orders, so old collected orders don't block deletion forever)
- `total_pages`: int
- `page_from`, `page_to`: int
- `copies`: int
- `color`: bool
- `double_sided`: bool
- `binding`: choice: `none`, `staple`, `spiral`
- `need_by`: datetime
- `price`: decimal (always calculated on the server)
- `token`: int
- `status`: choice: `pending`, `printing`, `ready`, `collected`
- `payment_method`: choice: `cash`, `online`
- `is_paid`: bool
- `payment_ref`: char, nullable (Stripe session id)
- `printing_started_at`, `ready_at`: datetime, nullable (training data for the ML model)
- `created_at`, `updated_at`: datetime

### Notification
- `user`: FK User
- `order`: FK Order, nullable
- `message`: char (e.g. "Order #12 is ready for pickup")
- `is_read`: bool
- `created_at`: datetime

## 7. Business rules

**Price** (`orders/utils.py -> calculate_price`)
```
pages = page_to - page_from + 1
rate = color_per_page if color else bw_per_page
binding_cost = staple_price, spiral_price, or 0
price = pages * copies * rate + binding_cost * copies
```
The price is calculated on the server when the order is created or edited. The price the client sends is ignored. If the shop changes prices later, existing orders keep their price.

**Token**
Count of orders created today + 1. Restarts every day. Time zone is `Asia/Karachi`.

**Order lifecycle**
- New orders start as `pending` and unpaid.
- Student can edit (PATCH) or delete (DELETE) only their own order, only while `pending` and unpaid. Edits recalculate the price. Switching between cash and online is an edit.
- Deleting an order also deletes its uploaded file from disk.
- An order is **printable** when it is cash, or online and paid. Unpaid online orders wait on the student's side and do not appear in the shop queue.
- Shop moves orders forward only: `pending -> printing -> ready -> collected`. Anything else returns 400. `pending -> printing` is refused for an order that isn't printable.
- Moving a cash order to `collected` sets `is_paid = True`.
- `printing` sets `printing_started_at`, `ready` sets `ready_at`.

**Queue and batches**
- Queue: printable orders with status `pending` or `printing`, sorted by `need_by`, then `created_at`. The shop page refreshes the queue every 5 seconds.
- Batches: printable pending orders that have a handout, grouped by handout with a count (`values(...).annotate(Count("id"))`).

**Email verification** (Django built-ins only)
- Register creates the user with `is_active = False` and sends a link built from `urlsafe_base64_encode(user.pk)` and `default_token_generator.make_token(user)`.
- The link opens `/verify/:uid/:token` in React, which calls the verify endpoint. That endpoint checks the token and sets `is_active = True`.
- Login returns "Please verify your email first" for inactive users (custom login view).
- Resend endpoint for anyone who lost the email.
- If sending the email fails, the account is still created and the register page says "We couldn't send the email, use Resend".
- An invalid or expired link shows "This link is invalid or expired" with a resend option. Clicking a link for an already verified account shows "Already verified, you can log in".
- Development uses the console email backend (the email prints in the terminal). The demo uses Gmail SMTP with an app password from `.env`.

**Payment** (Stripe test mode, verified on the server, no webhook)
1. Student creates the order with `payment_method = online`.
2. React calls `POST /api/payments/checkout/<order_id>/`. The backend creates a Stripe Checkout Session for the order price in PKR (amount in paisa, ×100) and returns its URL. React redirects to it.
3. Stripe sends the student back to `/payment/success?session_id=...`.
4. React calls `GET /api/payments/verify/?session_id=...`. The backend asks Stripe whether the session is paid, checks it belongs to this student's order, then sets `is_paid = True` and `payment_ref`. React is never trusted to say "paid".
5. Cancel goes to `/payment/cancel` with "try again" and "switch to cash" buttons.
6. Test card: `4242 4242 4242 4242`, any future date, any CVC.
- Online payment is only offered for orders of at least `MIN_ONLINE_PAYMENT` (set in settings, e.g. Rs 200), because payment gateways reject very small amounts. Smaller orders are cash only. Check the gateway's real minimum when setting this.
- Calling verify twice for the same session is harmless (the order is already paid).
- If the gateway is unreachable, the API returns a clear "Payment service unavailable, try again or pay cash" error instead of crashing.
- A successful payment creates a notification ("Payment received for order #12").
7. Check early that a Stripe test account can be created from Pakistan. If not, use Safepay (a Pakistani gateway with a free sandbox) with the same steps: create the payment on the server, redirect the student, verify on the server. Payment is in scope either way; only the provider changes.

**Notifications** (refreshed every 5 seconds)
- Created on the server when an order changes status (sent to the student) and when a new order is placed (sent to every shop user).
- The navbar bell shows the unread count. React calls `GET /api/notifications/?unread=true` every 5 seconds and shows a small popup when a new one arrives.
- Viva answer for "is this real-time?": the app asks the server for updates every 5 seconds, so a notification shows up within 5 seconds. True push needs websockets (Django Channels), which is outside the course stack.

**AI/ML: predicted ready time** (`orders/ml.py`, plain Python)
- Training data: past orders with both `printing_started_at` and `ready_at`.
- `x` = pages × copies, `y` = minutes from printing start to ready.
- Fit `y = a + b*x` with least squares:
  `b = sum((x - x_mean)*(y - y_mean)) / sum((x - x_mean)^2)`, `a = y_mean - b*x_mean`
- Fewer than 5 training orders (or all `x` the same): use a default of 1 minute + 0.05 minutes per page.
- Any prediction below 1 minute is raised to 1 minute, so the line can never give a zero or negative time.
- Estimated ready time = now + predicted minutes for every order ahead in the queue + this order.
- Returned as `estimated_ready_at` in the order serializer and shown on My Orders.
- Seed data includes past completed orders so the model has data to learn from in the demo.

## 8. Validation rules (React and DRF both check these)

Register:
- username required and unique
- valid email, unique
- password at least 8 characters, password and confirm password match

Login:
- both fields required; wrong details show "Invalid username or password"; unverified account shows "Please verify your email first"

Resend verification:
- valid email required; the reply is the same whether or not the email exists, so it can't be used to check who has an account

Order:
- file must be a real PDF (opened with pypdf, not just the `.pdf` extension), max 10 MB
- either its own file or a handout, never both, never neither
- `1 <= page_from <= page_to <= total_pages`
- `copies` between 1 and 50
- `need_by` must be in the future
- `payment_method` must be `cash` or `online`; `online` only if the price is at least `MIN_ONLINE_PAYMENT`

Handout:
- real PDF, max 10 MB
- course code like `CS-301` (letters, dash, numbers)
- title required, max 100 characters

Prices:
- all values must be positive numbers

## 9. Security and permissions

- All endpoints except register, verify, resend and login need a token.
- Students only ever see their own orders and notifications (`get_queryset` filters by `request.user`).
- Shop-only endpoints check `is_staff` and return 403 otherwise.
- Uploaded files are not public. They are downloaded only through the API: order files by the owner or the shop, handout files by logged-in users.
- Price and paid status are set only on the server.
- Secrets (Django secret key, email password, Stripe key) live in `.env`, which is never committed. `.env.example` lists the names.
- `db.sqlite3` and `media/` are in `.gitignore`.
- Only TokenAuthentication is enabled in DRF (no session auth), so React requests don't need CSRF tokens.

### Error handling on the server
- A file that isn't a valid PDF (pypdf can't open it) returns 400 "This file could not be read as a PDF", never a crash.
- Payment gateway errors return a clear 502 message (section 7).
- Email sending errors are caught (section 7).
- Wrong role returns 403, missing or bad token returns 401, missing object returns 404, all as JSON that `api.js` turns into a message.
- `DEBUG=False` in deployment, so users never see Django error pages.

## 10. API endpoints

All under `/api/`. After login, every request sends `Authorization: Token <token>`. File uploads use `FormData`, everything else uses JSON.

### Auth
| Method | Endpoint | Who | Purpose |
|---|---|---|---|
| POST | `/api/auth/register/` | Anyone | Create inactive student account, send verification email |
| GET | `/api/auth/verify/<uid>/<token>/` | Anyone | Activate account |
| POST | `/api/auth/resend-verification/` | Anyone | Send the email again |
| POST | `/api/auth/login/` | Anyone | Returns token (verified users only) |
| POST | `/api/auth/logout/` | Logged in | Deletes token |
| GET | `/api/auth/me/` | Logged in | Current user and `is_staff` |

### Orders
| Method | Endpoint | Who | Purpose |
|---|---|---|---|
| GET | `/api/orders/` | Student / Shop | Student sees own orders, shop sees all |
| POST | `/api/orders/` | Student | Create order |
| GET | `/api/orders/<id>/` | Owner / Shop | Order detail with `estimated_ready_at` |
| PATCH | `/api/orders/<id>/` | Owner | Edit while pending and unpaid |
| DELETE | `/api/orders/<id>/` | Owner | Delete while pending and unpaid |
| GET | `/api/orders/<id>/file/` | Owner / Shop | Download the PDF (its own file, or the handout's file) |
| PATCH | `/api/orders/<id>/status/` | Shop | Move status forward |
| POST | `/api/orders/quote/` | Student | Price preview |

### Handouts
| Method | Endpoint | Who | Purpose |
|---|---|---|---|
| GET | `/api/handouts/?course=CS-301` | Logged in | Search by course code |
| POST | `/api/handouts/` | Student | Upload handout |
| GET | `/api/handouts/<id>/file/` | Logged in | Download handout |
| DELETE | `/api/handouts/<id>/` | Uploader | Delete own handout (blocked while it has pending, printing or ready orders) |

### Payments
| Method | Endpoint | Who | Purpose |
|---|---|---|---|
| POST | `/api/payments/checkout/<order_id>/` | Owner | Create Stripe Checkout Session, return URL |
| GET | `/api/payments/verify/?session_id=...` | Owner | Confirm with Stripe and mark order paid |

### Notifications
| Method | Endpoint | Who | Purpose |
|---|---|---|---|
| GET | `/api/notifications/?unread=true` | Logged in | Own notifications |
| PATCH | `/api/notifications/<id>/read/` | Owner | Mark as read |

### Shop
| Method | Endpoint | Who | Purpose |
|---|---|---|---|
| GET | `/api/shop/queue/` | Shop | Sorted queue |
| GET | `/api/shop/batches/` | Shop | Handout batches with counts |
| GET / PUT | `/api/prices/` | Anyone reads, shop edits | Price settings |
| GET | `/api/stats/` | Shop | Orders and revenue (paid orders only) per day, last 7 days |

## 11. Frontend pages (React Router)

| Route | Page | Access |
|---|---|---|
| `/login` | Login | Public |
| `/register` | Register, then "check your email" message | Public |
| `/verify/:uid/:token` | Verification result | Public |
| `/` | My Orders: token, status, paid/unpaid, estimated ready time, edit/delete while pending | Student |
| `/orders/new` | New Order: upload or pick handout, options, live price, cash or online | Student |
| `/orders/:id/edit` | Edit pending order | Student |
| `/handouts` | Search and upload handouts | Student |
| `/payment/success` | Verifies payment and shows result | Student |
| `/payment/cancel` | Payment cancelled, retry or switch to cash | Student |
| `/shop` | Queue and batches, status buttons, download file | Shop |
| `/shop/prices` | Edit prices | Shop |
| `/shop/stats` | Orders and revenue charts | Shop |
| `*` | 404 | Public |

Shared components: `Navbar` (links by role, notification bell, logout), `ProtectedRoute`, `ShopRoute`, `BarChart` (CSS bars), `FormError`, `Loader`, `EmptyState`.

`api.js`: one fetch helper that adds the token, sends JSON or FormData, turns DRF errors into readable messages, shows "Can't reach the server" on network errors, and on 401 clears the token and sends the user to `/login`.

## 12. Folder structure

```
printq/
  backend/
    manage.py
    requirements.txt
    .env.example
    config/          # settings, urls
    accounts/        # register, verify, resend, login, logout, me
    orders/          # models, serializers, views, urls, admin
                     # utils.py (price, token), ml.py (ready time)
                     # management/commands/seed_demo.py
  frontend/
    .env.example     # VITE_API_URL
    src/
      api.js
      App.jsx
      index.css
      components/
      pages/
  PROJECT.md
  README.md
  .gitignore
```

Internal names (`config`, `accounts`, `orders`, `frontend`) don't use the product name, so the repo can be renamed later without changing code.

## 13. Settings and environment

`backend/.env.example`:
```
DJANGO_SECRET_KEY=
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
FRONTEND_URL=http://localhost:5173
EMAIL_HOST_USER=
EMAIL_HOST_PASSWORD=
STRIPE_SECRET_KEY=
```

`frontend/.env.example`:
```
VITE_API_URL=http://localhost:8000/api
```

Settings to set: `TIME_ZONE = "Asia/Karachi"`, `USE_TZ = True`, CORS allowed origin = `FRONTEND_URL`, DRF default authentication = TokenAuthentication, default permission = IsAuthenticated, `MEDIA_ROOT` for uploads.

How to run locally:
```
cd backend
python -m venv venv
venv\Scripts\activate        (Windows)  or  source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver

cd frontend
npm install
npm run dev
```

## 14. Demo data (`python manage.py seed_demo`)

Creates:
- a shop account and 3 verified student accounts (logins listed in the README)
- default prices
- 2 handouts with course codes
- about 20 past collected orders with realistic print times (so the ML model and charts have data)
- a few pending orders so the queue and batches are not empty

Note: `created_at` uses `auto_now_add`, which ignores values passed at creation. The seed command sets past dates with a second `update()` call after creating each order.

## 15. Build order

| Step | What | Owner |
|---|---|---|
| 1 | Setup: Django project, apps, DRF, CORS, React app, `.gitignore`, `.env.example`, first push | Haroon |
| 2 | Auth: register, login, logout, me, React pages, `api.js`, protected routes | Haroon |
| 3 | Email verification | Haroon |
| 4 | Orders: models, PDF upload, page count, price, quote, New Order, My Orders, edit, delete | Haroon |
| 5 | Shop: queue, status updates, prices page, file download | Muhammad |
| 6 | Handouts: upload, search, "Order my copy", batches | Muhammad |
| 7 | Notifications | Muhammad |
| 8 | Payment | Haroon |
| 9 | Charts | Muhammad |
| 10 | AI/ML ready time | Muhammad |
| 11 | Seed data | Both |
| 12 | Responsive pass, error and empty states, 404 | Muhammad (CSS), both test |
| 13 | Deployment: backend on PythonAnywhere (keeps SQLite and uploads), frontend on Netlify or Vercel. Check the free plan allows outgoing requests to Stripe and Gmail. | Haroon |
| 14 | README, screenshots, final check against section 5 | Both |

Steps 1 to 6 cover every mandatory feature. Steps 7 to 10 cover the remaining optional features.

## 16. Viva prep (questions we should both be able to answer)

- How does token authentication work, and where is the token stored? (DRF creates a token at login, React keeps it in localStorage and sends it in the Authorization header.)
- Why validate in both React and Django? (React gives fast feedback, the server is the real protection because anyone can call the API directly.)
- How does a file go from React to Django? (`FormData` with fetch, DRF reads it into a FileField, pypdf reads the page count.)
- How do you stop a student seeing another student's orders? (`get_queryset` filters by `request.user`; files are served only through the API.)
- How is the price calculated, and why on the server? (Section 7; so it can't be changed from the browser.)
- How does email verification work? (Inactive user, token link, verify endpoint activates.)
- How do you know a payment really happened? (The server asks Stripe directly with the session id.)
- Are notifications real-time? (Section 7 answer.)
- Explain the ML part. (Linear regression with least squares, x = pages × copies, y = minutes.)
- What is CORS and why do you need it? (React and Django run on different ports, so the browser blocks requests unless Django allows the React origin.)
- What would you improve? (True push notifications with websockets, local payment gateway, multiple shops.)

## 17. Code style notes (for Claude Code)

- Build only what this file describes. No extra features, libraries or tooling.
- Keep it simple and readable. It has to be explained line by line in a viva.
- Prefer DRF ModelViewSets and ModelSerializers. Use small function views only where a ViewSet doesn't fit.
- Business logic (price, token, ML) in small plain functions with short comments.
- No Docker, Celery, websockets, state libraries or TypeScript.
- Plain CSS in a few files, with CSS variables for colours.
- Small, meaningful commits, one feature at a time, on feature branches.

## 18. Submission checklist

- [ ] GitHub link (both members' commits visible)
- [ ] Screenshots: register, verification email, login, new order with price, Stripe test payment, My Orders with estimated time, notification bell, handouts, shop queue and batches, prices, charts, mobile view, 404
- [ ] Group member names in the README and the submission
- [ ] Everything in section 5 ticked off
