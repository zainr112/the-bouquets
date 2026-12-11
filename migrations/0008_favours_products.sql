-- The first four favours, with photos in public/favours/. They start hidden with placeholder prices:
-- set the real price and switch each one on in the studio.
-- Safe to run on a database that already has them (nothing is added twice).
INSERT OR IGNORE INTO "Product" ("id", "name", "slug", "description", "type", "price", "image", "trending", "active", "inStock", "createdAt", "updatedAt") VALUES
('fav-bridal-game-card', 'Would She Rather bridal game card', 'bridal-game-card',
 'A pink bridal shower game for your guests: twelve "would she rather" questions about the bride, with her name across the top. Guests tick their answers and add up their points.',
 'FAVOURS', 150, '/favours/bridal-game-card.jpg', 0, 0, 1, strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now'), strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now')),
('fav-dholki-dry-fruit-card', 'Dholki welcome card with dry fruit', 'dholki-dry-fruit-card',
 'A bright dholki welcome card with a sachet of mixed dry fruit on it, printed with your names. Lovely on every seat or handed out at the door.',
 'FAVOURS', 120, '/favours/dholki-dry-fruit-card.jpg', 0, 0, 1, strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now'), strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now')),
('fav-nikkah-chocolate-card', 'Nikkah welcome card with heart chocolate', 'nikkah-chocolate-card',
 'A soft floral nikkah welcome card with a gold heart chocolate, printed with both names and the date.',
 'FAVOURS', 180, '/favours/nikkah-chocolate-card.jpg', 0, 0, 1, strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now'), strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now')),
('fav-choorian-bangle-card', 'Choorian card with glass bangles', 'choorian-bangle-card',
 'A green and gold mayun card with a set of yellow glass bangles tied on with a ribbon, printed with your names.',
 'FAVOURS', 200, '/favours/choorian-bangle-card.jpg', 0, 0, 1, strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now'), strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now'));

-- Show them under Weddings too.
INSERT OR IGNORE INTO "_OccasionToProduct" ("A", "B")
SELECT o."id", p."id" FROM "Occasion" o, "Product" p
WHERE o."slug" IN ('weddings', 'nikkah-weddings')
  AND p."id" IN ('fav-bridal-game-card', 'fav-dholki-dry-fruit-card', 'fav-nikkah-chocolate-card', 'fav-choorian-bangle-card');
