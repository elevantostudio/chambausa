# ⚡ Acciones Inmediatas para Resolver el Problema

## 📧 Email Correcto: scarborn2025@gmail.com

---

## ✅ PASO 1: Verificar si el Usuario Existe

Ejecuta en **Supabase SQL Editor**:

```sql
SELECT id, email, email_confirmed_at, created_at 
FROM auth.users 
WHERE LOWER(email) = LOWER('scarborn2025@gmail.com');
```

### Resultado A: Aparece un usuario
✅ El usuario existe. Ve al **PASO 3** directamente.

### Resultado B: No aparece nada
❌ El usuario no existe. Ve al **PASO 2**.

---

## 👤 PASO 2: Crear el Usuario (Si No Existe)

### Opción A: Desde Supabase Dashboard (MÁS FÁCIL)

1. **Supabase Dashboard** → Tu Proyecto
2. **Authentication** → **Users**
3. Click en **"Add user"** o el botón **"+"**
4. Completa:
   - **Email**: `scarborn2025@gmail.com`
   - **Password**: Establece una contraseña
   - **Auto Confirm User**: ✅ **Marca esto**
   - **Send invitation email**: ❌ Desmarca
5. **Create user**

### Opción B: Registrarse desde la App

1. Ve a tu app en Vercel
2. **Desactiva confirmación de email primero**:
   - Supabase Dashboard → Authentication → Providers → Email
   - Desactiva "Confirm email"
3. Regístrate desde la app con `scarborn2025@gmail.com`

---

## 👑 PASO 3: Hacer Admin

Una vez que el usuario existe, ejecuta en **Supabase SQL Editor**:

```sql
-- Opción más fácil (usa la función helper)
SELECT public.make_user_admin('scarborn2025@gmail.com');
```

O el script completo del archivo `HACER_ADMIN_AHORA.sql`

---

## 🔄 PASO 4: Verificar y Probar

1. **Verificar en SQL**:
```sql
SELECT 
  u.email,
  ur.role,
  u.email_confirmed_at
FROM auth.users u
LEFT JOIN public.user_roles ur ON ur.user_id = u.id
WHERE LOWER(u.email) = LOWER('scarborn2025@gmail.com');
```

Deberías ver `role: admin`

2. **En la App**:
   - Cierra sesión (si estabas logueado)
   - Inicia sesión con `scarborn2025@gmail.com` y tu password
   - Deberías poder acceder a `/admin`

---

## 🐛 Si Sigue Sin Funcionar

### El usuario no aparece después de crearlo:
- Verifica en Dashboard → Authentication → Users
- Busca por email en la lista
- Si aparece, usa ese email exacto (puede tener espacios o diferencias)

### Error al iniciar sesión:
- Verifica que `email_confirmed_at` no sea NULL
- Confirma el email manualmente si es necesario

