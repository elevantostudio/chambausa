-- ============================================
-- VERIFICAR Y CREAR USUARIO SI NO EXISTE
-- ============================================

-- Paso 1: Buscar usuario (case insensitive)
SELECT 
  id, 
  email, 
  email_confirmed_at, 
  created_at,
  raw_user_meta_data
FROM auth.users 
WHERE LOWER(email) = LOWER('scarborn2025@gmail.com');

-- Paso 2: Si NO aparece ningún resultado, el usuario no existe
-- En ese caso, tienes 2 opciones:

-- OPCIÓN A: Crear usuario manualmente desde Supabase Dashboard
-- 1. Authentication → Users → Add User
-- 2. Email: scarborn2025@gmail.com
-- 3. Password: (establece uno)
-- 4. Email Confirmed: ✅ Marca esto
-- 5. Click Create user

-- OPCIÓN B: Si quieres crear desde SQL (requiere permisos especiales)
-- NOTA: Esto normalmente no se puede hacer desde SQL Editor normal
-- porque requiere acceso directo a auth.users

-- Paso 3: DESPUÉS de que el usuario exista, ejecuta esto para hacerlo admin:
/*
DO $$
DECLARE
  user_uuid UUID;
BEGIN
  SELECT id INTO user_uuid
  FROM auth.users
  WHERE email = 'scarborn2025@gmail.com';
  
  IF user_uuid IS NULL THEN
    RAISE EXCEPTION 'Usuario aún no existe. Por favor crea el usuario primero desde Supabase Dashboard → Authentication → Users → Add User';
  ELSE
    -- Confirmar email
    UPDATE auth.users 
    SET email_confirmed_at = COALESCE(email_confirmed_at, NOW())
    WHERE id = user_uuid;
    
    -- Cambiar a admin
    DELETE FROM public.user_roles 
    WHERE user_id = user_uuid AND role = 'submissive';
    
    INSERT INTO public.user_roles (user_id, role)
    VALUES (user_uuid, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
    
    RAISE NOTICE '✅ Usuario % convertido a admin exitosamente', user_uuid;
  END IF;
END $$;
*/

-- Paso 4: Verificar usuarios existentes (para ver si hay alguno similar)
SELECT 
  id,
  email,
  email_confirmed_at,
  created_at
FROM auth.users
ORDER BY created_at DESC
LIMIT 10;

