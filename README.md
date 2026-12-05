# PrintQ FCCU

Order your prints online and skip the queue at the FCCU print shops.

Upload a PDF or pick a class handout, choose your print settings, and select Sinclair, S Block, or Cafe Shop for pickup. You'll see the price and get a pickup token. The selected shop prints your order and sends an alert when it's ready.

**Live site:** https://printq-fccu.netlify.app

Final project for CSCS342 Web Application Development by [Haroon Maqbool](https://github.com/haroonmaqbool) (271047778) and [Muhammad Bin Saleem](https://github.com/mbscodes) (271048371).

Built with React, Django REST Framework and SQLite.

## Features

- **Students:** verify email, place, edit and cancel orders, change the pickup shop while an order is pending, and get notified when it's ready
- **Print shops:** see orders, alerts and weekly charts for their location, update order status, and set shared print prices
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
| Sinclair shopkeeper | `sinclair` | `admin` |
| S Block shopkeeper | `sblock` | `admin` |
| Cafe Shop shopkeeper | `cafestore` | `admin` |
| Admin | `admin` | `admin` |

## Screenshots

| | |
| --- | --- |
| ![Landing page](screenshots/01-landing.jpg) | ![New order with a pickup shop selected](screenshots/05-new-order.jpg) |
| ![My orders](screenshots/04-my-orders.jpg) | ![Order details](screenshots/06-order-details.jpg) |
| ![Sinclair queue](screenshots/09-shop-queue.jpg)<br>Sinclair queue | ![S Block queue](screenshots/10-s-block-queue.jpg)<br>S Block queue |
| ![Cafe Shop queue](screenshots/11-cafe-shop-queue.jpg)<br>Cafe Shop queue | ![Admin statistics](screenshots/12-admin-statistics.jpg)<br>Admin statistics |
