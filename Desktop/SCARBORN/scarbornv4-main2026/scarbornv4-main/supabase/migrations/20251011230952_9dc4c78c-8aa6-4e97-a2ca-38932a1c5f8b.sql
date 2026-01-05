-- Modificar la función handle_new_user para asignar automáticamente la Fase 1
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  first_phase_id UUID;
BEGIN
  -- Obtener el ID de la primera fase
  SELECT id INTO first_phase_id
  FROM public.phases
  WHERE phase_number = 1
  LIMIT 1;

  -- Insertar perfil básico con la primera fase asignada
  INSERT INTO public.profiles (id, email, civil_name, current_phase_id)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'civil_name', ''),
    first_phase_id
  );
  
  -- Asignar rol 'submissive' por defecto
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'submissive');
  
  RETURN NEW;
END;
$$;