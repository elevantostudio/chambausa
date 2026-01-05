# 🔧 Solución: Problemas de Registro y Crear Admin

## ❌ Problema 1: Registro sin Confirmación de Email

### Opción A: Desactivar Confirmación de Email (RÁPIDO)

1. Ve a tu proyecto en **Supabase Dashboard**
2. **Authentication** → **Providers** → **Email**
3. Desactiva la opción **"Confirm email"** o **"Enable email confirmations"**
4. Guarda los cambios

**⚠️ Nota**: Esto permite que los usuarios entren inmediatamente sin confirmar email (útil para desarrollo/pruebas)

### Opción B: Configurar Email (Producción)

Si quieres mantener confirmación de email:

1. **Supabase Dashboard** → **Authentication** → **Email Templates**
2. Verifica que el template de confirmación esté configurado
3. **Settings** → **Auth** → Verifica la configuración de SMTP

**En modo desarrollo**: Los emails pueden no enviarse. Revisa los logs en Authentication → Logs

---

## ✅ Solución 2: Crear Admin para scarborn2025@gmail.com

### Paso 1: Verificar que el Usuario Existe

Ejecuta en **Supabase SQL Editor**:

```sql
SELECT id, email, email_confirmed_at, created_at 
FROM auth.users 
WHERE email = 'scarborn2025@gmail.com';
```

Si no aparece, significa que el registro no se completó.

### Paso 2: Si el Usuario NO Existe

**Opción A**: Confirma el email primero
- Si Supabase envió un email, revisa tu bandeja (y spam)
- Click en el link de confirmación

**Opción B**: Desactiva confirmación de email (ver Opción A arriba) y regístrate de nuevo

**Opción C**: Crear usuario manualmente desde Supabase Dashboard
1. **Authentication** → **Users** → **Add User**
2. Email: `scarborn2025@gmail.com`
3. Password: (establece uno)
4. Email Confirmed: ✅ Marca esto
5. Click en **Create user**

### Paso 3: Hacer Admin (Una vez que el Usuario Existe)

Ejecuta en **Supabase SQL Editor**:

```sql
-- Opción más fácil: Usar la función helper
SELECT public.make_user_admin('scarborn2025@gmail.com');
```

O manualmente:

```sql
-- 1. Obtener el user_id
SELECT id FROM auth.users WHERE email = 'scarborn2025@gmail.com';

-- 2. Insertar rol admin (reemplaza UUID_AQUI con el id que obtuviste)
INSERT INTO public.user_roles (user_id, role)
VALUES ('UUID_AQUI', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;
```

---

## 🔍 Verificar que Todo Funcionó

### Verificar que el Usuario es Admin:

```sql
SELECT 
  ur.user_id,
  p.email,
  p.civil_name,
  ur.role,
  ur.assigned_at
FROM public.user_roles ur
JOIN public.profiles p ON p.id = ur.user_id
WHERE p.email = 'scarborn2025@gmail.com';
```

Deberías ver:
- `role: admin`
- El usuario en la lista

### Verificar en la App:

1. Cierra sesión (si estabas logueado)
2. Inicia sesión con `scarborn2025@gmail.com` y tu password
3. Deberías poder acceder a `/admin`

---

## 🐛 Si Sigue Sin Funcionar

### El usuario no puede iniciar sesión:

1. Verifica que el email esté confirmado:
```sql
SELECT email, email_confirmed_at 
FROM auth.users 
WHERE email = 'scarborn2025@gmail.com';
```

Si `email_confirmed_at` es `NULL`, confirma el email o:
```sql
-- Confirmar email manualmente
UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE email = 'scarborn2025@gmail.com';
```

### No aparece en /admin:

1. Verifica que el rol admin existe:
```sql
SELECT * FROM public.user_roles 
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'scarborn2025@gmail.com');
```

2. Cierra sesión y vuelve a iniciar sesión (los roles se verifican al login)

---

## 📝 Comando SQL Todo-en-Uno

Ejecuta esto en Supabase SQL Editor para hacer todo de una vez:

```sql
-- 1. Verificar/Crear admin para scarborn2025@gmail.com
DO $$
DECLARE
  user_uuid UUID;
BEGIN
  -- Buscar usuario
  SELECT id INTO user_uuid
  FROM auth.users
  WHERE email = 'scarborn2025@gmail.com';
  
  IF user_uuid IS NULL THEN
    RAISE NOTICE 'Usuario no encontrado. Por favor regístrate primero en la app.';
  ELSE
    -- Confirmar email si no está confirmado
    UPDATE auth.users 
    SET email_confirmed_at = COALESCE(email_confirmed_at, NOW())
    WHERE id = user_uuid;
    
    -- Agregar rol admin
    INSERT INTO public.user_roles (user_id, role)
    VALUES (user_uuid, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
    
    RAISE NOTICE 'Usuario % convertido a admin exitosamente', user_uuid;
  END IF;
END $$;

-- 2. Verificar resultado
SELECT 
  u.email,
  u.email_confirmed_at,
  ur.role,
  p.civil_name
FROM auth.users u
LEFT JOIN public.user_roles ur ON ur.user_id = u.id
LEFT JOIN public.profiles p ON p.id = u.id
WHERE u.email = 'scarborn2025@gmail.com';
```

