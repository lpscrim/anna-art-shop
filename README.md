# Anna Maia Art Shop

E-commerce site for an artist: product gallery, cart, Stripe checkout, and an admin dashboard for managing products, stock and orders.

**Live:** https://annamaiaart.com

> Freelance client project.

## Features
- Product gallery with categories, filters and a swipeable photo modal (lazy loading, blur placeholders)
- Slide-out cart (localStorage) with stock-level capping
- Stripe checkout with stock management and race-condition test script (`scripts/test-race-condition.mjs`)
- Order emails via Resend
- Admin dashboard (Supabase Auth, email allowlist, httpOnly session cookie): add/edit/delete products with cover and gallery images, pricing and stock; Supabase and Stripe records kept in sync
- SEO: sitemap, robots, Open Graph/Twitter metadata, on-demand revalidation
- Responsive, mobile-first layout with Framer Motion animation

## Tech stack
Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion, Supabase (PostgreSQL, Storage, Auth), Stripe (Connect), Resend, Vercel.

## What I built
The full site and admin area. It shares its architecture with my John Sloan Pottery build: I reused and adapted that foundation for a second artist.
