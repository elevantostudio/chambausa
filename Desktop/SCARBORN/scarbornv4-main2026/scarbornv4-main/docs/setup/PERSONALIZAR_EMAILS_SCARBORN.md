# 🎨 Personalizar Emails con Estilo Scarborn en Supabase

## 🎯 Recomendación: Usar Supabase con Templates Personalizados

**Ventajas:**
- ✅ Gratis e integrado
- ✅ HTML/CSS completo (puedes replicar el diseño de la app)
- ✅ Sin configuración adicional de servicios
- ✅ Funciona inmediatamente
- ✅ Puedes usar tu logo, colores, tipografía de Scarborn

---

## 📧 Emails que Puedes Personalizar

1. **Confirmación de Registro** (Magic Link / Sign Up)
2. **Reset de Contraseña** (Password Reset)
3. **Cambio de Email** (Change Email)
4. **Magic Link** (si lo usas)

---

## 🎨 Paso 1: Diseñar el Template HTML

### Estructura Base para Emails Scarborn

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Scarborn Protocol</title>
  <style>
    /* Estilo Scarborn - Dark Theme */
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', sans-serif;
      background-color: #000000;
      color: #ffffff;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #0a0a0a;
      border: 1px solid #1a1a1a;
    }
    .header {
      background: linear-gradient(135deg, #1a1a1a 0%, #000000 100%);
      padding: 40px 20px;
      text-align: center;
      border-bottom: 1px solid #ff4444;
    }
    .logo {
      max-width: 120px;
      height: auto;
      margin-bottom: 20px;
    }
    .title {
      color: #ff4444;
      font-size: 24px;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: 2px;
      margin: 0;
    }
    .content {
      padding: 40px 30px;
      color: #e0e0e0;
      line-height: 1.6;
    }
    .button {
      display: inline-block;
      padding: 15px 40px;
      background-color: #ff4444;
      color: #ffffff;
      text-decoration: none;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: 1px;
      border-radius: 2px;
      margin: 30px 0;
      transition: background-color 0.3s;
    }
    .button:hover {
      background-color: #cc3333;
    }
    .footer {
      padding: 30px;
      text-align: center;
      color: #666666;
      font-size: 12px;
      border-top: 1px solid #1a1a1a;
    }
    .warning {
      background-color: #1a0a0a;
      border-left: 3px solid #ff4444;
      padding: 15px;
      margin: 20px 0;
      color: #ffaaaa;
    }
    .link {
      color: #ff4444;
      text-decoration: underline;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <img src="{{ .SiteURL }}/logo_Scarborn_Oct_2025.png" alt="Scarborn Protocol" class="logo">
      <h1 class="title">SCARBORN PROTOCOLO</h1>
    </div>
    
    <div class="content">
      <h2 style="color: #ff4444; margin-top: 0;">{{ .Subject }}</h2>
      
      <p>Hola,</p>
      
      {{ .Body }}
      
      <div style="text-align: center; margin: 40px 0;">
        <a href="{{ .ConfirmationURL }}" class="button">
          {{ .ButtonText }}
        </a>
      </div>
      
      <div class="warning">
        <strong>⚠️ IMPORTANTE:</strong><br>
        Si no solicitaste este email, puedes ignorarlo de forma segura.
      </div>
      
      <p style="margin-top: 30px; font-size: 14px; color: #999;">
        Este es un email automático del Protocolo Scarborn. No respondas a este mensaje.
      </p>
    </div>
    
    <div class="footer">
      <p>© 2025 Scarborn Protocol. Todos los derechos reservados.</p>
      <p style="margin-top: 10px;">
        Contenido explícito. Solo para mayores de 18 años.
      </p>
    </div>
  </div>
</body>
</html>
```

---

## 🔧 Paso 2: Personalizar en Supabase Dashboard

### Para Email de Confirmación de Registro:

1. **Supabase Dashboard** → Tu Proyecto
2. **Authentication** → **Email Templates**
3. Busca **"Confirm signup"** o **"Magic Link"**
4. Personaliza:

**Subject:**
```
Bienvenida al Protocolo Scarborn - Confirma tu Ritual
```

**Body (HTML):**
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background-color: #000000;
      color: #ffffff;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #0a0a0a;
      border: 1px solid #1a1a1a;
    }
    .header {
      background: linear-gradient(135deg, #1a1a1a 0%, #000000 100%);
      padding: 40px 20px;
      text-align: center;
      border-bottom: 1px solid #ff4444;
    }
    .content {
      padding: 40px 30px;
      color: #e0e0e0;
      line-height: 1.6;
    }
    .button {
      display: inline-block;
      padding: 15px 40px;
      background-color: #ff4444;
      color: #ffffff;
      text-decoration: none;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: 1px;
      border-radius: 2px;
      margin: 30px 0;
    }
    .footer {
      padding: 30px;
      text-align: center;
      color: #666666;
      font-size: 12px;
      border-top: 1px solid #1a1a1a;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 style="color: #ff4444; margin: 0; text-transform: uppercase; letter-spacing: 2px;">
        SCARBORN PROTOCOLO
      </h1>
    </div>
    
    <div class="content">
      <h2 style="color: #ff4444; margin-top: 0;">Bienvenida al Protocolo</h2>
      
      <p>Hola,</p>
      
      <p>Has sido invitada a formar parte del Protocolo Scarborn. Para completar tu ritual de iniciación, confirma tu correo electrónico haciendo clic en el botón siguiente:</p>
      
      <div style="text-align: center; margin: 40px 0;">
        <a href="{{ .ConfirmationURL }}" class="button" style="color: #ffffff;">
          Confirmar Ritual
        </a>
      </div>
      
      <p style="margin-top: 30px; font-size: 14px; color: #999;">
        Si el botón no funciona, copia y pega este link en tu navegador:<br>
        <a href="{{ .ConfirmationURL }}" style="color: #ff4444; word-break: break-all;">{{ .ConfirmationURL }}</a>
      </p>
      
      <p style="margin-top: 20px; color: #ffaaaa; font-size: 13px;">
        ⚠️ <strong>IMPORTANTE:</strong> Este link expira en 24 horas. Si no solicitaste este registro, puedes ignorar este email.
      </p>
    </div>
    
    <div class="footer">
      <p>© 2025 Scarborn Protocol. Todos los derechos reservados.</p>
      <p style="margin-top: 10px;">Contenido explícito. Solo para mayores de 18 años.</p>
    </div>
  </div>
</body>
</html>
```

---

### Para Email de Reset de Contraseña:

**Subject:**
```
Protocolo Scarborn - Restablecer Código de Acceso
```

**Body (HTML):**
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background-color: #000000;
      color: #ffffff;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #0a0a0a;
      border: 1px solid #1a1a1a;
    }
    .header {
      background: linear-gradient(135deg, #1a1a1a 0%, #000000 100%);
      padding: 40px 20px;
      text-align: center;
      border-bottom: 1px solid #ff4444;
    }
    .content {
      padding: 40px 30px;
      color: #e0e0e0;
      line-height: 1.6;
    }
    .button {
      display: inline-block;
      padding: 15px 40px;
      background-color: #ff4444;
      color: #ffffff;
      text-decoration: none;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: 1px;
      border-radius: 2px;
      margin: 30px 0;
    }
    .footer {
      padding: 30px;
      text-align: center;
      color: #666666;
      font-size: 12px;
      border-top: 1px solid #1a1a1a;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 style="color: #ff4444; margin: 0; text-transform: uppercase; letter-spacing: 2px;">
        SCARBORN PROTOCOLO
      </h1>
    </div>
    
    <div class="content">
      <h2 style="color: #ff4444; margin-top: 0;">Restablecer Código de Acceso</h2>
      
      <p>Hola,</p>
      
      <p>Has solicitado restablecer tu código de acceso al Protocolo Scarborn. Haz clic en el botón siguiente para establecer una nueva contraseña:</p>
      
      <div style="text-align: center; margin: 40px 0;">
        <a href="{{ .ConfirmationURL }}" class="button" style="color: #ffffff;">
          Restablecer Contraseña
        </a>
      </div>
      
      <p style="margin-top: 30px; font-size: 14px; color: #999;">
        Si el botón no funciona, copia y pega este link:<br>
        <a href="{{ .ConfirmationURL }}" style="color: #ff4444; word-break: break-all;">{{ .ConfirmationURL }}</a>
      </p>
      
      <p style="margin-top: 20px; color: #ffaaaa; font-size: 13px;">
        ⚠️ <strong>IMPORTANTE:</strong> Si no solicitaste este cambio, ignora este email y tu contraseña permanecerá sin cambios. Este link expira en 1 hora.
      </p>
    </div>
    
    <div class="footer">
      <p>© 2025 Scarborn Protocol. Todos los derechos reservados.</p>
      <p style="margin-top: 10px;">Contenido explícito. Solo para mayores de 18 años.</p>
    </div>
  </div>
</body>
</html>
```

---

## 📝 Variables Disponibles en Templates

Puedes usar estas variables en tus templates:

- `{{ .ConfirmationURL }}` - Link de confirmación/reset
- `{{ .SiteURL }}` - URL de tu sitio (para logo, etc.)
- `{{ .Email }}` - Email del usuario
- `{{ .Token }}` - Token de confirmación (usar con cuidado)
- `{{ .TokenHash }}` - Hash del token
- `{{ .RedirectTo }}` - URL de redirección después de confirmar

---

## 🎨 Paso 3: Agregar Tu Logo

1. **Sube tu logo a Vercel**:
   - Asegúrate de que `/logo_Scarborn_Oct_2025.png` esté en la carpeta `public`
   - Se servirá desde: `https://tu-app.vercel.app/logo_Scarborn_Oct_2025.png`

2. **En el template HTML**, usa:
```html
<img src="{{ .SiteURL }}/logo_Scarborn_Oct_2025.png" alt="Scarborn Protocol" style="max-width: 120px; height: auto;">
```

---

## ✅ Paso 4: Guardar y Probar

1. **Guarda** los cambios en cada template
2. **Prueba** enviando un email de prueba:
   - Desde la app, intenta registrarte o resetear password
   - O desde Supabase Dashboard → Authentication → Users → [Usuario] → Send Email

---

## 🚀 Ventajas de Esta Solución

- ✅ **Gratis** - No pagas por servicio adicional
- ✅ **Control total** - HTML/CSS completo
- ✅ **Consistencia** - Mismo diseño que tu app
- ✅ **Simplicidad** - Todo en un lugar (Supabase)

---

## 📊 Cuándo Considerar Resend

Considera Resend solo si necesitas:

- 📈 **Analytics avanzados** (opens, clicks, bounces)
- 📧 **Volumen muy alto** (>10,000 emails/mes)
- 🎯 **Segmentación avanzada** de usuarios
- 🔄 **A/B testing** de templates
- 📱 **Templates visuales** tipo drag-and-drop

**Para Scarborn ahora:** Supabase es perfecto y suficiente.

---

## 🔧 Tips Finales

1. **Test en múltiples clientes** (Gmail, Outlook, Apple Mail)
2. **Usa imágenes optimizadas** (logo pequeño, <100KB)
3. **Version mobile-first** - Los emails se leen en móvil
4. **Mantén consistencia** con los colores de tu app (#ff4444, #000, etc.)
5. **Texto alternativo** para imágenes (por si no cargan)

¡Con esto tendrás emails con el estilo Scarborn perfectamente integrados! 🎨

