# CLAUDE.md

## Project Overview

Personal website for stevendavis.net, built with Django 2.0 and Python 3. This is a minimal Django project with placeholder views — early-stage, with no templates, static assets, or database models yet.

## Repository Structure

```
personal-website/
├── README.md
├── CLAUDE.md
└── mysite/                        # Django project root (run commands from here)
    ├── manage.py                  # Django management CLI
    ├── db.sqlite3                 # SQLite database
    ├── mysite/                    # Django project configuration
    │   ├── settings.py            # Settings (DEBUG=True, SQLite)
    │   ├── urls.py                # Root URL routing
    │   └── wsgi.py                # WSGI entry point for deployment
    ├── frontend/                  # Frontend app — serves index page
    │   ├── views.py               # Function-based views
    │   └── urls.py                # App URL patterns
    └── deploymenttest/            # Deployment test app — "Welcome to stevendavis.net!"
        ├── views.py               # Function-based views
        └── urls.py                # App URL patterns
```

## Tech Stack

- **Framework:** Django 2.0
- **Language:** Python 3
- **Database:** SQLite3
- **Deployment:** WSGI (gunicorn/uWSGI compatible)

## Development Commands

All commands should be run from the `mysite/` directory:

```bash
cd /home/user/personal-website/mysite

# Run development server
python manage.py runserver

# Run tests
python manage.py test

# Database operations
python manage.py makemigrations
python manage.py migrate

# Admin
python manage.py createsuperuser
```

## URL Routes

| Path               | App              | Description                        |
|--------------------|------------------|------------------------------------|
| `/frontend/`       | frontend         | "Hello, world" placeholder         |
| `/deploymenttest/` | deploymenttest   | "Welcome to stevendavis.net!"      |
| `/admin/`          | (built-in)       | Django admin interface             |

## Code Conventions

- **Views:** Function-based views returning `HttpResponse` directly (no templates yet)
- **URL routing:** Each app has its own `urls.py` included from the root `mysite/urls.py`
- **Style:** Standard Django/PEP 8 conventions
- **No linting or formatting tools** are configured

## Known Issues / Notes

1. **Apps not in INSTALLED_APPS:** Both `frontend` and `deploymenttest` are routed in `urls.py` but are not listed in `INSTALLED_APPS` in `settings.py`. Add them if templates, models, or migrations are needed.
2. **No requirements file:** There is no `requirements.txt` or `pyproject.toml`. Django 2.0 is the sole dependency.
3. **Security for production:** `DEBUG=True`, `SECRET_KEY` is hardcoded, and `ALLOWED_HOSTS` is empty. These must be addressed before any production deployment.
4. **No tests:** All `tests.py` files are empty.
5. **No static files or templates** exist yet.
