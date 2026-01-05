import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Validar variables de entorno con mensaje más amigable
if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
  const missingVars = [
    !SUPABASE_URL && 'VITE_SUPABASE_URL',
    !SUPABASE_PUBLISHABLE_KEY && 'VITE_SUPABASE_PUBLISHABLE_KEY',
  ].filter(Boolean);

  const errorMessage = `
    ⚠️ CONFIGURACIÓN REQUERIDA ⚠️
    
    Faltan variables de entorno: ${missingVars.join(', ')}
    
    Por favor configura en Vercel Dashboard:
    - Settings → Environment Variables
    
    Variables necesarias:
    - VITE_SUPABASE_URL
    - VITE_SUPABASE_PUBLISHABLE_KEY
    
    Obtén estos valores de: Supabase Dashboard → Settings → API
  `;

  console.error(errorMessage);
  
  // En lugar de throw, mostramos un mensaje visual
  // para que el usuario vea qué está mal
  if (typeof window !== 'undefined') {
    document.body.innerHTML = `
      <div style="
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        background: #000;
        color: #fff;
        font-family: system-ui, -apple-system, sans-serif;
        padding: 20px;
        text-align: center;
      ">
        <div style="max-width: 600px;">
          <h1 style="color: #ff4444; margin-bottom: 20px;">⚠️ Configuración Requerida</h1>
          <p style="margin-bottom: 10px;"><strong>Faltan variables de entorno:</strong></p>
          <ul style="text-align: left; margin: 20px 0;">
            ${missingVars.map(v => `<li>${v}</li>`).join('')}
          </ul>
          <p style="margin-top: 20px;">
            Ve a <strong>Vercel Dashboard</strong> → Tu Proyecto → <strong>Settings</strong> → <strong>Environment Variables</strong>
          </p>
          <p style="margin-top: 10px; color: #888;">
            Obtén los valores de: <strong>Supabase Dashboard</strong> → Settings → API
          </p>
        </div>
      </div>
    `;
  }
  
  // Solo throw en build time, no en runtime
  if (typeof window === 'undefined') {
    throw new Error(errorMessage);
  }
}

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      storage: typeof window !== 'undefined' ? localStorage : undefined,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);