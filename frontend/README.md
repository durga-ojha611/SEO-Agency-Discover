# SEO Pro — Frontend (Public Website & Admin Portal)

React + Vite + Tailwind CSS frontend for the **SEO Pro** agency website and protected admin management portal.

## Tech Stack
- **React 18** + **Vite 6**
- **Tailwind CSS 3** (design palette: Navy `#062450`, Orange `#F77A09`, Sky Blue `#0086D9`, White `#FFFFFF`, Light Grey `#F4F7FB`, Dark Slate `#334155`, Border Grey `#E2E8F0`)
- **React Router 7**
- **Axios** (centralized API layer in `src/services/api.js`)
- **React Hook Form** + **Zod** validation
- **TipTap** rich-text blog editor (Admin Portal)
- **Recharts** analytics charts
- **Lucide React** icons

## Folder Structure
```
frontend/
├── public/images/       # Editorial static images
├── src/
│   ├── admin/           # Protected Admin Portal (/admin)
│   │   ├── components/  # TipTap editor & reusable CRUD page
│   │   ├── context/     # Admin session auth context
│   │   ├── layouts/     # Navy sidebar layout
│   │   └── pages/       # Dashboard, Leads, Posts, Pages, Media, Settings, CRUD views
│   ├── components/      # Shared UI, Navbar, Footer, SEOHead, FAQ accordion, EnquiryForm
│   ├── context/         # Global site settings context
│   ├── pages/           # Public pages (Home, Services, About, Blog, Pricing, Contact)
│   ├── routes/          # Protected admin route guard
│   ├── services/        # Centralized Axios API client
│   └── utils/           # Icon mapper helpers
├── .env.example
├── .gitignore
├── index.html
├── tailwind.config.js
└── vite.config.js
```

## Public Routes (No Customer Login Required)
| Route | Page |
| --- | --- |
| `/` | Home |
| `/services` | Services overview & industry tabs |
| `/services/:slug` | Dynamic service detail page |
| `/about` | About Us & team |
| `/blog` | Blog listing (search, category filters, pagination) |
| `/blog/:slug` | Article detail with auto Table of Contents |
| `/pricing` | Pricing plans, comparison table & 90-day roadmap |
| `/contact` | Contact & Free SEO Audit enquiry form |
| `/case-studies/:slug` | Case study detail page |

## Admin Portal Routes (Protected)
- `/admin/login` — Admin sign-in
- `/admin` — Dashboard (live MongoDB metrics & charts)
- `/admin/leads` — Leads & enquiries workflow, notes & CSV export
- `/admin/pages` — Home / About / Contact structured sections & SEO metadata
- `/admin/services` — Services CRUD
- `/admin/posts` — Blog posts CRUD with TipTap editor
- `/admin/categories` — Blog categories CRUD
- `/admin/pricing` — Pricing plans CRUD
- `/admin/case-studies` — Case studies CRUD
- `/admin/testimonials` — Testimonials CRUD
- `/admin/team` — Team members CRUD
- `/admin/faqs` — FAQs CRUD
- `/admin/media` — Media library upload & copy URL
- `/admin/settings` — Brand, logo, navbar CTA, footer, contact, WhatsApp & default SEO

## Local Setup
```bash
npm install
npm run dev
```
Runs at `http://localhost:5173`. In development, Vite proxies `/api`, `/uploads`, `/sitemap.xml`, and `/robots.txt` to the backend at `http://localhost:5001` (see `vite.config.js`).

## Production Build & Deployment
```bash
npm run build
npm run preview
```
Outputs static files to `dist/`. If deploying the frontend on a different domain from the backend (e.g., Vercel, Netlify, Cloudflare Pages):
1. Set `VITE_API_URL` (e.g., `https://api.yourdomain.com/api`) in your hosting environment.
2. Add a SPA rewrite so all routes fall back to `index.html`.
3. Add your deployed frontend domain to `CLIENT_URL` in the backend environment variables.
