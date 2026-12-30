# SEO Agency Website & Admin Management Platform (`SEO Pro`)

Full-stack SEO agency website and centralized Admin CMS built with **React + Vite + Tailwind CSS + Express + MongoDB Atlas (Mongoose)**.

The project is split into two independent folders, each with its own `README.md`, `.gitignore`, and `.env.example`:

- **[`frontend/`](./frontend/README.md)** — React + Vite + Tailwind CSS public website and protected Admin Portal (`/admin`)
- **[`backend/`](./backend/README.md)** — Node.js + Express + Mongoose REST API connected to MongoDB (`seo_agency`)

## Quick Start

### 1. Backend API
```bash
cd backend
cp .env.example .env   # Configure MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run seed           # Seeds initial admin account and clearly labeled demo content
npm run dev            # Runs on http://localhost:5001
```

### 2. Frontend App
```bash
cd frontend
npm install
npm run dev            # Runs on http://localhost:5173
```

## Access URLs (Local)
- **Public Website**: `http://localhost:5173`
- **Admin Portal**: `http://localhost:5173/admin` (login with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `backend/.env`)
- **API Health Check**: `http://localhost:5001/api/health`
- **Dynamic Sitemap**: `http://localhost:5001/sitemap.xml`
- **Robots.txt**: `http://localhost:5001/robots.txt`

## Documentation
- Frontend setup, routes, and deployment: [`frontend/README.md`](./frontend/README.md)
- Backend API, schema, env vars, and deployment: [`backend/README.md`](./backend/README.md)
# SEO-Agency-Discover
