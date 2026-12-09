# FinCore – Banking & Transaction Management Platform

A production-style full-stack fintech application built with React + Spring Boot + MySQL + Redis.

---

## Tech Stack

| Layer    | Technology |
|----------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios, Recharts, Framer Motion |
| Backend  | Java 21, Spring Boot 3.3, Spring Security, JWT, Spring Data JPA |
| Database | MySQL 8 |
| Cache    | Redis 7 |
| Deploy   | Docker Compose / Render (backend) / Vercel (frontend) |

---

## Project Structure

```
fincore/
  backend/   Spring Boot REST API
  frontend/  React SPA
  docker-compose.yml
```

---

## Quick Start (Docker)

### Prerequisites
- Docker Desktop installed and running

### Run everything with one command

```bash
cd fincore
docker compose up --build
```

| Service  | URL |
|----------|-----|
| Frontend | http://localhost:5173 |
| Backend  | http://localhost:8080 |
| MySQL    | localhost:3306 |
| Redis    | localhost:6379 |

---

## Local Development (without Docker)

### Backend

**Requirements:** Java 21, Maven, MySQL 8, Redis

1. Create MySQL database:
```sql
CREATE DATABASE fincore_db;
```

2. Update `backend/src/main/resources/application.properties`:
```properties
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
```

3. Run:
```bash
cd backend
./mvnw spring-boot:run
```

Backend starts at `http://localhost:8080`

---

### Frontend

**Requirements:** Node 20+

```bash
cd frontend
npm install
npm run dev
```

Frontend starts at `http://localhost:5173`

The Vite dev server proxies all `/api/*` requests to the backend automatically.

---

## API Reference

| Module         | Base Path           |
|----------------|---------------------|
| Auth           | `/api/auth`         |
| Users          | `/api/users`        |
| Accounts       | `/api/accounts`     |
| Transfers      | `/api/transfers`    |
| Transactions   | `/api/transactions` |
| Beneficiaries  | `/api/beneficiaries`|
| Notifications  | `/api/notifications`|
| Admin          | `/api/admin`        |

---

## Key Security Features

- JWT access tokens (24h) + refresh tokens (7d)
- BCrypt password hashing
- Pessimistic write locks on account rows during transfers
- DB-level idempotency key unique constraint
- Redis idempotency cache (fast path)
- `@Transactional` with `REPEATABLE_READ` isolation
- Role-based access (`CUSTOMER`, `ADMIN`)
- CORS restricted to configured origins

---

## Running Tests

```bash
cd backend
./mvnw test
```

---

## First Admin User

After starting the app, register normally then run this SQL to promote a user to admin:

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your@email.com';
```

---

## Environment Variables (Production)

For Render deployment, set these environment variables on your service:

```
SPRING_DATASOURCE_URL=jdbc:mysql://<host>:3306/fincore_db
SPRING_DATASOURCE_USERNAME=<user>
SPRING_DATASOURCE_PASSWORD=<password>
SPRING_DATA_REDIS_HOST=<redis-host>
SPRING_DATA_REDIS_PORT=6379
APP_JWT_SECRET=<your-512-bit-secret>
APP_CORS_ALLOWED_ORIGINS=https://your-app.vercel.app
```

For Vercel, set:
```
VITE_API_BASE_URL=https://your-backend.onrender.com
```

Then update `frontend/src/services/api.js` baseURL to use `import.meta.env.VITE_API_BASE_URL`.
