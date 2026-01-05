-- Create real_life_commands table
CREATE TABLE public.real_life_commands (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  command_text TEXT NOT NULL,
  proof_type TEXT NOT NULL CHECK (proof_type IN ('photo', 'audio', 'text', 'mark_complete')),
  time_limit_hours INTEGER NOT NULL DEFAULT 24,
  obedience_points INTEGER NOT NULL DEFAULT 10,
  assignment_type TEXT NOT NULL DEFAULT 'broadcast' CHECK (assignment_type IN ('broadcast', 'individual')),
  is_active BOOLEAN DEFAULT true,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create command_assignments table
CREATE TABLE public.command_assignments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  command_id UUID NOT NULL REFERENCES public.real_life_commands(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'expired')),
  assigned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE,
  submission_type TEXT CHECK (submission_type IN ('photo', 'audio', 'text', 'mark_complete')),
  submission_url TEXT,
  submission_text TEXT,
  points_awarded INTEGER DEFAULT 0
);

-- Enable RLS
ALTER TABLE public.real_life_commands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.command_assignments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for real_life_commands
CREATE POLICY "Admins can manage commands"
ON public.real_life_commands
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can view active commands"
ON public.real_life_commands
FOR SELECT
USING (is_active = true);

-- RLS Policies for command_assignments
CREATE POLICY "Admins can view all assignments"
ON public.command_assignments
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can manage assignments"
ON public.command_assignments
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can view own assignments"
ON public.command_assignments
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can update own assignments"
ON public.command_assignments
FOR UPDATE
USING (auth.uid() = user_id);

-- Create function to assign commands to users
CREATE OR REPLACE FUNCTION public.assign_command_to_users(
  p_command_id UUID,
  p_assignment_type TEXT,
  p_target_user_id UUID DEFAULT NULL,
  p_time_limit_hours INTEGER DEFAULT 24
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_assigned_count INTEGER := 0;
  v_expires_at TIMESTAMP WITH TIME ZONE;
BEGIN
  v_expires_at := now() + (p_time_limit_hours || ' hours')::INTERVAL;
  
  IF p_assignment_type = 'individual' AND p_target_user_id IS NOT NULL THEN
    -- Assign to specific user
    INSERT INTO public.command_assignments (command_id, user_id, expires_at)
    VALUES (p_command_id, p_target_user_id, v_expires_at);
    v_assigned_count := 1;
  ELSIF p_assignment_type = 'broadcast' THEN
    -- Assign to all submissive users
    INSERT INTO public.command_assignments (command_id, user_id, expires_at)
    SELECT p_command_id, ur.user_id, v_expires_at
    FROM public.user_roles ur
    WHERE ur.role = 'submissive'
    ON CONFLICT DO NOTHING;
    
    GET DIAGNOSTICS v_assigned_count = ROW_COUNT;
  END IF;
  
  RETURN v_assigned_count;
END;
$$;

-- Create storage buckets for command submissions
INSERT INTO storage.buckets (id, name, public) 
VALUES ('command-photos', 'command-photos', false)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('command-audio', 'command-audio', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for command-photos
CREATE POLICY "Users can upload their own command photos"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'command-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own command photos"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'command-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Admins can view all command photos"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'command-photos' AND
  has_role(auth.uid(), 'admin'::app_role)
);

-- Storage policies for command-audio
CREATE POLICY "Users can upload their own command audio"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'command-audio' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own command audio"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'command-audio' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Admins can view all command audio"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'command-audio' AND
  has_role(auth.uid(), 'admin'::app_role)
);