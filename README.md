# Ecommerce Project

A full-stack ecommerce application with role-based access for customers and admins.

- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express + MongoDB + JWT authentication

## Features

- User registration and login with JWT
- Role-based route protection (customer and admin flows)
- Product catalog with:
  - Search
  - Category filtering
  - Price range filtering
  - Sorting
  - Load More pagination behavior
- Cart management (add, update, remove)
- Checkout and order placement
- Admin product management
- Admin order management (status and payment updates)

## Tech Stack

### Frontend

- React 18
- Vite 5
- Tailwind CSS 3
- React Router 6
- Axios
- Heroicons
- React Hot Toast

### Backend

- Express 5
- Mongoose
- MongoDB
- JSON Web Token
- bcrypt
- dotenv
- nodemon

## Project Structure

```text
.
├── client/                # React frontend
└── server/                # Express API backend
```

## Prerequisites

- Node.js 18+
- npm 9+
- MongoDB installed locally (for local development), or a MongoDB Atlas cluster (for production)

## Environment Variables

### Backend (server/.env)

Copy from server/.env.example and update as needed:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ecommerce_db
JWT_SECRET=replace-with-a-strong-secret
JWT_EXPIRE=7d
NODE_ENV=development
```

### Frontend (client/.env)

Copy from client/.env.example:

```env
VITE_API_URL=http://localhost:5000/api
```

## Installation

Install dependencies in both apps:

```bash
npm --prefix server install
npm --prefix client install
```

## Run Locally

### 1) Start MongoDB

Start your MongoDB instance so it matches your server MONGO_URI.

If you are using port 27018 (as in your current local setup), make sure server/.env uses:

```env
MONGO_URI=mongodb://127.0.0.1:27018/ecommerce_db
```

Then run mongod on 27018, for example:

```bash
mongod --port 27018 --bind_ip 127.0.0.1
```

### 2) Start backend

```bash
npm --prefix server run dev
```

Backend health check:

```bash
curl http://localhost:5000/api/health
```

### 3) Start frontend

```bash
npm --prefix client run dev
```

Frontend runs at:

- http://localhost:5173

## Free Deployment (Best Setup)

If you want fully free hosting with good reliability:

- Frontend: Vercel (free tier)
- Backend API: Render (free tier)
- Database: MongoDB Atlas M0 (free tier)

This combination is the easiest to maintain for MERN-style apps like this one.

### 1) Create Free MongoDB Atlas Database

1. Create a free cluster (M0) in MongoDB Atlas.
2. Add a database user and password.
3. Add network access (for quick setup, allow `0.0.0.0/0`; tighten later).
4. Copy your connection string (MONGO_URI).

Example:

```env
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/ecommerce_db?retryWrites=true&w=majority
```

### 2) Deploy Backend to Render (Free)

This repo now includes `render.yaml` at the root, so Render can detect settings automatically.

1. Push this repo to GitHub.
2. In Render, choose New + Blueprint.
3. Select this repository.
4. Render reads `render.yaml` and creates the API service.
5. Set required environment variables in Render:

```env
MONGO_URI=your-atlas-connection-string
JWT_SECRET=your-strong-random-secret
JWT_EXPIRE=7d
NODE_ENV=production
```

6. After deploy, test health endpoint:

```bash
curl https://<your-render-service>.onrender.com/api/health
```

### 3) Deploy Frontend to Vercel (Free)

This repo now includes `client/vercel.json` so React Router deep links work in production.

1. In Vercel, import this GitHub repository.
2. Set Root Directory to `client`.
3. Add environment variable in Vercel project settings:

```env
VITE_API_URL=https://<your-render-service>.onrender.com/api
```

4. Deploy.

### 4) Final Check

1. Open the Vercel URL.
2. Register/login and confirm API calls succeed.
3. Create a product/order flow and verify persistence in Atlas.

## Other Free Options

- Railway: simpler DX, but free credits can run out quickly.
- Koyeb: decent free tier, smaller ecosystem than Render/Vercel.
- Netlify: great for frontend, but backend support is less direct for this Express app.

For this project, Vercel + Render + Atlas is the best free stack overall.

## Available Scripts

### Backend (server)

- npm run dev: Start backend with nodemon
- npm start: Start backend with node
- npm test: Placeholder script (currently not implemented)

### Frontend (client)

- npm run dev: Start Vite dev server
- npm run build: Build production assets
- npm run preview: Preview production build

## API Overview

Base URL: http://localhost:5000/api

### Auth

- POST /auth/register
- POST /auth/login
- GET /auth/profile (protected)

### Products

- GET /products
- GET /products/:id
- POST /products (admin)
- PUT /products/:id (admin)
- DELETE /products/:id (admin)

### Cart (protected)

- GET /cart
- POST /cart/add
- PUT /cart/update
- DELETE /cart/remove

### Orders (protected)

- POST /orders
- GET /orders/myorders
- GET /orders/all (admin)
- PUT /orders/:id/status (admin)
- PUT /orders/:id/payment-status (admin)

## Troubleshooting

### Server startup failed: connect ECONNREFUSED 127.0.0.1:27018

This means MongoDB is not running on the port in MONGO_URI.

- Start MongoDB on that port, or
- Change MONGO_URI in server/.env to the port where MongoDB is running

### Large file warnings on GitHub push

If you see warnings for MongoDB journal/data files, avoid tracking local database files in git. Keep MongoDB data folders outside the repo or add them to .gitignore.

This repo now includes a root `.gitignore` for those folders. If they were already committed previously, untrack them once:

```bash
git rm -r --cached .mongodb-data .mongodb-data-27018 .mongodb-logs
git commit -m "Stop tracking local MongoDB data folders"
git push
```

## License

ISC
