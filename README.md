# Anna Maia Art

Online shop for an artist, with a gallery, cart, Stripe checkout and an admin dashboard for products, stock and orders.

**Live:** [annamaiaart.com](https://annamaiaart.com) · **Built:** April 2026 · Freelance client project

**Case study:** [lewisscrimgeour.com/projects/anna-maia-art](https://lewisscrimgeour.com/projects/anna-maia-art)

## Features
- Gallery with categories, filters and a swipeable photo modal (lazy loading, blur placeholders)
- Slide-out cart (localStorage) that caps quantities at available stock
- Stripe checkout with server-side stock management, plus a race-condition test script (`scripts/test-race-condition.mjs`)
- Order emails via Resend
- Admin dashboard (Supabase Auth, email allowlist, httpOnly session cookie): add, edit and remove products with cover and gallery images, prices and stock, with Supabase and Stripe records kept in sync
- SEO: sitemap, robots, Open Graph and Twitter metadata, on-demand revalidation
- Responsive, mobile-first layout with Framer Motion animation

## Tech stack
Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion, Supabase (PostgreSQL, Storage, Auth), Stripe (Elements, Connect), Resend, Vercel.

## My role
I designed and built the whole site and admin area. It shares its architecture with my [John Sloan Pottery](https://github.com/lpscrim/john-sloan-pottery) build, which I adapted for a second artist.

## Running locally
```bash
npm install
npm run dev     # http://localhost:3000
```
Needs your own Supabase, Stripe and Resend keys in `.env.local` (not included in the repo).
