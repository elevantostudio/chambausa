# 🔐 Aclaración: Creación de Usuario Admin

## ❓ Preguntas Frecuentes

### 1. ¿Qué password se le asigna si creo el admin desde SQL?

**Respuesta**: **NO se asigna ningún password** porque el script SQL **NO crea usuarios**.

El script SQL (`CREAR_USUARIO_ADMIN.sql`) solo **asigna el rol "admin"** a un usuario que **YA EXISTE** en `auth.users`.

**Proceso correcto**:
1. ✅ Primero te **registras** en la aplicación con tu email y password (como cualquier usuario normal)
2. ✅ Luego ejecutas el script SQL para **convertirte en admin**
3. ✅ Ya puedes acceder al panel de administración

### 2. ¿Puedo crear el admin directamente desde el frontend cuando esté la app?

**Respuesta**: **Sí, pero...**

**Estado actual**:
- ❌ El `UserEditModal` NO tiene funcionalidad para cambiar roles
- ✅ Los RLS policies SÍ permiten que admins asignen roles (hay una policy)
- ✅ Podrías agregar esta funcionalidad al modal de edición

**Problema del huevo y la gallina**:
- Para asignar roles desde el frontend, **necesitas ser admin primero**
- Pero para ser admin, necesitas asignar el rol... 🤔

**Solución**:
1. **Opción A (Recomendada)**: Usa SQL la primera vez para crear el primer admin
2. **Opción B**: Agregar funcionalidad al frontend para que admins puedan cambiar roles

---

## 📝 Proceso Completo Explicado

### Paso 1: Registrarse en la App
```
1. Ve a tu aplicación desplegada en Vercel
2. Haz clic en "Registrarse" o "Sign Up"
3. Completa el formulario con:
   - Email: tu-email@ejemplo.com
   - Password: tu-password-seguro
   - Nombre civil: Tu nombre
4. Confirma tu email (si está habilitada la confirmación)
```

### Paso 2: Obtener tu User ID
```sql
-- Ejecutar en Supabase SQL Editor
SELECT id, email, created_at 
FROM auth.users 
WHERE email = 'tu-email@ejemplo.com';
```

### Paso 3: Convertirse en Admin
```sql
-- Opción A: Directamente con UUID
INSERT INTO public.user_roles (user_id, role)
VALUES ('TU_USER_ID_AQUI', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;

-- Opción B: Usando la función helper (más fácil)
SELECT public.make_user_admin('tu-email@ejemplo.com');
```

### Paso 4: Verificar
1. Cierra sesión y vuelve a iniciar sesión en la app
2. Deberías poder acceder a `/admin`
3. Verifica en SQL:
```sql
SELECT 
  ur.user_id,
  p.email,
  ur.role,
  ur.assigned_at
FROM public.user_roles ur
JOIN public.profiles p ON p.id = ur.user_id
WHERE ur.role = 'admin';
```

---

## 🛠️ Agregar Funcionalidad de Cambio de Roles en Frontend

Si quieres que los admins puedan cambiar roles desde el panel, aquí está el código:

### Modificar `UserEditModal.tsx`

```typescript
// Agregar al estado
const [userRole, setUserRole] = useState<'admin' | 'submissive'>('submissive');

// Query para obtener el rol actual
const { data: currentRole } = useQuery({
  queryKey: ["user-role", user.id],
  queryFn: async () => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();
    return data ? "admin" : "submissive";
  },
});

useEffect(() => {
  if (currentRole) setUserRole(currentRole);
}, [currentRole]);

// En el updateMutation, agregar:
const updateMutation = useMutation({
  mutationFn: async () => {
    // Actualizar perfil
    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        civil_name: formData.civil_name,
        submissive_name: formData.submissive_name,
        current_phase_id: formData.current_phase_id,
        obedience_score: formData.obedience_score,
      })
      .eq("id", user.id);

    if (profileError) throw profileError;

    // Actualizar rol si cambió
    const { data: existingRole } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", userRole)
      .maybeSingle();

    if (!existingRole && userRole === 'admin') {
      // Agregar rol admin
      const { error: roleError } = await supabase
        .from("user_roles")
        .insert({ user_id: user.id, role: 'admin' });
      
      if (roleError) throw roleError;
    } else if (existingRole && userRole === 'submissive') {
      // Eliminar rol admin
      const { error: roleError } = await supabase
        .from("user_roles")
        .delete()
        .eq("user_id", user.id)
        .eq("role", 'admin');
      
      if (roleError) throw roleError;
    }
  },
  // ... resto del código
});

// Agregar al formulario:
<div className="space-y-2">
  <Label htmlFor="role">Rol de Usuario</Label>
  <Select
    value={userRole}
    onValueChange={(value: 'admin' | 'submissive') => setUserRole(value)}
  >
    <SelectTrigger>
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="submissive">Submissive</SelectItem>
      <SelectItem value="admin">Admin</SelectItem>
    </SelectContent>
  </Select>
</div>
```

---

## ✅ Resumen

1. **Password**: Usas el mismo password con el que te registraste
2. **SQL no crea usuarios**: Solo asigna roles a usuarios existentes
3. **Frontend**: Puedes agregar funcionalidad, pero necesitas ser admin primero
4. **Recomendación**: Usa SQL para el primer admin, luego puedes agregar la UI

---

## 🔒 Seguridad

- ✅ Los RLS policies protegen que solo admins puedan asignar roles
- ✅ El password nunca se maneja en SQL (está en Supabase Auth)
- ✅ El usuario debe autenticarse primero (password requerido)

