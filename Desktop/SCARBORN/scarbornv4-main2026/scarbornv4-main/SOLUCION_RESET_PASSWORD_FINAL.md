# 🔧 Solución Final: Reset de Password - Paso a Paso

## 🎯 Problema
- Click en "Olvidé mi contraseña"
- Recibes el email de Supabase
- Click en el link del email
- Te redirige a la app pero NO ves el formulario de reset

---

## ✅ SOLUCIÓN DEFINITIVA: Resetear desde Dashboard

**Esta es la forma MÁS RÁPIDA y que SIEMPRE FUNCIONA:**

### Paso 1: Abrir Supabase Dashboard
1. Ve a: https://supabase.com/dashboard
2. Inicia sesión
3. Selecciona tu proyecto **Scarborn**

### Paso 2: Ir a Users
1. Menú izquierdo: **Authentication** → **Users**
2. Busca tu email: `scarborn2025@gmail.com`
3. Si no lo ves, usa la búsqueda arriba

### Paso 3: Resetear Contraseña
1. Click en el usuario (en la fila)
2. Se abre un panel lateral
3. Busca el botón **"Reset Password"** o **"Update Password"**
4. Escribe tu NUEVA contraseña
5. Click **"Save"** o **"Update"**

### Paso 4: Probar Login
1. Ve a: `https://scarborn.com`
2. Click en **Login**
3. Email: `scarborn2025@gmail.com`
4. Password: [la nueva contraseña que acabas de establecer]
5. Click **Sign In**

**¡Debería funcionar!** ✅

---

## 🔄 ALTERNATIVA: Hacer que el Link de Email Funcione

Si quieres que el link de email funcione en el futuro:

### Paso 1: Configurar URLs en Supabase

1. **Settings** → **Authentication** → **URL Configuration**
2. **Site URL**: Debe ser `https://scarborn.com`
3. **Redirect URLs**: Debe incluir:
   ```
   https://scarborn.com/**
   https://scarborn.com/auth
   https://scarborn.com/auth?reset=true
   http://localhost:8080/**
   ```
4. **Save**

### Paso 2: Verificar Email Templates

1. **Authentication** → **Email Templates**
2. Busca **"Reset Password"**
3. El template debe incluir:
   ```
   {{ .ConfirmationURL }}
   ```
   O similar para que use la URL dinámica

### Paso 3: Probar de Nuevo

1. Desde `scarborn.com/auth`
2. Click **"¿Olvidaste tu contraseña?"**
3. Ingresa tu email
4. Click **"ENVIAR LINK"**
5. Revisa tu email
6. Click en el link
7. Debería mostrarte el formulario de reset

---

## 🚨 Si Aún No Funciona el Link de Email

### Método de Emergencia: Modificar el Link Manualmente

Cuando recibas el email con el link de reset:

1. **Copia el link** (se verá algo así):
   ```
   https://ljkxzbmcuqprxbtbzlpf.supabase.co/auth/v1/verify?token=abc123...&type=recovery&redirect_to=URL_VIEJA
   ```

2. **Reemplaza la parte de `redirect_to`** por:
   ```
   &redirect_to=https://scarborn.com/auth?reset=true
   ```

3. El link completo debería quedar:
   ```
   https://ljkxzbmcuqprxbtbzlpf.supabase.co/auth/v1/verify?token=abc123...&type=recovery&redirect_to=https://scarborn.com/auth?reset=true
   ```

4. **Abre el link modificado** en el navegador
5. Debería mostrarte el formulario de reset

---

## 📋 Checklist Final

- [ ] Resetear password desde Dashboard ✅ (MÁS RÁPIDO)
- [ ] Configurar Site URL en Supabase
- [ ] Configurar Redirect URLs en Supabase
- [ ] Verificar Email Templates
- [ ] Probar link de email
- [ ] Si no funciona: modificar link manualmente

---

## 🎯 MI RECOMENDACIÓN

**Usa el Dashboard**. Es:
- ✅ Más rápido (30 segundos)
- ✅ Más confiable (100% funciona)
- ✅ Sin dependencias de configuración
- ✅ Sin links que romperse

---

**Empieza por el Dashboard y después podemos arreglar el link de email si quieres** 🚀

