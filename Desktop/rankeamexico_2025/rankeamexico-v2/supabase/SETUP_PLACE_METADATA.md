# Pasos para activar el Sidebar de Información de Lugares

## 1. Crear la tabla en Supabase

Ve a tu dashboard de Supabase → SQL Editor y ejecuta este archivo:
`supabase/place_metadata.sql`

Esto creará la tabla `place_metadata` con todos los campos necesarios (dirección, teléfono, horarios, precios, etc.)

## 2. Agregar datos de ejemplo (opcional)

Para probar el sidebar inmediatamente, ejecuta también:
`supabase/example_place_data.sql`

Esto agregará información del Museo del Palacio de Gobierno de Monterrey.

## 3. Ver el resultado

Visita: `http://localhost:3000/nuevo-leon/museo-palacio-gobierno-monterrey`

Verás:
- **Desktop**: Sidebar a la derecha con la información (sticky/fijo al hacer scroll)
- **Mobile**: La información aparece arriba del contenido del artículo

## 4. Agregar más lugares

Para agregar información a otros lugares, ejecuta un INSERT similar a:

```sql
INSERT INTO place_metadata (
  post_id,
  address,
  phone,
  website,
  hours_monday,
  hours_tuesday,
  -- ... etc
  price_notes
) VALUES (
  (SELECT id FROM posts WHERE slug = 'tu-slug-aqui'),
  'Dirección completa',
  '(81) 1234-5678',
  'https://sitio-web.com',
  '10:00 - 18:00',
  '10:00 - 18:00',
  -- ... etc
  'Entrada libre'
);
```

## Campos disponibles

- **Ubicación**: `address`, `latitude`, `longitude`
- **Contacto**: `phone`, `email`, `website`
- **Horarios**: `hours_monday` … `hours_sunday`, `hours_notes`
- **Precios**: `price_adult`, `price_child`, `price_student`, `price_senior`, `price_notes`

## Notas

- El sidebar solo aparece si el post tiene datos en `place_metadata`
- Los horarios se agrupan automáticamente (ej: "Lun-Vie: 10:00-18:00")
- Si `price_notes` contiene "libre" o "gratis", muestra "Entrada libre"
