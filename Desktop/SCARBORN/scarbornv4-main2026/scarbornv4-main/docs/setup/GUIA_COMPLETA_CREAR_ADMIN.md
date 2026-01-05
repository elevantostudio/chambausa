# 📋 Guía Completa: Crear Admin para scarborn2025@gmail.com

## ❌ Problema Actual

El usuario `scarborn2025@gmail.com` **NO existe** en `auth.users`, por lo que no podemos asignarle el rol admin aún.

---

## ✅ Solución Paso a Paso

### PASO 1: Crear el Usuario en Supabase

**Opción A: Desde Dashboard (MÁS FÁCIL)**

1. Ve a **Supabase Dashboard** → Tu Proyecto
2. **Authentication** → **Users**
3. Click en **"Add user"** o **"Create user"** o el botón **"+"**
4. Completa:
   - **Email**: `scarborn2025@gmail.com`
   - **Password**: Establece una contraseña (la usarás para iniciar sesión)
   - **Auto Confirm User**: ✅ **Marca esto** (MUY IMPORTANTE)
   - **Send invitation email**: ❌ Desmarca
5. Click en **"Create user"** o **"Save"**

**Opción B: Registrar desde la App**

1. Ve a tu app en Vercel
2. Click en "Registrarse" o "Sign Up"
3. Email: `scarborn2025@gmail.com`
4. Password: (el que quieras)
5. Nombre civil: Tu nombre
6. Confirma edad
7. Click en "Comenzar Protocolo"

**⚠️ IMPORTANTE**: Si eliges esta opción, primero:
- Desactiva confirmación de email (Supabase Dashboard → Authentication → Providers → Email)
- O confirma el email manualmente después

---

### PASO 2: Verificar que el Usuario Existe

Ejecuta en **Supabase SQL Editor**:

```sql
SELECT id, email, email_confirmed_at, created_at
FROM auth.users 
WHERE email = 'scarborn2025@gmail.com';
```

**Deberías ver**:
- Un resultado con el UUID del usuario
- `email_confirmed_at` con una fecha (o NULL si no está confirmado)

Si **NO aparece nada**, el usuario aún no existe. Repite el Paso 1.

---

### PASO 3: Confirmar Email (Si No Está Confirmado)

```sql
UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE email = 'scarborn2025@gmail.com' 
AND email_confirmed_at IS NULL;
```

---

### PASO 4: Hacer Admin

Una vez que el usuario existe, ejecuta:

```sql
-- Opción más fácil
SELECT public.make_user_admin('scarborn2025@gmail.com');

-- O el script completo
DO $$
DECLARE
  user_uuid UUID;
BEGIN
  SELECT id INTO user_uuid
  FROM auth.users
  WHERE LOWER(email) = LOWER('scarborn2025@gmail.com');
  
  IF user_uuid IS NULL THEN
    RAISE EXCEPTION 'Usuario no encontrado. Crea el usuario primero desde Dashboard.';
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
    
    RAISE NOTICE '✅ Usuario convertido a admin';
  END IF;
END $$;
```

---

### PASO 5: Verificar que Funcionó

```sql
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

**Deberías ver**:
- `email`: scarborn2025@gmail.com
- `email_confirmed_at`: [fecha]
- `role`: admin
- `civil_name`: [tu nombre]

---

### PASO 6: Probar en la App

1. **Cierra sesión** en la app (si estabas logueado)
2. **Inicia sesión** con:
   - Email: `scarborn2025@gmail.com`
   - Password: El que estableciste
3. Deberías poder:
   - ✅ Entrar a la app
   - ✅ Acceder a `/admin`

---

## 🔍 Troubleshooting

### El usuario sigue sin aparecer después de crearlo

1. Verifica que lo creaste correctamente en Dashboard
2. Ejecuta esto para ver TODOS los usuarios:
```sql
SELECT email, created_at 
FROM auth.users 
ORDER BY created_at DESC;
```

### Error al iniciar sesión después de crear usuario

1. Verifica que `email_confirmed_at` no sea NULL:
```sql
SELECT email, email_confirmed_at 
FROM auth.users 
WHERE email = 'scarborn2025@gmail.com';
```

2. Si es NULL, confírmalo:
```sql
UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE email = 'scarborn2025@gmail.com';
```

### No aparece como admin

1. Verifica el rol:
```sql
SELECT * FROM public.user_roles 
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'scarborn2025@gmail.com');
```

2. Si no aparece, ejecuta de nuevo el script del Paso 4

