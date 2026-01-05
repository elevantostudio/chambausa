# 🔍 Verificar Usuario Admin - Guía Rápida

## 🎯 Objetivo
Verificar si tu usuario admin existe y sus credenciales son correctas.

---

## 📋 Paso 1: Verificar en Supabase

### Abrir Supabase SQL Editor
1. Ve a: https://supabase.com/dashboard
2. Selecciona tu proyecto
3. Menú izquierdo: **SQL Editor**
4. Click **New Query**

### Ejecutar Consulta
Copia y pega esto:

```sql
-- Ver si existe el usuario
SELECT 
  id, 
  email, 
  email_confirmed_at,
  created_at,
  last_sign_in_at
FROM auth.users 
WHERE email LIKE '%scarborn2025%'
ORDER BY created_at DESC;
```

### Resultados Posibles

#### ✅ **Si ves tu usuario:**
- Copia el **id** (UUID)
- Anota si `email_confirmed_at` tiene fecha (debe tenerla)
- Continúa al Paso 2

#### ❌ **Si NO ves ningún usuario:**
Necesitas crear el usuario primero. Ve a:
1. **Authentication** → **Users**
2. Click **"Add user"**
3. Completa:
   - **Email**: `scarborn2025@gmail.com`
   - **Password**: (establece una contraseña que recuerdes)
   - **Auto Confirm User**: ✅ **Marca esto**
   - **Send invitation email**: ❌ Desmarca
4. Click **Create user**
5. Vuelve a ejecutar el SQL arriba para verificar

---

## 📋 Paso 2: Verificar Rol Admin

Ejecuta en SQL Editor:

```sql
-- Ver roles del usuario
SELECT 
  u.email,
  ur.role,
  ur.assigned_at,
  p.civil_name
FROM auth.users u
LEFT JOIN public.user_roles ur ON ur.user_id = u.id
LEFT JOIN public.profiles p ON p.id = u.id
WHERE u.email LIKE '%scarborn2025%';
```

### Resultados Posibles

#### ✅ **Si ves `role: admin`:**
- Tu usuario es admin ✅
- Continúa al Paso 3

#### ❌ **Si ves `role: submissive` o no ves ningún rol:**
Necesitas convertirlo a admin:

```sql
-- Convertir a admin
SELECT public.make_user_admin('scarborn2025@gmail.com');
```

O ejecuta este script completo:

```sql
DO $$
DECLARE
  user_uuid UUID;
BEGIN
  SELECT id INTO user_uuid
  FROM auth.users
  WHERE LOWER(email) = LOWER('scarborn2025@gmail.com');
  
  IF user_uuid IS NULL THEN
    RAISE EXCEPTION 'Usuario no encontrado';
  ELSE
    UPDATE auth.users 
    SET email_confirmed_at = COALESCE(email_confirmed_at, NOW())
    WHERE id = user_uuid;
    
    DELETE FROM public.user_roles 
    WHERE user_id = user_uuid AND role = 'submissive';
    
    INSERT INTO public.user_roles (user_id, role)
    VALUES (user_uuid, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
    
    RAISE NOTICE 'Usuario convertido a admin: %', user_uuid;
  END IF;
END $$;
```

---

## 📋 Paso 3: Probar Login en scarborn.com

### Limpiar Navegador
1. Abre modo incógnito (Ctrl+Shift+N)
2. Ve a: `https://scarborn.com`
3. Click en **Login** o `/auth`

### Intentar Login
1. **Email**: `scarborn2025@gmail.com`
2. **Password**: [la contraseña que estableciste en Supabase]
3. Click **Sign In**

---

## 🚨 Si Sigue Sin Funcionar

### Opción A: Verificar Variables de Entorno en Vercel

1. Vercel Dashboard → Tu Proyecto
2. **Settings** → **Environment Variables**
3. Verifica que existan:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. Si faltan, agrégalas (ver dónde obtenerlas abajo)

### Opción B: Resetear Contraseña

Si olvidaste tu contraseña:

1. Ve a: `https://scarborn.com/auth`
2. Click en **"Forgot password?"**
3. Ingresa: `scarborn2025@gmail.com`
4. Revisa tu email (y carpeta de spam)
5. Click en el link de reset
6. Establece nueva contraseña

### Opción C: Verificar Configuración de Supabase

Verifica en Supabase Dashboard:
1. **Settings** → **Authentication** → **URL Configuration**
2. **Site URL**: `https://scarborn.com`
3. **Redirect URLs**: Debe incluir `https://scarborn.com/**`

---

## 📝 Dónde Obtener Variables de Entorno

Si necesitas las variables:

1. **Supabase Dashboard** → Tu Proyecto
2. **Settings** → **API**
3. Copia:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_PUBLISHABLE_KEY`

Agregar en Vercel:
1. Vercel Dashboard → Tu Proyecto
2. **Settings** → **Environment Variables**
3. Click **Add**
4. Nombre: `VITE_SUPABASE_URL`, Valor: [Project URL]
5. Marca: Production, Preview, Development
6. Save
7. Repite para `VITE_SUPABASE_PUBLISHABLE_KEY`

---

## ✨ Checklist Final

- [ ] Usuario existe en `auth.users`
- [ ] `email_confirmed_at` tiene fecha
- [ ] Usuario tiene rol `admin` en `user_roles`
- [ ] Site URL en Supabase es `https://scarborn.com`
- [ ] Redirect URLs incluyen `https://scarborn.com/**`
- [ ] Variables de entorno configuradas en Vercel
- [ ] Probado login en modo incógnito

---

**Ejecuta el SQL y comparte los resultados para ayudarte mejor** 🔍

