-- Remove submissive role and add admin role for scarborn2025@gmail.com
-- NOTA: Este usuario solo existe en el entorno de Lovable original
-- En tu nuevo entorno, crea tu usuario admin manualmente después de registrarte

-- Solo ejecutar si el usuario existe (evita errores en nuevo entorno)
DO $$
DECLARE
  user_exists BOOLEAN;
BEGIN
  -- Verificar si el usuario existe en auth.users
  SELECT EXISTS(
    SELECT 1 FROM auth.users WHERE id = 'f957fb42-d2ed-44a3-9c30-67090adf954f'
  ) INTO user_exists;
  
  IF user_exists THEN
    -- Eliminar rol submissive si existe
    DELETE FROM public.user_roles 
    WHERE user_id = 'f957fb42-d2ed-44a3-9c30-67090adf954f' 
    AND role = 'submissive';
    
    -- Agregar rol admin (con ON CONFLICT para evitar duplicados)
    INSERT INTO public.user_roles (user_id, role)
    VALUES ('f957fb42-d2ed-44a3-9c30-67090adf954f', 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
END $$;