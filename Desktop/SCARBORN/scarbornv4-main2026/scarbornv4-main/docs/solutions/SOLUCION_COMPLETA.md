# ✅ Solución Completa: Registro + Crear Admin

## 🔧 Problema 1: Registro sin Email ni Acceso

### Solución Rápida (Recomendada para Desarrollo)

**Desactivar confirmación de email en Supabase:**

1. Ve a **Supabase Dashboard** → Tu Proyecto
2. **Authentication** → **Providers** → Click en **Email**
3. **Desactiva** la opción **"Confirm email"** o **"Enable email confirmations"**
4. **Save**

### Confirmar tu Usuario Manualmente

Ejecuta en **Supabase SQL Editor**:

```sql
-- Confirmar email de tu usuario
UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE email = 'scarborn2025@gmail.com' 
AND email_confirmed_at IS NULL;
```

---

## 👑 Problema 2: Crear Admin para scarborn2025@gmail.com

### Opción Más Fácil: Script Todo-en-Uno

Ejecuta **TODO** el contenido del archivo `CREAR_ADMIN_SCARBORN.sql` en Supabase SQL Editor:

```sql
-- Esto hace TODO de una vez:
-- 1. Verifica que el usuario existe
-- 2. Confirma el email si no está confirmado
-- 3. Elimina rol submissive
-- 4. Agrega rol admin
-- 5. Muestra resultado

DO $$
DECLARE
  user_uuid UUID;
BEGIN
  SELECT id INTO user_uuid
  FROM auth.users
  WHERE email = 'scarborn2025@gmail.com';
  
  IF user_uuid IS NULL THEN
    RAISE EXCEPTION 'Usuario no encontrado. Por favor regístrate primero en la app.';
  ELSE
    -- Confirmar email
    UPDATE auth.users 
    SET email_confirmed_at = COALESCE(email_confirmed_at, NOW())
    WHERE id = user_uuid;
    
    -- Eliminar submissive, agregar admin
    DELETE FROM public.user_roles 
    WHERE user_id = user_uuid AND role = 'submissive';
    
    INSERT INTO public.user_roles (user_id, role)
    VALUES (user_uuid, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
    
    RAISE NOTICE '✅ Usuario convertido a admin exitosamente';
  END IF;
END $$;

-- Verificar
SELECT 
  u.email,
  u.email_confirmed_at,
  ur.role,
  p.civil_name
FROM auth.users u
LEFT JOIN public.user_roles ur ON ur.user_id = u.id AND ur.role = 'admin'
LEFT JOIN public.profiles p ON p.id = u.id
WHERE u.email = 'scarborn2025@gmail.com';
```

---

## 🔄 Después de Ejecutar

1. **Cierra sesión** en la app (si estabas logueado)
2. **Inicia sesión** con:
   - Email: `scarborn2025@gmail.com`
   - Password: El que usaste al registrarte
3. Deberías poder:
   - ✅ Entrar a la app
   - ✅ Acceder a `/admin` (porque ya eres admin)

---

## 📋 Checklist

- [ ] Desactivada confirmación de email en Supabase
- [ ] Email confirmado manualmente (SQL)
- [ ] Rol admin asignado (SQL ejecutado)
- [ ] Cerrado sesión en la app
- [ ] Iniciado sesión de nuevo
- [ ] Verificado acceso a `/admin`

---

## 🐛 Si Sigue Sin Funcionar

### Verificar que el Usuario Existe:

```sql
SELECT id, email, email_confirmed_at 
FROM auth.users 
WHERE email = 'scarborn2025@gmail.com';
```

Si no aparece, el registro no se completó. Regístrate de nuevo.

### Verificar que es Admin:

```sql
SELECT ur.role, ur.assigned_at
FROM public.user_roles ur
JOIN auth.users u ON u.id = ur.user_id
WHERE u.email = 'scarborn2025@gmail.com';
```

Deberías ver `role: admin`.

### Si el Email No Está Confirmado:

```sql
UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE email = 'scarborn2025@gmail.com';
```

