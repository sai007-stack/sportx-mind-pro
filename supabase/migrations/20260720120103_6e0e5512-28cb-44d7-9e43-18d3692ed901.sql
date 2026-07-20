
-- 1) Remove overly permissive workout_sessions policy
DROP POLICY IF EXISTS "Authenticated users can view all sessions" ON public.workout_sessions;

-- Allow accepted coach to view their connected players' sessions
CREATE POLICY "Coaches can view accepted players sessions"
ON public.workout_sessions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.coach_connections cc
    WHERE cc.coach_id = auth.uid()
      AND cc.player_id = workout_sessions.user_id
      AND cc.status = 'accepted'
  )
);

-- 2) Revoke anon SELECT on tables that shouldn't be visible pre-login
REVOKE SELECT ON public.competitions FROM anon;
DROP POLICY IF EXISTS "Anyone can view competitions" ON public.competitions;
CREATE POLICY "Authenticated users can view competitions"
ON public.competitions
FOR SELECT
TO authenticated
USING (true);
