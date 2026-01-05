# 🎭 Scarborn Protocol

Aplicación web para el Protocolo Scarborn - Sistema de entrenamiento y sumisión estructurado.

---

## 🚀 Stack Tecnológico

- **Frontend**: React 18 + TypeScript + Vite
- **UI**: shadcn-ui + Tailwind CSS + Radix UI
- **Backend**: Supabase (PostgreSQL + Auth + Storage + Edge Functions)
- **Estado**: TanStack Query (React Query)
- **Routing**: React Router v6
- **Deployment**: Vercel

---

## 📁 Estructura del Proyecto

```
├── src/                    # Código fuente
│   ├── components/        # Componentes React
│   ├── hooks/             # Custom hooks
│   ├── pages/             # Páginas/rutas
│   ├── integrations/      # Integraciones (Supabase)
│   └── lib/               # Utilidades
├── supabase/              # Configuración Supabase
│   ├── functions/        # Edge Functions
│   └── migrations/        # Migraciones SQL
├── docs/                  # Documentación
│   ├── setup/            # Guías de configuración
│   ├── migration/        # Migración de datos
│   ├── solutions/        # Soluciones a problemas
│   └── analytics/        # Analytics
├── scripts/               # Scripts de migración/utilidades
├── sql/                   # Scripts SQL útiles
├── templates/             # Templates de email
└── exports_tablas/       # Datos exportados (NO subir a Git)
```

---

## 🚀 Inicio Rápido

### Desarrollo Local

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

### Variables de Entorno

Crea `.env.local`:

```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbG...
```

---

## 📚 Documentación

Toda la documentación está en `/docs`:

- **Configuración**: `docs/setup/`
- **Migración de datos**: `docs/migration/`
- **Soluciones**: `docs/solutions/`
- **Analytics**: `docs/analytics/`

Ver `docs/README.md` para índice completo.

---

## 🔧 Scripts Disponibles

```bash
# Desarrollo
npm run dev

# Build producción
npm run build

# Migrar datos desde CSVs
npm run migrate
```

---

## 📝 Características Principales

- ✅ Autenticación con Supabase
- ✅ Sistema de roles (admin/submissive)
- ✅ Rituales y fases del protocolo
- ✅ Comandos en tiempo real
- ✅ Cuestionario diagnóstico
- ✅ Dashboard de administración
- ✅ Analytics custom
- ✅ Reset de contraseña
- ✅ Templates de email personalizados

---

## 🔐 Seguridad

- Row Level Security (RLS) habilitado en todas las tablas
- Políticas de acceso por rol
- Validación de inputs en frontend y backend
- Edge Functions para operaciones sensibles

---

## 📊 Analytics

Sistema de analytics custom integrado con Supabase:
- Tracking de sesiones
- Page views
- Usuarios activos en tiempo real
- Métricas de uso

Ver `docs/analytics/IMPLEMENTAR_ANALYTICS.md`

---

## 🤝 Contribuir

Este es un proyecto privado. Para reportar issues o sugerencias, contacta al administrador.

---

## 📄 Licencia

Privado - Todos los derechos reservados.

---

## 🔗 Enlaces Útiles

- **Supabase Dashboard**: [supabase.com](https://supabase.com)
- **Vercel Dashboard**: [vercel.com](https://vercel.com)
- **Documentación**: Ver `/docs`
