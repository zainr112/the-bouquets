# The Bouquets — online store + studio portal

Next.js 16 · Tailwind CSS 4 · Motion · Prisma (SQLite locally)

## Run it

```bash
npm install
npm run setup     # creates the database + sample products, occasions, bakery accounts
npm run dev       # http://localhost:3000
```

- **Store:** http://localhost:3000
- **Studio portal:** http://localhost:3000/admin, password is `ADMIN_PASSWORD` in `.env` (change it!)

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

## Going live
SQLite + local `uploads/` folder works on any VPS (e.g. a small DigitalOcean/Hetzner server with `npm run build && npm start`).
For Vercel-style hosting, switch `prisma/schema.prisma` to Postgres (e.g. Neon/Supabase) and move image uploads to cloud storage, because those hosts don't keep files on disk.
