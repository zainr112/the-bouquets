-- Sale banners, discount vouchers and the customer contact list.
ALTER TABLE "Order" ADD COLUMN "voucherCode" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Order" ADD COLUMN "discount" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "Banner" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "subtitle" TEXT NOT NULL DEFAULT '',
    "code" TEXT NOT NULL DEFAULT '',
    "link" TEXT NOT NULL DEFAULT '/shop',
    "theme" TEXT NOT NULL DEFAULT 'blush',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "startsAt" DATETIME,
    "endsAt" DATETIME,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Voucher" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'PERCENT',
    "value" INTEGER NOT NULL,
    "minOrder" INTEGER NOT NULL DEFAULT 0,
    "maxUses" INTEGER NOT NULL DEFAULT 0,
    "uses" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "startsAt" DATETIME,
    "endsAt" DATETIME,
    "note" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "Voucher_code_key" ON "Voucher"("code");

CREATE TABLE "Contact" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "phone" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "source" TEXT NOT NULL DEFAULT '',
    "orders" INTEGER NOT NULL DEFAULT 0,
    "optedOut" BOOLEAN NOT NULL DEFAULT false,
    "lastOrder" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "Contact_phone_key" ON "Contact"("phone");

-- Save the numbers of everyone who has already ordered.
INSERT OR IGNORE INTO "Contact" ("id", "phone", "name", "source", "orders", "lastOrder", "createdAt")
SELECT 'c-' || lower(hex(randomblob(10))), p, name, src, n, last, first FROM (
  SELECT
    CASE WHEN d LIKE '0%' THEN '92' || substr(d, 2) WHEN d LIKE '3%' AND length(d) = 10 THEN '92' || d ELSE d END AS p,
    max(customerName) AS name,
    CASE WHEN min(notes LIKE 'Source:%') = 1 THEN 'Manual order' ELSE 'Website order' END AS src,
    count(*) AS n, max(createdAt) AS last, min(createdAt) AS first
  FROM (SELECT replace(replace(replace(replace(replace(phone, ' ', ''), '-', ''), '+', ''), '(', ''), ')', '') AS d, customerName, notes, createdAt FROM "Order")
  WHERE length(d) >= 10
  GROUP BY p
);
