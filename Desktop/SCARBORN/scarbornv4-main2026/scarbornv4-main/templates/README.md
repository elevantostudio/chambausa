# 📧 Email Templates

## 📋 Templates Disponibles

### Confirmación de Registro
- **confirm_signup.html** - Template para confirmación de email al registrarse

### Reset de Contraseña
- **reset_password.html** - Template para reset de contraseña

### Templates Alternativos
- **TEMPLATE_EMAIL_CONFIRMACION.html** - Versión alternativa
- **TEMPLATE_EMAIL_RESET_PASSWORD.html** - Versión alternativa

---

## 🎨 Cómo Usar

1. **Supabase Dashboard** → **Authentication** → **Email Templates**
2. Selecciona el template que quieres editar (Confirm signup / Reset password)
3. Copia el contenido HTML del archivo correspondiente
4. Pega en el editor de Supabase
5. Ajusta el **Subject** también
6. **Save**

---

## ⚙️ Variables Disponibles

- `{{ .ConfirmationURL }}` - Link de confirmación/reset
- `{{ .SiteURL }}` - URL de tu sitio
- `{{ .Email }}` - Email del usuario

---

## 📝 Notas

- Los templates están estilizados con el tema dark de Scarborn
- Todos los textos tienen color explícito para mejor legibilidad
- Responsive (se ven bien en móvil)

