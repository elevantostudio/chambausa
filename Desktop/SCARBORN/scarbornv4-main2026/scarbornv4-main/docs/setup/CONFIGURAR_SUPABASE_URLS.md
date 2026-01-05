# ⚙️ Configurar URLs en Supabase para Reset de Password

## 🎯 Problema

El link de reset de password te envía a `localhost` en lugar de tu URL de Vercel.

---

## ✅ Solución: Configurar URLs en Supabase Dashboard

### Paso 1: Site URL

1. Ve a **Supabase Dashboard** → Tu Proyecto
2. **Settings** → **Authentication** → **URL Configuration**
3. Busca **"Site URL"**
4. Cambia de:
   ```
   http://localhost:3000
   ```
   A:
   ```
   https://tu-app.vercel.app
   ```
   O tu dominio personalizado si lo tienes.

### Paso 2: Redirect URLs (Allowlist)

En la misma sección:

1. Busca **"Redirect URLs"** o **"Redirect URLs (Allowlist)"**
2. Agrega estas URLs (una por línea):
   ```
   https://tu-app.vercel.app/**
   https://tu-app.vercel.app/auth
   https://tu-app.vercel.app/auth?reset=true
   http://localhost:8080/**
   ```
3. **Save**

**Nota**: El `**` permite cualquier sub-ruta bajo ese dominio.

---

## 🔄 Después de Configurar

### Opción A: Usar Reset desde la App (RECOMENDADO)

1. Ve a tu app en Vercel
2. En la página de login, click en **"¿Olvidaste tu contraseña?"**
3. Ingresa `scarborn2025@gmail.com`
4. Click en **"ENVIAR LINK DE RESET"**
5. El link que recibas ahora debería apuntar a tu URL de Vercel

### Opción B: Resetear desde Dashboard

1. **Supabase Dashboard** → **Authentication** → **Users**
2. Busca `scarborn2025@gmail.com`
3. Click en el usuario
4. **"Update Password"** o **"Reset Password"**
5. Establece nueva contraseña
6. **Save**

---

## 📝 Verificar Configuración

Para verificar que las URLs están bien:

1. **Settings** → **Authentication** → **URL Configuration**
2. Verifica:
   - **Site URL**: `https://tu-app.vercel.app` (o tu dominio)
   - **Redirect URLs**: Incluye:
     - `https://tu-app.vercel.app/**`
     - `http://localhost:8080/**` (para desarrollo local)

---

## 🚀 Si Aún Tienes Problemas

### Modificar el Link Manualmente (Temporal)

Si recibes un link que apunta a localhost:

1. Copia el link del email
2. Busca la parte que dice `redirect_to=http://localhost...`
3. Cámbialo por `redirect_to=https://tu-app.vercel.app/auth?reset=true`
4. Abre el link modificado

**Ejemplo**:
```
Original:
...&redirect_to=http://localhost:8080/auth?reset=true

Modificado:
...&redirect_to=https://tu-app.vercel.app/auth?reset=true
```

---

## ✅ Checklist

- [ ] Site URL configurado en Supabase Dashboard
- [ ] Redirect URLs incluyen tu URL de Vercel
- [ ] Funcionalidad de reset agregada en la app (ya está implementada)
- [ ] Probar reset desde la app
- [ ] Verificar que el link apunta a Vercel (no localhost)

