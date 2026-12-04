-- Message to write on a cake, per order line.
ALTER TABLE "OrderItem" ADD COLUMN "message" TEXT NOT NULL DEFAULT '';
