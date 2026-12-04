-- 070: Public image buckets accept only raster images.
-- SVG can carry script when the file is opened directly. Existing files stay
-- readable. This file is not applied by committing it. Run it only after review.

UPDATE storage.buckets
SET allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/gif', 'image/webp']
WHERE id IN ('conference-logos', 'page-images');
