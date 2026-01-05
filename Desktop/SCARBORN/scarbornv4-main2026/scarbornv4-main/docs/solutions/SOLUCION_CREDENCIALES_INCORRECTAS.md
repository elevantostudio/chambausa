# 🔐 Solución: Credenciales Incorrectas

## ❌ Problema

Ya eres admin pero no puedes iniciar sesión porque dice que las credenciales son incorrectas.

---

## ✅ Soluciones

### Opción 1: Resetear Password desde Supabase Dashboard (MÁS FÁCIL)

1. Ve a **Supabase Dashboard** → Tu Proyecto
2. **Authentication** → **Users**
3. Busca el usuario `scarborn2025@gmail.com`
4. Click en el usuario para abrir detalles
5. Busca la opción **"Reset Password"** o **"Update Password"**
6. Establece una nueva contraseña
7. **Guarda**

Ahora intenta iniciar sesión con la nueva contraseña.

---

### Opción 2: Enviar Link de Reset de Password

Si el reset desde Dashboard no funciona:

1. En la app, en la página de login
2. Busca un link de **"Olvidé mi contraseña"** o **"Reset Password"**
3. Ingresa `scarborn2025@gmail.com`
4. Revisa tu email (y spam) para el link de reset
5. Click en el link y establece nueva contraseña

---

### Opción 3: Crear Nueva Contraseña desde SQL (Si tienes permisos)

⚠️ **Nota**: Esto requiere permisos especiales y puede no funcionar.

```sql
-- Solo funciona si tienes acceso al schema auth
-- Normalmente NO funciona desde SQL Editor normal

-- Mejor opción: Usar Dashboard o reset link
```

---

### Opción 4: Verificar el Usuario y Confirmar Estado

Ejecuta esto para verificar el estado del usuario:

```sql
SELECT 
  email,
  email_confirmed_at,
  created_at,
  encrypted_password IS NOT NULL as has_password
FROM auth.users 
WHERE email = 'scarborn2025@gmail.com';
```

Si `has_password` es `false`, el usuario no tiene contraseña establecida.

---

## 🎯 Solución Recomendada

**Usa Supabase Dashboard** para resetear el password:

1. **Authentication** → **Users**
2. Busca `scarborn2025@gmail.com`
3. Click en el usuario
4. **"Update Password"** o **"Reset Password"**
5. Establece nueva contraseña
6. **Save**

Luego:
1. Cierra sesión en la app (si estabas logueado)
2. Inicia sesión con:
   - Email: `scarborn2025@gmail.com`
   - Password: La nueva que estableciste
3. Deberías poder entrar y acceder a `/admin`

---

## 🔍 Si Sigue Sin Funcionar

### Verificar que el Email Está Confirmado:

```sql
UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE email = 'scarborn2025@gmail.com' 
AND email_confirmed_at IS NULL;
```

### Verificar que el Usuario Puede Iniciar Sesión:

A veces después de crear usuario manualmente, necesitas:
1. Resetear el password desde Dashboard
2. Confirmar el email manualmente
3. Intentar login de nuevo

---

## 📝 Checklist

- [ ] Password reseteado desde Supabase Dashboard
- [ ] Email confirmado (email_confirmed_at no es NULL)
- [ ] Rol admin asignado (verificado en user_roles)
- [ ] Intento de login con email y nueva contraseña
- [ ] Si falla, revisar consola del navegador (F12) para errores

