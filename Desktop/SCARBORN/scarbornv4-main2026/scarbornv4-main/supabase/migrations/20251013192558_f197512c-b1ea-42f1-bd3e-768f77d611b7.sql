-- Add foreign key constraints to link tables with profiles
ALTER TABLE public.command_assignments
ADD CONSTRAINT command_assignments_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.real_life_commands
ADD CONSTRAINT real_life_commands_created_by_fkey 
FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE CASCADE;