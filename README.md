# Task Manager

A full-stack task management application built with **Django REST Framework, React, PostgreSQL, and Docker**.

The project focuses on task organization, user management, authentication, comments, notifications, and a modern responsive interface.

---

## Overview

Task Manager is a full-stack web application designed to help users organize and manage their tasks through a centralized dashboard.

The project includes:

- User authentication
- JWT access and refresh tokens
- Task management
- Comments
- Notifications
- User profiles
- RESTful API
- React frontend
- PostgreSQL database
- Dockerized development environment
- Nginx reverse proxy
- Static and media file handling

The application is structured to keep the frontend and backend clearly separated while communicating through a REST API.

---

## Tech Stack

### Backend

- Python
- Django
- Django REST Framework
- PostgreSQL
- JWT Authentication
- Gunicorn

### Frontend

- React
- Vite
- JavaScript
- HTML
- CSS

### Infrastructure

- Docker
- Docker Compose
- Nginx
- PostgreSQL

---

## Architecture

The application follows a simple full-stack architecture:

```text
                    Browser
                       │
                       ▼
                  ┌─────────┐
                  │  Nginx  │
                  └────┬────┘
                       │
          ┌────────────┼────────────┐
          │            │            │
          ▼            ▼            ▼
       React        /api/        /static/
       Frontend        │          /media/
                       ▼
                  ┌─────────┐
                  │ Django  │
                  │ Gunicorn│
                  └────┬────┘
                       │
                       ▼
                 ┌───────────┐
                 │ PostgreSQL│
                 └───────────┘
```

The browser communicates with the application through the same host.

API requests use:

```text
/api/
```

For example:

```text
/api/token/refresh/
/api/tasks/
/api/comments/
```

This allows the frontend to work without depending on a hard-coded backend hostname.

---

## Project Structure

```text
task-manager/
│
├── config/                 # Django project configuration
│
├── users/                  # User management and authentication
├── tasks/                  # Task management
├── comments/               # Comments and feedback
├── noti/                   # Notifications
├── userprofile/            # User profiles
├── core/                   # Shared/core functionality
│
├── frontend/               # React application
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── docker/
│   ├── nginx/
│   │   └── default.conf
│   │
│   └── postgres/
│       └── restore.sh
│
├── database/
│   └── task_manager_backup.dump
│
├── Dockerfile
├── docker-compose.yml
├── entrypoint.sh
├── requirements.txt
├── manage.py
├── .env.example
└── README.md
```

---

## Authentication

The application uses JWT authentication.

After login, the frontend stores:

```text
accessToken
refreshToken
```

The access token is sent with API requests:

```http
Authorization: Bearer <access-token>
```

When the access token expires, the frontend automatically attempts to obtain a new access token using the refresh token.

If the refresh token is no longer valid, the stored tokens are removed and the user must authenticate again.

---

## API Communication

The frontend uses a centralized API request layer.

The base URL is:

```text
/api
```

Example:

```javascript
request("/tasks/");
```

The request becomes:

```text
/api/tasks/
```

During local Vite development, the Vite development server proxies `/api` requests to Django.

When running through Docker, Nginx forwards `/api/` requests to the Django container.

This keeps the frontend independent from the backend's internal Docker hostname.

---

## Running with Docker

### Requirements

Install:

- Docker
- Docker Compose

Make sure Docker is running.

### 1. Clone the repository

```bash
git clone <repository-url>
cd task-manager
```

### 2. Create the environment file

Create a `.env` file based on:

```text
.env.example
```

Example:

```env
DEBUG=False

SECRET_KEY=change-this-secret-key

DB_NAME=task_manager
DB_USER=postgres
DB_PASSWORD=change-this-password
DB_HOST=db
DB_PORT=5432
```

Do not commit `.env` to Git.

---

## Start the Application

Run:

```bash
docker compose up --build
```

After the containers start successfully, open:

```text
http://localhost:8000
```

The main services are:

```text
Nginx       → Port 8000
Django      → Internal port 8000
PostgreSQL  → Internal port 5432
```

Only Nginx needs to be exposed to the host.

---

## Database Initialization

The project can initialize PostgreSQL from a PostgreSQL custom-format backup.

The backup is mounted into the PostgreSQL container and restored through:

```text
docker/postgres/restore.sh
```

The restore script is located inside:

```text
/docker-entrypoint-initdb.d/
```

PostgreSQL executes initialization scripts only when the database volume is created for the first time.

Therefore:

```bash
docker compose up
```

does **not** restore the backup every time the containers restart.

To completely recreate the database:

```bash
docker compose down -v
docker compose up --build
```

> Warning: removing the volume deletes the current PostgreSQL data.

---

## Useful Docker Commands

Start the application:

```bash
docker compose up
```

Build and start:

```bash
docker compose up --build
```

Run in background:

```bash
docker compose up -d
```

Stop the application:

```bash
docker compose down
```

View logs:

```bash
docker compose logs
```

View logs for Django:

```bash
docker compose logs web
```

View logs for PostgreSQL:

```bash
docker compose logs db
```

View logs for Nginx:

```bash
docker compose logs nginx
```

Rebuild containers:

```bash
docker compose build --no-cache
```

Reset the database:

```bash
docker compose down -v
```

---

## Development Without Docker

### Backend

Create and activate a virtual environment:

```bash
python -m venv venv
```

Activate it on Linux:

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run migrations:

```bash
python manage.py migrate
```

Start Django:

```bash
python manage.py runserver
```

### Frontend

Move to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start Vite:

```bash
npm run dev
```

The Vite development server proxies `/api` requests to Django.

---

## Testing

Run Django tests with:

```bash
python manage.py test
```

The backend should be tested before deploying changes.

---

## Environment Variables

Environment-specific configuration is kept outside the source code.

Example variables include:

```env
DEBUG=False
SECRET_KEY=
DB_NAME=
DB_USER=
DB_PASSWORD=
DB_HOST=
DB_PORT=
```

A template is provided in:

```text
.env.example
```

Never commit production credentials or private secrets to the repository.

---

## Security Notes

For production deployment, additional configuration should be considered, including:

- Strong Django `SECRET_KEY`
- `DEBUG=False`
- Restricted `ALLOWED_HOSTS`
- HTTPS
- Secure cookies
- CSRF configuration
- Secure database credentials
- Proper email credentials
- Proper file/media permissions
- Production logging
- Database backup strategy

The Docker configuration in this repository is primarily designed to provide a reproducible environment and a practical deployment/demo setup.

---

## Current Status

The project is under active development.

The main application structure, backend API, authentication, frontend, database integration, and Docker environment are implemented.

Future improvements may include:

- Additional task features
- Improved dashboard functionality
- More notification features
- UI/UX improvements
- Additional automated tests
- Production deployment
- Performance optimization
- Additional API documentation

---

## Purpose

This project was built as a practical full-stack application to demonstrate the ability to design, develop, connect, test, and deploy a complete web application.

The project combines:

```text
Backend
   +
Frontend
   +
Database
   +
Authentication
   +
Docker
   +
Nginx
   +
REST API
```

into one deployable application.

---

## License

This project is currently intended as a personal/demo project.

License information can be added here when the project is published under a specific license.
