# Cómo agregar el logo a los emails

## Opción 1: Convertir a Base64 (Recomendado)
1. Ve a https://base64.guru/converter/encode/image
2. Sube el archivo `scarborn-logo.png`
3. Copia el código base64 generado
4. Reemplaza en el HTML:

```html
<img src="data:image/png;base64,CODIGO_BASE64_AQUI" alt="Scarborn" class="logo-img">
```

## Opción 2: Subir a servidor público
1. Sube `scarborn-logo.png` a tu hosting/CDN
2. Usa la URL pública:

```html
<img src="https://tu-dominio.com/scarborn-logo.png" alt="Scarborn" class="logo-img">
```

## Opción 3: Usar Supabase Storage
1. Sube el logo a Supabase Storage bucket público
2. Obtén la URL pública
3. Úsala en el email

## Cambios realizados:
- ✅ Mejorado el color del texto principal (#e2e8f0)
- ✅ Agregado contraste para mejor legibilidad
- ✅ Preparado placeholder para el logo
- ✅ Mantenido el estilo Scarborn dark