-- Bakeries pay for what they sell: record the units each bakery reports as sold.
CREATE TABLE "StockSale" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "accountId" TEXT NOT NULL,
    "productId" TEXT,
    "name" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unitPrice" INTEGER NOT NULL,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StockSale_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "BakeryAccount" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "StockSale_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "StockSale_accountId_idx" ON "StockSale"("accountId");
