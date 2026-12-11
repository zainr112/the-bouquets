-- The "Nikkah & Weddings" occasion is now just "Weddings", at /occasions/weddings.
-- Old links to /occasions/nikkah-weddings are sent on to the new address by the occasion page.
-- Does nothing if the occasion was already renamed in the studio, or if a "weddings" occasion exists.
UPDATE "Occasion" SET "name" = 'Weddings', "slug" = 'weddings'
WHERE "slug" = 'nikkah-weddings'
  AND NOT EXISTS (SELECT 1 FROM "Occasion" WHERE "slug" = 'weddings');
