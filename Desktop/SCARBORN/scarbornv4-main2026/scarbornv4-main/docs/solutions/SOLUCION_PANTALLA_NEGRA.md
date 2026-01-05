# 🔧 Solución: Pantalla Negra en Vercel

## 🔍 Diagnóstico Rápido

La pantalla negra generalmente es porque:
1. **Variables de entorno faltantes** (más probable)
2. **Error en la consola del navegador**
3. **Problema con el build**

## ✅ Solución Paso a Paso

### Paso 1: Verificar Variables de Entorno en Vercel

1. Ve a tu proyecto en **Vercel Dashboard**
2. Click en **Settings** → **Environment Variables**
3. Verifica que tengas estas dos variables:

   ✅ `VITE_SUPABASE_URL`
   ✅ `VITE_SUPABASE_PUBLISHABLE_KEY`

4. **IMPORTANTE**: Asegúrate de que estén marcadas para:
   - ✅ Production
   - ✅ Preview  
   - ✅ Development

### Paso 2: Verificar los Valores

**Dónde encontrar los valores:**

1. Ve a tu proyecto en **Supabase Dashboard**
2. **Settings** → **API**
3. Copia:
   - **Project URL** → Para `VITE_SUPABASE_URL`
   - **anon public key** → Para `VITE_SUPABASE_PUBLISHABLE_KEY`

**⚠️ NO uses el `service_role` key, solo el `anon/public` key**

### Paso 3: Verificar en la Consola del Navegador

1. Abre la URL de tu app en Vercel
2. Presiona **F12** para abrir DevTools
3. Ve a la pestaña **Console**
4. Busca errores en rojo

**Errores comunes:**

```
❌ Missing required environment variables: VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY
```
→ **Solución**: Agrega las variables en Vercel y haz redeploy

```
❌ Failed to fetch
```
→ **Solución**: Verifica que la URL de Supabase sea correcta

```
❌ CORS policy blocked
```
→ **Solución**: Configura CORS en Supabase Dashboard

### Paso 4: Verificar Logs de Build en Vercel

1. En Vercel Dashboard → Tu Proyecto
2. Click en el último **Deployment**
3. Revisa los **Logs**
4. Busca errores durante el build

## 🔄 Si las Variables Están Correctas: Re-deploy

Si agregaste o cambiaste variables de entorno:

1. En Vercel Dashboard → Tu Proyecto
2. Click en **Deployments**
3. Click en los **3 puntos** del último deployment
4. Click en **Redeploy**
5. O simplemente haz un push nuevo a GitHub (si tienes auto-deploy activado)

## 🐛 Debugging Avanzado

### Opción A: Verificar en la Red

1. Abre DevTools (F12)
2. Ve a pestaña **Network**
3. Recarga la página
4. Busca requests a `supabase.co`
5. Si ves errores 401/403, las keys están mal

### Opción B: Verificar Variables en Runtime

Abre la consola del navegador y ejecuta:

```javascript
console.log('URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('Key:', import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
```

Si dice `undefined`, las variables no están configuradas.

## ⚡ Solución Rápida si Todo Falla

1. **Elimina las variables** en Vercel
2. **Agrégalas de nuevo** una por una
3. **Haz redeploy**
4. **Verifica** que los nombres sean exactos:
   - `VITE_SUPABASE_URL` (no `SUPABASE_URL`)
   - `VITE_SUPABASE_PUBLISHABLE_KEY` (no `SUPABASE_KEY`)

## 📋 Checklist de Verificación

- [ ] Variables de entorno agregadas en Vercel
- [ ] Variables marcadas para Production, Preview, Development
- [ ] Valores correctos (URL y anon key de Supabase)
- [ ] Sin errores en la consola del navegador
- [ ] Build exitoso en Vercel
- [ ] Redeploy después de agregar variables

