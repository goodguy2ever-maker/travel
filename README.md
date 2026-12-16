# SilkHorizon Travel — Tourism Agency Web Platform & Admin CMS

<p align="left">
  <img src="https://img.shields.io/badge/Next.js-16.5-101D2C?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5-101D2C?style=for-the-badge&logo=typescript&logoColor=C6A66B" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-101D2C?style=for-the-badge&logo=tailwindcss&logoColor=C6A66B" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Supabase-PostgreSQL_%2B_RLS-101D2C?style=for-the-badge&logo=supabase&logoColor=3ECF8E" alt="Supabase" />
  <img src="https://img.shields.io/badge/i18n-RU_%7C_UZ_%7C_EN-C6A66B?style=for-the-badge" alt="Languages RU UZ EN" />
</p>

A full-stack, trilingual (**Russian / Uzbek Latin / English**) B2C & B2B tourism agency platform built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, and **Supabase (PostgreSQL, Auth, Row Level Security, Storage)**.

Designed around a **Premium / Modern / Minimalistic** aesthetic (*Deep Navy `#101D2C`*, *Warm White `#F8F7F3`*, *Champagne Gold `#C6A66B`*, *Playfair Display + Inter + Manrope*), the platform separates the public multilingual storefront from a role-based Admin CMS & Lead Management workspace sharing a single normalized database.

---

## Table of Contents

- [Core Capabilities](#core-capabilities)
- [Tech Stack](#tech-stack)
- [Architecture & Project Structure](#architecture--project-structure)
- [Database Schema & Security (Supabase)](#database-schema--security-supabase)
- [Role-Based Access Control (RBAC)](#role-based-access-control-rbac)
- [Getting Started (Local Preview)](#getting-started-local-preview)
- [Connecting Live Supabase](#connecting-live-supabase)
- [Deploying to Vercel](#deploying-to-vercel)
- [Verification & Scripts](#verification--scripts)

---

## Core Capabilities

### 1. Public Multilingual Website (`/[locale]` — `/ru`, `/uz`, `/en`)
- **Home Page (`/[locale]`):** Full-screen Hero banner with quick tour search, Popular Destinations, Featured Packages, Why Choose Us, Special Offers, Corporate Travel (B2B) section with inline inquiry form, Client Testimonials, Contact CTA, and Footer.
- **Tour Catalog (`/[locale]/tours`):** Search by title/city, filter by country, city, price range, duration, and 7 travel categories (*Beach Holidays, Family Travel, Adventure, Cultural Tours, Luxury Travel, Business Travel, Weekend Tours*), plus sorting by popularity, price, and newest.
- **Tour Detail Page (`/[locale]/tours/[slug]`):** Interactive photo gallery, country/city/duration/dates/seats summary, detailed description, hotel & meal plan info, day-by-day itinerary, included/excluded lists, additional conditions, pre-linked booking inquiry form (no online payment on step 1), similar packages, and `TouristTrip` Schema.org JSON-LD.
- **Destinations (`/[locale]/destinations`, `/[locale]/destinations/[slug]`):** Country directory and country pages with galleries, travel facts, popular cities, and filtered tour listings.
- **Corporate & Informational Pages:** `/corporate` (B2B inquiry workflow), `/about`, `/contacts` (office details, messengers, map, general inquiry form), `/faq`, `/reviews`, `/privacy`, `/terms`.
- **SEO & Localization:** Automatic locale routing & cookie persistence via `src/proxy.ts`, fallback translation resolution (`requested -> ru -> en -> uz`), localized `generateMetadata`, canonical & `hreflang` alternates, dynamic `sitemap.xml`, and `robots.txt` blocking `/admin`.

### 2. Admin Dashboard & CMS (`/admin`)
- **Isolated Staff Portal:** Dedicated `/admin/login` route excluded from public navigation and search indexing (`X-Robots-Tag: noindex, nofollow` + `robots.txt`).
- **Operational Dashboard (`/admin`):** KPI counters (total/published/draft tours; total/new/in-progress/completed requests), 7-day request intake chart, recent requests, latest tours, and popular destinations.
- **Tour Package Manager (`/admin/tours`, `/admin/tours/new`, `/admin/tours/[id]`):** Create, edit in 3 languages (RU/UZ/EN tabs), duplicate, publish/unpublish/archive, manage pricing/dates/hotels/itineraries, and upload images to Supabase Storage (`tour-media`) with trilingual alt texts.
- **Destinations & Categories (`/admin/destinations`, `/admin/categories`):** Manage countries, cities, icons, sort orders, SEO metadata, and 3-language translations.
- **Requests CRM (`/admin/requests`):** Search by client name/phone/reference code, filter by status and date, transition across 7 statuses (`new`, `contacted`, `in_progress`, `offer_sent`, `confirmed`, `rejected`, `completed`), assign managers, add internal notes, and export to UTF-8 BOM **CSV** (`/api/admin/requests/export`).
- **Customers (`/admin/customers`):** Automatic customer creation/update by normalized phone number on incoming requests without losing inquiry history.
- **Reviews, Content CMS & Audit (`/admin/reviews`, `/admin/content`, `/admin/users`):** Review moderation, editable Hero banner & contact/social settings, RBAC staff management, and activity logs.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js 16.5 (App Router, Server Actions, Proxy) |
| **Language** | TypeScript 5 |
| **Styling & UI** | Tailwind CSS 4, `class-variance-authority`, `lucide-react`, `sonner` |
| **Validation** | Zod |
| **Database & Auth** | PostgreSQL, Supabase (`@supabase/supabase-js`, `@supabase/ssr`), RLS |
| **Storage** | Supabase Storage (`tour-media` bucket) |
| **Deployment** | Vercel + Supabase Cloud |

---

## Architecture & Project Structure

```text
├── supabase/
│   ├── config.toml                                 # Local Supabase CLI config
│   ├── seed.sql                                    # Trilingual sample data (RU/UZ/EN)
│   └── migrations/
│       ├── 202612150001_initial_schema.sql         # 19 tables, enums, indexes, business triggers
│       └── 202612150002_rls_and_storage.sql        # Private RBAC helpers, RLS policies, storage bucket
├── src/
│   ├── proxy.ts                                    # Locale redirects, session refresh, /admin guard
│   ├── types/database.ts                           # Domain & DB TypeScript contracts
│   ├── lib/
│   │   ├── i18n/                                   # Locale config, fallback resolver, RU/UZ/EN dictionaries
│   │   ├── supabase/                               # Browser, SSR server, and admin Supabase clients
│   │   ├── auth/                                   # Pure RBAC rules + server session enforcement
│   │   ├── security/rate-limit.ts                  # Sliding-window rate limiter & upload validation
│   │   ├── validation/schemas.ts                   # Zod schemas for B2C, B2B, and Tour CRUD
│   │   ├── data/                                   # Public & Admin query layers + local preview store
│   │   └── actions/                                # Server Actions for requests and Admin CMS
│   ├── components/
│   │   ├── ui/primitives.tsx                       # Reusable form & badge primitives
│   │   ├── public/                                 # Header, Footer, Hero search, Tour cards, forms
│   │   └── admin/                                  # AdminShell, TourEditorForm, CRM & CMS clients
│   └── app/
│       ├── [locale]/                               # Public localized routes (/ru, /uz, /en)
│       ├── admin/                                  # Protected Admin CMS routes
│       ├── api/admin/requests/export/route.ts      # Authenticated CSV export endpoint
│       ├── robots.ts                               # Search crawler policy
│       └── sitemap.ts                              # Dynamic localized sitemap
└── .env.example                                    # Environment variable template
```

---

## Database Schema & Security (Supabase)

Migration `202612150001_initial_schema.sql` provisions all **19 normalized tables**:

- **Access & Audit:** `users`, `user_roles`, `activity_logs`
- **Catalog:** `tours`, `tour_translations`, `tour_images`, `destinations`, `destination_translations`, `categories`, `category_translations`
- **CRM & Leads:** `requests`, `customers`, `request_notes`
- **CMS & Reviews:** `reviews`, `reviews_translations`, `pages`, `page_translations`, `banners`, `site_settings`

### Key Security & Business Rules
- **Row Level Security (RLS)** is enabled on all 19 `public` tables via `202612150002_rls_and_storage.sql`.
- Role checks (`private.current_staff_role()`, `private.is_staff()`, `private.has_any_role()`) live in a non-exposed `private` schema.
- Public `anon` requests can read only `published` tours/destinations/reviews and `INSERT` into `requests` with `status = 'new'`; reading/updating CRM tables (`requests`, `customers`, `request_notes`) is restricted to `admin` and `manager`.
- **Business Triggers:**
  - Draft and archived tours cannot receive public booking requests.
  - Deleting a tour sets `requests.tour_id` to `NULL` (`ON DELETE SET NULL`) so request history is preserved.
  - Incoming requests automatically generate `REQ-YYYY-XXXX` codes and upsert `customers` by normalized phone number.

---

## Role-Based Access Control (RBAC)

| Module | `admin` | `manager` | `content_manager` |
| --- | :---: | :---: | :---: |
| Dashboard | Full | Full | Full |
| Tours, Destinations, Categories | Full | — | Create / Edit / Publish |
| Reviews & Content CMS | Full | — | Full |
| Requests CRM & Customers | Full | View / Status / Notes / CSV | — |
| Staff Roles & Activity Logs | Full | — | — |

---

## Getting Started (Local Preview)

The app includes a built-in **Local Preview Mode** when Supabase environment variables are not yet configured, allowing immediate UI/UX and RBAC testing without external dependencies.

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev
```

- Public site: [http://localhost:3000/ru](http://localhost:3000/ru) (or `/uz`, `/en`)
- Admin panel: [http://localhost:3000/admin/login](http://localhost:3000/admin/login) *(in Local Preview Mode, select `admin`, `manager`, or `content_manager` directly on login)*

---

## Connecting Live Supabase

1. Copy the environment template:
   ```bash
   cp .env.example .env.local
   ```
2. Fill in `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-or-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   NEXT_PUBLIC_DEFAULT_LOCALE=ru
   ```
3. Run migrations and seed data in your Supabase SQL Editor (or via Supabase CLI `supabase db push`):
   - `supabase/migrations/202612150001_initial_schema.sql`
   - `supabase/migrations/202612150002_rls_and_storage.sql`
   - `supabase/seed.sql`
4. Create your first staff administrator in **Supabase Auth → Users**, then assign their role:
   ```sql
   insert into public.users (id, email, full_name, is_active)
   values ('<AUTH_USER_UUID>', 'admin@silkhorizon.uz', 'Main Administrator', true);

   insert into public.user_roles (user_id, role)
   values ('<AUTH_USER_UUID>', 'admin');
   ```

---

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the repository in **Vercel** (`Framework Preset: Next.js`).
3. Configure the environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_DEFAULT_LOCALE`) in **Project Settings → Environment Variables**.
4. Deploy — `sitemap.xml`, `robots.txt`, Server Actions, and `src/proxy.ts` work out of the box.

---

## Verification & Scripts

```bash
npm run dev       # Start local Next.js dev server
npm run lint      # Run ESLint checks
npm run build     # Build production bundle & verify routes
npm run start     # Start production server
npx tsc --noEmit  # Run strict TypeScript typechecking
```
