# 📦 Guía Rápida: Migrar Datos desde CSVs

## ✅ Ya tienes los datos exportados en `exports_tablas/`

Perfecto, veo que ya tienes todos los CSVs exportados. El script está listo para migrarlos automáticamente.

---

## 🚀 Pasos para Migrar

### Paso 1: Instalar Dependencia

```bash
npm install
```

Esto instalará `tsx` que necesitamos para ejecutar el script TypeScript.

### Paso 2: Configurar Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto (o agrega a tu `.env` existente):

```env
# Tu nuevo Supabase (el que acabas de crear)
VITE_SUPABASE_URL=https://xxxxx.supabase.co
NEW_SUPABASE_SERVICE_KEY=eyJhbG... (Service Role Key - NO la anon key)
```

**⚠️ IMPORTANTE**: Necesitas la **Service Role Key** (tiene permisos de admin):
- Supabase Dashboard → Settings → API
- Copia "service_role" key (NO la "anon" key)

### Paso 3: Asegurar que los Usuarios Existen

**CRÍTICO**: Los usuarios deben existir en tu nuevo Supabase **con el mismo email** que en los CSVs.

**Opciones**:

**A)** Si los usuarios ya se registraron en tu nuevo Supabase → ✅ Listo

**B)** Si necesitas crearlos primero:
1. Ve a Supabase Dashboard → Authentication → Users
2. Crea cada usuario con el **mismo email** del CSV
3. O usa el script SQL que creo abajo

### Paso 4: Ejecutar Migración

```bash
npm run migrate
```

O directamente:
```bash
npx tsx scripts/migrate-from-csv.ts
```

---

## 📋 Lo que el Script Migra (En Orden)

1. ✅ **Phases** - Fases del protocolo
2. ✅ **Rituals** - Rituales creados
3. ✅ **Commands** - Comandos disponibles
4. ✅ **Diagnostic Questions** - Preguntas del diagnóstico
5. ✅ **Profiles** - Datos de usuarias (usa email para encontrar nuevo user_id)
6. ✅ **Diagnostic Responses** - Respuestas del cuestionario
7. ✅ **Ritual Logs** - Rituales completados
8. ✅ **Command Assignments** - Comandos asignados/completados
9. ✅ **Achievements** - Logros desbloqueados

---

## ⚠️ IMPORTANTE: IDs de Referencias

El script mantiene los mismos IDs para:
- `phase_id`
- `ritual_id`
- `command_id`
- `question_id`

**Esto significa que**:
- ✅ Si en tu nuevo Supabase ya creaste phases/rituals/commands/questions con los **mismos IDs**, se actualizarán
- ✅ Si tienen IDs diferentes, necesitas mapearlos o recrearlos con los mismos IDs

---

## 🔧 Si los IDs Son Diferentes

Si en tu nuevo Supabase los IDs de phases/rituals/etc son diferentes, tienes dos opciones:

### Opción A: Usar los Mismos IDs (Recomendado)

1. Ve a tu nuevo Supabase Dashboard
2. Elimina los phases/rituals/commands/questions que creaste
3. El script los creará con los IDs originales

### Opción B: Crear Mapeo de IDs

Puedo crear un script adicional que mapee IDs antiguos → nuevos.

---

## 📊 Ejemplo de Salida

Cuando ejecutes el script verás algo como:

```
🚀 Iniciando migración desde CSVs...

📋 Migrando phases...
✅ Phases migrados: 4

📚 Migrando rituals...
✅ Rituals migrados: 25

👤 Migrando profiles...
✅ Profiles migrados: 9

📝 Migrando diagnostic responses...
✅ Diagnostic responses migrados: 63

...

📊 RESUMEN DE MIGRACIÓN:
========================
✅ Phases: 4
✅ Rituals: 25
✅ Commands: 12
✅ Questions: 7
✅ Profiles: 9
✅ Diagnostic Responses: 63
✅ Ritual Logs: 38
✅ Command Assignments: 23
✅ Achievements: 15

🎉 ¡Migración completada sin errores!
```

---

## 🐛 Solución de Problemas

### Error: "Usuario no encontrado"
**Causa**: El usuario no existe en el nuevo Supabase con ese email  
**Solución**: Crear el usuario primero (ver Paso 3)

### Error: "Foreign key constraint"
**Causa**: Los IDs de referencia (phase_id, ritual_id, etc.) no existen  
**Solución**: Ejecutar primero la migración de phases/rituals/commands/questions

### Error: "Permission denied"
**Causa**: Estás usando la anon key en lugar de service_role key  
**Solución**: Verificar que `NEW_SUPABASE_SERVICE_KEY` sea la service_role key

---

## ✅ Checklist Pre-Migración

- [ ] Instalar dependencias (`npm install`)
- [ ] Configurar `.env.local` con Service Role Key
- [ ] Verificar que usuarios existen en nuevo Supabase (mismo email)
- [ ] Verificar que phases/rituals/commands/questions no tienen conflictos de ID
- [ ] Hacer backup de nuevo Supabase (por si acaso)
- [ ] Ejecutar `npm run migrate`

---

## 🎯 Después de Migrar

1. **Verificar datos**:
```sql
-- En Supabase SQL Editor
SELECT COUNT(*) FROM profiles;
SELECT COUNT(*) FROM diagnostic_responses;
SELECT COUNT(*) FROM user_ritual_logs;
```

2. **Probar con una usuaria**:
   - Que inicie sesión
   - Ver que sus respuestas aparecen
   - Ver que sus rituales completados aparecen

3. **Si algo falta**, revisar los warnings/errores del script

---

¿Listo para migrar? Solo ejecuta `npm run migrate` después de configurar las variables de entorno! 🚀

