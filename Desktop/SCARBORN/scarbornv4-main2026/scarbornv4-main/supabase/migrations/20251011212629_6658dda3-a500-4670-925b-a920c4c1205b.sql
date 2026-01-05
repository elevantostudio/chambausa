-- ============================================
-- SCARBORN PROTOCOL - Base de Datos Inicial
-- ============================================

-- 1. Crear enum para roles de usuario
CREATE TYPE public.app_role AS ENUM ('admin', 'submissive');

-- 2. Crear tabla de perfiles de usuario
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  civil_name TEXT,
  submissive_name TEXT,
  current_phase_id UUID,
  obedience_streak INTEGER DEFAULT 0,
  obedience_score DECIMAL(5,2) DEFAULT 0.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Crear tabla de roles de usuario (CRÍTICO: separada de profiles)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, role)
);

-- 4. Crear tabla de fases del protocolo
CREATE TABLE public.phases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phase_number INTEGER NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  narrative_intro TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Crear tabla de rituales/tareas
CREATE TABLE public.rituals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phase_id UUID REFERENCES public.phases(id) ON DELETE CASCADE NOT NULL,
  ritual_order INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  ritual_type TEXT NOT NULL CHECK (ritual_type IN ('text', 'audio', 'confirmation', 'photo')),
  completion_count_required INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Crear tabla de logs de actividad/rituales completados
CREATE TABLE public.user_ritual_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  ritual_id UUID REFERENCES public.rituals(id) ON DELETE CASCADE NOT NULL,
  completion_data JSONB,
  obedience_rating DECIMAL(3,2),
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Crear tabla de triggers/notificaciones
CREATE TABLE public.triggers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  message TEXT NOT NULL,
  trigger_type TEXT DEFAULT 'custom',
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  read_at TIMESTAMPTZ
);

-- 8. Crear tabla de logros desbloqueados
CREATE TABLE public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  achievement_key TEXT NOT NULL,
  achievement_title TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, achievement_key)
);

-- ============================================
-- HABILITAR ROW LEVEL SECURITY
-- ============================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.phases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rituals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_ritual_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.triggers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;

-- ============================================
-- FUNCIÓN DE SEGURIDAD: Verificar roles
-- ============================================

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- ============================================
-- RLS POLICIES - PROFILES
-- ============================================

-- Los usuarios pueden ver su propio perfil
CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT
USING (auth.uid() = id);

-- Los admins pueden ver todos los perfiles
CREATE POLICY "Admins can view all profiles"
ON public.profiles FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Los usuarios pueden actualizar su propio perfil
CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = id);

-- Los admins pueden actualizar cualquier perfil
CREATE POLICY "Admins can update all profiles"
ON public.profiles FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));

-- ============================================
-- RLS POLICIES - USER_ROLES
-- ============================================

-- Los usuarios pueden ver sus propios roles
CREATE POLICY "Users can view own roles"
ON public.user_roles FOR SELECT
USING (auth.uid() = user_id);

-- Los admins pueden ver todos los roles
CREATE POLICY "Admins can view all roles"
ON public.user_roles FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Solo admins pueden insertar roles
CREATE POLICY "Only admins can assign roles"
ON public.user_roles FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Solo admins pueden eliminar roles
CREATE POLICY "Only admins can delete roles"
ON public.user_roles FOR DELETE
USING (public.has_role(auth.uid(), 'admin'));

-- ============================================
-- RLS POLICIES - PHASES
-- ============================================

-- Todos los usuarios autenticados pueden ver las fases
CREATE POLICY "Authenticated users can view phases"
ON public.phases FOR SELECT
TO authenticated
USING (true);

-- Solo admins pueden crear/editar fases
CREATE POLICY "Only admins can manage phases"
ON public.phases FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- ============================================
-- RLS POLICIES - RITUALS
-- ============================================

-- Todos los usuarios autenticados pueden ver rituales
CREATE POLICY "Authenticated users can view rituals"
ON public.rituals FOR SELECT
TO authenticated
USING (true);

-- Solo admins pueden crear/editar rituales
CREATE POLICY "Only admins can manage rituals"
ON public.rituals FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- ============================================
-- RLS POLICIES - USER_RITUAL_LOGS
-- ============================================

-- Los usuarios pueden ver sus propios logs
CREATE POLICY "Users can view own ritual logs"
ON public.user_ritual_logs FOR SELECT
USING (auth.uid() = user_id);

-- Los admins pueden ver todos los logs
CREATE POLICY "Admins can view all ritual logs"
ON public.user_ritual_logs FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Los usuarios pueden crear sus propios logs
CREATE POLICY "Users can create own ritual logs"
ON public.user_ritual_logs FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- ============================================
-- RLS POLICIES - TRIGGERS
-- ============================================

-- Los usuarios pueden ver sus propios triggers recibidos
CREATE POLICY "Users can view own triggers"
ON public.triggers FOR SELECT
USING (auth.uid() = user_id);

-- Los admins pueden ver todos los triggers
CREATE POLICY "Admins can view all triggers"
ON public.triggers FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Solo admins pueden enviar triggers
CREATE POLICY "Only admins can send triggers"
ON public.triggers FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Los usuarios pueden actualizar sus triggers (marcar como leído)
CREATE POLICY "Users can update own triggers"
ON public.triggers FOR UPDATE
USING (auth.uid() = user_id);

-- ============================================
-- RLS POLICIES - ACHIEVEMENTS
-- ============================================

-- Los usuarios pueden ver sus propios logros
CREATE POLICY "Users can view own achievements"
ON public.achievements FOR SELECT
USING (auth.uid() = user_id);

-- Los admins pueden ver todos los logros
CREATE POLICY "Admins can view all achievements"
ON public.achievements FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Solo admins pueden otorgar logros
CREATE POLICY "Only admins can grant achievements"
ON public.achievements FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============================================
-- TRIGGER: Auto-crear perfil al registrarse
-- ============================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Insertar perfil básico
  INSERT INTO public.profiles (id, email, civil_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'civil_name', '')
  );
  
  -- Asignar rol 'submissive' por defecto
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'submissive');
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- TRIGGER: Actualizar updated_at en profiles
-- ============================================

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- DATOS INICIALES: Fases del Protocolo
-- ============================================

INSERT INTO public.phases (phase_number, title, description, narrative_intro) VALUES
(1, 'Captura', 'La primera fase del protocolo. Sometimiento inicial y apertura mental.', 'El ritual comienza. Este es el momento de tu primera entrega.'),
(2, 'Descentralización', 'Llevar el protocolo a la vida diaria. Intrusión programada.', 'El protocolo ahora vive contigo, en cada momento de tu día.'),
(3, 'El Funeral del Nombre', 'Muerte simbólica de la identidad anterior. Renacimiento.', 'Tu antiguo nombre muere aquí. Nace quien realmente eres.');

-- ============================================
-- DATOS INICIALES: Rituales de Fase 1
-- ============================================

INSERT INTO public.rituals (phase_id, ritual_order, title, description, ritual_type, completion_count_required)
SELECT 
  (SELECT id FROM public.phases WHERE phase_number = 1),
  1,
  'Lectura del Protocolo',
  'Lee el documento completo del Protocolo Scarborn. Absorbe cada palabra. No hay prisa.',
  'confirmation',
  1
UNION ALL
SELECT 
  (SELECT id FROM public.phases WHERE phase_number = 1),
  2,
  'Firma del Juramento',
  'Escribe con tus propias palabras tu compromiso con el protocolo. Mínimo 100 palabras.',
  'text',
  1
UNION ALL
SELECT 
  (SELECT id FROM public.phases WHERE phase_number = 1),
  3,
  'Confesión Inicial',
  'Graba un audio de 2 minutos respondiendo: ¿Por qué estás aquí? ¿Qué buscas en este ritual?',
  'audio',
  1;