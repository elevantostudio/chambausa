-- Add text length constraints to prevent abuse and performance issues

-- Diagnostic responses: limit to 5000 characters for open-ended responses
ALTER TABLE diagnostic_responses 
  ADD CONSTRAINT response_text_max_length 
  CHECK (response_text IS NULL OR char_length(response_text) <= 5000);

-- Command submissions: limit text submissions to 2000 characters
ALTER TABLE command_assignments 
  ADD CONSTRAINT submission_text_max_length 
  CHECK (submission_text IS NULL OR char_length(submission_text) <= 2000);

-- Admin-created commands: limit to 1000 characters
ALTER TABLE real_life_commands 
  ADD CONSTRAINT command_text_max_length 
  CHECK (char_length(command_text) <= 1000);

-- Add constraint for proof_type to ensure valid values
ALTER TABLE real_life_commands
  ADD CONSTRAINT proof_type_valid_values
  CHECK (proof_type IN ('photo', 'audio', 'text', 'mark_complete'));

-- Add constraint for submission_type to ensure valid values
ALTER TABLE command_assignments
  ADD CONSTRAINT submission_type_valid_values
  CHECK (submission_type IS NULL OR submission_type IN ('photo', 'audio', 'text'));