-- Asignar la Fase 1 al usuario existente que no tiene fase
UPDATE profiles 
SET current_phase_id = (SELECT id FROM phases WHERE phase_number = 1 LIMIT 1)
WHERE current_phase_id IS NULL;