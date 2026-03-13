CREATE POLICY "Authenticated users can view all sessions"
ON public.workout_sessions
FOR SELECT
TO authenticated
USING (true);