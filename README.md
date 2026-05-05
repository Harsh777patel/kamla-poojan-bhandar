# Kamla Poojan Bhandar 🙏

A full-stack e-commerce platform for selling puja and devotional items. Built with modern web technologies featuring a React frontend, Express backend, and MongoDB database.

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the Project](#running-the-project)
- [API Documentation](#api-documentation)
- [Features](#features)
- [Environment Variables](#environment-variables)

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality React components
- **TanStack Query (React Query)** - Server state management
- **Wouter** - Lightweight routing library
- **React Hook Form** - Form validation

### Backend
- **Node.js 24** - JavaScript runtime
- **Express 5** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication tokens
- **Razorpay** - Payment gateway
- **Twilio** - WhatsApp notifications
- **Pino** - JSON logging

### DevOps
- **pnpm** - Fast package manager
- **TypeScript 5.9** - Type-safe development
- **Monorepo** - Unified workspace management
- **esbuild** - Fast JavaScript bundler

## 📁 Project Structure

```
kamla-pujan-bhandar/
├── artifacts/
│   ├── api-server/              # Express backend server
│   │   ├── src/
│   │   │   ├── app.ts           # Express app setup
│   │   │   ├── index.ts         # Server entry point
│   │   │   ├── lib/             # Utilities (auth, logging, etc.)
│   │   │   ├── models/          # Mongoose schemas
│   │   │   ├── routes/          # API endpoints
│   │   │   └── middlewares/     # Custom middlewares
│   │   ├── package.json
│   │   ├── .env                 # Environment variables
│   │   └── dist/                # Compiled output
│   └── kamla-poojan/            # React frontend
│       ├── src/
│       │   ├── pages/           # Page components
│       │   ├── components/      # Reusable components
│       │   ├── contexts/        # React contexts
│       │   ├── hooks/           # Custom hooks
│       │   └── lib/             # Utilities
│       ├── package.json
│       ├── .env                 # Frontend env vars
│       └── dist/                # Built assets
├── lib/
│   ├── api-client-react/        # Generated React Query hooks
│   ├── api-spec/                # OpenAPI specification
│   ├── api-zod/                 # Zod validation schemas
│   └── db/                      # Database configuration
├── package.json                 # Root workspace config
├── pnpm-workspace.yaml          # pnpm monorepo config
└── README.md                    # This file
```

## ✅ Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 24+ ([Download](https://nodejs.org/))
- **pnpm** 10+ ([Installation guide](https://pnpm.io/installation))
- **MongoDB Atlas Account** (Free tier available at [mongodb.com](https://www.mongodb.com/cloud/atlas))

### Verify Installations

```bash
node --version      # Should be v24.x.x or higher
pnpm --version      # Should be 10.x.x or higher
```

## 📦 Installation

### 1. Clone the Repository

```bash
cd c:\Users\ACER\Desktop\Projects
```

### 2. Install Dependencies

```bash
cd kamla-pujan-bhandar
pnpm install
```

This command installs dependencies for all workspaces (frontend, backend, and shared packages).

### 3. Configure Environment Variables

#### Backend Configuration

Create/update `.env` file in `artifacts/api-server/`:

```bash
# Server Port
PORT=3000

# MongoDB Connection
MONGODB_URI=mongodb+srv://username:password@cluster0.mongodb.net/dbname

# Razorpay (Optional - for payments)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Twilio (Optional - for WhatsApp notifications)
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_FROM=+1234567890
ADMIN_WHATSAPP_TO=9876543210

# JWT Secret
SESSION_SECRET=your_secret_key_here
```

#### Frontend Configuration

Create/update `.env` file in `artifacts/kamla-poojan/`:

```bash
PORT=5173
BASE_PATH=/
```

## 🚀 Running the Project

### Option 1: Run Backend Only

```bash
cd artifacts/api-server

# Build the project
pnpm run build

# Start the server
pnpm run start
```

**Expected Output:**
```
[HH:MM:SS.SSS] INFO (PID): Server listening
    port: 3000
[HH:MM:SS.SSS] INFO (PID): MongoDB connected successfully
```

Access the API at: `http://localhost:3000/api`

### Option 2: Run Frontend Only

```bash
cd artifacts/kamla-poojan

# Start development server
pnpm run dev
```

**Expected Output:**
```
VITE v7.3.2  ready in 576 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.x.x:5173/
```

Access the app at: `http://localhost:5173`

### Option 3: Run Both Backend and Frontend (Recommended)

**Terminal 1 - Start Backend:**
```bash
cd artifacts/api-server

# Use the loader script to handle environment variables
node -e "const fs = require('fs'); const { spawn } = require('child_process'); const env = {...process.env}; fs.readFileSync('.env', 'utf-8').replace(/\r\n/g, '\n').trim().split('\n').forEach(line => { const trimmed = line.trim(); if(trimmed && !trimmed.startsWith('#')) { const [k, ...v] = trimmed.split('='); env[k.trim()] = v.join('=').trim(); } }); const child = spawn('node', ['--enable-source-maps', './dist/index.mjs'], {stdio: 'inherit', env}); child.on('exit', (code) => process.exit(code));"
```

**Terminal 2 - Start Frontend:**
```bash
cd artifacts/kamla-poojan

node -e "process.env.PORT='5173'; process.env.BASE_PATH='/'; require('child_process').execSync('pnpm run dev', {stdio: 'inherit', env: process.env});"
```

### Complete URLs

After starting both servers:
- **Frontend**: http://localhost:5173
- **API Base**: http://localhost:3000/api
- **Health Check**: http://localhost:3000/api/healthz

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

**Login**
```
POST /api/auth/login
Body: { "email": "user@example.com", "password": "password123" }
Response: { "token": "jwt_token", "user": {...} }
```

**Register**
```
POST /api/auth/register
Body: { "name": "John", "email": "john@example.com", "password": "pass123", "phone": "9876543210" }
Response: { "token": "jwt_token", "user": {...} }
```

### Products Endpoints

**Get All Products**
```
GET /api/products
Response: { "products": [...] }
```

**Get Product by ID**
```
GET /api/products/:id
Response: { "product": {...} }
```

### Cart Endpoints

**Add to Cart**
```
POST /api/cart
Body: { "productId": "...", "quantity": 1 }
```

**Get Cart**
```
GET /api/cart
Response: { "items": [...], "total": 0 }
```

### Orders Endpoints

**Create Order**
```
POST /api/orders
Body: { "items": [...], "address": "..." }
```

**Get User Orders**
```
GET /api/orders
Response: { "orders": [...] }
```

### Admin Endpoints

**Login as Admin**
```
POST /api/auth/login
Body: { "email": "admin@gmail.com", "password": "Admin@123" }
```

**Get All Orders (Admin)**
```
GET /api/admin/orders
Response: { "orders": [...] }
```

## 🎨 Features

### User Features
- 🏪 **Browse Products** - Explore puja and devotional items
- 🛒 **Shopping Cart** - Add/remove items
- 💳 **Razorpay Payments** - Secure checkout
- 📦 **Order Tracking** - View order history
- 👤 **User Profile** - Manage account
- ⭐ **Product Reviews** - Rate and review items
- 🌙 **Dark Mode** - Theme switching

### Admin Features
- 📊 **Dashboard** - Overview of store metrics
- 📝 **Product Management** - Add, edit, delete products
- 📦 **Order Management** - View and update orders
- 👥 **User Management** - View and manage users
- 📱 **WhatsApp Notifications** - Receive order alerts

### Technical Features
- 🔐 **JWT Authentication** - Secure token-based auth
- 📱 **Responsive Design** - Mobile-friendly UI
- 🎨 **Warm Theme** - Saffron/gold/cream Indian aesthetic
- ⚡ **Fast Performance** - Optimized with Vite
- 🔍 **Type Safety** - Full TypeScript support
- 📦 **Monorepo** - Organized workspace structure

## 🔧 Available Commands

### Root Level
```bash
pnpm run typecheck          # Type check entire project
pnpm run build             # Build all packages
```

### Backend (artifacts/api-server/)
```bash
pnpm run dev               # Build and run development server
pnpm run build             # Build for production
pnpm run start             # Run built server
pnpm run typecheck         # Type check backend
```

### Frontend (artifacts/kamla-poojan/)
```bash
pnpm run dev               # Start development server
pnpm run build             # Build for production
pnpm run serve             # Preview production build
pnpm run typecheck         # Type check frontend
```

## 🐛 Troubleshooting

### Port Already in Use

If you get "EADDRINUSE: address already in use :::3000":

```bash
# Find process using port 3000
netstat -ano | findstr :3000

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### MongoDB Connection Error

- Verify your MongoDB Atlas connection string is correct
- Check that your IP is whitelisted in MongoDB Atlas
- Ensure `MONGODB_URI` is properly set in `.env`

### Frontend Can't Connect to Backend

- Verify backend is running on port 3000
- Check that `setBaseUrl("http://localhost:3000")` is set in App.tsx
- Ensure CORS is enabled in backend (it is by default)

### Dependencies Installation Issues

```bash
# Clear pnpm cache
pnpm store prune

# Reinstall dependencies
rm -r node_modules
pnpm install
```

## 📧 Support

For issues or questions:
1. Check the [Project Structure](#project-structure)
2. Review the [Troubleshooting](#troubleshooting) section
3. Check backend logs at `artifacts/api-server/dist/`

## 📄 License

MIT License - feel free to use this project for your purposes

## 🙏 Acknowledgments

- Built with ❤️ for the devotional community
- Inspired by traditional Indian puja practices
- Modern web technologies for seamless experience

---

**Happy coding! 🚀**

For detailed technical documentation, see [replit.md](./replit.md)
