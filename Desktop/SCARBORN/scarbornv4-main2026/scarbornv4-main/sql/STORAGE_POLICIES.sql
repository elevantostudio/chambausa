-- ============================================
-- POLÍTICAS RLS PARA STORAGE BUCKETS
-- ============================================
-- Ejecutar este script después de crear los buckets en Supabase Dashboard
-- 
-- ⚠️ NOTA: RLS ya está habilitado por defecto en storage.objects
-- No es necesario ni posible habilitarlo manualmente
-- ============================================

-- Verificar si los buckets existen (opcional, solo para referencia)
-- SELECT id, name, public FROM storage.buckets 
-- WHERE id IN ('command-photos', 'command-audio');

-- ============================================
-- POLICIES PARA command-photos
-- ============================================

-- Usuarios pueden subir sus propias fotos
DROP POLICY IF EXISTS "Users can upload command photos" ON storage.objects;
CREATE POLICY "Users can upload command photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'command-photos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Usuarios pueden ver sus propias fotos
DROP POLICY IF EXISTS "Users can view own command photos" ON storage.objects;
CREATE POLICY "Users can view own command photos"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'command-photos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Usuarios pueden actualizar sus propias fotos
DROP POLICY IF EXISTS "Users can update own command photos" ON storage.objects;
CREATE POLICY "Users can update own command photos"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'command-photos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
)
WITH CHECK (
  bucket_id = 'command-photos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Usuarios pueden eliminar sus propias fotos
DROP POLICY IF EXISTS "Users can delete own command photos" ON storage.objects;
CREATE POLICY "Users can delete own command photos"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'command-photos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Admins pueden ver todas las fotos
DROP POLICY IF EXISTS "Admins can view all command photos" ON storage.objects;
CREATE POLICY "Admins can view all command photos"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'command-photos' 
  AND public.has_role(auth.uid(), 'admin'::public.app_role)
);

-- ============================================
-- POLICIES PARA command-audio
-- ============================================

-- Usuarios pueden subir sus propios audios
DROP POLICY IF EXISTS "Users can upload command audio" ON storage.objects;
CREATE POLICY "Users can upload command audio"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'command-audio' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Usuarios pueden ver sus propios audios
DROP POLICY IF EXISTS "Users can view own command audio" ON storage.objects;
CREATE POLICY "Users can view own command audio"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'command-audio' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Usuarios pueden actualizar sus propios audios
DROP POLICY IF EXISTS "Users can update own command audio" ON storage.objects;
CREATE POLICY "Users can update own command audio"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'command-audio' 
  AND auth.uid()::text = (storage.foldername(name))[1]
)
WITH CHECK (
  bucket_id = 'command-audio' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Usuarios pueden eliminar sus propios audios
DROP POLICY IF EXISTS "Users can delete own command audio" ON storage.objects;
CREATE POLICY "Users can delete own command audio"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'command-audio' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Admins pueden ver todos los audios
DROP POLICY IF EXISTS "Admins can view all command audio" ON storage.objects;
CREATE POLICY "Admins can view all command audio"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'command-audio' 
  AND public.has_role(auth.uid(), 'admin'::public.app_role)
);

-- ============================================
-- VERIFICAR POLICIES CREADAS
-- ============================================
-- Descomenta para verificar:
/*
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'storage' 
  AND tablename = 'objects'
  AND policyname LIKE '%command%'
ORDER BY policyname;
*/
