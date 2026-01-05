-- ============================================
-- SCRIPT RÁPIDO: Hacer Admin a scarborn2025@gmail.com
-- ============================================
-- Ejecuta TODO este script en Supabase SQL Editor

-- Primero verificar si existe
SELECT id, email, email_confirmed_at, created_at 
FROM auth.users 
WHERE LOWER(email) = LOWER('scarborn2025@gmail.com');

-- Si aparece un resultado arriba, ejecuta esto:
DO $$
DECLARE
  user_uuid UUID;
BEGIN
  -- Buscar usuario (case insensitive)
  SELECT id INTO user_uuid
  FROM auth.users
  WHERE LOWER(email) = LOWER('scarborn2025@gmail.com');
  
  IF user_uuid IS NULL THEN
    RAISE EXCEPTION 'Usuario no encontrado. Por favor:
    
1. Ve a Supabase Dashboard → Authentication → Users → Add User
2. Crea el usuario con email: scarborn2025@gmail.com
3. Establece una contraseña
4. Marca "Auto Confirm User"
5. Click Create user
6. Luego ejecuta este script de nuevo';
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

-- Verificar resultado
SELECT 
  u.email,
  u.email_confirmed_at,
  ur.role,
  ur.assigned_at,
  p.civil_name
FROM auth.users u
LEFT JOIN public.user_roles ur ON ur.user_id = u.id AND ur.role = 'admin'
LEFT JOIN public.profiles p ON p.id = u.id
WHERE LOWER(u.email) = LOWER('scarborn2025@gmail.com');

-- Deberías ver:
-- email: scarborn2025@gmail.com
-- email_confirmed_at: [fecha]
-- role: admin
-- assigned_at: [fecha]
-- civil_name: [tu nombre]

