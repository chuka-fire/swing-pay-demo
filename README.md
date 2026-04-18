# SwingPay

A fintech simulation dashboard — built with Node.js, Express, MongoDB, and EJS.

## Screenshots

### Landing Page
![Landing](public/screenshots/landing.png)

### Login
![Login](public/screenshots/login.png)

### User Dashboard
![Dashboard](public/screenshots/dashboard.png)

### Admin Dashboard
![Admin](public/screenshots/admin.png)

### User Detail (Admin)
![User Detail](public/screenshots/user-detail.png)

### Audit Log
![Audit Log](public/screenshots/audit.png)

## Live Demo

> Coming soon

## Demo Credentials

| Role  | Email             | Password      |
|-------|-------------------|---------------|
| User  | user@test.com     | password123   |
| Admin | admin@test.com    | password123   |

## Features

- User registration and login with session-based auth
- Wallet balance with credit and debit tracking
- User-to-user transfer simulation with balance validation
- Referral system — earn $10 per sign-up with your code
- Transaction history with type filters (All / Credits / Debits)
- Admin dashboard with aggregate metrics
- Admin credit/debit controls per user
- User detail view with full transaction history
- Audit log for all admin actions
- Landing page with demo access
- Responsive layout with sidebar, topbar, and mobile support

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express
- **Database:** MongoDB Atlas + Mongoose
- **Templating:** EJS + express-ejs-layouts
- **Auth:** bcryptjs + express-session + connect-mongo
- **Icons:** Lucide Icons

## Getting Started

```bash
# Clone the repo
git clone https://github.com/chuka-fire/swing-pay-demo.git
cd swing-pay-demo

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Add your MONGO_URI, SESSION_SECRET, and PORT

# Seed demo data
npm run seed

# Start the server
npm run dev
```

Open `http://localhost:3000` in your browser.

## What This Project Demonstrates

- Full MVC architecture with Express
- Server-side rendering with EJS templates and layouts
- Session-based authentication with role-based access control
- MongoDB aggregation for admin metrics
- Clean, modular code structure (controllers, models, routes, middleware)
- Responsive UI without any CSS framework

## Author

Built by **Chukwuka Okoro** — [GitHub](https://github.com/chuka-fire)
