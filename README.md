# The Bouquets — online store + studio portal

Next.js 16 · Tailwind CSS 4 · Motion · Prisma on Cloudflare D1 · photos in R2 · runs on Cloudflare Workers via OpenNext

## Run it

```bash
npm install
cp .dev.vars.example .dev.vars   # then set ADMIN_PASSWORD and SESSION_SECRET
npm run setup     # creates the local D1 database + sample products, occasions, bakery accounts
npm run dev       # http://localhost:3000
```

- **Store:** http://localhost:3000
- **Studio portal:** http://localhost:3000/admin. The first time, sign in with any username and the `ADMIN_PASSWORD` from `.dev.vars`: that creates the first owner account (see *Staff accounts* below)

`npm run dev` uses local copies of the D1 database and the R2 photo bucket, kept in `.wrangler/state`.
To try the real Workers runtime before deploying: `npm run preview` (http://localhost:8787).

## What's where

| Store page | Path |
|---|---|
| Home (hero, occasions, trending, make-your-own, stores) | `/` |
| Shop with type / occasion filters | `/shop` |
| Occasion pages (Birthday, Anniversary, Mother's Day…) | `/occasions/[slug]` |
| Trending | `/trending` |
| Make your own → opens WhatsApp with the details | `/make-your-own` |
| Basket → checkout (COD / bank transfer) → order saved to portal | `/checkout` |

| Portal | |
|---|---|
| Overview | new orders, monthly revenue, bakery balances, upcoming deliveries |
| Orders | website orders + "Log an order" for Insta/WhatsApp orders, status & payment tracking |
| Products | add/edit, photo upload, trending / in-stock / visible toggles |
| Occasions | add/rename event categories and their colours |
| Finance → Bakery accounts | one per Cake A Lot branch: **Deliver stock** creates an invoice, record payments, take back unsold stock (credit), see stock at each branch and balance owed |
| Finance → Invoices | printable / save-as-PDF, WhatsApp payment reminder to the branch contact |
| Finance → Expenses | flowers, packaging, riders… feeds the monthly profit view |
| Settings | WhatsApp number, Instagram, delivery fee, free-delivery threshold, bank details, announcement bar |

## First things to change (Admin → Settings)
1. Your real **WhatsApp number** (every WhatsApp button uses it)
2. Instagram handle, bank details, delivery fee
3. Bakery accounts: the 3 Cake A Lot branches are **samples**, so rename them to the real branches with their addresses
4. Upload real product photos (portrait 4:5 looks best). Until then, illustrations are shown.

## Going live on Cloudflare Workers

The site runs on Cloudflare Workers through the [OpenNext adapter](https://opennext.js.org/cloudflare):

| Piece | Where it lives | Binding in `wrangler.jsonc` |
|---|---|---|
| Database (Prisma) | D1 database `the-bouquets` | `DB` |
| Product photos (`/uploads/…`) | R2 bucket `the-bouquets-uploads` | `UPLOADS` |
| Next.js page cache | R2 bucket `the-bouquets-opennext-cache` | `NEXT_INC_CACHE_R2_BUCKET` |
| Logo resizing (`next/image`) | Cloudflare Images | `IMAGES` |
| Admin password, session secret | Worker secrets | `ADMIN_PASSWORD`, `SESSION_SECRET` |

### First deploy, step by step

1. **Cloudflare account.** Sign up at dash.cloudflare.com (the free Workers plan is enough to start).
   In the dashboard open **R2 Object Storage** once and enable it (it asks for a card, but the free tier is 10 GB).
2. **Log in from this folder:**
   ```bash
   npm install
   npx wrangler login
   ```
3. **Create the database:**
   ```bash
   npx wrangler d1 create the-bouquets
   ```
   Copy the `database_id` it prints into `wrangler.jsonc` (replace `00000000-0000-0000-0000-000000000000`).
4. **Create the two R2 buckets:**
   ```bash
   npx wrangler r2 bucket create the-bouquets-uploads
   npx wrangler r2 bucket create the-bouquets-opennext-cache
   ```
5. **Create the tables:**
   ```bash
   npm run db:migrate:remote
   ```
6. **Add data.** Pick **one** of these:
   - *Fresh shop with sample data:* `npm run db:seed:remote`
   - *Bring over your existing shop* (orders, products, bakery accounts from `prisma/bouquets.db` and photos from `uploads/`):
     ```bash
     npx tsx scripts/sqlite-to-d1.ts prisma/bouquets.db data-export.sql
     npx wrangler d1 execute the-bouquets --remote --file data-export.sql
     bash scripts/upload-photos-to-r2.sh
     ```
     Don't run the seed as well: the sample products would clash with your real ones.
7. **Set the secrets** (you'll be prompted for each value):
   ```bash
   npx wrangler secret put ADMIN_PASSWORD
   npx wrangler secret put SESSION_SECRET     # any random string of 16+ characters
   ```
   On the very first deploy the Worker may not exist yet. If `secret put` says so, run step 8 first, then come back to this step.
8. **Deploy.** Either from your computer:
   ```bash
   npm run deploy
   ```
   It prints your URL, e.g. `https://the-bouquets.<your-subdomain>.workers.dev`. Open `/admin` and sign in (see *Staff accounts* below).

   …or from GitHub with **Workers Builds** (Dashboard → Workers & Pages → `the-bouquets` → Settings → Build):
   - Build command: `npm run build` (runs the OpenNext build, which also runs `next build`)
   - Deploy command: `npx wrangler deploy`
   - The `database_id` from step 3 must be committed in `wrangler.jsonc`, and steps 4–7 done once beforehand.
9. **Your own domain (optional).** Dashboard → Workers & Pages → `the-bouquets` → Settings → Domains & Routes → Add → Custom domain (the domain must be on Cloudflare).

### Later changes

- **Code changes:** `npm run deploy`.
- **Database changes:** edit `prisma/schema.prisma`, then
  ```bash
  npm run db:migration:new describe_the_change   # writes migrations/000N_describe_the_change.sql via prisma migrate diff
  npm run db:migrate:local                       # try it locally
  npm run db:migrate:remote                      # then on the live database
  ```
- **Sample data:** edit `prisma/seed.ts`, then `npm run db:seed:sql` to regenerate `prisma/seed.sql`.
- **Logs:** `npx wrangler tail`, or Workers & Pages → `the-bouquets` → Logs.
- **Back up the database:** `npx wrangler d1 export the-bouquets --remote --output backup.sql`.

### Good to know
- `next` is pinned to **16.4.6**. Next 16.5 loads a build manifest at runtime in a way the current OpenNext adapter (1.20.x) doesn't patch, so every page answers *Internal Server Error* on Workers. Upgrade only once an OpenNext release supports 16.5, and check with `npm run preview` first.
- Photo URLs stay `/uploads/<file>`; the route reads them from R2 and caches them for a year.

## Staff accounts

- **First sign-in:** while there are no accounts yet, signing in with any username and the `ADMIN_PASSWORD` secret creates an **owner** account with that username. You are then asked to choose your own password. From then on `ADMIN_PASSWORD` no longer signs anyone in.
- **Owners** see everything, including Finance, Settings and **Team** (add people, reset passwords, change roles, deactivate or delete accounts). There is always at least one active owner.
- **Staff** can manage orders, products, occasions, reviews and the flower cart. They don't see finance, settings or the team.
- Everyone can change their name and password under **My account**. Changing a password signs that person out on their other devices.
- Forgotten password: an owner resets it on the Team page.
