# BiharMed User & Doctor Website — Engineering & Marketplace Rules

## 1. Marketplace Integrity Rules
- **No Fake Rankings**: Never sell or manipulate organic star ratings or reviews. Sponsored/Featured placements must always be clearly labeled.
- **Honest Call Tracking**: Record `Call Now` (`callClicks`) and `WhatsApp` (`whatsappClicks`) button clicks separately from verified completed calls.
- **Verified Badges**: Display `Verified` badges only after Admin approval of submitted credentials.
- **Verified Interaction Reviews**: Award `Verified Interaction` only when the user has a prior enquiry with that business; enforce one review per user per business.

## 2. Security & Access Control Rules
- **Role Separation**: `user-website/` only exposes **Patient** (`CUSTOMER`) and **Doctor** (`BUSINESS_OWNER`) flows; all `/admin` and `/api/admin` routes live exclusively in `admin-app/`.
- **Ownership Enforcement**: Doctors can only view or mutate listings, appointments, enquiries, and review responses belonging to their `BusinessOwner` account.
- **Lazy Firebase Admin Import**: Dynamically import `firebase-admin` inside `authorize()` in `src/lib/auth.ts` and list `firebase-admin` in `serverExternalPackages` in `next.config.ts` to keep Next.js 16 Turbopack RSC chunks clean.
- **Vercel Readiness**: Require Cloudinary credentials when `process.env.VERCEL` is set (read-only filesystem); run `prisma generate && next build`.
- **Input Validation & Rate Limiting**: Validate all API inputs with Zod, sanitize text with `sanitizeText()`, and apply `checkRateLimit()`.
