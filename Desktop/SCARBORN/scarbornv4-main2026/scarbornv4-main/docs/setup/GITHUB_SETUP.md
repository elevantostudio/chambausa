# 🔧 Configuración de GitHub

## ⚠️ Error: Repository not found

Si obtienes el error "repository not found", puede ser por:

1. **El repositorio no existe aún**: Créalo primero en GitHub
2. **Problema de autenticación**: Necesitas estar autenticado
3. **Permisos**: Asegúrate de tener permisos para escribir

## 📝 Pasos para Crear y Subir el Repositorio

### Opción 1: Crear el repositorio desde GitHub primero

1. Ve a [GitHub](https://github.com)
2. Click en **"New"** o **"+"** → **"New repository"**
3. Nombre: `scarbornv4`
4. Owner: `Scarborn2025`
5. ⚠️ **NO marques** "Initialize with README"
6. Click en **"Create repository"**

Luego ejecuta:
```bash
git remote add origin https://github.com/Scarborn2025/scarbornv4.git
git push -u origin main
```

### Opción 2: Si ya creaste el repositorio

Verifica que la URL sea correcta y que tengas permisos:

```bash
# Verificar remoto actual
git remote -v

# Si la URL está mal, corregirla:
git remote set-url origin https://github.com/Scarborn2025/scarbornv4.git

# Verificar autenticación
git ls-remote origin
```

### Opción 3: Usar SSH (más seguro)

Si tienes SSH configurado:

```bash
git remote set-url origin git@github.com:Scarborn2025/scarbornv4.git
git push -u origin main
```

### Opción 4: Autenticación con Token Personal

Si GitHub te pide autenticación:

1. Ve a GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Genera un nuevo token con permisos `repo`
3. Usa el token como contraseña cuando Git te lo pida

O configura el token:
```bash
git remote set-url origin https://TU_TOKEN@github.com/Scarborn2025/scarbornv4.git
```

## ✅ Verificación

Una vez que funcione, deberías ver en GitHub:
- Todos tus archivos
- El commit inicial
- Las ramas principales

## 🔗 Próximos Pasos

Después de subir el código:
1. Conectar el repositorio a Vercel
2. Configurar variables de entorno en Vercel
3. Deploy automático en cada push

