-- Order tracking: a photo of the order before it leaves, and when each step happened.
ALTER TABLE "Order" ADD COLUMN "readyPhoto" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Order" ADD COLUMN "statusTimes" TEXT NOT NULL DEFAULT '{}';

-- Reviews and customer photos can belong to a product. Reviews left from an order page wait for approval.
ALTER TABLE "Review" ADD COLUMN "productId" TEXT REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Review" ADD COLUMN "orderId" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Review" ADD COLUMN "photo" TEXT NOT NULL DEFAULT '';
CREATE INDEX "Review_productId_idx" ON "Review"("productId");
ALTER TABLE "CustomerPhoto" ADD COLUMN "productId" TEXT REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX "CustomerPhoto_productId_idx" ON "CustomerPhoto"("productId");

-- "Remind me next year": a customer asks to be reminded before a birthday or anniversary.
CREATE TABLE "Reminder" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "phone" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "occasion" TEXT NOT NULL DEFAULT 'Birthday',
    "forWhom" TEXT NOT NULL DEFAULT '',
    "day" TEXT NOT NULL,
    "orderCode" TEXT NOT NULL DEFAULT '',
    "sentYear" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "Reminder_day_idx" ON "Reminder"("day");
CREATE UNIQUE INDEX "Reminder_orderCode_occasion_key" ON "Reminder"("orderCode", "occasion");
