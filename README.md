# PrintQ FCCU

Order your prints online and skip the queue at the FCCU print shops.

Upload a PDF or pick a class handout, choose your print settings, see the price and get a pickup token. The shop prints it, you get a notification, and you collect it.

**Live site:** https://printq-fccu.netlify.app

Final project for CSCS342 Web Application Development by [Haroon Maqbool](https://github.com/haroonmaqbool) (271047778) and [Muhammad Bin Saleem](https://github.com/mbscodes) (271048371).

Built with React, Django REST Framework and SQLite.

## Features

- **Students:** sign up and verify email, place, edit and cancel orders, use class handouts, get notified when an order is ready
- **Print shops:** work through a queue sorted by need-by time, update order status, set prices, see weekly charts
- **Admin:** totals for every shop and the Django admin panel

## Run locally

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

Frontend (in a second terminal):

```
cd frontend
npm ci
npm run dev
```

Then open http://localhost:5173.

## Demo accounts

| Role | Username | Password |
| --- | --- | --- |
| Student | `271047778` or `271048371` | `student` |
| Print shop | `sblock`, `sinclair` or `cafestore` | `admin` |
| Admin | `admin` | `admin` |

## Screenshots

| | |
| --- | --- |
| ![Landing page](screenshots/01-landing.jpg) | ![New order](screenshots/05-new-order.jpg) |
| ![My orders](screenshots/04-my-orders.jpg) | ![Order details](screenshots/06-order-details.jpg) |
| ![Shop queue](screenshots/09-shop-queue.jpg) | ![Admin statistics](screenshots/12-admin-statistics.jpg) |
