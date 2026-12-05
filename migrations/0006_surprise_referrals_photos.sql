-- Surprise orders, refer-a-friend codes and the happy customers photo wall.
ALTER TABLE "Order" ADD COLUMN "secretSender" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Order" ADD COLUMN "referralCode" TEXT NOT NULL DEFAULT '';

ALTER TABLE "Contact" ADD COLUMN "referralCode" TEXT;
CREATE UNIQUE INDEX "Contact_referralCode_key" ON "Contact"("referralCode");

-- A reward voucher made for one customer (e.g. for referring a friend).
ALTER TABLE "Voucher" ADD COLUMN "forPhone" TEXT NOT NULL DEFAULT '';

CREATE TABLE "CustomerPhoto" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "image" TEXT NOT NULL,
    "caption" TEXT NOT NULL DEFAULT '',
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
