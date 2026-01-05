# 📦 Guía: Migrar Datos de la App Anterior (Lovable) a tu Nuevo Supabase

## ✅ Sí, puedes migrar todos los datos

**Respuesta corta**: Sí, puedes traer todas las respuestas, rituales completados, diagnósticos, etc. de la app anterior.

---

## 📋 Tablas a Migrar (Por Orden de Importancia)

### 🔴 **CRÍTICAS** (Datos de usuarias):
1. **`profiles`** - Datos de usuarios (nombres, fases, scores, etc.)
2. **`diagnostic_responses`** - Respuestas del cuestionario diagnóstico
3. **`user_ritual_logs`** - Rituales completados por usuarias
4. **`command_assignments`** - Comandos asignados y completados
5. **`achievements`** - Logros desbloqueados

### 🟡 **IMPORTANTES** (Configuración):
6. **`diagnostic_questions`** - Preguntas del diagnóstico (si las modificaste)
7. **`phases`** - Fases del protocolo
8. **`rituals`** - Rituales creados
9. **`real_life_commands`** - Comandos disponibles
10. **`trigger_postcards`** - Postcards configurados

### 🟢 **OPCIONALES**:
11. **`user_postcard_views`** - Estadísticas de postcards
12. **`user_roles`** - Roles de usuarios (pero tendrás que reasignar admin)

---

## ⚠️ **PROBLEMA PRINCIPAL: IDs de Usuarios**

**El problema**: Los `user_id` en tu app anterior están vinculados a usuarios de **auth.users** del Supabase de Lovable, pero en tu nuevo Supabase los usuarios tienen **IDs diferentes**.

### **Solución: Migrar por Email**

Necesitamos:
1. Exportar datos del Supabase anterior
2. Reemplazar `user_id` antiguos con los nuevos `user_id` (usando email como puente)
3. Importar al nuevo Supabase

---

## 🚀 Proceso de Migración

### **Paso 1: Exportar Datos del Supabase Anterior**

#### Opción A: Desde Supabase Dashboard (MÁS FÁCIL)

1. **Supabase Dashboard Antiguo (Lovable)** → Tu Proyecto
2. **Table Editor** → Selecciona cada tabla
3. **Export** → **CSV** o **SQL**
4. Repite para todas las tablas importantes

#### Opción B: Usando SQL (Más Completo)

Ejecuta en **Supabase Dashboard Anterior** → **SQL Editor**:

```sql
-- Exportar profiles con emails (necesitamos el email para hacer el match)
COPY (
  SELECT 
    u.id as old_user_id,
    u.email,
    p.civil_name,
    p.submissive_name,
    p.current_phase_id,
    p.obedience_streak,
    p.obedience_score,
    p.created_at,
    p.updated_at,
    p.terms_accepted_at,
    p.diagnostic_completed_at
  FROM public.profiles p
  JOIN auth.users u ON u.id = p.id
) TO STDOUT WITH CSV HEADER;

-- Exportar diagnostic_responses (con email del usuario)
COPY (
  SELECT 
    dr.id,
    u.email as user_email,
    dr.question_id,
    dr.response_text,
    dr.response_choices,
    dr.submitted_at
  FROM public.diagnostic_responses dr
  JOIN auth.users u ON u.id = dr.user_id
) TO STDOUT WITH CSV HEADER;

-- Exportar user_ritual_logs
COPY (
  SELECT 
    url.id,
    u.email as user_email,
    url.ritual_id,
    url.completed_at,
    url.completion_data
  FROM public.user_ritual_logs url
  JOIN auth.users u ON u.id = url.user_id
) TO STDOUT WITH CSV HEADER;

-- Exportar command_assignments
COPY (
  SELECT 
    ca.id,
    u.email as user_email,
    ca.command_id,
    ca.assigned_at,
    ca.completed_at,
    ca.expires_at,
    ca.status,
    ca.submission_text,
    ca.submission_type,
    ca.submission_url,
    ca.points_awarded
  FROM public.command_assignments ca
  JOIN auth.users u ON u.id = ca.user_id
) TO STDOUT WITH CSV HEADER;

-- Exportar achievements
COPY (
  SELECT 
    a.id,
    u.email as user_email,
    a.achievement_key,
    a.achievement_title,
    a.achievement_description,
    a.icon_url,
    a.unlocked_at
  FROM public.achievements a
  JOIN auth.users u ON u.id = a.user_id
) TO STDOUT WITH CSV HEADER;
```

---

### **Paso 2: Crear Script de Migración**

He creado un script SQL que:
1. Lee los datos exportados
2. Busca usuarios por email en tu nuevo Supabase
3. Inserta los datos con los nuevos `user_id`

**Archivo**: `MIGRAR_DATOS_IMPORTAR.sql` (lo creo a continuación)

---

### **Paso 3: Importar Datos al Nuevo Supabase**

1. **Nuevo Supabase Dashboard** → **SQL Editor**
2. Ejecuta el script de migración (te lo doy abajo)

---

## 📝 Script de Migración SQL

Este script asume que:
- Exportaste los datos como CSV
- Los guardaste en una estructura accesible
- Los usuarios ya existen en tu nuevo Supabase (con el mismo email)

```sql
-- ============================================
-- SCRIPT DE MIGRACIÓN DE DATOS
-- ============================================
-- 
-- IMPORTANTE: 
-- 1. Exporta datos del Supabase anterior como CSV
-- 2. Conviértelos a formato INSERT usando el email como puente
-- 3. Ajusta los IDs de referencias (phases, rituals, commands, etc.)
-- ============================================

-- Ejemplo: Migrar profiles
-- NOTA: Ajusta los valores según tus datos exportados

-- Primero, crea una tabla temporal para los datos a importar
CREATE TEMP TABLE temp_profiles_import (
  old_user_id UUID,
  email TEXT,
  civil_name TEXT,
  submissive_name TEXT,
  current_phase_id UUID,
  obedience_streak INTEGER,
  obedience_score DECIMAL(5,2),
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  terms_accepted_at TIMESTAMPTZ,
  diagnostic_completed_at TIMESTAMPTZ
);

-- Copia tus datos CSV aquí (ajusta la ruta)
-- COPY temp_profiles_import FROM '/path/to/exported_profiles.csv' WITH CSV HEADER;

-- O inserta manualmente:
-- INSERT INTO temp_profiles_import VALUES (...);

-- Migrar profiles (usando email para encontrar el nuevo user_id)
INSERT INTO public.profiles (
  id,
  email,
  civil_name,
  submissive_name,
  current_phase_id,
  obedience_streak,
  obedience_score,
  created_at,
  updated_at,
  terms_accepted_at,
  diagnostic_completed_at
)
SELECT 
  u.id,  -- Nuevo user_id del nuevo Supabase
  t.email,
  t.civil_name,
  t.submissive_name,
  t.current_phase_id,  -- ⚠️ Puede necesitar mapeo si los phase_id cambiaron
  t.obedience_streak,
  t.obedience_score,
  t.created_at,
  t.updated_at,
  t.terms_accepted_at,
  t.diagnostic_completed_at
FROM temp_profiles_import t
JOIN auth.users u ON LOWER(u.email) = LOWER(t.email)
ON CONFLICT (id) DO UPDATE SET
  civil_name = EXCLUDED.civil_name,
  submissive_name = EXCLUDED.submissive_name,
  current_phase_id = EXCLUDED.current_phase_id,
  obedience_streak = EXCLUDED.obedience_streak,
  obedience_score = EXCLUDED.obedience_score,
  updated_at = EXCLUDED.updated_at,
  terms_accepted_at = EXCLUDED.terms_accepted_at,
  diagnostic_completed_at = EXCLUDED.diagnostic_completed_at;

-- Similar para diagnostic_responses, user_ritual_logs, etc.
```

---

## 🔧 **Alternativa: Script Python/Node.js**

Si tienes muchos datos, es mejor usar un script automatizado. Te puedo crear:
- Script Python que lee CSVs y hace las inserciones
- Script Node.js con Supabase client
- Script que mapea automáticamente IDs

---

## ⚠️ **Consideraciones Importantes**

### 1. **IDs de Referencias**
- `phase_id`, `ritual_id`, `command_id`, `question_id` pueden ser diferentes
- **Solución**: Primero migra las tablas de configuración (phases, rituals, commands, questions)
- Luego mapea los IDs antiguos a los nuevos

### 2. **Usuarios No Existentes**
- Si un usuario del export no existe en tu nuevo Supabase, se saltará
- **Solución**: Primero asegúrate de que todos los usuarios estén creados

### 3. **Storage (Fotos/Audios)**
- Los archivos en Storage NO se migran automáticamente
- **Solución**: Exportar buckets del Storage anterior e importarlos al nuevo

---

## 🎯 **Recomendación: Proceso Paso a Paso**

### **FASE 1: Preparación**
1. ✅ Crear usuarios en nuevo Supabase (o que se registren de nuevo)
2. ✅ Configurar phases, rituals, commands, questions en nuevo Supabase
3. ✅ Anotar los nuevos IDs para hacer el mapeo

### **FASE 2: Exportar**
1. Exportar todas las tablas del Supabase anterior
2. Guardar CSVs o SQL dumps

### **FASE 3: Transformar**
1. Convertir datos: reemplazar `user_id` antiguos con nuevos (usando email)
2. Mapear IDs de referencias (phases, rituals, etc.)

### **FASE 4: Importar**
1. Ejecutar scripts de importación
2. Verificar que los datos se importaron correctamente

---

## 📞 **¿Necesitas Ayuda con el Script?**

Si me proporcionas:
1. Una muestra de los datos exportados (estructura)
2. Cuántas usuarias tienes
3. Qué tablas tienen más datos

Puedo crear un script personalizado de migración para ti.

---

## ✅ **Checklist de Migración**

- [ ] Exportar datos del Supabase anterior
- [ ] Listar todos los usuarios (emails) que necesitas migrar
- [ ] Crear usuarios en nuevo Supabase (si no existen)
- [ ] Configurar phases, rituals, commands, questions en nuevo Supabase
- [ ] Anotar mapping de IDs (antiguos → nuevos)
- [ ] Crear/ejecutar script de migración
- [ ] Verificar datos importados
- [ ] Migrar archivos de Storage (si aplica)
- [ ] Probar que todo funciona

---

**¿Quieres que cree un script automatizado específico para tu caso?** Solo necesito saber:
- Cuántas usuarias tienes
- Qué datos son más importantes (respuestas diagnóstico, rituales, comandos)
- Si los usuarios ya están creados en el nuevo Supabase o necesitan crearse

