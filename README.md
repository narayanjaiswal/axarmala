# Axarmala — printable kids learning store

Full-stack digital e-commerce website for parents of children aged **3–6**, built with Next.js 15, Prisma/PostgreSQL, Stripe Checkout and Supabase Storage.

## Features
- Country-specific storefronts: `/au`, `/in`, `/us`, `/gb`, `/ca`, `/nz`, `/sg`, plus additional codes configured by an administrator.
- A configurable currency per country and independent product price per country, enforced server-side in Stripe checkout.
- E-books, worksheets, workbooks and bundles; product preview, cover, age and subject metadata.
- Administrator dashboard at `/admin`: products, cover/PDF uploads, country availability, currency, pricing, paid orders.
- User registration/login, paid purchase history and 60-second signed private PDF downloads.
- Verified Stripe webhook, unpublished item restrictions, server-side admin authorization.

## Installation
1. Create a PostgreSQL database and Supabase project. Create **private** bucket `digital-products` and **public** bucket `product-covers` in Supabase Storage.
2. Copy `.env.example` to `.env.local`. Fill every variable; use a random 32+ character `SESSION_SECRET`. NEVER put Stripe secrets or Supabase service role keys in git.
3. Run `npm install`, `npx prisma generate`, `npx prisma db push`, then `npm run db:seed`. Set `ADMIN_EMAIL` and a 12+ character `ADMIN_PASSWORD` for the initial administrator before seeding. Remove `ADMIN_PASSWORD` from production configuration after initial seeding.
4. Run `npm run dev`, visit `http://localhost:3000/au`, log in at `/login`, then open `/admin` to upload the Seasons book PDF, its cover image and publish it.
5. In Stripe Dashboard, create webhook endpoint `https://YOUR_DOMAIN/api/webhook`, subscribed to `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `charge.refunded`. Enter its signing secret as `STRIPE_WEBHOOK_SECRET`.
6. Set `NEXT_PUBLIC_SITE_URL=https://axarmala.com` in production, deploy the repository to Vercel and configure your domain DNS. Set all other secrets as Vercel environment variables.
7. Test **all** enabled currencies in Stripe test mode and confirm real webhook fulfillment before switching to live keys.

### Important operational notes
- **No payment without a PDF**: checkout requires published products with a stored PDF file.
- Prices are stored as integer *minor units*. The default included currencies use 2 decimal places. For zero-decimal currencies, adapt the pricing code before enabling them. Stripe has special cases for some currencies.
- Country selection uses Vercel or Cloudflare headers for the initial redirect with Australian fallback. Country paths and prices are determined by the **URL**, not the IP. Only enabled countries work. For country codes not in the initial edge map, visitors can use direct URLs or the country selector after enabling.
- The store supports logged-in purchases, rather than guest checkout; this ensures downloads are linked to the account that paid.
- Cover images use the public `product-covers` storage bucket; PDFs stay in the private `digital-products` bucket.
- This is an initial release. Production use should additionally include email verification/password recovery, tax and GST/VAT review, legal policies, automated emails, logging/monitoring, rate limiting/bot protection, and end-to-end payment testing.
