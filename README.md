# Axarmala — printable kids learning store

Full-stack digital e-commerce website for parents of children aged **3–6**, built with Next.js 15, Prisma/PostgreSQL, Stripe Checkout and Netlify Blobs file storage.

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
5. In Stripe Dashboard, create webhook endpoint `https://YOUR_DOMAIN/api/webhook`, subscribed to `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, `charge.refunded`. Enter its signing secret as `STRIPE_WEBHOOK_SECRET`.
6. Set `NEXT_PUBLIC_SITE_URL=https://axarmala.com` in production, deploy the repository to Vercel and configure your domain DNS. Set all other secrets as Vercel environment variables.
7. Test **all** enabled currencies in Stripe test mode and confirm real webhook fulfillment before switching to live keys.

### Upload storage on Netlify

New administrator uploads use the site's persistent Netlify Blobs store automatically;
Supabase credentials and bucket setup are not required for new files. Cover images
are served by `/api/media/[file]`. PDFs remain private and are streamed only after
the existing paid-purchase check. Existing Supabase PDF paths continue to use the
legacy signed-download flow and still require their original storage configuration.

Uploads support PDFs up to 30MB and PNG, JPEG or WebP covers up to 8MB. The dashboard
sends 3MB parts to stay below the per-request payload limit and assembles the file
on the server. Save the product after upload to attach the new files to it.

### Important operational notes
- **No payment without a PDF**: checkout requires published products with a stored PDF file.
- Prices are stored as integer *minor units*. The default included currencies use 2 decimal places. For zero-decimal currencies, adapt the pricing code before enabling them. Stripe has special cases for some currencies.
- The storefront country is detected automatically and is read-only for visitors. On Netlify it comes from the `x-nf-geo` / `x-country` geolocation headers (Vercel and Cloudflare headers are also understood). Visitors from countries without an enabled storefront, or whose location is unknown, get the United States (USD) storefront. Opening another country's URL redirects to the visitor's own storefront, and checkout always charges in the detected storefront.
- When a product has no price for the visitor's country, its US (USD) price is shown and charged instead, labelled "Price in USD".
- The header search box suggests products as you type (name, description, subject and format such as "worksheet" or "e-book") and supports arrow keys, Enter and Escape. Enter without a highlighted suggestion opens the full results on the shop page.
- The store supports logged-in purchases, rather than guest checkout; this ensures downloads are linked to the account that paid.
- Cover images use the public `product-covers` storage bucket; PDFs stay in the private `digital-products` bucket.
- This is an initial release. Production use should additionally include email verification/password recovery, tax and GST/VAT review, legal policies, automated emails, logging/monitoring, rate limiting/bot protection, and end-to-end payment testing.


## Netlify: initial administrator account

The storefront uses Netlify Database automatically when `DATABASE_URL` is not
explicitly configured. Netlify applies the SQL migrations in
`netlify/database/migrations/` during deployment, creating the store tables and
seeding the supported countries. Preview deployments use their isolated database
branch. Do not run `prisma db push` against a Netlify-managed database; add a new
SQL migration for future schema changes.

The bootstrap administrator email is documented in `.env.example` as
`ADMIN_EMAIL=teamspacinn@gmail.com`. The **actual** `ADMIN_PASSWORD` is
intentionally never committed to the repository.

In **Netlify → Site configuration → Environment variables**, add:

- `ADMIN_EMAIL` = `teamspacinn@gmail.com`
- `ADMIN_PASSWORD` = a unique, private password of at least 12 characters
- `SESSION_SECRET` = another independent random secret of at least 32 characters

Administrator sign-in at `/login` accepts the server-side `ADMIN_EMAIL` and
`ADMIN_PASSWORD` configuration. On a matching login, it creates the missing
administrator account or restores the configured account's administrator access
and password. Passwords are stored only as bcrypt hashes. Environment credentials
are never sent to the browser. A valid `SESSION_SECRET` is required before any
account is created or updated by the authentication endpoint.

After the first successful administrator login, `ADMIN_PASSWORD` can be removed
from configuration; the saved database password continues to work. While it is
configured, it remains a recovery credential for the configured administrator
email. Changing it takes effect on the next deployment and successful login with
the new credential. Ordinary customers continue to sign in using their saved
account passwords. Open `/admin` after signing in.

The optional `npm run db:seed` command still seeds sample store data and can
create the initial administrator, but is no longer required for administrator
sign-in. That command does not reset an existing account's password.
Never put the real password in `.env.example` or GitHub commits.

### Cancelled checkout
Stripe's back button returns to a signed Axarmala URL which expires the open session and returns the shopper to the product or cart. The return handler attempts a Brevo notice immediately. Enable checkout.session.expired on the existing webhook for retry coverage. Only sessions with a recorded cancellation request qualify. Closing a tab, passive expiration, completed payments and missing email addresses do not generate notices.
