# PrintQ

Our final project for CSCS342 Web Application Development.

Group members:
- [Haroon Maqbool](https://github.com/haroonmaqbool) (271047778)
- [Muhammad Bin Saleem](https://github.com/mbscodes) (271048371)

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

You need Python 3.12 or newer and Node.js 20 or newer. Run the backend and frontend in separate terminals.

Backend:

```
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py runserver
```

On Mac/Linux use `source venv/bin/activate` and `cp` instead of `copy`.

Frontend:

```
cd frontend
npm ci
npm run dev
```

The backend runs on http://localhost:8000 and the frontend on http://localhost:5173.

While testing, the verification email is printed in the backend terminal. To send real emails put a Gmail address and app password in `backend/.env`.

## Pricing and live order updates

Black-and-white printing defaults to PKR 10 per page per copy. Colour and binding have separate rates. Staff can change rates under **Prices**. Saved orders keep their stored total until the student edits the order.

| Action | What the other screen shows |
| --- | --- |
| A student places, edits, or cancels a pending order | The shop queue refreshes. New orders also create a staff notification. |
| Staff start printing or mark an order ready | The student’s order list and details refresh, and the notification bell receives an update. Ready orders leave the active shop queue and appear under **Ready for pickup**. |
| Staff record collection | The student sees the order move into history and its cash payment marked paid. |
| Staff change a price | An open order form refreshes its server quote, and future orders use the new rate. |

Active order, queue, notification, and quote screens check Django again about every five seconds. Polling pauses in hidden tabs and refreshes when users return to them.

## Local accounts

- Students can register in the frontend and use the verification link printed in the Django terminal.
- To try the print shop locally, run `python manage.py createsuperuser` from `backend` and sign in to the frontend with that account.

## Demo data

Run `python manage.py seed_demo` from `backend` (on an empty database) to fill the app with a week of data: 12 students, 8 class handouts, about 70 past orders for the charts and the ready time prediction, and a live queue for today.

- Print shops: `sblock`, `sinclair`, `cafestore` / `shop12345` (each shop only sees the orders collected from it)
- Admin: `admin` / `admin12345` (sees every shop, and Django admin at `/admin/`)
- Students log in with their roll number: `271042113`, `271038826`, `261103254` and others / `student123`
- Orders are picked up from one of the campus print shops: S Block, Sinclair or Cafe Store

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

### Frontend structure

- [App and workspace](frontend/src/app) contain routing and the signed-in shell.
- [Features](frontend/src/features) own their screens, components, hooks, and styles. Start here when changing accounts, the landing page, orders, handouts, notifications, or the print shop.
- [Shared code](frontend/src/shared) contains the API client, session, reusable UI, hooks, and theme. Assets stay in [assets](frontend/src/assets).
- From the frontend directory, run `npm test` for API and formatting checks and `npm run build` for the production build.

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
orders/check-pdf/              POST (student, multipart file; returns total_pages)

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
