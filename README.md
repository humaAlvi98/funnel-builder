# Funnel Builder (Funelia) — Backend

A Node.js/Express REST API for the Funelia funnel-builder platform. Handles authentication, campaign management, Stripe billing, email notifications, and multi-workspace support.

## Tech Stack

- **Runtime**: Node.js with Babel (ES5 transpilation)
- **Framework**: Express.js
- **Database**: MongoDB via Mongoose
- **Auth**: JWT (jsonwebtoken) + bcrypt
- **Payments**: Stripe
- **Email**: Nodemailer (Gmail SMTP)
- **Process manager**: Nodemon

## Project Structure

```
funnel-builder/
├── server/
│   ├── config/          # DB connection, logger
│   ├── controllers/     # Route handlers
│   ├── middlewares/     # Auth, subscription, funnel-limit guards
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routers
│   ├── utils/
│   │   ├── helpers/     # sendEmail, plansMapping, companyFunnelsLimit
│   │   └── scripts/     # One-off DB migration scripts
│   └── server.js        # Entry point
├── public/              # Static assets
├── .env                 # Environment variables (not committed)
├── .env.example         # Template — copy to .env and fill in values
└── package.json
```

## Getting Started

### 1. Prerequisites

- Node.js >= 16
- MongoDB running locally (default: `mongodb://127.0.0.1:27017`)
- A Stripe account (test mode is fine)
- A Gmail account with an [App Password](https://support.google.com/accounts/answer/185833) for sending email

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in all values (see reference below).

### 4. Run in development

```bash
npm run build   # transpile server/ → dist/
npm start       # nodemon dist/server.js
```

The API listens on port `5000` by default (override with `PORT` env var).

## Environment Variables

| Variable | Description |
|---|---|
| `DB_CONNECTION_STRING` | MongoDB connection URI |
| `ACCESS_TOKEN_SECRET` | Secret for signing access JWTs |
| `REFRESH_TOKEN_SECRET` | Secret for signing refresh JWTs |
| `JWT_SECRET` | Secret for password-reset JWTs |
| `TEMP_TOKEN_SECRET` | Secret for short-lived redirect tokens |
| `STRIPE_API_KEY` | Stripe secret key (`sk_test_…` or `sk_live_…`) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook endpoint secret (`whsec_…`) |
| `RECIPIENT_EMAIL` | Gmail address used to send emails |
| `APP_PASSWORD` | Gmail App Password for the sender account |
| `FIRST_FRONTEND_URL` | URL of the main frontend (e.g. `http://localhost:3000`) |
| `SECOND_FRONTEND_URL` | URL of the redirect/preview frontend (e.g. `http://localhost:4000`) |
| `BACKEND_URL` | Public URL of this API (used for asset links) |

## API Overview

| Prefix | Description |
|---|---|
| `/auth` | Signup, login, logout, session verify |
| `/user` | Profile, password reset, subscription |
| `/campaign` | CRUD for funnels/campaigns |
| `/campaignContact` | Lead capture |
| `/campaignIntegration` | Third-party integrations |
| `/userResponse` | Funnel response tracking |
| `/page` | Campaign page management |
| `/template` | Funnel templates |
| `/plan` | Stripe plan listing |
| `/stripe` | Stripe webhook handler |
| `/userRedirection` | Cross-app SSO redirect |
| `/workspace` | Workspace management |
| `/company` | Company/org management |
| `/onboardingResponse` | Onboarding survey responses |
| `/publishedCampaign` | Public campaign access |
