-- Crear tabla de preguntas diagnósticas
CREATE TABLE public.diagnostic_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_order INTEGER NOT NULL,
  question_text TEXT NOT NULL,
  question_type TEXT NOT NULL CHECK (question_type IN ('open', 'single_choice', 'multiple_choice')),
  options JSONB,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(question_order)
);

COMMENT ON TABLE public.diagnostic_questions IS 'Preguntas del cuestionario diagnóstico inicial';

-- Crear tabla de respuestas diagnósticas
CREATE TABLE public.diagnostic_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.diagnostic_questions(id) ON DELETE CASCADE,
  response_text TEXT,
  response_choices TEXT[],
  submitted_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, question_id)
);

COMMENT ON TABLE public.diagnostic_responses IS 'Respuestas del cuestionario diagnóstico por usuario';

-- Agregar campo diagnostic_completed_at a profiles
ALTER TABLE public.profiles
ADD COLUMN diagnostic_completed_at TIMESTAMPTZ;

COMMENT ON COLUMN public.profiles.diagnostic_completed_at IS 'Marca de tiempo cuando el usuario completó el diagnóstico inicial';

-- RLS policies para diagnostic_questions
ALTER TABLE public.diagnostic_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view active questions"
ON public.diagnostic_questions FOR SELECT
USING (is_active = true);

CREATE POLICY "Admins can manage questions"
ON public.diagnostic_questions FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS policies para diagnostic_responses
ALTER TABLE public.diagnostic_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own responses"
ON public.diagnostic_responses FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own responses"
ON public.diagnostic_responses FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all responses"
ON public.diagnostic_responses FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Insertar preguntas de ejemplo
INSERT INTO public.diagnostic_questions (question_order, question_text, question_type, options) VALUES
(1, '¿Qué te motiva a explorar la sumisión dentro del Protocolo Scarborn?', 'open', NULL),
(2, '¿Con qué frecuencia has practicado BDSM o dinámicas de poder previo a esto?', 'single_choice', 
 '["Primera vez", "Ocasionalmente (1-2 veces/mes)", "Regularmente (semanal)", "Es parte constante de mi vida"]'::jsonb),
(3, 'Selecciona los pilares que más resuenan contigo actualmente (puedes elegir varios)', 'multiple_choice',
 '["El Espejo Roto", "El Interruptor Ajeno", "La Rendición del Fuerte", "El Nuevo Guion", "La Marca de la Tribu", "La Geografía del Cuerpo"]'::jsonb),
(4, 'Describe una fantasía o escenario que te haya traído hasta aquí.', 'open', NULL),
(5, '¿Qué esperas obtener del Protocolo Scarborn?', 'single_choice',
 '["Autodescubrimiento", "Estructura y disciplina", "Conexión profunda", "Transformación personal", "Exploración de límites"]'::jsonb),
(6, '¿Has tenido experiencias previas con protocolos de entrenamiento estructurado?', 'single_choice',
 '["No, es mi primera vez", "Sí, pero informales", "Sí, con protocolos formales"]'::jsonb),
(7, '¿Qué aspectos de tu personalidad crees que este proceso revelará o transformará?', 'open', NULL);