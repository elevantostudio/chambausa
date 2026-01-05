# 👤 Crear Usuario Manualmente en Supabase

## ❌ Problema: Usuario No Existe

El error indica que el usuario `scarborn2025@gmail.com` no existe en `auth.users`, lo que significa que el registro no se completó exitosamente.

---

## ✅ Solución: Crear Usuario Manualmente

### Opción 1: Desde Supabase Dashboard (RECOMENDADO)

1. Ve a tu proyecto en **Supabase Dashboard**
2. **Authentication** → **Users**
3. Click en **"Add user"** o **"Create user"** o **"Invite user"**
4. Completa el formulario:
   - **Email**: `scarborn2025@gmail.com`
   - **Password**: (establece una contraseña)
   - **Auto Confirm User**: ✅ **Marca esto** (importante)
   - **Send invitation email**: ❌ Desmarca esto (ya no necesario)
5. Click en **"Create user"** o **"Send"**

**⚠️ IMPORTANTE**: Asegúrate de marcar **"Auto Confirm User"** para que pueda iniciar sesión inmediatamente.

### Opción 2: Desde SQL (Requiere Permisos Especiales)

Normalmente NO puedes crear usuarios directamente desde SQL Editor porque `auth.users` está protegido. Pero puedes intentar (puede que no funcione):

```sql
-- Solo funciona si tienes permisos especiales
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  confirmation_sent_at,
  confirmation_token,
  recovery_sent_at,
  recovery_token,
  email_change_sent_at,
  email_change,
  email_change_token_new,
  email_change_token_current,
  email_change_confirm_status,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  last_sign_in_at,
  phone,
  phone_confirmed_at,
  phone_change,
  phone_change_token,
  phone_change_sent_at,
  confirmed_at,
  email_change_token_current,
  email_change_confirm_status
)
VALUES (
  '00000000-0000-0000-0000-000000000000',  -- instance_id
  gen_random_uuid(),  -- id
  'authenticated',  -- aud
  'authenticated',  -- role
  'scarborn2025@gmail.com',  -- email
  crypt('tu_password_aqui', gen_salt('bf')),  -- encrypted_password (requiere extensión pgcrypto)
  NOW(),  -- email_confirmed_at
  NOW(),  -- confirmation_sent_at
  '',  -- confirmation_token
  NULL,  -- recovery_sent_at
  '',  -- recovery_token
  NULL,  -- email_change_sent_at
  '',  -- email_change
  '',  -- email_change_token_new
  '',  -- email_change_token_current
  0,  -- email_change_confirm_status
  NOW(),  -- created_at
  NOW(),  -- updated_at
  '{}',  -- raw_app_meta_data
  '{"civil_name": "Tu Nombre"}',  -- raw_user_meta_data
  false,  -- is_super_admin
  NULL,  -- last_sign_in_at
  NULL,  -- phone
  NULL,  -- phone_confirmed_at
  '',  -- phone_change
  '',  -- phone_change_token
  NULL,  -- phone_change_sent_at
  NOW(),  -- confirmed_at
  '',  -- email_change_token_current
  0  -- email_change_confirm_status
);
```

**⚠️ NOTA**: Esto probablemente fallará porque requiere permisos especiales y la estructura de auth.users es compleja.

---

## 🎯 Recomendación: Usar Dashboard

**Es mucho más fácil y seguro** crear el usuario desde el Dashboard de Supabase:

1. **Authentication** → **Users** → **Add user**
2. Email: `scarborn2025@gmail.com`
3. Password: (establece una)
4. **Auto Confirm User**: ✅ **MUY IMPORTANTE**
5. Create

---

## 📝 Después de Crear el Usuario

Una vez que el usuario exista, ejecuta el script para hacerlo admin:

```sql
-- Este script ahora debería funcionar
SELECT public.make_user_admin('scarborn2025@gmail.com');
```

---

## 🔍 Verificar que el Usuario Fue Creado

```sql
SELECT id, email, email_confirmed_at, created_at
FROM auth.users 
WHERE email = 'scarborn2025@gmail.com';
```

Deberías ver el usuario con su UUID.

