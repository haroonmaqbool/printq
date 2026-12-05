# PrintQ FCCU

An online ordering system for the print shops at Forman Christian College.

Before exams the campus print shops have long queues, and many students wait to print the same lab manual. With PrintQ a student uploads a PDF (or picks a class handout), chooses the print settings, sees the price and gets a pickup token. The shop works through a queue sorted by when each order is needed, and the student is notified when the order is ready to collect.

- **Live site:** https://printq-fccu.netlify.app
- **API:** https://haroonmaqbool.pythonanywhere.com/api/

## Team

Final project for CSCS342 Web Application Development.

| Name | Roll number |
| --- | --- |
| [Haroon Maqbool](https://github.com/haroonmaqbool) | 271047778 |
| [Muhammad Bin Saleem](https://github.com/mbscodes) | 271048371 |

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React, React Router, CSS3, Fetch API |
| Backend | Django, Django REST Framework, token authentication |
| Database | SQLite |
| Hosting | Netlify (frontend), PythonAnywhere (backend) |

## Features

**Students**
- Sign up with an FCCU roll number and verify the email address
- Upload a PDF or choose a class handout, then pick pages, copies, colour, sides, binding and pickup shop
- See the price before ordering, and choose a need-by time between 8:00 am and 5:00 pm
- Edit or cancel an order while it is still pending
- Track each order and get a notification when it is being printed and when it is ready

**Print shops** (S Block, Sinclair, Cafe Store)
- A queue of their own orders, sorted by need-by time
- Move each order from pending to printing, ready and collected (cash is paid at pickup)
- Set the print prices
- See orders and revenue for the last 7 days

**Admin**
- Orders and revenue for every shop, with a total
- Django admin for all users, orders and handouts

## Course requirements

| Requirement | How PrintQ meets it |
| --- | --- |
| Login / Register | Roll number sign up and login with token authentication |
| Responsive design | Layouts for phones, tablets and desktops |
| CRUD operations | Orders can be created, viewed, edited and cancelled; handouts can be uploaded and deleted |
| API integration | The React app talks to the Django REST API with `fetch` |
| Database connectivity | Django models stored in SQLite |
| Form validation | Checked in the browser and again by DRF serializers (roll number, password strength, page range, need-by time) |
| Navigation routing | React Router, with separate pages for students, shops and the admin |
| Error handling | Field errors on forms, and clear messages when data cannot be loaded or saved |
| Email verification | A verification link is emailed after sign up |
| Charts and graphs | Daily orders and revenue charts on the statistics page |
| Real-time notifications | Notifications refresh every 5 seconds |
| File uploading | PDF orders and class handouts |
| AI/ML | Estimated ready time from a linear regression on how long past orders took |

## Getting started

Requirements: Python 3.12 or newer and Node.js 20 or newer. Run the backend and frontend in separate terminals.

**Backend**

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

On macOS or Linux, use `source venv/bin/activate` and `cp` instead of `copy`.

**Frontend**

```
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. Verification emails are printed in the backend terminal unless a Gmail address and app password are set in `backend/.env`.

**Tests**

```
cd backend && python manage.py test
cd frontend && npm test
```

## Demo accounts

Created by `python manage.py seed_demo`:

| Role | Username | Password |
| --- | --- | --- |
| Student | `271047778`, `271048371`, `271042113` | `student` |
| Print shop | `sblock`, `sinclair`, `cafestore` | `admin` |
| Admin | `admin` | `admin` |

## Project structure

```
backend/
  config/          settings and main URLs
  accounts/        sign up, email verification, login
  orders/          orders, pricing, PDF page count, ready time
  handouts/        class handouts
  shop/            queue, order status, prices, statistics
  notifications/   notifications
frontend/src/
  app/             routes and the signed-in layout
  features/        one folder per feature (auth, orders, handouts, shop, notifications)
  shared/          API client, forms and reusable components
```

## API

All endpoints are under `/api/`. After login, send `Authorization: Token <token>` with each request.

| Endpoint | Methods | Used by |
| --- | --- | --- |
| `auth/register/` | POST | Anyone |
| `auth/verify/<uid>/<token>/` | GET | Anyone |
| `auth/resend-verification/` | POST | Anyone |
| `auth/login/` | POST | Anyone |
| `auth/logout/` | POST | Signed in |
| `auth/me/` | GET | Signed in |
| `orders/` | GET, POST | Students (shops can only read) |
| `orders/<id>/` | GET, PUT, DELETE | Students |
| `orders/<id>/file/` | GET | Students, shops |
| `orders/quote/` | POST | Students |
| `orders/check-pdf/` | POST | Students |
| `handouts/?course=CS-301` | GET, POST | Signed in |
| `handouts/<id>/` | DELETE | Uploader |
| `handouts/<id>/file/` | GET | Signed in |
| `notifications/?unread=true` | GET | Signed in |
| `notifications/<id>/read/` | PATCH | Signed in |
| `shop/queue/` | GET | Shops |
| `shop/orders/<id>/status/` | PATCH | Shops |
| `shop/prices/` | GET, PUT | Shops |
| `shop/stats/` | GET | Shops, admin |
| `shop/totals/` | GET | Admin |

## Screenshots

| | |
| --- | --- |
| **Landing page** ![Landing page](screenshots/01-landing.jpg) | **Sign in** ![Sign in](screenshots/02-login.jpg) |
| **Create an account** ![Create an account](screenshots/03-register.jpg) | **My orders** ![My orders](screenshots/04-my-orders.jpg) |
| **New order with price** ![New order](screenshots/05-new-order.jpg) | **Order details and token** ![Order details](screenshots/06-order-details.jpg) |
| **Class handouts** ![Class handouts](screenshots/07-handouts.jpg) | **Notifications** ![Notifications](screenshots/08-notifications.jpg) |
| **Shop queue** ![Shop queue](screenshots/09-shop-queue.jpg) | **Shop prices** ![Shop prices](screenshots/10-shop-prices.jpg) |
| **Shop statistics** ![Shop statistics](screenshots/11-shop-statistics.jpg) | **Admin: all shops** ![Admin statistics](screenshots/12-admin-statistics.jpg) |
