# BiharMed User & Doctor Website — Implementation Phases

## Phase 1: Foundation & Database Schema
- Initialize Next.js 16 (App Router, TypeScript, Tailwind CSS) with `#14BEF0`, `#28328C`, `#FFFFFF`, `#F5F7FA`, and `#333333` brand palette.
- Configure PostgreSQL and Prisma ORM (`prisma/schema.prisma`) with 23 relational tables.
- Create `prisma/seed.ts` with 17 healthcare categories, Indian locations, subscription plans, and demo listings.

## Phase 2: Authentication (Patient & Doctor) & Security
- Implement Auth.js v5 (`src/lib/auth.ts`) with `trustHost: true` for Vercel.
- Integrate Google Firebase Authentication (`firebase-client.ts` & `firebase-admin.ts`) for **Continue with Google** alongside Email/Phone + Password and OTP verification.
- Add rate limiting, XSS sanitization, Razorpay HMAC verification, and `AuditLog` (`src/lib/security.ts`).

## Phase 3: Customer Search, Directory & Google Maps
- Build homepage (`src/app/page.tsx`), search bar (`src/components/directory/search-bar.tsx`), and `/search` with `businessType`, category, location, rating, Open Now, verified, max fee, and optional GPS distance filters.
- Update navbar links (`Doctors`, `Hospitals`, `Diagnostics`) to show all cities without hardcoded default city filters.
- Integrate Google Maps embeds and clickable directions on `ListingCard` and `/business/[slug]`.

## Phase 4: 5-Minute Appointment Slots, Enquiries, Reviews & Legal Pages
- Build `/api/appointments/slots` and `SlotPicker` (`src/components/directory/slot-picker.tsx`) for 5-minute interval appointment booking.
- Implement `/api/enquiries`, `/api/enquiries/track`, `/api/reviews`, and `/api/reviews/report`.
- Add `/terms`, `/privacy`, `sitemap.ts`, `robots.ts`, and JSON-LD structured data.

## Phase 5: Doctor Dashboard & Monetisation
- Build Doctor Dashboard (`/dashboard`) for managing listings, doctors, services, branches, photos, 5-minute appointments, enquiries, review replies, and Razorpay plans/credits.

## Phase 6: Deployment Split & Verification
- Separate Admin Console into `admin-app/` and remove `/admin` routes from `user-website/`.
- Configure `prisma generate && next build` for Vercel and verify `tsc --noEmit` and `next build`.
