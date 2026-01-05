# ✅ Checklist: Configurar scarborn.com en Supabase

## 🎯 OBJETIVO
Hacer que `https://scarborn.com` funcione con autenticación de Supabase.

---

## ✅ PASO 1: Configurar Supabase Dashboard

### 1.1 Abrir Configuración de Autenticación
- [ ] Ve a: https://supabase.com/dashboard
- [ ] Inicia sesión con tu cuenta
- [ ] Selecciona tu proyecto **Scarborn**
- [ ] Menú izquierdo: **Settings** → **Authentication**
- [ ] Click en **"URL Configuration"** (debajo de Authentication)

### 1.2 Configurar Site URL
- [ ] Busca el campo **"Site URL"**
- [ ] Bórralo completamente
- [ ] Escribe exactamente: `https://scarborn.com`
- [ ] Click **Save**

### 1.3 Configurar Redirect URLs
- [ ] Busca **"Redirect URLs"** o **"Redirect URLs (Allowlist)"**
- [ ] BORRA todas las URLs que existan
- [ ] Agrega estas URLs (UNA POR LÍNEA):
  
```
https://scarborn.com/**
https://www.scarborn.com/**
http://localhost:8080/**
https://scarbornv4-git-main-scarborns-projects.vercel.app/**
```

- [ ] Click **Save**

### 1.4 Configurar CORS (OPCIONAL pero recomendado)
- [ ] Ve a: **Settings** → **API**
- [ ] Busca **"Additional Allowed Origins"** o **"CORS Origins"**
- [ ] Agrega estas URLs:
  
```
https://scarborn.com
https://www.scarborn.com
```

- [ ] Click **Save**

---

## ⏳ PASO 2: Esperar Propagación

- [ ] Espera **1-2 minutos** para que los cambios se apliquen en Supabase

---

## 🔍 PASO 3: Limpiar Navegador

### En Chrome/Edge:
- [ ] Abre `scarborn.com` en tu navegador
- [ ] Presiona **F12** (DevTools)
- [ ] Ve a la pestaña **Application**
- [ ] En el menú izquierdo: **Storage** → **Local Storage**
- [ ] Click en `https://scarborn.com`
- [ ] Selecciona TODO (Ctrl+A) y presiona **Delete**
- [ ] También verifica: **Cookies** → `https://scarborn.com` → Borrar todo
- [ ] Cierra las DevTools

### En Firefox:
- [ ] Presiona **F12**
- [ ] Ve a **Storage**
- [ ] **Local Storage** → Borrar todo
- [ ] **Cookies** → Borrar todo

---

## 🧪 PASO 4: Probar Login

- [ ] Abre una ventana de incógnito / privada (Ctrl+Shift+N)
- [ ] Ve a: `https://scarborn.com`
- [ ] La app debería cargar normalmente
- [ ] Click en **Login** o ve a `/auth`
- [ ] Ingresa tus credenciales de admin:
  - Email: `scarborn2025@gmail.com`
  - Password: `[tu password]`
- [ ] Click en **Sign In**

---

## 🎉 RESULTADO ESPERADO

✅ Deberías iniciar sesión exitosamente y ver el dashboard de admin.

---

## 🚨 Si SIGUE SIN FUNCIONAR

### Opción A: Verificar Variables de Entorno en Vercel
- [ ] Ve a: https://vercel.com/dashboard
- [ ] Selecciona tu proyecto
- [ ] **Settings** → **Environment Variables**
- [ ] Verifica que existan:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_PUBLISHABLE_KEY`
- [ ] Si NO existen, agrégalas (ver guía abajo)
- [ ] Si existen, NO las toques

### Opción B: Forzar Redeploy en Vercel
- [ ] Vercel Dashboard → Tu Proyecto
- [ ] **Deployments**
- [ ] Click en los **3 puntos** del último deployment
- [ ] **Redeploy**
- [ ] Espera 2-3 minutos
- [ ] Prueba de nuevo

### Opción C: Verificar Error Específico
- [ ] Abre `scarborn.com` en modo incógnito
- [ ] Presiona **F12** → **Console**
- [ ] Intenta hacer login
- [ ] Busca errores en ROJO
- [ ] Copia el error y compártelo

---

## 📝 Dónde Obtener Variables de Entorno

### Si necesitas agregar variables en Vercel:

1. **Supabase Dashboard** → Tu Proyecto
2. **Settings** → **API**
3. Copia estos valores:
   - **Project URL** → Para `VITE_SUPABASE_URL`
   - **anon public key** → Para `VITE_SUPABASE_PUBLISHABLE_KEY`

### Agregar en Vercel:
1. Vercel Dashboard → Tu Proyecto
2. **Settings** → **Environment Variables**
3. Click **Add**
4. Nombre: `VITE_SUPABASE_URL`, Valor: [tu Project URL]
5. Marca: Production, Preview, Development
6. Save
7. Repite para `VITE_SUPABASE_PUBLISHABLE_KEY`

---

## ✨ Configuración Final Ideal

**Site URL en Supabase:**
```
https://scarborn.com
```

**Redirect URLs:**
```
https://scarborn.com/**
https://www.scarborn.com/**
http://localhost:8080/**
https://scarbornv4-git-main-scarborns-projects.vercel.app/**
```

**CORS:**
```
https://scarborn.com
https://www.scarborn.com
```

---

## 🎯 ¿Por Qué Pasó Esto?

Supabase tiene seguridad por defecto que solo acepta peticiones de dominios que hayas configurado explícitamente. Cuando cambias de dominio de Vercel a `scarborn.com`, necesitas decirle a Supabase que ese nuevo dominio es válido.

---

**¡Sigue el checklist paso a paso y me dices si funciona!** ✅

