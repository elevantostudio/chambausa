# 🚀 Cómo Subir el Código a GitHub

## ⚠️ Si obtienes "Repository not found"

### Opción 1: Crear el repositorio primero

1. Ve a: https://github.com/new
2. Repository name: `scarbornappv4`
3. Owner: `elevantostudio`
4. **NO marques** "Initialize with README"
5. Click en **"Create repository"**

### Opción 2: Verificar que el repositorio existe

1. Ve a: https://github.com/elevantostudio/scarbornappv4
2. Si no existe, créalo siguiendo la Opción 1

### Opción 3: Si es problema de autenticación

GitHub ya no acepta contraseñas. Necesitas un **Personal Access Token**:

1. Ve a: https://github.com/settings/tokens
2. Click en **"Generate new token"** → **"Generate new token (classic)"**
3. Nombre: `scarborn-deploy`
4. Permisos: Marca `repo` (todos los permisos)
5. Click en **"Generate token"**
6. **Copia el token** (solo se muestra una vez)

Luego cuando hagas `git push`, usa:
- **Username**: tu username de GitHub
- **Password**: pega el token (no tu contraseña)

## ✅ Comandos para Subir

Una vez que el repositorio existe:

```bash
# Verificar que el remote está correcto
git remote -v

# Debería mostrar:
# origin  https://github.com/elevantostudio/scarbornappv4.git (fetch)
# origin  https://github.com/elevantostudio/scarbornappv4.git (push)

# Hacer push
git push -u origin main
```

## 🔍 Verificar que Funcionó

Ve a: https://github.com/elevantostudio/scarbornappv4

Deberías ver:
- ✅ Todos tus archivos
- ✅ El commit "Initial commit: Scarborn Protocol v4..."
- ✅ 164 archivos subidos

