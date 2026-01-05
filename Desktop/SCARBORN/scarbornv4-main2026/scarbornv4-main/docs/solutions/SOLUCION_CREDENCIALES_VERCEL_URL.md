# 🔧 Solución: Credenciales Inválidas con URL de Vercel

## ❌ Problema

Al entrar a `https://scarbornv4-git-main-scarborns-projects.vercel.app/` te dice "credenciales inválidas".

---

## ✅ Solución: Agregar URL de Vercel a Supabase

Supabase necesita que **agregues EXPLÍCITAMENTE** la URL de Vercel a la lista de dominios permitidos.

### 🔧 Paso a Paso

#### 1. Ve a Supabase Dashboard

1. Abre: https://supabase.com/dashboard
2. Selecciona tu proyecto Scarborn

#### 2. Configurar URLs de Autenticación

1. **Settings** → **Authentication**
2. Click en **"URL Configuration"** (en el menú lateral)
3. Busca la sección **"Redirect URLs (Allowlist)"**

#### 3. Agregar URL de Vercel

En **"Redirect URLs"**, debes tener:

```
https://scarbornv4-git-main-scarborns-projects.vercel.app/**
https://scarborn.com/**
https://www.scarborn.com/**
http://localhost:8080/**
```

**IMPORTANTE:**
- Agrega **UNA URL POR LÍNEA**
- El `/**` al final permite todas las sub-rutas
- **Save** después de agregar

#### 4. Verificar Site URL

En la misma sección, verifica **"Site URL"**:

Debería ser:
```
https://scarborn.com
```

O si quieres que la URL de Vercel sea la principal temporalmente:
```
https://scarbornv4-git-main-scarborns-projects.vercel.app
```

---

## 🔄 Después de Configurar

### Importante: Espera 1-2 minutos

Los cambios en Supabase tardan 1-2 minutos en aplicarse.

### Verificar

1. **Cierra sesión** completamente (si estás logueado)
2. **Limpia cookies** del navegador para ese dominio
3. Intenta iniciar sesión de nuevo
4. Debería funcionar ✅

---

## 🚨 Si Aún No Funciona

### Verificación Adicional

Verifica que las **variables de entorno** en Vercel estén correctas:

1. **Vercel Dashboard** → Tu Proyecto
2. **Settings** → **Environment Variables**
3. Verifica que existan:
   - `VITE_SUPABASE_URL` → Tu URL de Supabase
   - `VITE_SUPABASE_PUBLISHABLE_KEY` → Tu anon key

### Redeploy

Si hiciste cambios en las variables de entorno:

1. **Vercel Dashboard** → **Deployments**
2. Click en los **3 puntos** del último deployment
3. **Redeploy** o **Redeploy with Same Settings**
4. Espera a que termine
5. Prueba de nuevo

---

## 📝 Configuración Completa Recomendada

Para que TODO funcione (Vercel + Dominio personalizado):

### Site URL:
```
https://scarborn.com
```

### Redirect URLs:
```
https://scarbornv4-git-main-scarborns-projects.vercel.app/**
https://scarborn.com/**
https://www.scarborn.com/**
http://localhost:8080/**
```

**Nota:** Agrega todas las URLs de Vercel que uses:
- URL principal: `https://scarbornv4-git-main-scarborns-projects.vercel.app/**`
- Preview URLs: `https://scarbornv4-git-*.vercel.app/**` (el `*` es wildcard)

---

## 🎯 Explicación

### ¿Por qué pasó esto?

Supabase por **seguridad** solo acepta peticiones de autenticación desde dominios que hayas configurado explícitamente.

Cuando apuntaste el dominio a Vercel, la URL de Vercel es diferente de `scarborn.com`, así que Supabase la rechazó.

### La Solución

Agregar la URL de Vercel a la lista blanca de Supabase permite que ambas URLs funcionen:
- ✅ URL de Vercel → Funciona
- ✅ scarborn.com → Funciona (una vez propagado)
- ✅ localhost → Funciona (para desarrollo)

---

## ✅ Checklist Final

- [ ] Agregada URL de Vercel a Redirect URLs en Supabase
- [ ] Agregado `/**` al final de cada URL
- [ ] Site URL configurado correctamente
- [ ] Clic en "Save"
- [ ] Esperado 1-2 minutos
- [ ] Cerrado sesión y limpiado cache
- [ ] Probado login de nuevo
- [ ] Verificado variables de entorno en Vercel (si no funciona)
- [ ] Forzado redeploy en Vercel (si no funciona)

---

## 🆘 Si Todo Falla

### Resetear Contraseña

1. **Supabase Dashboard** → **Authentication** → **Users**
2. Busca tu usuario admin
3. Click en **"Update Password"**
4. Establece nueva contraseña
5. **Save**
6. Intenta login con la nueva contraseña

### Verificar Usuario Existe

1. **Supabase Dashboard** → **Authentication** → **Users**
2. Busca tu email
3. Verifica que:
   - ✅ Email confirmado
   - ✅ Rol admin asignado
   - ✅ Usuario activo

---

**Agrega la URL de Vercel a Supabase y vuelve a intentar.** 🚀

