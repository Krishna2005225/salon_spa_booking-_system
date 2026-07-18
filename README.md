# Luxe Salon & Spa Booking System

A full-stack Salon & Spa Booking System where customers can register, browse services, book appointments with stylists, and make payments. Administrators can manage customers, services, stylists, appointments, and payments through a dedicated dashboard.

## Tech Stack

| Layer        | Technology                          |
|--------------|-------------------------------------|
| Frontend     | HTML5, CSS3, JavaScript (ES6), Fetch API |
| Backend      | Django (Function-Based Views, REST APIs) |
| Database     | MongoDB Atlas (PyMongo)             |

## Folder Structure

```
SalonSpaBookingSystem/
│── Backend/
│     db.py          # MongoDB Atlas connection + ID counters + seed data
│     views.py       # 20 function-based CRUD API views + auth
│     urls.py        # URL routing for APIs + frontend pages
│     settings.py    # Django project settings
│     wsgi.py        # WSGI entrypoint
│     asgi.py        # ASGI entrypoint
│
└── Frontend/
      index.html              # Home page (hero, featured services, popular stylists)
      login.html              # Customer & Admin login
      register.html           # Customer registration
      services.html           # Services listing with search + category filter
      stylists.html           # Stylist profiles
      booking.html            # Appointment booking form + summary
      payment.html            # Payment page
      customer_dashboard.html # Customer appointments + payment history
      admin_dashboard.html    # Admin CRUD for all 5 modules
      style.css               # Premium responsive stylesheet
      script.js               # Fetch API integration + DOM logic
```

## Setup & Run

### 1. Install dependencies

```bash
pip install django djangorestframework pymongo django-cors-headers
```

### 2. Start the server

```bash
python manage.py runserver
```

The app runs at **http://localhost:8000**

### 3. Seed sample data (optional)

Visit `http://localhost:8000/api/seed/` to populate sample services, stylists, customers, appointments, and payments.

## API Endpoints (20 total)

### Customer Management
| Method | Endpoint |
|--------|----------|
| POST   | `/api/customers/add/` |
| GET    | `/api/customers/` |
| PUT    | `/api/customers/update/<id>/` |
| DELETE | `/api/customers/delete/<id>/` |
| POST   | `/api/customers/login/` |

### Service Management
| Method | Endpoint |
|--------|----------|
| POST   | `/api/services/add/` |
| GET    | `/api/services/` |
| PUT    | `/api/services/update/<id>/` |
| DELETE | `/api/services/delete/<id>/` |

### Stylist Management
| Method | Endpoint |
|--------|----------|
| POST   | `/api/stylists/add/` |
| GET    | `/api/stylists/` |
| PUT    | `/api/stylists/update/<id>/` |
| DELETE | `/api/stylists/delete/<id>/` |

### Appointment Management
| Method | Endpoint |
|--------|----------|
| POST   | `/api/appointments/add/` |
| GET    | `/api/appointments/` |
| PUT    | `/api/appointments/update/<id>/` |
| DELETE | `/api/appointments/delete/<id>/` |

### Payment Management
| Method | Endpoint |
|--------|----------|
| POST   | `/api/payments/add/` |
| GET    | `/api/payments/` |
| PUT    | `/api/payments/update/<id>/` |
| DELETE | `/api/payments/delete/<id>/` |

## Demo Credentials

| Role     | Email             | Password   |
|----------|-------------------|------------|
| Admin    | admin@salon.com   | admin123   |
| Customer | rahul@gmail.com   | rahul123   |

## Features

- Customer registration & login
- Admin login
- Service browsing with search and category filter
- Stylist profiles with availability status
- Appointment booking with live summary
- Payment processing
- Customer dashboard (appointments + payment history)
- Admin dashboard with full CRUD for all 5 modules
- Responsive mobile-friendly design
- Toast notifications
- Scroll reveal animations

## Database

Data is stored in **MongoDB Atlas** under the `salon_spa_db` database with collections:
- `customers`
- `services`
- `stylists`
- `appointments`
- `payments`
- `counters` (auto-increment ID tracking)

## Bonus Features Implemented

- Service Search & Category Filter
- Responsive Mobile Design
- Toast notification system
- Scroll reveal animations
