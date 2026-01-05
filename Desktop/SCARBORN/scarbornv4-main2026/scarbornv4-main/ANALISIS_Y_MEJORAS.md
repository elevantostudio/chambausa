# 📋 Análisis y Plan de Migración: Lovable AI → Supabase Propio + Vercel

## 🔍 Análisis del Estado Actual

### Stack Tecnológico
- **Frontend**: React 18 + TypeScript + Vite
- **UI**: shadcn-ui + Tailwind CSS + Radix UI
- **Backend**: Supabase (Base de datos + Auth + Storage + Edge Functions)
- **Estado**: TanStack Query (React Query)
- **Routing**: React Router v6
- **Deployment actual**: Lovable AI Platform

### Estructura de Base de Datos
- ✅ **RLS (Row Level Security)**: Configurado correctamente
- ✅ **Policies**: Implementadas para perfiles, roles, rituales, comandos, etc.
- ✅ **Edge Functions**: 2 funciones (delete-user, send-registration-webhook)
- ✅ **Storage Buckets**: command-photos, command-audio

---

## 🚀 PASOS PARA MIGRAR A SUPABASE PROPIO Y VERCEL

### 1. **Configuración de Supabase Propio**

#### 1.1 Crear Proyecto en Supabase
1. Ir a [supabase.com](https://supabase.com) y crear nuevo proyecto
2. Anotar:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **Anon Key**: `eyJhbG...`
   - **Service Role Key**: `eyJhbG...` (⚠️ MANTENER SECRETO)

#### 1.2 Ejecutar Migraciones
```bash
# Instalar Supabase CLI si no está instalado
npm install -g supabase

# Login a Supabase
supabase login

# Linkear proyecto local con remoto
supabase link --project-ref YOUR_PROJECT_REF

# Aplicar todas las migraciones
supabase db push
```

O manualmente:
- Ir a SQL Editor en el dashboard de Supabase
- Ejecutar todas las migraciones en orden desde `supabase/migrations/`

#### 1.3 Configurar Storage Buckets
En Supabase Dashboard → Storage:
1. Crear bucket `command-photos`:
   - ✅ Public: No
   - ✅ File size limit: 10MB (ajustar según necesites)
   - ✅ Allowed MIME types: `image/jpeg, image/png, image/webp`

2. Crear bucket `command-audio`:
   - ✅ Public: No
   - ✅ File size limit: 50MB (ajustar según necesites)
   - ✅ Allowed MIME types: `audio/webm, audio/mpeg, audio/wav`

3. Configurar políticas RLS para storage:
   ```sql
   -- Policy para usuarios puedan subir sus propios archivos
   CREATE POLICY "Users can upload own files"
   ON storage.objects FOR INSERT
   TO authenticated
   WITH CHECK (bucket_id IN ('command-photos', 'command-audio') AND (storage.foldername(name))[1] = auth.uid()::text);

   -- Policy para usuarios puedan leer sus propios archivos
   CREATE POLICY "Users can view own files"
   ON storage.objects FOR SELECT
   TO authenticated
   USING (bucket_id IN ('command-photos', 'command-audio') AND (storage.foldername(name))[1] = auth.uid()::text);

   -- Policy para admins puedan ver todos los archivos
   CREATE POLICY "Admins can view all files"
   ON storage.objects FOR SELECT
   TO authenticated
   USING (bucket_id IN ('command-photos', 'command-audio') AND has_role(auth.uid(), 'admin'::app_role));
   ```

#### 1.4 Desplegar Edge Functions
```bash
# Desde la raíz del proyecto
supabase functions deploy delete-user
supabase functions deploy send-registration-webhook

# Configurar variables de entorno para las funciones
supabase secrets set SUPABASE_URL=https://xxxxx.supabase.co
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
supabase secrets set MAKE_WEBHOOK_URL=your_webhook_url  # Si usas Make.com
```

#### 1.5 Configurar Auth Providers (Opcional)
Si usas OAuth (Google, GitHub, etc.):
- Supabase Dashboard → Authentication → Providers
- Configurar según necesites

---

### 2. **Configuración de Vercel**

#### 2.1 Preparar Archivos para Vercel

**A. Crear `vercel.json`** (NUEVO ARCHIVO):
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

**B. Actualizar `vite.config.ts`** para optimizar build:
```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react()].filter(Boolean), // Remover lovable-tagger en producción
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    outDir: "dist",
    sourcemap: mode === "development",
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
          supabase: ["@supabase/supabase-js"],
          ui: ["@radix-ui/react-dialog", "@radix-ui/react-dropdown-menu"],
        },
      },
    },
  },
}));
```

#### 2.2 Desplegar en Vercel

1. **Opción A: CLI**
   ```bash
   npm install -g vercel
   vercel login
   vercel
   ```

2. **Opción B: Dashboard**
   - Ir a [vercel.com](https://vercel.com)
   - Conectar repositorio GitHub/GitLab
   - Configurar proyecto:
     - **Framework Preset**: Vite
     - **Root Directory**: `./`
     - **Build Command**: `npm run build`
     - **Output Directory**: `dist`

#### 2.3 Configurar Variables de Entorno en Vercel

En Vercel Dashboard → Project Settings → Environment Variables:

```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbG... (anon key)
```

**⚠️ IMPORTANTE**: 
- No agregar `SUPABASE_SERVICE_ROLE_KEY` aquí (solo en Edge Functions)
- Configurar para todos los ambientes: Production, Preview, Development

#### 2.4 Configurar Dominio Personalizado (Opcional)
- Vercel Dashboard → Settings → Domains
- Agregar dominio personalizado

---

## 🔒 MEJORAS DE SEGURIDAD

### 1. **Validación de Variables de Entorno**
Mejorar `src/integrations/supabase/client.ts`:

```typescript
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
  throw new Error(
    'Missing Supabase environment variables. ' +
    'Please check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are set.'
  );
}

export const supabase = createClient<Database>(
  SUPABASE_URL, 
  SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      storage: typeof window !== 'undefined' ? localStorage : undefined,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    }
  }
);
```

### 2. **CORS en Edge Functions**
Actualizar headers CORS en edge functions para producción:

```typescript
const corsHeaders = {
  'Access-Control-Allow-Origin': process.env.VERCEL_URL 
    ? `https://${process.env.VERCEL_URL}` 
    : '*', // Solo * en desarrollo
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
```

**Mejor opción**: Configurar CORS en Supabase Dashboard → Settings → API

### 3. **Rate Limiting**
Implementar rate limiting en Edge Functions usando `@supabase/functions-js`:

```typescript
import { createClient } from '@supabase/supabase-js';
import { corsHeaders } from '../_shared/cors.ts';

// Agregar rate limiting con headers
const rateLimitHeaders = {
  'X-RateLimit-Limit': '100',
  'X-RateLimit-Remaining': '99',
};
```

### 4. **Validación de Inputs en Edge Functions**
Mejorar validación en `send-registration-webhook/index.ts`:

```typescript
import { z } from 'https://deno.land/x/zod@v3.22.4/mod.ts';

const registrationSchema = z.object({
  email: z.string().email(),
  civilName: z.string().min(1).max(200),
});

// Validar antes de procesar
const parsed = registrationSchema.safeParse(await req.json());
if (!parsed.success) {
  return new Response(
    JSON.stringify({ error: 'Invalid input', details: parsed.error }),
    { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}
```

### 5. **Sanitización de URLs de Storage**
Mejorar `useSubmitCommand.tsx` para validar URLs:

```typescript
// Agregar validación de URL antes de guardar
const isValidUrl = (url: string): boolean => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && 
           parsed.hostname.includes('supabase.co');
  } catch {
    return false;
  }
};

if (submissionUrl && !isValidUrl(submissionUrl)) {
  throw new Error('Invalid submission URL');
}
```

---

## ⚡ MEJORAS DE RENDIMIENTO

### 1. **Optimización de Queries con React Query**
Implementar `staleTime` y `cacheTime` apropiados:

```typescript
// En hooks como useActiveCommands
export const useActiveCommands = (userId: string | undefined) => {
  return useQuery({
    queryKey: ["active-commands", userId],
    queryFn: async () => { /* ... */ },
    enabled: !!userId,
    staleTime: 30000, // 30 segundos
    gcTime: 300000, // 5 minutos (antes cacheTime)
    refetchInterval: 30000,
    retry: 2, // Reintentar 2 veces en caso de error
  });
};
```

### 2. **Lazy Loading de Componentes**
Implementar code splitting en `App.tsx`:

```typescript
import { lazy, Suspense } from "react";

const Admin = lazy(() => import("./pages/Admin"));
const Missions = lazy(() => import("./pages/Missions"));
const Quiz = lazy(() => import("./pages/Quiz"));

// En las rutas:
<Route 
  path="/admin" 
  element={
    <Suspense fallback={<div>Loading...</div>}>
      <Admin />
    </Suspense>
  } 
/>
```

### 3. **Optimización de Imágenes**
- Usar formato WebP (ya lo usas ✅)
- Implementar lazy loading:
  ```typescript
  <img 
    loading="lazy"
    decoding="async"
    src="/imagenritualquiz.webp"
    alt="..."
  />
  ```

### 4. **Compresión de Build**
Agregar al `package.json`:
```json
{
  "scripts": {
    "build": "vite build",
    "build:analyze": "vite build --mode analyze"
  }
}
```

Instalar plugin de análisis:
```bash
npm install --save-dev rollup-plugin-visualizer
```

---

## 🛠️ MEJORAS DE LÓGICA Y ARQUITECTURA

### 1. **Manejo Centralizado de Errores**
Crear `src/lib/error-handler.ts`:

```typescript
export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 400
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const handleSupabaseError = (error: any) => {
  if (error.code === 'PGRST116') {
    return new AppError('No se encontraron registros', 'NOT_FOUND', 404);
  }
  if (error.code === '23505') {
    return new AppError('Registro duplicado', 'DUPLICATE', 409);
  }
  return new AppError(error.message || 'Error desconocido', 'UNKNOWN', 500);
};
```

### 2. **Type Safety Mejorado**
Generar tipos automáticamente:

```bash
# Instalar Supabase CLI si no está
npm install -g supabase

# Generar tipos
supabase gen types typescript --project-id YOUR_PROJECT_ID > src/integrations/supabase/types.ts
```

### 3. **Validación con Zod en el Frontend**
Ya usas Zod ✅, pero expandir validaciones:

```typescript
// src/lib/validations.ts
import { z } from "zod";

export const emailSchema = z.string().email("Email inválido");
export const passwordSchema = z.string().min(8, "Mínimo 8 caracteres");
export const commandTextSchema = z.string().min(10).max(500);
```

### 4. **Logging Estrcuturado**
Crear utilidad de logging:

```typescript
// src/lib/logger.ts
export const logger = {
  info: (message: string, data?: any) => {
    console.log(`[INFO] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[ERROR] ${message}`, error);
    // En producción, enviar a servicio de logging (Sentry, LogRocket, etc.)
  },
  warn: (message: string, data?: any) => {
    console.warn(`[WARN] ${message}`, data);
  },
};
```

### 5. **Hooks Personalizados Mejorados**
Mejorar `useAuth.tsx` para manejar estados de carga y errores:

```typescript
// Agregar retry logic y mejor manejo de errores
const checkAdminRole = async (userId: string, retries = 3) => {
  for (let i = 0; i < retries; i++) {
    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .eq('role', 'admin')
        .maybeSingle();
      
      if (!error) {
        setIsAdmin(!!data);
        return;
      }
      if (i === retries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
    } catch (error) {
      logger.error('Error checking admin role', error);
      if (i === retries - 1) setIsAdmin(false);
    }
  }
};
```

---

## 📊 MONITOREO Y OBSERVABILIDAD

### 1. **Health Check Endpoint**
Crear página simple `/health` para monitoreo:

```typescript
// src/pages/Health.tsx
export default function Health() {
  return (
    <div>
      <h1>OK</h1>
      <p>{new Date().toISOString()}</p>
    </div>
  );
}
```

### 2. **Sentry para Error Tracking** (Recomendado)
```bash
npm install @sentry/react @sentry/vite-plugin
```

Configurar en `vite.config.ts` y `main.tsx`.

### 3. **Analytics**
Considerar agregar:
- Google Analytics 4
- Plausible Analytics (privacy-first)
- PostHog

---

## 🧪 TESTING (Futuro)

### Estructura Recomendada:
```
src/
  __tests__/
    components/
    hooks/
    lib/
  __mocks__/
```

### Librerías Recomendadas:
```bash
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

---

## 📝 CHECKLIST DE MIGRACIÓN

### Pre-Migración
- [ ] Backup de base de datos actual (si tienes datos)
- [ ] Documentar todas las variables de entorno actuales
- [ ] Listar todos los dominios/configuraciones actuales

### Configuración Supabase
- [ ] Crear proyecto en Supabase
- [ ] Ejecutar todas las migraciones
- [ ] Configurar Storage buckets y políticas
- [ ] Desplegar Edge Functions
- [ ] Configurar variables de entorno en Edge Functions
- [ ] Probar autenticación
- [ ] Probar uploads a Storage
- [ ] Verificar RLS policies

### Configuración Vercel
- [ ] Crear proyecto en Vercel
- [ ] Conectar repositorio
- [ ] Configurar build settings
- [ ] Agregar variables de entorno
- [ ] Configurar dominio (si aplica)
- [ ] Probar deploy en preview

### Post-Migración
- [ ] Probar flujo completo de autenticación
- [ ] Probar todas las funcionalidades principales
- [ ] Verificar que las Edge Functions funcionan
- [ ] Verificar uploads/downloads de archivos
- [ ] Probar en diferentes dispositivos/navegadores
- [ ] Configurar monitoreo (Sentry, etc.)
- [ ] Actualizar documentación

---

## 🚨 PROBLEMAS COMUNES Y SOLUCIONES

### Error: "Missing environment variables"
**Solución**: Verificar que todas las variables estén en Vercel Dashboard → Environment Variables

### Error: "CORS policy blocked"
**Solución**: 
1. Configurar CORS en Supabase Dashboard → Settings → API
2. Agregar dominio de Vercel a allowed origins

### Error: "Storage bucket not found"
**Solución**: Verificar que los buckets existan y tengan políticas RLS correctas

### Error: "Edge Function timeout"
**Solución**: 
1. Optimizar código de la función
2. Verificar que no haya llamadas síncronas bloqueantes
3. Aumentar timeout si es necesario (máx 60s)

---

## 🎯 PRIORIDADES

### Alta Prioridad (Hacer Primero)
1. ✅ Migrar base de datos y configurar RLS
2. ✅ Configurar Storage buckets
3. ✅ Desplegar en Vercel con variables de entorno
4. ✅ Probar flujo de autenticación completo

### Media Prioridad
1. Mejorar validación de variables de entorno
2. Actualizar CORS en Edge Functions
3. Implementar mejor manejo de errores
4. Optimizar queries con React Query

### Baja Prioridad (Futuro)
1. Implementar testing
2. Agregar monitoring (Sentry)
3. Code splitting y lazy loading
4. Analytics

---

## 📚 RECURSOS ÚTILES

- [Vercel Documentation](https://vercel.com/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html#vercel)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)

---

**¡Éxito con la migración! 🚀**

