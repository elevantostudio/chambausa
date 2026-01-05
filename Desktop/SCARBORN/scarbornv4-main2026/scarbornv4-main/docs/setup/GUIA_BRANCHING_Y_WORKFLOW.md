# 🌿 Guía de Branching y Workflow Git

## 🎯 ¿Por qué usar branches?

Trabajar en branches te permite:
- ✅ Desarrollar nuevas funcionalidades sin afectar producción
- ✅ Probar cambios en preview deployments de Vercel
- ✅ Revisar cambios antes de mergear a producción
- ✅ Trabajar en múltiples features simultáneamente

---

## 🚀 Workflow Recomendado (Git Flow Simplificado)

```
main (producción) ←─ feature/nueva-funcionalidad
                   ←─ feature/otra-idea
                   ←─ bugfix/correccion
```

### Branches Principales:
- **`main`**: Versión de producción (siempre estable, nunca romper)
- **`develop`** (opcional): Para integraciones, pero no necesario al inicio

### Branches de Trabajo:
- **`feature/nombre-descriptivo`**: Nuevas funcionalidades
- **`bugfix/descripcion`**: Correcciones de bugs
- **`hotfix/urgente`**: Correcciones urgentes en producción

---

## 📝 Comandos Básicos

### 1. Crear un nuevo branch para trabajar

```bash
# Opción A: Crear y cambiar al branch de una vez
git checkout -b feature/mi-nueva-idea

# Opción B: Crear el branch primero
git branch feature/mi-nueva-idea
git checkout feature/mi-nueva-idea

# Opción C: Moderno (Git 2.23+)
git switch -c feature/mi-nueva-idea
```

### 2. Ver en qué branch estás

```bash
git branch
# El asterisco (*) indica el branch actual

# Ver todos los branches (incluyendo remotos)
git branch -a
```

### 3. Trabajar normalmente

```bash
# Hacer cambios, commits como siempre
git add .
git commit -m "feat: agregar nueva funcionalidad X"

# Subir el branch al repositorio remoto
git push -u origin feature/mi-nueva-idea
# -u es para establecer el tracking (solo la primera vez)
```

### 4. Actualizar tu branch con los cambios de main

Si otros hacen cambios en `main`, actualiza tu branch:

```bash
# Desde tu branch feature
git checkout feature/mi-nueva-idea  # (si no estás en él)

# Traer cambios de main
git fetch origin
git merge origin/main

# O usar rebase (mantiene historial más limpio)
git rebase origin/main
```

### 5. Cuando termines y quieras mergear a producción

```bash
# Asegúrate de estar en main
git checkout main

# Actualizar main con lo último del remoto
git pull origin main

# Mergear tu feature
git merge feature/mi-nueva-idea

# Subir a producción
git push origin main
```

### 6. Limpiar branches ya mergeados

```bash
# Borrar branch local
git branch -d feature/mi-nueva-idea

# Borrar branch remoto
git push origin --delete feature/mi-nueva-idea
```

---

## 🎨 Convenciones de Nombres

### Features (nuevas funcionalidades):
```
feature/nueva-seccion-perfil
feature/sistema-notificaciones
feature/mejora-dashboard
```

### Bugfixes (correcciones):
```
bugfix/correccion-login
bugfix/error-carga-imagenes
```

### Hotfixes (urgentes):
```
hotfix/fix-crash-critico
hotfix/security-patch
```

---

## 🔄 Flujo Completo de Trabajo

### Ejemplo: Agregar nueva funcionalidad "Notificaciones"

```bash
# 1. Asegurarte de estar en main y actualizado
git checkout main
git pull origin main

# 2. Crear branch nuevo
git checkout -b feature/sistema-notificaciones

# 3. Trabajar en tu feature
# ... hacer cambios ...
git add .
git commit -m "feat: agregar sistema de notificaciones"

# 4. Subir al remoto (Vercel creará preview deployment automáticamente)
git push -u origin feature/sistema-notificaciones

# 5. Probar en el preview de Vercel
# Vercel te dará una URL como: https://app-abc123.vercel.app

# 6. Cuando estés listo, mergear a main
git checkout main
git pull origin main  # Por si alguien más hizo cambios
git merge feature/sistema-notificaciones
git push origin main

# 7. Limpiar
git branch -d feature/sistema-notificaciones
git push origin --delete feature/sistema-notificaciones
```

---

## 🚀 Vercel y Preview Deployments

Vercel **automáticamente** crea preview deployments para cada branch:

1. Cuando haces `git push origin feature/mi-feature`
2. Vercel detecta el nuevo branch
3. Crea un deployment de preview
4. Te da una URL única: `https://tu-app-git-feature-mi-feature.vercel.app`
5. Puedes probar los cambios antes de mergear

### Configuración en Vercel:

1. Ve a **Project Settings** → **Git**
2. Verifica que esté conectado a tu repo
3. En **Production Branch**, asegúrate que sea `main`
4. Preview deployments se crean automáticamente para todos los branches

---

## ⚠️ Buenas Prácticas

### ✅ HACER:
- Trabajar siempre en branches separados para cambios grandes
- Hacer commits frecuentes con mensajes descriptivos
- Probar en preview antes de mergear a `main`
- Mantener `main` siempre funcional
- Usar nombres descriptivos para branches

### ❌ NO HACER:
- Trabajar directamente en `main` para cambios grandes
- Mergear a `main` sin probar
- Dejar branches huérfanos sin usar
- Hacer commits gigantescos

---

## 🛠️ Comandos Útiles Extra

### Ver diferencias entre branches:
```bash
git diff main..feature/mi-feature
```

### Ver commits que están en tu branch pero no en main:
```bash
git log main..feature/mi-feature
```

### Cambiar de branch (si tienes cambios sin commitear):
```bash
# Guardar cambios temporalmente
git stash

# Cambiar de branch
git checkout otro-branch

# Recuperar cambios guardados
git stash pop
```

### Renombrar un branch:
```bash
# Renombrar local
git branch -m nombre-viejo nombre-nuevo

# Renombrar remoto
git push origin :nombre-viejo nombre-nuevo
git push -u origin nombre-nuevo
```

---

## 📊 Resumen Visual del Workflow

```
┌─────────┐
│  main   │ ← Producción (Vercel despliega automáticamente)
└────┬────┘
     │
     ├─→ feature/idea-1 (Preview: app-git-idea-1.vercel.app)
     │
     ├─→ feature/idea-2 (Preview: app-git-idea-2.vercel.app)
     │
     └─→ bugfix/fix-urgente (Preview: app-git-fix-urgente.vercel.app)
```

---

## 🎓 Ejemplo Real Paso a Paso

Supongamos que quieres agregar un "Dashboard de Analytics":

```bash
# 1. Estado actual: estás en main, todo limpio
$ git status
On branch main
Your branch is up to date with 'origin/main'.
nothing to commit, working tree clean

# 2. Crear branch para la nueva feature
$ git checkout -b feature/dashboard-analytics
Switched to a new branch 'feature/dashboard-analytics'

# 3. Crear archivos, hacer cambios...
$ code src/pages/Analytics.tsx
$ code src/components/analytics/Chart.tsx
# ... editar archivos ...

# 4. Commitear cambios
$ git add .
$ git commit -m "feat: agregar dashboard de analytics con gráficos"

# 5. Subir al remoto
$ git push -u origin feature/dashboard-analytics
# Vercel automáticamente crea preview: 
# https://scarborn-git-feature-dashboard-analytics.vercel.app

# 6. Probar en el preview, ajustar si es necesario
# ... hacer más commits ...
$ git add .
$ git commit -m "fix: corregir colores en gráficos"
$ git push

# 7. Cuando esté listo, mergear a main
$ git checkout main
$ git pull origin main  # Por si acaso
$ git merge feature/dashboard-analytics
$ git push origin main

# 8. Limpiar
$ git branch -d feature/dashboard-analytics
$ git push origin --delete feature/dashboard-analytics
```

---

## 🔗 Recursos

- [Git Branching Documentation](https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging)
- [Vercel Preview Deployments](https://vercel.com/docs/concepts/deployments/preview-deployments)
- [Conventional Commits](https://www.conventionalcommits.org/) (para mensajes de commit)

---

**¿Preguntas?** La mejor forma de aprender es practicando. Empieza con un branch pequeño y experimenta. 🚀

