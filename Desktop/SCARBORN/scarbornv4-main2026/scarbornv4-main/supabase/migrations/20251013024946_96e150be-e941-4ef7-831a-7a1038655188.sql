-- Asegurar que la tabla profiles tenga foreign key con cascade delete
-- Primero verificar si existe la foreign key y eliminarla si existe
ALTER TABLE IF EXISTS public.profiles 
DROP CONSTRAINT IF EXISTS profiles_id_fkey;

-- Agregar la foreign key con cascade delete
ALTER TABLE public.profiles 
ADD CONSTRAINT profiles_id_fkey 
FOREIGN KEY (id) 
REFERENCES auth.users(id) 
ON DELETE CASCADE;

-- Verificar que user_roles también tenga cascade (ya debería tenerlo)
ALTER TABLE IF EXISTS public.user_roles 
DROP CONSTRAINT IF EXISTS user_roles_user_id_fkey;

ALTER TABLE public.user_roles 
ADD CONSTRAINT user_roles_user_id_fkey 
FOREIGN KEY (user_id) 
REFERENCES auth.users(id) 
ON DELETE CASCADE;