# 🚀 Configurar Vercel - Guía Completa

## 📋 Opción 1: Desde Vercel Dashboard (RECOMENDADO - Más Fácil)

### Paso 1: Crear Cuenta/Login

1. Ve a [vercel.com](https://vercel.com)
2. Click en **"Sign Up"** o **"Log In"**
3. Autentica con GitHub (recomendado) para conectar tu repositorio fácilmente

### Paso 2: Importar Proyecto

1. En el Dashboard, click en **"Add New"** → **"Project"**
2. Si conectaste GitHub, verás tus repositorios
3. Busca y selecciona: **`Scarborn2025/scarbornv4`**
4. Click en **"Import"**

### Paso 3: Configurar el Proyecto

Vercel debería detectar automáticamente que es un proyecto Vite, pero verifica:

**Framework Preset**: `Vite`
- Si no lo detecta, selecciónalo manualmente

**Root Directory**: `./` (dejar vacío o poner `./`)

**Build Command**: `npm run build`
- Debería estar prellenado

**Output Directory**: `dist`
- Debería estar prellenado

**Install Command**: `npm install`
- Debería estar prellenado

### Paso 4: Configurar Variables de Entorno

**⚠️ IMPORTANTE**: Esto es crítico para que la app funcione

1. En la página de configuración del proyecto, busca la sección **"Environment Variables"**
2. Click en **"Add"** para cada variable:

**Variable 1:**
- **Name**: `VITE_SUPABASE_URL`
- **Value**: `https://tu-proyecto.supabase.co`
- **Environments**: Marca todas (Production, Preview, Development)

**Variable 2:**
- **Name**: `VITE_SUPABASE_PUBLISHABLE_KEY`
- **Value**: Tu anon key de Supabase
- **Environments**: Marca todas (Production, Preview, Development)

> 💡 **Dónde encontrar estos valores:**
> - Ve a tu proyecto en Supabase Dashboard
> - Settings → **API**
> - **Project URL** → Copiar para `VITE_SUPABASE_URL`
> - **anon/public key** → Copiar para `VITE_SUPABASE_PUBLISHABLE_KEY`

### Paso 5: Deploy

1. Click en **"Deploy"**
2. Espera a que termine el build (1-2 minutos)
3. Vercel te dará una URL como: `https://scarbornv4.vercel.app`

### Paso 6: Verificar que Funcionó

1. Visita la URL que te dio Vercel
2. Deberías ver tu aplicación funcionando
3. Prueba:
   - Página principal carga
   - Puedes registrarte/iniciar sesión
   - Las conexiones a Supabase funcionan

---

## 📋 Opción 2: Desde CLI (Más Técnico)

### Paso 1: Instalar Vercel CLI

```bash
npm install -g vercel
```

### Paso 2: Login

```bash
vercel login
```

Sigue las instrucciones para autenticarte.

### Paso 3: Deploy desde el Proyecto

```bash
# Desde la raíz del proyecto (donde está package.json)
cd C:\Users\jonal\Downloads\understand-my-specs-main

# Deploy
vercel
```

Te hará preguntas:
- **Set up and deploy?** → `Y`
- **Which scope?** → Selecciona tu cuenta
- **Link to existing project?** → `N` (primera vez)
- **What's your project's name?** → `scarbornv4` (o el que quieras)
- **In which directory is your code located?** → `./`

### Paso 4: Configurar Variables de Entorno (CLI)

```bash
# Agregar variables
vercel env add VITE_SUPABASE_URL
# Te pedirá el valor: pega https://tu-proyecto.supabase.co
# Selecciona: Production, Preview, Development

vercel env add VITE_SUPABASE_PUBLISHABLE_KEY
# Te pedirá el valor: pega tu anon key
# Selecciona: Production, Preview, Development
```

### Paso 5: Deploy a Producción

```bash
vercel --prod
```

---

## ✅ Checklist Post-Deploy

- [ ] La aplicación carga en la URL de Vercel
- [ ] No hay errores en la consola del navegador
- [ ] Puedes registrarte (si Supabase está configurado)
- [ ] Las variables de entorno están configuradas
- [ ] El build se completa sin errores

---

## 🔧 Configuración Avanzada (Opcional)

### Dominio Personalizado

1. En Vercel Dashboard → Tu Proyecto → **Settings** → **Domains**
2. Agrega tu dominio personalizado
3. Sigue las instrucciones para configurar DNS

### Configuración de Build

El archivo `vercel.json` ya está configurado con:
- Redirects para SPA (Single Page App)
- Headers de caché optimizados
- Configuración de Vite

### Preview Deployments

Cada push a una rama que no sea `main` creará un preview deployment automático.

---

## 🐛 Troubleshooting

### Error: "Build failed"
- Verifica que `npm run build` funcione localmente
- Revisa los logs en Vercel Dashboard → Deployments → Click en el deployment → Logs

### Error: "Environment variable not found"
- Verifica que las variables estén en todas las environments
- Revisa que los nombres sean exactos: `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`

### Error: "Cannot connect to Supabase"
- Verifica que las URLs de Supabase sean correctas
- Verifica que CORS esté configurado en Supabase Dashboard → Settings → API

### La app carga pero da errores
- Abre la consola del navegador (F12)
- Revisa los errores
- Verifica que las variables de entorno estén correctas

---

## 📝 Próximos Pasos Después de Vercel

1. ✅ Código en GitHub
2. ✅ App desplegada en Vercel
3. ⏭️ Configurar Supabase (si aún no lo has hecho):
   - Ejecutar migraciones
   - Crear buckets de storage
   - Desplegar Edge Functions
4. ⏭️ Crear usuario admin
5. ⏭️ Probar toda la funcionalidad

---

## 🔗 Enlaces Útiles

- [Vercel Dashboard](https://vercel.com/dashboard)
- [Documentación de Vercel](https://vercel.com/docs)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html#vercel)

