-- Allow users to create their own achievements
CREATE POLICY "Users can create own achievements"
ON achievements
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);