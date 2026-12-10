# Graph Report - .  (2026-12-10)

## Corpus Check
- Corpus is ~45,115 words - fits in a single context window. You may not need a graph.

## Summary
- 298 nodes · 556 edges · 17 communities (10 shown, 7 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 16

## God Nodes (most connected - your core abstractions)
1. `sanitizeText()` - 17 edges
2. `requireRole()` - 16 edges
3. `compilerOptions` - 16 edges
4. `checkRateLimit()` - 15 edges
5. `getClientIp()` - 15 edges
6. `Button` - 12 edges
7. `getPlatformSubscriptionState()` - 11 edges
8. `cn()` - 10 edges
9. `Badge()` - 9 edges
10. `searchBusinesses()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `generateMetadata()` --calls--> `resolveCategoryCitySlug()`  [EXTRACTED]
  src/app/[seoSlug]/page.tsx → src/lib/seo-landing.ts
- `SeoCategoryCityPage()` --calls--> `resolveCategoryCitySlug()`  [EXTRACTED]
  src/app/[seoSlug]/page.tsx → src/lib/seo-landing.ts
- `POST()` --calls--> `getPlatformSubscriptionState()`  [EXTRACTED]
  src/app/api/payments/webhook/route.ts → src/lib/subscriptions.ts
- `GET()` --calls--> `searchBusinesses()`  [EXTRACTED]
  src/app/api/search/route.ts → src/lib/search.ts
- `generateMetadata()` --calls--> `resolveCategoryCitySlug()`  [EXTRACTED]
  src/app/doctors/[slug]/page.tsx → src/lib/seo-landing.ts

## Import Cycles
- None detected.

## Communities (17 total, 7 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.07
Nodes (43): POST(), registerSchema, POST(), verifySchema, enquirySchema, POST(), POST(), trackSchema (+35 more)

### Community 1 - "Community 1"
Cohesion: 0.09
Nodes (32): RegisterForm(), CategoryOption, LocationOption, OwnerBusiness, OwnerDashboardClient(), OwnerEnquiry, OwnerReview, Plan (+24 more)

### Community 2 - "Community 2"
Cohesion: 0.10
Nodes (31): GET(), BusinessProfilePage(), DoctorsCityLandingPage(), generateMetadata(), HomePage(), ICON_MAP, metadata, SearchPage() (+23 more)

### Community 3 - "Community 3"
Cohesion: 0.06
Nodes (33): eslint, eslint-config-next, devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/turbopack, tsx (+25 more)

### Community 4 - "Community 4"
Cohesion: 0.06
Nodes (31): bcryptjs, class-variance-authority, clsx, firebase, firebase-admin, lucide-react, next, next-auth (+23 more)

### Community 5 - "Community 5"
Cohesion: 0.07
Nodes (29): admin-app, dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts (+21 more)

### Community 6 - "Community 6"
Cohesion: 0.24
Nodes (6): geistMono, geistSans, metadata, Footer(), Navbar(), Providers()

### Community 8 - "Community 8"
Cohesion: 0.50
Nodes (3): next-auth, Session, User

## Knowledge Gaps
- **109 isolated node(s):** `eslintConfig`, `nextConfig`, `name`, `version`, `private` (+104 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `Community 4` to `Community 3`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Why does `Button` connect `Community 1` to `Community 2`, `Community 6`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **What connects `eslintConfig`, `nextConfig`, `name` to the rest of the system?**
  _109 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.07323943661971831 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.08758503401360544 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.10101010101010101 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.058823529411764705 - nodes in this community are weakly interconnected._