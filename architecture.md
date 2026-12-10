# BiharMed User & Doctor Website — System Architecture

## 1. Overview
`user-website/` is the public-facing **BiharMed** healthcare local discovery marketplace built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, and **PostgreSQL**. It shares the PostgreSQL database with the standalone `admin-app/` administration portal.

## 2. High-Level Layers

| Layer | Technology | Responsibility |
| :--- | :--- | :--- |
| **Presentation & Routing** | Next.js App Router, Tailwind CSS, Lucide Icons | Customer homepage, `/search`, `/business/[slug]`, SEO landing pages, Doctor Dashboard (`/dashboard`), `/terms`, `/privacy` |
| **API & Server Layer** | Next.js Route Handlers (`src/app/api/**`) | Search, 5-minute appointment slots, enquiries, click tracking, reviews, Razorpay payments, Doctor listing management, uploads |
| **Authentication & RBAC** | Auth.js v5 (`next-auth`), Firebase Auth (`firebase` + `firebase-admin`), `bcryptjs` | JWT session management, **Continue with Google** (Firebase ID token verification) + email/phone login for **Patient** and **Doctor** roles |
| **Security & Integrity** | `src/lib/security.ts` | Sliding-window rate limiting, XSS sanitization, Razorpay HMAC SHA-256 verification, `AuditLog` |
| **Data & ORM** | Prisma Client (`src/lib/prisma.ts`), PostgreSQL | 23 relational models, transactions, indexes, and unique constraints |
| **Media Storage** | `src/lib/storage.ts` | Cloudinary upload (required on Vercel) with local `/public/uploads` dev fallback |
| **Maps & Discovery** | Google Maps URLs/Embeds + Haversine (`src/lib/utils.ts`) | Interactive Google Maps embeds, clickable directions, optional GPS distance sorting |

## 3. Directory Structure (`user-website/`)
```text
prisma/
  schema.prisma          # 23 relational models & enums
  seed.ts                # Demo categories, locations, plans, users, and listings
src/
  app/
    page.tsx             # Homepage
    search/page.tsx      # Search results with listing-type, category, location, rating, fee & distance filters
    business/[slug]/     # Public profile + Google Maps + 5-min appointment slots + reviews + JSON-LD
    doctors/[slug]/      # SEO landing pages
    [seoSlug]/           # Category-city SEO landing pages
    dashboard/           # Doctor Dashboard (appointments, enquiries, listings, reviews, plans)
    login/, register/    # Patient & Doctor Auth (Email/Password + Continue with Google)
    terms/, privacy/     # Legal & compliance pages
    sitemap.ts, robots.ts
    api/                 # Auth, Search, Appointments Slots, Enquiries, Reviews, Payments, Owner, Upload
  components/
    ui/, layout/, directory/, dashboard/
  lib/
    prisma.ts, auth.ts, firebase-client.ts, firebase-admin.ts, search.ts, security.ts, storage.ts, seo-landing.ts, utils.ts
```

## 4. Key Data Flows
1. **Discovery**: `SearchBar` / Navbar (`Doctors` → `/search?businessType=DOCTOR`, `Hospitals` → `/search?category=hospitals`, `Diagnostics` → `/search?category=diagnostic-centres`) → `searchBusinesses()` → `ListingCard`.
2. **5-Minute Appointment Booking**: `SlotPicker` fetches booked times from `GET /api/appointments/slots` → patient selects a 5-min slot → `POST /api/enquiries` saves `APPOINTMENT` + `preferredDate` and notifies the assigned Doctor (`business.owner.userId`).
3. **Doctor Viewing Admin-Listed Appointments**: When Admin assigns a listing to a Doctor's email in `admin-app`, that Doctor signs in on `user-website` (via Google or Email/Password) and views all appointments in `/dashboard` → **Enquiries & Leads → Appointments**.
