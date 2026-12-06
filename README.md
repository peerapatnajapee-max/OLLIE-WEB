# OLLIE WEB — Blue Glass UI + Authentication

## Features
- Public product catalog: Premium (฿199) and VIP (฿399) are visible before and after login.
- Login and registration pages using the same Kanit font and blue glassmorphism theme.
- PostgreSQL user storage, bcrypt password hashing, JWT in an HttpOnly cookie.
- Username/email login, unique username/email, logout, and `/api/auth/me`.
- Product catalog endpoint `/api/products`; health endpoint `/api/status`.

## Render setup
Create a PostgreSQL database and set these Environment Variables on the `ollie-web` Web Service:
- `DATABASE_URL`: Render Internal Database URL
- `JWT_SECRET`: a long random secret (at least 32 characters)

Keep the existing Render Start Command as `npm start` (or leave it blank if Render uses the package start script). Node version 18+ is recommended.

After replacing the project files, commit/push and deploy. The server creates the `users` table automatically on startup.

## Routes
- `/` — public store and product catalog
- `/login` — login
- `/register` — registration
- `/api/status` — API status
- `/api/products` — public product list
- `/api/auth/register` — POST `{ "username", "email", "password" }`
- `/api/auth/login` — POST `{ "identifier", "password" }`
- `/api/auth/me` — current session
- `/api/auth/logout` — POST to clear session cookie

Passwords are never stored as plain text. Do not commit `.env` files or database credentials.
