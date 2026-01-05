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
