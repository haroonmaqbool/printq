# PrintQ

Skip the line at the campus print shop.

Before exams the photocopy shop at FCCU always has a long line, and half the class is printing the same lab manual. With PrintQ you upload your PDF from your phone, pick how you want it printed, and get a token number. The shop prints it, you get a notification, and you walk in and collect it.

Live: https://printq-fccu.netlify.app

Final project for CSCS342 Web Application Development by:
- [Haroon Maqbool](https://github.com/haroonmaqbool) (271047778)
- [Muhammad Bin Saleem](https://github.com/mbscodes) (271048371)

Built with React, Django REST Framework and SQLite.

## What it does

**Students**
- Sign up with their roll number and verify their email
- Upload a PDF, choose pages, copies, colour, double sided and binding, and see the price before ordering
- Edit or cancel an order while it is still pending
- Find class handouts by course code (e.g. CS-301) instead of uploading the same file again
- See an estimated ready time and get notified when the order is ready

**Print shop**
- A queue sorted by when each student needs their prints
- Move orders from pending to printing, ready and collected
- Change prices
- See orders and revenue for the last 7 days

Payment is cash at pickup.

## Course requirements

| Requirement | Where it is |
| --- | --- |
| Login / Register | `accounts` app, `LoginPage.jsx`, `RegisterPage.jsx` |
| CRUD | Orders: create, view, edit, cancel |
| API integration | React calls the Django API with `fetch` |
| Database | SQLite through Django models |
| Form validation | Frontend forms and DRF serializers |
| Routing | React Router |
| Error handling | Error messages on every form and page |
| Responsive design | Works on phones, tablets and desktops |
| Email verification | Link sent after sign up |
| Charts | Shop stats page |
| Notifications | Bell icon, checks for updates every 5 seconds |
| File upload | PDF orders and handouts |
| AI/ML | Ready time predicted with linear regression on past orders |

## Run it locally

You need Python 3.12+ and Node.js 20+. Use two terminals.

Backend:

```
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

Frontend:

```
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. On Mac/Linux use `source venv/bin/activate` and `cp` instead of `copy`.

Verification emails are printed in the backend terminal unless you add a Gmail address and app password to `backend/.env`.

## Demo logins

After `seed_demo`:

| Who | Username | Password |
| --- | --- | --- |
| Student | `271042113`, or our own roll numbers `271047778` and `271048371` | `student` |
| Print shop | `sblock`, `sinclair` or `cafestore` | `admin` |
| Admin | `admin` | `admin` |

Each shop only sees its own orders. The admin sees all of them and can open Django admin at `/admin/`.

## Folders

```
backend/
  config/          settings and main urls
  accounts/        sign up, email verification, login
  orders/          orders, pricing, PDF page count, ready time
  handouts/        class handouts
  shop/            queue, order status, prices, stats
  notifications/   notifications
frontend/src/
  app/             routes and the signed-in layout
  features/        one folder per feature (auth, orders, handouts, shop, ...)
  shared/          API client, forms, buttons and styles used everywhere
```

## API

Everything is under `/api/`. After login, send `Authorization: Token <token>` with each request.

```
auth/register/                 POST
auth/verify/<uid>/<token>/     GET
auth/resend-verification/      POST
auth/login/                    POST
auth/logout/                   POST
auth/me/                       GET

orders/                        GET, POST
orders/<id>/                   GET, PUT, DELETE
orders/<id>/file/              GET
orders/quote/                  POST
orders/check-pdf/              POST

handouts/?course=CS-301        GET, POST
handouts/<id>/                 DELETE
handouts/<id>/file/            GET

notifications/?unread=true     GET
notifications/<id>/read/       PATCH

shop/queue/                    GET
shop/orders/<id>/status/       PATCH
shop/prices/                   GET, PUT
shop/stats/                    GET
```

## Screenshots

**Landing page**

![Landing page](screenshots/01-landing.jpg)

**Sign in**

![Sign in](screenshots/02-login.jpg)

**Create a student account**

![Create a student account](screenshots/03-register.jpg)

**My Orders (student)**

![My Orders (student)](screenshots/04-my-orders.jpg)

**New print order with live price**

![New print order with live price](screenshots/05-new-order.jpg)

**Order details and pickup token**

![Order details and pickup token](screenshots/06-order-details.jpg)

**Class handouts**

![Class handouts](screenshots/07-handouts.jpg)

**Notifications**

![Notifications](screenshots/08-notifications.jpg)

**Print shop queue**

![Print shop queue](screenshots/09-shop-queue.jpg)

**Print prices**

![Print prices](screenshots/10-shop-prices.jpg)

**Shop statistics**

![Shop statistics](screenshots/11-shop-statistics.jpg)

**Admin: totals for every shop**

![Admin: totals for every shop](screenshots/12-admin-statistics.jpg)

**Phone: My Orders**

![Phone: My Orders](screenshots/13-phone-my-orders.jpg)

**Phone: print shop queue**

![Phone: print shop queue](screenshots/14-phone-shop-queue.jpg)
