# 🌐 Configurar Dominio scarborn.com en Supabase

## ❌ Problema

Al cambiar a dominio personalizado `scarborn.com`, Supabase rechaza las credenciales porque no reconoce el nuevo dominio.

---

## ✅ Solución: Actualizar URLs en Supabase Dashboard

### 🔧 Paso 1: Actualizar Site URL

1. Ve a **Supabase Dashboard** → Tu Proyecto
2. **Settings** → **Authentication** → **URL Configuration**
3. Busca **"Site URL"**
4. Cámbiala a:
   ```
   https://scarborn.com
   ```
5. **Save**

### 🔧 Paso 2: Actualizar Redirect URLs

En la misma sección:

1. Busca **"Redirect URLs"** o **"Redirect URLs (Allowlist)"**
2. **BORRA** las URLs viejas si existen
3. Agrega estas URLs (una por línea):
   ```
   https://scarborn.com/**
   https://scarborn.com/auth
   https://scarborn.com/auth?reset=true
   https://www.scarborn.com/**
   http://localhost:8080/**
   https://tu-proyecto.vercel.app/**
   ```
4. **Save**

**Nota**: El `**` permite cualquier sub-ruta bajo ese dominio.

---

### 🔧 Paso 3: Configurar CORS (Si es necesario)

1. **Settings** → **API**
2. Busca **"Additional Allowed Origins"** o **"CORS Origins"**
3. Agrega:
   ```
   https://scarborn.com
   https://www.scarborn.com
   ```
4. **Save**

---

## 🔄 Después de Configurar

### Importante: Espera unos minutos

Los cambios de Supabase pueden tardar 1-2 minutos en aplicarse completamente.

### Verificar

1. **Cierra sesión** completamente de tu app (si estás logueado)
2. **Limpia cookies/cache** del navegador para `scarborn.com`
3. Intenta iniciar sesión de nuevo en `https://scarborn.com`
4. Debería funcionar ahora ✅

---

## 🚨 Si Sigue Sin Funcionar

### Opción A: Verificar Variables de Entorno en Vercel

1. Ve a **Vercel Dashboard** → Tu Proyecto
2. **Settings** → **Environment Variables**
3. Verifica que existan:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. Si están configuradas, **NO** las cambies

### Opción B: Forzar Nuevo Deployment

1. En Vercel Dashboard, ve a **Deployments**
2. Click en los **3 puntos** del último deployment
3. **Redeploy** o **Redeploy with Same Settings**
4. Espera a que termine
5. Prueba de nuevo

### Opción C: Limpiar localStorage

Si tienes datos en el navegador:

1. Abre DevTools (F12)
2. Ve a **Application** → **Local Storage**
3. Busca `scarborn.com` o `scarborn`
4. **Borra todo** de localStorage
5. Recarga la página

---

## 📝 Checklist Rápido

- [ ] Site URL actualizado a `https://scarborn.com` en Supabase
- [ ] Redirect URLs actualizadas para incluir `scarborn.com`
- [ ] CORS configurado si es necesario
- [ ] Esperado 1-2 minutos para propagación
- [ ] Cerrado sesión y limpiado cache
- [ ] Probado login de nuevo
- [ ] Si no funciona: verificado variables de entorno en Vercel
- [ ] Si no funciona: forzado redeploy en Vercel

---

## 🔍 Verificar Configuración Actual

Para ver qué tienes configurado:

1. **Supabase Dashboard** → **Settings** → **Authentication** → **URL Configuration**
2. Verifica:
   - **Site URL**: `https://scarborn.com`
   - **Redirect URLs**: Debe incluir `https://scarborn.com/**`

---

## 🎯 ¿Por qué pasó esto?

Al cambiar el dominio, Supabase no sabía que `scarborn.com` era un dominio autorizado para tu app. Por seguridad, Supabase solo acepta peticiones de dominios que hayas configurado explícitamente en la lista de Redirect URLs.

---

## ✨ Configuración Final Recomendada

Para tener la máxima compatibilidad, tu configuración debería verse así:

**Site URL:**
```
https://scarborn.com
```

**Redirect URLs:**
```
https://scarborn.com/**
https://www.scarborn.com/**
http://localhost:8080/**
https://tu-proyecto.vercel.app/**
```

**CORS (opcional):**
```
https://scarborn.com
https://www.scarborn.com
```

---

**¡Listo! Tu app debería funcionar en scarborn.com** 🎉

