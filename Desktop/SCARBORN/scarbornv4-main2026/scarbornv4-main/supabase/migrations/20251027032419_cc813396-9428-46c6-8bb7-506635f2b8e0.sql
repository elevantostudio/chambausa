-- Hacer públicos los buckets de audio para que los reproductores funcionen
UPDATE storage.buckets 
SET public = true 
WHERE id IN ('ritual-audio', 'command-audio');