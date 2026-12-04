# PrintQ

A web app for the campus photocopy shop. Students upload a PDF (or pick a class handout), choose pages, copies, colour and binding, see the price and get a token number. The shop sees a queue sorted by when students need their prints and updates each order until it is collected.

**Course:** CSCS342 Web Application Development

**Group members**
- Haroon Maqbool (271047778)
- Muhammad Bin Saleem (271048371)

## Tech stack

- Frontend: React, CSS3, Fetch API, React Router
- Backend: Django, Django REST Framework
- Database: SQLite
- Version control: Git and GitHub

## Features

| Course requirement | In PrintQ |
|---|---|
| Authentication | Register, login, logout with token authentication. Student and shop roles |
| CRUD | Orders (create, view, edit, delete), handouts, shop prices, notifications |
| API integration | React talks to the Django REST API |
| Database | SQLite through Django models |
| Form validation | Checked in React and again in the serializers |
| Navigation routing | React Router with student-only and shop-only pages |
| Error handling | Clear error messages for every failed request |
| Responsive design | Works on phone, tablet and laptop |
| Email verification | New accounts must click the emailed link before logging in |
| File uploading | PDF upload with type, size and page count checks |
| Charts | Orders and revenue for the last 7 days on the shop stats page |
| Notifications | Students are told when their order is printing and ready, the shop is told about new orders |
| AI/ML | Predicts when an order will be ready using linear regression on past orders |
| Payment | Cash at pickup. Online payment is coming soon |

## Project structure

```
backend/
  config/          settings and main urls
  accounts/        register, email verification, login, logout
  orders/          orders, PDF check, price, token, ready time prediction
  handouts/        shared class handouts
  shop/            queue, batches, status changes, prices, stats, demo data
  notifications/   notifications for students and the shop
frontend/
  src/             React app
```

## Running the backend

```
cd backend
python -m venv venv
venv\Scripts\activate            (Windows)
source venv/bin/activate         (Mac / Linux)
pip install -r requirements.txt
copy .env.example .env           (Windows, or: cp .env.example .env)
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

The API runs at http://localhost:8000/api/. Verification emails are printed in the terminal unless Gmail details are set in `.env`.

### Demo logins (after `seed_demo`)

| Role | Username | Password |
|---|---|---|
| Shop | shop | shop12345 |
| Student | ali, sara, ahmed | student123 |

The shop account can also open the Django admin at http://localhost:8000/admin/.

## Running the frontend

```
cd frontend
npm install
npm run dev
```

Opens at http://localhost:5173.

## API endpoints

All endpoints are under `/api/`. After login send the header `Authorization: Token <token>`.

| Method | Endpoint | Who |
|---|---|---|
| POST | `auth/register/` | Anyone |
| GET | `auth/verify/<uid>/<token>/` | Anyone |
| POST | `auth/resend-verification/` | Anyone |
| POST | `auth/login/` | Anyone |
| POST | `auth/logout/` | Logged in |
| GET | `auth/me/` | Logged in |
| GET, POST | `orders/` | Student (shop sees all) |
| GET, PUT, DELETE | `orders/<id>/` | Owner (edit and delete only while pending) |
| GET | `orders/<id>/file/` | Owner or shop |
| POST | `orders/quote/` | Logged in |
| GET, POST | `handouts/?course=CS-301` | Logged in |
| DELETE | `handouts/<id>/` | Uploader |
| GET | `handouts/<id>/file/` | Logged in |
| GET | `notifications/?unread=true` | Logged in |
| PATCH | `notifications/<id>/read/` | Owner |
| GET | `shop/queue/` | Shop |
| GET | `shop/batches/` | Shop |
| PATCH | `shop/orders/<id>/status/` | Shop |
| GET, PUT | `shop/prices/` | Anyone reads, shop edits |
| GET | `shop/stats/` | Shop |

## Screenshots

Coming with the frontend.
