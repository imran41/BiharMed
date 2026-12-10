# BiharMed User & Doctor Website — Product Requirements Document (PRD)

## 1. Product Vision
**BiharMed** is a healthcare-focused local business discovery marketplace modeled after Justdial. `user-website/` serves **Patients** discovering and booking local healthcare providers, and **Doctors** managing their profiles, 5-minute appointment slots, and enquiries.

## 2. User Roles (on `user-website/`)
1. **Patient (`CUSTOMER`)**: Search doctors, clinics, hospitals, diagnostic centres, labs, and pharmacies; filter by type, category, city, rating, Open Now, fee, and distance; call, WhatsApp, open Google Maps directions, send enquiries, book **5-minute appointment slots**, and post verified-interaction reviews.
2. **Doctor (`BUSINESS_OWNER`)**: Sign in via **Continue with Google** or Email/Password; manage doctor profiles, services, branches, photos, and working hours; view and manage incoming **5-minute appointments** (including listings created and assigned by Admin); respond to reviews; upgrade via Razorpay.

*(Platform administration is hosted separately in `admin-app/`.)*

## 3. Core Functional Requirements
- **Search & Discovery**: Full-text + `businessType` + category + hierarchical location (`Country → State → City → Area → Locality → PIN Code`) search; no default city lock on navbar links.
- **5-Minute Appointment Booking**: Date + 5-minute slot picker (`09:00`, `09:05`, ...) with real-time double-booking prevention via `/api/appointments/slots`.
- **Google Maps Integration**: Clickable addresses, Directions links, and embedded Google Maps on profile pages.
- **Authentication**: **Continue with Google** (Firebase) + Email/Password for **Patient** and **Doctor** roles.
- **Compliance & SEO**: `/terms`, `/privacy`, XML sitemap, `robots.txt`, JSON-LD structured data, and category-city landing pages.
