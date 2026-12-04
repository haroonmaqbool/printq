# PrintQ

Our final project for CSCS342 Web Application Development.

Group members:
- Haroon Maqbool (271047778)
- Muhammad Bin Saleem (271048371)

PrintQ is an ordering system for the photocopy shop on campus. Before exams there is always a long line at the shop, and half the class is usually printing the same lab manual. With PrintQ a student uploads their PDF (or picks a handout someone in their class already uploaded), picks the pages, copies, colour and binding, and gets a token number. The shop gets a queue sorted by when each student needs their prints, and the student gets a notification when the order is ready to collect.

Built with React, Django REST Framework and SQLite.

## What it does

- Register and login, with email verification before the first login
- Upload a PDF, choose a page range, copies, colour, double sided and binding, and see the price
- Edit or delete an order while it is still pending
- Shared class handouts that can be searched by course code (e.g. CS-301)
- Shop queue sorted by need-by time, with handout orders grouped into batches
- Shop moves each order from pending to printing, ready and collected
- Notifications for students and the shop
- Shop can change the prices and see orders and revenue for the last 7 days
- Estimated ready time for each order, using linear regression on how long past orders took
- Payment is cash at pickup for now, online payment is coming soon

## How to run

You need Python 3.12 or newer and Node.js.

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

On Mac/Linux use `source venv/bin/activate` and `cp` instead of `copy`.

Frontend:

```
cd frontend
npm install
npm run dev
```

The backend runs on http://localhost:8000 and the frontend on http://localhost:5173.

While testing, the verification email is printed in the backend terminal. To send real emails put a Gmail address and app password in `backend/.env`.

## Demo accounts

`seed_demo` adds some demo data so the queue and charts aren't empty.

- Shop: `shop` / `shop12345` (can also log in to /admin)
- Students: `ali`, `sara`, `ahmed` / `student123`

## Folders

```
backend/
  config/          settings and urls
  accounts/        register, email verification, login
  orders/          orders, price, PDF check, ready time prediction
  handouts/        class handouts
  shop/            queue, status, prices, stats
  notifications/   notifications
frontend/          React app
```

## API

Everything is under `/api/`. After logging in, send `Authorization: Token <your token>` with each request.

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

handouts/?course=CS-301        GET, POST
handouts/<id>/                 DELETE
handouts/<id>/file/            GET

notifications/?unread=true     GET
notifications/<id>/read/       PATCH

shop/queue/                    GET
shop/batches/                  GET
shop/orders/<id>/status/       PATCH
shop/prices/                   GET, PUT
shop/stats/                    GET
```

## Screenshots

Will be added once the frontend is done.
