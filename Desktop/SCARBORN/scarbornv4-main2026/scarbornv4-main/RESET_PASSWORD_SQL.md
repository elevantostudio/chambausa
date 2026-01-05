# 🔧 Resetear Password con SQL (Solución Definitiva)

## 🎯 Problema
- El Dashboard de Supabase solo tiene "Send password recovery"
- El link del email te redirige pero NO muestra formulario de reset
- Necesitas establecer una contraseña AHORA

---

## ✅ SOLUCIÓN: Resetear con SQL

### Paso 1: Abrir SQL Editor
1. Ve a: https://supabase.com/dashboard
2. Tu proyecto Scarborn
3. Menú izquierdo: **SQL Editor**
4. Click **"New Query"** o abre un query nuevo

### Paso 2: Ejecutar SQL para Resetear Password

**⚠️ IMPORTANTE**: Reemplaza `'TU_NUEVA_PASSWORD_AQUI'` con la contraseña que quieres establecer.

```sql
-- Resetear password del admin
UPDATE auth.users
SET encrypted_password = crypt('TU_NUEVA_PASSWORD_AQUI', gen_salt('bf'))
WHERE email = 'scarborn2025@gmail.com';
```

### Paso 3: Verificar que Funcionó

```sql
-- Verificar que se actualizó (no verás la password encriptada, solo confirmar que existe)
SELECT 
  id, 
  email, 
  email_confirmed_at,
  created_at
FROM auth.users 
WHERE email = 'scarborn2025@gmail.com';
```

Deberías ver tu usuario con `email_confirmed_at` con una fecha.

---

## 🔐 Hacer que el Usuario Sea Admin (Si No Lo Es)

Si después de resetear el password aún no eres admin, ejecuta:

```sql
-- Hacer admin
DO $$
DECLARE
  user_uuid UUID;
BEGIN
  SELECT id INTO user_uuid
  FROM auth.users
  WHERE email = 'scarborn2025@gmail.com';
  
  IF user_uuid IS NULL THEN
    RAISE EXCEPTION 'Usuario no encontrado';
  ELSE
    -- Confirmar email
    UPDATE auth.users 
    SET email_confirmed_at = COALESCE(email_confirmed_at, NOW())
    WHERE id = user_uuid;
    
    -- Eliminar rol submissive si existe
    DELETE FROM public.user_roles 
    WHERE user_id = user_uuid AND role = 'submissive';
    
    -- Agregar rol admin
    INSERT INTO public.user_roles (user_id, role)
    VALUES (user_uuid, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
    
    RAISE NOTICE 'Usuario convertido a admin: %', user_uuid;
  END IF;
END $$;
```

---

## 🧪 Probar Login

1. Ve a: `https://scarborn.com`
2. Click en **Login**
3. Email: `scarborn2025@gmail.com`
4. Password: `TU_NUEVA_PASSWORD_AQUI` (la que pusiste en el SQL)
5. Click **Sign In**

**¡Debería funcionar!** ✅

---

## 🚨 Si SQL Falló

Si el SQL falla, probablemente falta la extensión `pgcrypto`. Ejecuta primero:

```sql
-- Habilitar extensión pgcrypto (solo una vez)
CREATE EXTENSION IF NOT EXISTS pgcrypto;
```

Luego intenta el UPDATE de nuevo.

---

## 📋 Checklist Completo

- [ ] Ejecutar SQL para resetear password
- [ ] Verificar que usuario existe
- [ ] Hacer usuario admin (si no lo es)
- [ ] Probar login con nueva contraseña
- [ ] Confirmar acceso a `/admin`

---

## 🎯 Resumen

**Ejecuta esto en Supabase SQL Editor:**

```sql
-- Resetear password
UPDATE auth.users
SET encrypted_password = crypt('TU_NUEVA_PASSWORD_AQUI', gen_salt('bf'))
WHERE email = 'scarborn2025@gmail.com';

-- Verificar
SELECT id, email, email_confirmed_at FROM auth.users WHERE email = 'scarborn2025@gmail.com';
```

**Después inicia sesión en scarborn.com con tu nueva contraseña** 🔐

