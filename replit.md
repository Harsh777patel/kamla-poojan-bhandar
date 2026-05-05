# Kamla Poojan Bhandar

## Overview

Full-stack e-commerce website for selling puja/devotional items. Built with React + Vite frontend and Express + MongoDB backend.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite, Tailwind CSS, shadcn/ui, wouter (routing), TanStack Query
- **API framework**: Express 5
- **Database**: MongoDB (via Mongoose) — uses MONGODB_URI secret
- **Validation**: Zod (`zod/v4`)
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Payments**: Razorpay (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET)
- **WhatsApp notifications**: Twilio (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM, ADMIN_WHATSAPP_TO)
- **Auth**: JWT via jsonwebtoken + bcryptjs

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Architecture

### Frontend (`artifacts/kamla-poojan/`)
- React + Vite app served at `/`
- Warm saffron/gold/cream theme (Indian devotional aesthetic)
- Pages: Home, Products, Product Detail, Cart, Checkout, Orders, Profile, Login, Register
- Admin panel: Dashboard, Products CRUD, Orders management, Users list
- `AuthContext` manages JWT token + user state in localStorage
- Razorpay checkout integration on `/checkout` page

### Backend (`artifacts/api-server/`)
- Express 5 API server at `/api`
- MongoDB connection via `connectMongoDB()` in `src/lib/mongodb.ts`
- JWT auth middleware in `src/lib/auth.ts`
- WhatsApp order notification in `src/lib/whatsapp.ts`
- Models: User, Product, Order, Cart (all in `src/models/`)
- Routes: auth, products, cart, orders, payments, admin, users

### API Contract (`lib/api-spec/openapi.yaml`)
- OpenAPI spec defines all endpoints
- Codegen produces React Query hooks in `lib/api-client-react/`
- Codegen produces Zod validators in `lib/api-zod/`

## Admin Credentials

- Email: `admin@gmail.com`
- Password: `Admin@123`

## Required Secrets

- `MONGODB_URI` — MongoDB connection string
- `RAZORPAY_KEY_ID` — Razorpay API key
- `RAZORPAY_KEY_SECRET` — Razorpay secret
- `TWILIO_ACCOUNT_SID` — Twilio account SID
- `TWILIO_AUTH_TOKEN` — Twilio auth token
- `TWILIO_WHATSAPP_FROM` — Twilio WhatsApp sender (e.g. whatsapp:+14155238886)
- `ADMIN_WHATSAPP_TO` — Admin WhatsApp number (e.g. whatsapp:+919876543210)
- `SESSION_SECRET` — JWT signing secret

## Seeded Products

10 puja products pre-loaded: Agarbatti, Diyas, Idols, Thali Sets, Flowers, Incense categories.
