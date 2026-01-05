# 📊 Guía: Implementar Sistema de Analytics Custom

## ✅ Lo que se ha creado:

### 1. **Base de Datos (Migration SQL)**
- `supabase/migrations/20250120000000_create_analytics.sql`
- 3 tablas principales:
  - `analytics_sessions` - Sesiones de usuario
  - `analytics_page_views` - Visitas a páginas
  - `analytics_events` - Eventos custom
- Funciones SQL para stats:
  - `get_active_users_count()` - Usuarios activos en tiempo real
  - `get_visits_stats()` - Estadísticas de visitas

### 2. **Hook de Tracking**
- `src/hooks/useAnalytics.tsx`
- Trackea automáticamente:
  - Sesiones de usuario
  - Page views
  - Tiempo en página
  - Device type, browser
  - Eventos custom

### 3. **Dashboard de Analytics**
- `src/components/admin/AnalyticsDashboard.tsx`
- Métricas mostradas:
  - ✅ Usuarios activos (tiempo real)
  - ✅ Visitas hoy
  - ✅ Visitantes únicos
  - ✅ Páginas vistas
  - ✅ Duración promedio de sesión
  - ✅ Gráfico de tendencias (7 días)
  - ✅ Distribución de dispositivos
  - ✅ Páginas más visitadas
  - ✅ Eventos recientes

---

## 🚀 Pasos para Activar:

### Paso 1: Ejecutar Migration SQL

1. Ve a **Supabase Dashboard** → Tu Proyecto
2. **SQL Editor**
3. Copia y ejecuta el contenido de:
   ```
   supabase/migrations/20250120000000_create_analytics.sql
   ```

### Paso 2: Verificar que se crearon las tablas

Ejecuta en SQL Editor:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'analytics%';
```

Deberías ver:
- `analytics_sessions`
- `analytics_page_views`
- `analytics_events`

### Paso 3: Verificar funciones SQL

```sql
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_name LIKE '%analytics%' OR routine_name LIKE 'get_%';
```

Deberías ver:
- `get_active_users_count`
- `get_visits_stats`

### Paso 4: El código ya está integrado

El hook `useAnalytics` ya está integrado en `App.tsx`, así que empezará a trackear automáticamente cuando:
- La app se despliegue en Vercel
- Los usuarios naveguen por la app

### Paso 5: Ver Analytics en Admin

1. Inicia sesión como admin
2. Ve a **Admin** → Tab **"Analytics"**
3. Verás todas las métricas en tiempo real

---

## 📈 Métricas Disponibles:

### Tiempo Real:
- **Usuarios activos**: Usuarios con sesión activa en últimos 5 minutos

### Diarias:
- **Visitas**: Total de sesiones iniciadas hoy
- **Visitantes únicos**: Usuarios distintos que visitaron hoy
- **Páginas vistas**: Total de páginas vistas hoy
- **Duración promedio**: Tiempo promedio por sesión

### Tendencias:
- Gráfico de líneas con visitas/visitantes últimos 7 días
- Distribución de dispositivos (desktop/mobile/tablet)
- Top 10 páginas más visitadas

---

## 🎯 Eventos Custom (Opcional)

Puedes trackear eventos custom desde cualquier componente:

```typescript
import { useAnalytics } from '@/hooks/useAnalytics';

function MyComponent() {
  const { trackEvent } = useAnalytics();

  const handleButtonClick = () => {
    trackEvent({
      eventName: 'button_clicked',
      category: 'engagement',
      value: 'cta_button',
      properties: {
        page: '/missions',
        buttonText: 'Start Mission'
      }
    });
  };

  return <button onClick={handleButtonClick}>Click me</button>;
}
```

---

## 🔒 Privacidad y RLS:

- ✅ Los usuarios solo pueden ver sus propios datos
- ✅ Los admins pueden ver todos los datos
- ✅ Los datos no identifican usuarios específicos (usa `user_id` pero con RLS)
- ✅ Los datos se almacenan en tu propia base de datos (no se envían a terceros)

---

## 📊 Mejoras Futuras (Opcionales):

1. **Exportar datos**: Agregar botón para exportar analytics a CSV
2. **Filtros de fecha**: Permitir seleccionar rango de fechas personalizado
3. **Más eventos**: Trackear clicks, form submissions, etc.
4. **Retención de usuarios**: Ver usuarios que regresan vs nuevos
5. **Heatmaps**: Ver dónde hacen click los usuarios (requiere librería adicional)

---

## ✅ Checklist:

- [ ] Ejecutar migration SQL en Supabase
- [ ] Verificar que las tablas se crearon
- [ ] Desplegar código en Vercel
- [ ] Navegar por la app (como usuario normal)
- [ ] Verificar datos en Admin → Analytics
- [ ] Verificar que los usuarios activos se actualizan en tiempo real

---

¡Listo! Ya tienes un sistema de analytics completamente custom y privado. 🎉

