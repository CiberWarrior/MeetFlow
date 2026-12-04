-- 069: Stop anonymous and signed-in clients from writing public image buckets.
--
-- Logos and page images are uploaded by the service-role API after an admin
-- permission check. Public read stays, so existing image URLs keep working.
-- This file is not applied by committing it. Run it only after review.

DROP POLICY IF EXISTS "Allow public upload conference logos" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated update conference logos" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated delete conference logos" ON storage.objects;

DROP POLICY IF EXISTS "Allow authenticated upload page images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated delete page images" ON storage.objects;
