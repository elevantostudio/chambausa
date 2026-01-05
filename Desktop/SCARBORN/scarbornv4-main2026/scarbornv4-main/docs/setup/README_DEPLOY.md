# 🚀 Scarborn Protocol v4

Aplicación web del Protocolo Scarborn desarrollada con React, TypeScript, Supabase y Vercel.

## 🛠️ Stack Tecnológico

- **Frontend**: React 18 + TypeScript + Vite
- **UI**: shadcn-ui + Tailwind CSS
- **Backend**: Supabase (Auth + Database + Storage + Edge Functions)
- **Deployment**: Vercel
- **Estado**: TanStack Query (React Query)

## 📋 Requisitos Previos

- Node.js 18+ y npm
- Cuenta en [Supabase](https://supabase.com)
- Cuenta en [Vercel](https://vercel.com)

## 🚀 Instalación Local

```bash
# Clonar repositorio
git clone https://github.com/Scarborn2025/scarbornv4.git
cd scarbornv4

# Instalar dependencias
npm install

# Configurar variables de entorno
# Crear archivo .env.local con:
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=tu-anon-key

# Iniciar servidor de desarrollo
npm run dev
```

## 🔧 Configuración

### Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=tu-anon-key
```

### Base de Datos

Las migraciones de Supabase están en `supabase/migrations/`. Para aplicarlas:

```bash
supabase db push
```

Ver `MIGRACION_RAPIDA.md` para instrucciones completas.

## 📚 Documentación

- `ANALISIS_Y_MEJORAS.md` - Análisis técnico completo
- `MIGRACION_RAPIDA.md` - Guía rápida de migración
- `DESPLEGAR_EDGE_FUNCTIONS_DASHBOARD.md` - Desplegar Edge Functions
- `SOLUCION_MIGRACION_ERROR.md` - Solución a errores comunes
- `CREAR_USUARIO_ADMIN.sql` - Script para crear usuario admin
- `STORAGE_POLICIES.sql` - Políticas RLS para storage

## 🚢 Deployment

### Vercel

1. Conectar repositorio en Vercel
2. Configurar variables de entorno
3. Deploy automático en cada push a `main`

## 📝 Scripts Disponibles

- `npm run dev` - Servidor de desarrollo
- `npm run build` - Build de producción
- `npm run preview` - Preview del build
- `npm run lint` - Linter

## 🔐 Seguridad

- ⚠️ **NUNCA** commits el Service Role Key de Supabase
- Las variables de entorno deben estar solo en Vercel/Supabase
- RLS (Row Level Security) está habilitado en todas las tablas

## 📄 Licencia

Privado - Todos los derechos reservados

