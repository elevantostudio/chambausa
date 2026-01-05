# 🚀 Guía: Desplegar Edge Functions desde Supabase Dashboard

## 📋 Edge Functions a Desplegar

1. **`delete-user`** - Elimina usuarios (requiere permisos de admin)
2. **`send-registration-webhook`** - Envía webhook cuando alguien se registra

---

## 📝 Paso a Paso

### **PASO 1: Ir a Edge Functions en Supabase Dashboard**

1. Ve a tu proyecto en [Supabase Dashboard](https://supabase.com/dashboard)
2. En el menú lateral izquierdo, busca **"Edge Functions"** (o "Functions")
3. Haz clic en **"Create a new function"** o **"New Function"**

---

### **PASO 2: Crear la Función `delete-user`**

1. **Nombre de la función**: `delete-user`
2. **Click en "Create function"**

3. **Copiar el código** desde `supabase/functions/delete-user/index.ts`:

```typescript
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.75.0'

// CORS headers - en producción deberías restringir el origen
const getCorsHeaders = (origin?: string | null) => ({
  'Access-Control-Allow-Origin': origin || '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
})

Deno.serve(async (req) => {
  const origin = req.headers.get('origin')
  const corsHeaders = getCorsHeaders(origin)

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase configuration')
    }

    const supabaseAdmin = createClient(
      supabaseUrl,
      supabaseServiceKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // Verify the request is from an admin
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('Missing authorization header')
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token)
    
    if (authError || !user) {
      throw new Error('Unauthorized')
    }

    // Check if user is admin
    const { data: roles } = await supabaseAdmin
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .single()

    if (!roles) {
      throw new Error('Unauthorized: Admin access required')
    }

    // Get the user_id to delete from request body
    const body = await req.json().catch(() => ({}))
    const { userId } = body
    
    if (!userId || typeof userId !== 'string') {
      throw new Error('Missing or invalid userId parameter')
    }

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(userId)) {
      throw new Error('Invalid userId format')
    }

    // Delete user from auth (this will cascade to profiles via foreign key)
    const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(userId)
    
    if (deleteError) {
      throw deleteError
    }

    return new Response(
      JSON.stringify({ message: 'User deleted successfully' }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    const statusCode = error instanceof Error && error.message.includes('Unauthorized') ? 401 : 400
    
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: statusCode 
      }
    )
  }
})
```

4. **Pegar el código** en el editor del dashboard
5. **Hacer clic en "Deploy"** o **"Save"**

---

### **PASO 3: Crear la Función `send-registration-webhook`**

1. **Crear nueva función**: Haz clic en **"Create a new function"** nuevamente
2. **Nombre de la función**: `send-registration-webhook`
3. **Copiar el código** desde `supabase/functions/send-registration-webhook/index.ts`:

```typescript
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

// CORS headers - en producción deberías restringir el origen
const getCorsHeaders = (origin?: string | null) => ({
  'Access-Control-Allow-Origin': origin || '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
});

interface RegistrationData {
  email: string;
  civilName: string;
}

// Validación básica de email
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const handler = async (req: Request): Promise<Response> => {
  const origin = req.headers.get('origin');
  const corsHeaders = getCorsHeaders(origin);

  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const { email, civilName }: RegistrationData = body;

    // Validar inputs
    if (!email || typeof email !== 'string' || !isValidEmail(email)) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Invalid or missing email address' 
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    if (!civilName || typeof civilName !== 'string' || civilName.trim().length === 0) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Invalid or missing civil name' 
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    // Sanitizar nombre (limitar longitud)
    const sanitizedCivilName = civilName.trim().substring(0, 200);

    console.log('📧 Sending registration webhook for:', email);

    // Get webhook URL from environment variable
    const webhookUrl = Deno.env.get('MAKE_WEBHOOK_URL');
    
    if (!webhookUrl) {
      console.error('❌ MAKE_WEBHOOK_URL not configured');
      // Don't fail the request - just log the error
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Webhook URL not configured' 
        }),
        {
          status: 200, // Return 200 to not block registration
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    // Send data to Make.com webhook
    const webhookResponse = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email.toLowerCase().trim(),
        civil_name: sanitizedCivilName,
        registered_at: new Date().toISOString(),
      }),
    });

    if (!webhookResponse.ok) {
      console.error('❌ Webhook request failed:', webhookResponse.status);
      throw new Error(`Webhook responded with status: ${webhookResponse.status}`);
    }

    console.log('✅ Webhook sent successfully');

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Registration webhook sent successfully' 
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error('❌ Error in send-registration-webhook:', error);
    
    // Return success anyway to not block user registration
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message,
        message: 'Webhook failed but registration completed' 
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      }
    );
  }
};

serve(handler);
```

4. **Pegar el código** en el editor
5. **Hacer clic en "Deploy"** o **"Save"**

---

### **PASO 4: Configurar Variables de Entorno (Secrets)**

Las Edge Functions necesitan acceso a variables de entorno. Configúralas así:

1. En la página de **Edge Functions**, busca la sección **"Secrets"** o **"Environment Variables"**
2. O ve a **Project Settings** → **Edge Functions** → **Secrets**

#### Variables necesarias:

**Para `delete-user`:**
- `SUPABASE_URL`: Tu URL de Supabase (ej: `https://xxxxx.supabase.co`)
- `SUPABASE_SERVICE_ROLE_KEY`: Tu Service Role Key (⚠️ **SECRETO**, no el anon key)

**Para `send-registration-webhook` (Opcional):**
- `MAKE_WEBHOOK_URL`: URL de tu webhook de Make.com (si usas Make.com)

#### Cómo obtener las variables:

1. **SUPABASE_URL**: 
   - Dashboard → **Settings** → **API** → **Project URL**

2. **SUPABASE_SERVICE_ROLE_KEY**:
   - Dashboard → **Settings** → **API** → **service_role key** (el que dice "secret")
   - ⚠️ **NUNCA** compartas esta key públicamente

3. **MAKE_WEBHOOK_URL** (si aplica):
   - Tu URL del webhook de Make.com

#### Agregar las secrets:

En Supabase Dashboard:
1. Ve a **Edge Functions** → **Secrets**
2. Click en **"Add new secret"**
3. Agrega cada variable:
   - **Name**: `SUPABASE_URL`
   - **Value**: `https://tu-proyecto.supabase.co`
   - Click en **"Save"**

Repite para cada variable:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `MAKE_WEBHOOK_URL` (opcional)

---

### **PASO 5: Verificar que Funcionan**

#### Verificar `delete-user`:

En el dashboard de Supabase:
1. Ve a **Edge Functions** → **`delete-user`**
2. Click en **"Test function"** o **"Invoke"**
3. En el body, pon:
```json
{
  "userId": "un-uuid-de-prueba"
}
```
4. Deberías recibir un error de autorización (esperado), pero confirma que la función responde

#### Verificar `send-registration-webhook`:

1. Ve a **Edge Functions** → **`send-registration-webhook`**
2. Click en **"Test function"**
3. Body de prueba:
```json
{
  "email": "test@ejemplo.com",
  "civilName": "Test User"
}
```

---

## ✅ Checklist de Verificación

- [ ] Función `delete-user` creada y desplegada
- [ ] Función `send-registration-webhook` creada y desplegada
- [ ] `SUPABASE_URL` configurado en Secrets
- [ ] `SUPABASE_SERVICE_ROLE_KEY` configurado en Secrets
- [ ] `MAKE_WEBHOOK_URL` configurado (si aplica)
- [ ] Ambas funciones aparecen en la lista de Edge Functions
- [ ] Las funciones responden cuando las pruebas

---

## 🔗 URLs de las Funciones

Una vez desplegadas, las funciones estarán disponibles en:

```
https://TU_PROJECT_REF.supabase.co/functions/v1/delete-user
https://TU_PROJECT_REF.supabase.co/functions/v1/send-registration-webhook
```

Tu `PROJECT_REF` lo encuentras en:
- Dashboard → **Settings** → **General** → **Reference ID**

---

## ⚠️ Notas Importantes

1. **Service Role Key**: Manténla **SECRETA**. Nunca la expongas en el frontend
2. **CORS**: Las funciones ya tienen CORS configurado, pero en producción deberías restringir los orígenes permitidos
3. **Logs**: Puedes ver los logs de las funciones en el dashboard → **Edge Functions** → Click en la función → **Logs**

---

## 🆘 Problemas Comunes

### Error: "Function not found"
- Verifica que hayas desplegado la función correctamente
- Asegúrate de que el nombre coincida exactamente

### Error: "Missing Supabase configuration"
- Verifica que hayas configurado `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` en Secrets
- Las secrets deben estar en **Edge Functions** → **Secrets**, no en Variables de Entorno generales

### Error: "Unauthorized"
- Para `delete-user`: Necesitas enviar un token de autorización válido de un usuario admin
- Verifica que el usuario tenga el rol `admin` en `user_roles`

---

**¡Listo! Tus Edge Functions ya están desplegadas** 🎉

