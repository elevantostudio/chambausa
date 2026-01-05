# 🔧 Solución: Reset Password con URL Correcta

## ❌ Problema

El link de reset de password de Supabase te envía a `localhost` en lugar de tu URL de Vercel.

---

## ✅ Solución: Configurar URL de Redirección en Supabase

### Paso 1: Configurar Site URL en Supabase

1. Ve a **Supabase Dashboard** → Tu Proyecto
2. **Settings** → **Authentication** → **URL Configuration**
3. Busca **"Site URL"**
4. Cambia de `http://localhost:3000` o similar a:
   - Tu URL de Vercel: `https://tu-app.vercel.app`
   - O tu dominio personalizado si lo tienes

### Paso 2: Configurar Redirect URLs

En la misma sección:

1. Busca **"Redirect URLs"** o **"Redirect URLs (Allowlist)"**
2. Agrega estas URLs:
   ```
   https://tu-app.vercel.app/**
   https://tu-app.vercel.app/auth
   http://localhost:8080/**
   ```
3. **Save**

### Paso 3: Actualizar Email Templates (Opcional)

1. **Authentication** → **Email Templates**
2. Busca el template **"Reset Password"**
3. Verifica que el link use variables dinámicas como `{{ .ConfirmationURL }}` o `{{ .RedirectTo }}`
4. Esto asegura que use la URL correcta

---

## 🔄 Después de Configurar

1. **Pide un nuevo reset de password**:
   - Ve a la app
   - Click en "Olvidé mi contraseña" (si existe)
   - O desde Supabase Dashboard → Users → Reset Password

2. El nuevo link debería apuntar a tu URL de Vercel

---

## 🎯 Solución Alternativa: Resetear Desde Dashboard

Si no quieres lidiar con los links:

1. **Supabase Dashboard** → **Authentication** → **Users**
2. Busca `scarborn2025@gmail.com`
3. Click en el usuario
4. Busca **"Update Password"** o **"Reset Password"**
5. Establece nueva contraseña directamente
6. **Save**

Luego inicia sesión con la nueva contraseña.

---

## ✨ Nueva Funcionalidad: Reset de Password desde la App

He agregado funcionalidad de reset de password directamente en la app:

1. **En la página de login**, busca el link **"¿Olvidaste tu contraseña?"**
2. Ingresa tu email (`scarborn2025@gmail.com`)
3. Click en **"ENVIAR LINK DE RESET"**
4. Revisa tu email (y spam)
5. El link ahora te llevará a tu URL de Vercel (no a localhost)
6. Establece tu nueva contraseña
7. Inicia sesión con la nueva contraseña

**Ventaja**: El link de reset ahora usará automáticamente la URL de Vercel porque lo generamos desde la app con `window.location.origin`.

---

## 📝 Verificar Configuración

Para verificar que las URLs están bien configuradas:

1. **Settings** → **Authentication** → **URL Configuration**
2. Verifica:
   - **Site URL**: Tu URL de Vercel
   - **Redirect URLs**: Incluye tu URL de Vercel y localhost para desarrollo

---

## 🔧 Si Aún No Funciona

Puedes copiar el link de reset y modificarlo manualmente:

1. Cuando recibas el email de reset
2. Copia el link (será algo como `https://tu-proyecto.supabase.co/auth/v1/verify?token=...&type=recovery&redirect_to=http://localhost...`)
3. Cambia la parte `redirect_to=http://localhost...` por `redirect_to=https://tu-app.vercel.app/auth`
4. Abre el link modificado en el navegador

**Ejemplo**:
```
Original: ...&redirect_to=http://localhost:8080/auth
Modificado: ...&redirect_to=https://tu-app.vercel.app/auth
```

