# Texas Cool Down Trailers — Enterprise Presentation Site

## Overview
Conversion-focused presentation website for Texas Cool Down Trailers targeting enterprise buyers. Features horizontal scroll presentation on desktop, vertical stacking on mobile, interactive heat visualizer, lead capture with catalog token gating, and admin content management.

## Architecture
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui + wouter routing
- **Backend**: Express.js API server
- **Database**: PostgreSQL (Drizzle ORM)
- **File Uploads**: Multer → /uploads/ directory
- **Content**: Editable JSON at /data/content.json

## Routes
- `/` — Main presentation (horizontal desktop / vertical mobile)
- `/classic` — Vertical layout for SEO
- `/presentation` — Same as home
- `/admin` — Admin panel (username/password protected)
- `/catalog?token=XXX` — Token-gated catalog access

## API Endpoints
- `GET /api/content` — Public content JSON
- `POST /api/leads` — Create lead + generate catalog token
- `GET /api/catalog/validate?token=XXX` — Validate catalog token
- `POST /api/admin/login` — Admin authentication
- `GET /api/admin/session` — Check admin session
- `POST /api/admin/logout` — Admin logout
- `GET /api/admin/leads` — List all leads (admin only)
- `PUT /api/admin/content` — Update content (admin only)
- `POST /api/admin/upload` — Upload files (admin only)

## Environment Variables
- `DATABASE_URL` — PostgreSQL connection string
- `SESSION_SECRET` — Express session secret
- `ADMIN_USERNAME` — Admin login username (default: admin)
- `ADMIN_PASSWORD` — Admin login password
- `GOOGLE_SHEETS_WEBHOOK_URL` — Optional webhook for lead notifications

## Key Features
- 6-section horizontal scroll presentation with scroll-snap
- Interactive heat visualizer with temperature slider, PPE adjustment
- Lead capture form with Google Sheets webhook integration
- One-time catalog token access after form submission
- Full admin content management with image uploads
- Mobile responsive with presentation mode toggle

## Lead Gate
- Full-screen overlay blocks site access until form is completed
- Stored in localStorage (`tcdt_access`) so returning visitors skip the gate
- Gate is rendered in `Home.tsx` using `LeadGate.tsx` component
- Config comes from `content.gateForm` in content.json / API

## Gate Form Config (content.gateForm)
- `enabled` — toggle gate on/off
- `title`, `description`, `buttonText`, `successTitle`, `successMessage` — all editable
- `fields` — 11 fields, each with `show`, `label`, `required` controls
- Fully managed from Admin panel → "Lead Gate Form" section

## Recent Changes
- Initial build: Full presentation site with all 6 slides, admin panel, catalog gating, heat visualizer
- Vertical scroll enforced on all devices (horizontal removed)
- Lead gate added: form-wall on first visit, localStorage unlock
- Admin "Lead Gate Form" section: toggle gate, edit all text, show/hide/require each field
