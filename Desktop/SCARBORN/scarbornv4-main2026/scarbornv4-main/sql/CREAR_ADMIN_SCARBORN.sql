-- ============================================
-- CREAR ADMIN PARA scarborn2025@gmail.com
-- ============================================
-- Ejecutar esto en Supabase SQL Editor

-- Paso 1: Verificar si el usuario existe (con búsqueda flexible)
SELECT id, email, email_confirmed_at, created_at 
FROM auth.users 
WHERE LOWER(email) = LOWER('scarborn2025@gmail.com');

-- Si no aparece ningún resultado arriba:
-- 1. Verifica que te hayas registrado en la app O
-- 2. Crea el usuario desde Supabase Dashboard → Authentication → Users → Add User

-- Paso 2: Si el usuario existe, hacer todo de una vez
DO $$
DECLARE
  user_uuid UUID;
BEGIN
  -- Buscar usuario (case insensitive por si acaso)
  SELECT id INTO user_uuid
  FROM auth.users
  WHERE LOWER(email) = LOWER('scarborn2025@gmail.com');
  
  IF user_uuid IS NULL THEN
    RAISE EXCEPTION 'Usuario no encontrado. Por favor crea el usuario primero desde Supabase Dashboard → Authentication → Users → Add User. Marca "Auto Confirm User" al crearlo.';
  ELSE
    -- Confirmar email si no está confirmado
    UPDATE auth.users 
    SET email_confirmed_at = COALESCE(email_confirmed_at, NOW())
    WHERE id = user_uuid;
    
    -- Eliminar rol submissive si existe
    DELETE FROM public.user_roles 
    WHERE user_id = user_uuid 
    AND role = 'submissive';
    
    -- Agregar rol admin
    INSERT INTO public.user_roles (user_id, role)
    VALUES (user_uuid, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
    
    RAISE NOTICE '✅ Usuario % convertido a admin exitosamente', user_uuid;
  END IF;
END $$;

-- Paso 3: Verificar que funcionó
SELECT 
  u.email,
  u.email_confirmed_at,
  ur.role,
  ur.assigned_at,
  p.civil_name
FROM auth.users u
LEFT JOIN public.user_roles ur ON ur.user_id = u.id AND ur.role = 'admin'
LEFT JOIN public.profiles p ON p.id = u.id
WHERE u.email = 'scarborn2025@gmail.com';

-- Deberías ver:
-- email: scarborn2025@gmail.com
-- email_confirmed_at: [fecha]
-- role: admin
-- assigned_at: [fecha]
-- civil_name: [tu nombre]

