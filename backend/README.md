# SEO Pro — Backend API (Express + MongoDB Atlas)

Node.js + Express + Mongoose REST API powering the **SEO Pro** public website and protected Admin Management Portal.

## Tech Stack
- **Node.js** (ES modules) + **Express 4**
- **MongoDB Atlas** (or local MongoDB) via **Mongoose 8** (database name: `seo_agency`)
- **JWT (`httpOnly` cookie)** admin session authentication + **bcryptjs** password hashing
- **Zod** request validation
- **Helmet**, **CORS**, **express-rate-limit**
- **Multer** image uploads (local `/uploads` fallback or optional **Cloudinary**)
- **sanitize-html** rich-text sanitization for TipTap blog posts
- **Nodemailer** (optional SMTP notifications for new leads)

## Folder Structure
```
backend/
├── src/
│   ├── config/          # Environment loader & MongoDB connection
│   ├── controllers/     # Public, Auth, and Admin CRUD handlers
│   ├── middleware/      # Auth guard, error handler, rate limiters, Multer upload
│   ├── models/          # 14 Mongoose schemas (pages, services, posts, leads, etc.)
│   ├── routes/          # /api public routes, /api/admin protected routes, SEO routes
│   ├── seeds/           # Idempotent demo seed script
│   ├── services/        # Optional SMTP mailer & Cloudinary/local storage service
│   ├── utils/           # Error helpers, slug generator, HTML sanitizer
│   ├── validators/      # Zod schemas
│   ├── app.js           # Express app factory
│   └── server.js        # Entry point
├── uploads/             # Local image uploads (gitignored)
├── .env.example
├── .gitignore
└── package.json
```

## MongoDB Collections (`seo_agency`)
`pages`, `services`, `posts`, `categories`, `pricingPlans`, `leads`, `leadActivities`, `caseStudies`, `testimonials`, `teamMembers`, `faqs`, `siteSettings`, `media`, `adminUsers`.

## Environment Setup
```bash
cp .env.example .env
```
Key variables in `.env`:
| Variable | Purpose |
| --- | --- |
| `PORT` | API port (default `5001` to avoid macOS ControlCenter on `5000`) |
| `NODE_ENV` | `development` or `production` |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated |
| `SITE_URL` | Public site URL used in `/sitemap.xml` and `/robots.txt` |
| `MONGODB_URI` | MongoDB Atlas SRV string or local `mongodb://127.0.0.1:27017/seo_agency` |
| `JWT_SECRET` | Strong random secret (32+ chars in production) |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Initial admin credentials used by `npm run seed` |
| `CLOUDINARY_*` | Optional; if unset, uploads are stored locally in `uploads/` |
| `SMTP_*` / `LEAD_NOTIFY_EMAIL` | Optional email notifications on new lead submissions |

Never commit `.env` or hardcode credentials in source files.

## Local Setup & Seeding
```bash
npm install
npm run seed      # Seeds initial admin user and clearly labeled demo content
npm run dev       # Starts server with watch mode on http://localhost:5001
```
For production:
```bash
npm start
```

## Key API Endpoints

### Public APIs
- `GET /api/health`
- `GET /api/settings/public`
- `GET /api/pages/:slug`
- `GET /api/services` & `GET /api/services/:slug`
- `GET /api/posts` & `GET /api/posts/:slug`
- `GET /api/categories`
- `GET /api/pricing`
- `GET /api/case-studies` & `GET /api/case-studies/:slug`
- `GET /api/testimonials`
- `GET /api/team`
- `GET /api/faqs?page=home`
- `POST /api/leads` (rate-limited, deduplicated)
- `GET /sitemap.xml` & `GET /robots.txt`

### Protected Admin APIs (require authenticated session cookie)
- `POST /api/admin/auth/login` (rate-limited)
- `POST /api/admin/auth/logout`
- `GET /api/admin/auth/me`
- `GET /api/admin/dashboard`
- `GET /api/admin/leads`, `GET /api/admin/leads/export` (CSV), `GET /api/admin/leads/:id`, `PATCH /api/admin/leads/:id`, `POST /api/admin/leads/:id/activities`
- `GET /api/admin/pages`, `PATCH /api/admin/pages/:id`
- Full CRUD (`GET`, `POST`, `PATCH /:id`, `DELETE /:id`) for `/services`, `/posts`, `/categories`, `/pricing`, `/case-studies`, `/testimonials`, `/team`, `/faqs`
- `GET /api/admin/settings`, `PATCH /api/admin/settings`
- `GET /api/admin/media`, `POST /api/admin/media` (multipart `file`), `DELETE /api/admin/media/:id`

## Deployment Checklist
1. Create a MongoDB Atlas cluster, allowlist your server IPs, and set `MONGODB_URI`.
2. Set `NODE_ENV=production`, a strong `JWT_SECRET`, `CLIENT_URL`, and `SITE_URL`.
3. Configure `CLOUDINARY_*` for persistent cloud media storage (recommended over ephemeral local disk).
4. Run `npm run seed` once against the production database to create the initial admin user, then update `ADMIN_PASSWORD` or remove it from the runtime environment.
