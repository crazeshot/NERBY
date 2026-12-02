# NEARBY

**Everything you need. Available around you.**

NEARBY is a hyperlocal marketplace connecting neighbourhoods through four core experiences:

1. **Buy & Sell** — Buy and sell new or pre-owned products nearby.
2. **Rentals** — Rent equipment, appliances, and everyday essentials.
3. **Services** — Discover and book trusted local professionals.
4. **Need It Now** — Submit a requirement and compare offers from nearby providers.

> This repository currently implements **Part 1 (Project Foundation & Initial Implementation)**: modular React/Django architecture, design system, initial homepage, environment-driven PostgreSQL configuration, and live frontend-to-backend health integration.

---

## Technology Stack

### Frontend
- React 19 + Vite 6 (JavaScript)
- Tailwind CSS v4 (`@tailwindcss/vite`)
- React Router DOM
- Axios
- Lucide React

### Backend
- Python 3 + Django 6
- Django REST Framework
- `django-cors-headers`
- `python-dotenv`
- PostgreSQL via `psycopg[binary]`

---

## Directory Structure

```text
NEARBY/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── layout/
│   │   │   └── ui/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   ├── core/
│   ├── venv/
│   ├── .env.example
│   ├── manage.py
│   └── requirements.txt
│
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** (v20+ recommended) and **npm**
- **Python** (3.12+ recommended)
- **PostgreSQL** (15+ recommended) for database migrations and persistence

---

## Installation & Environment Setup

### 1. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

- **Windows (PowerShell):** `.\venv\Scripts\Activate.ps1`
- **Windows (CMD):** `venv\Scripts\activate.bat`
- **macOS / Linux:** `source venv/bin/activate`

Install dependencies:

```bash
pip install -r requirements.txt
```

Create `backend/.env` from the template:

```bash
cp .env.example .env
```

Set the variables in `backend/.env`:

```env
DJANGO_SECRET_KEY=your-secure-random-secret-key
DEBUG=True
ALLOWED_HOSTS=127.0.0.1,localhost
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173

DB_NAME=nearby_db
DB_USER=nearby_user
DB_PASSWORD=your-postgres-password
DB_HOST=127.0.0.1
DB_PORT=5432
```

### 2. PostgreSQL Database Setup

Ensure PostgreSQL is installed and running, then create the database and user:

```sql
CREATE USER nearby_user WITH PASSWORD 'your-postgres-password';
CREATE DATABASE nearby_db OWNER nearby_user;
```

Run Django migrations:

```bash
cd backend
.\venv\Scripts\python.exe manage.py migrate
```

### 3. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
```

Default `frontend/.env`:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

---

## Running the Application

### Start the Backend Server

Ensure PostgreSQL is running (Django's `runserver` checks migrations at startup):

```bash
cd backend
.\venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

### Start the Frontend Dev Server

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser. In development mode, the bottom-right status badge displays the real-time connection state to Django (`Connecting`, `Connected`, or `Backend unavailable`).

### Build Frontend for Production

```bash
cd frontend
npm run build
```

---

## API Endpoint Documentation

### Health Check

- **Endpoint:** `GET /api/health/`
- **Authentication:** None (`AllowAny`)
- **Success Response (`200 OK`):**

```json
{
  "status": "ok",
  "message": "NEARBY API is running",
  "service": "nearby-backend"
}
```
