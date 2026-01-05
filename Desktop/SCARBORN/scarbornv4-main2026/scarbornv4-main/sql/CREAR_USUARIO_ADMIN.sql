-- ============================================
-- SCRIPT PARA CREAR USUARIO ADMIN
-- ============================================
-- ⚠️ IMPORTANTE: Este script NO crea usuarios, solo asigna el rol "admin"
-- 
-- PROCESO CORRECTO:
-- 1. Regístrate primero en la aplicación con tu email y password
-- 2. Luego ejecuta este script para convertirte en admin
-- 3. Usa tu email y password normal para iniciar sesión como admin
-- ============================================

-- OPCIÓN 1: Buscar tu usuario por email
-- Descomenta y ejecuta con tu email:

/*
SELECT id, email, created_at 
FROM auth.users 
WHERE email = 'scarborn2025@gmail.com';
*/

-- OPCIÓN 2: Ver todos los usuarios registrados
-- Útil si no recuerdas tu email exacto:

/*
SELECT id, email, created_at 
FROM auth.users 
ORDER BY created_at DESC;
*/

-- OPCIÓN 3: Crear admin directamente
-- Reemplaza 'TU_USER_ID_AQUI' con el UUID que obtuviste arriba:

/*
INSERT INTO public.user_roles (user_id, role)
VALUES ('TU_USER_ID_AQUI', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;
*/

-- ============================================
-- FUNCIÓN HELPER: Crear admin por email
-- ============================================
-- Esta función facilita crear admin con solo el email

CREATE OR REPLACE FUNCTION public.make_user_admin(user_email TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_uuid UUID;
BEGIN
  -- Buscar el user_id por email
  SELECT id INTO user_uuid
  FROM auth.users
  WHERE email = user_email;
  
  -- Si no existe, retornar false
  IF user_uuid IS NULL THEN
    RAISE EXCEPTION 'Usuario con email % no encontrado', user_email;
  END IF;
  
  -- Insertar rol admin
  INSERT INTO public.user_roles (user_id, role)
  VALUES (user_uuid, 'admin')
  ON CONFLICT (user_id, role) DO NOTHING;
  
  RETURN TRUE;
END;
$$;

-- ============================================
-- USO DE LA FUNCIÓN HELPER
-- ============================================
-- Ahora puedes crear admin simplemente con:

-- SELECT public.make_user_admin('tu-email@ejemplo.com');

-- ============================================
-- VERIFICAR QUE FUNCIONÓ
-- ============================================

/*
SELECT 
  ur.user_id,
  p.email,
  p.civil_name,
  ur.role,
  ur.assigned_at
FROM public.user_roles ur
JOIN public.profiles p ON p.id = ur.user_id
WHERE ur.role = 'admin'
ORDER BY ur.assigned_at DESC;
*/

