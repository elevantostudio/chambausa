# 🚀 Guía Rápida de Migración a Supabase + Vercel

## ⚡ Pasos Esenciales (30 minutos)

### 1. Configurar Supabase (10 min)

```bash
# 1. Crear proyecto en supabase.com
# 2. Anotar: Project URL y Anon Key

# 3. Ejecutar migraciones
npm install -g supabase
supabase login
supabase link --project-ref TU_PROJECT_REF
supabase db push

# 4. Crear buckets de storage manualmente en el dashboard:
#    - command-photos (private)
#    - command-audio (private)

# 5. Ejecutar el script de políticas de storage (ver STORAGE_POLICIES.sql)

# 6. Desplegar edge functions
# Opción A: Desde CLI
supabase functions deploy delete-user
supabase functions deploy send-registration-webhook

# Opción B: Desde Dashboard (MÁS FÁCIL)
# Ver guía detallada: DESPLEGAR_EDGE_FUNCTIONS_DASHBOARD.md
# 1. Dashboard → Edge Functions → Create new function
# 2. Copiar código de supabase/functions/delete-user/index.ts
# 3. Repetir para send-registration-webhook
# 4. Configurar Secrets en Dashboard → Edge Functions → Secrets

# 7. Configurar secrets
# Opción A: Desde CLI
supabase secrets set SUPABASE_URL=https://tu-proyecto.supabase.co
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key
supabase secrets set MAKE_WEBHOOK_URL=https://tu-webhook.com  # opcional

# Opción B: Desde Dashboard
# Dashboard → Edge Functions → Secrets → Add new secret
```

### 2. Configurar Vercel (10 min)

```bash
# Opción A: CLI
npm install -g vercel
vercel login
vercel

# Opción B: Dashboard
# 1. Ir a vercel.com
# 2. Conectar repositorio
# 3. Framework: Vite
# 4. Build Command: npm run build
# 5. Output Directory: dist
```

### 3. Variables de Entorno en Vercel (5 min)

En Vercel Dashboard → Settings → Environment Variables:

```
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=tu-anon-key
```

### 4. Verificar (5 min)

- [ ] Autenticación funciona
- [ ] Upload de archivos funciona
- [ ] Edge functions responden
- [ ] RLS policies funcionan

## 📋 Checklist Pre-Deploy

- [x] ✅ Archivos mejorados: `vercel.json`, `vite.config.ts`, `client.ts`
- [x] ✅ Edge functions mejoradas con validación
- [x] ✅ Variables de entorno documentadas
- [x] ✅ Migración SQL problemática corregida

## ⚠️ Problema Común y Solución

**Error en migración `20251011220313_...`**: Esta migración intentaba modificar un usuario específico que no existe en tu nuevo Supabase.

✅ **SOLUCIONADO**: La migración ahora verifica si el usuario existe antes de ejecutarse.

📝 **Acción requerida**: Después de migrar y registrarte, debes crear tu usuario admin manualmente. Ver `SOLUCION_MIGRACION_ERROR.md` o usar `CREAR_USUARIO_ADMIN.sql`.

## 🔗 Archivos Importantes

- `ANALISIS_Y_MEJORAS.md` - Análisis completo y recomendaciones
- `DESPLEGAR_EDGE_FUNCTIONS_DASHBOARD.md` - **Guía para desplegar Edge Functions desde Dashboard**
- `SOLUCION_MIGRACION_ERROR.md` - Solución al error de migración SQL
- `CREAR_USUARIO_ADMIN.sql` - Script para crear tu usuario admin
- `vercel.json` - Configuración de Vercel
- `STORAGE_POLICIES.sql` - Políticas RLS para storage

## ⚠️ Recordatorios

1. **NO** commits la Service Role Key
2. Configurar CORS en Supabase Dashboard → Settings → API
3. Probar todas las funcionalidades después del deploy
4. Configurar dominio personalizado si es necesario

