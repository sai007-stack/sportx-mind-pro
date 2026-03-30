
CREATE TABLE public.coach_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id uuid NOT NULL,
  player_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (player_id)
);

ALTER TABLE public.coach_connections ENABLE ROW LEVEL SECURITY;

-- Coaches can see their own connection requests
CREATE POLICY "Coaches can view their connections"
  ON public.coach_connections FOR SELECT TO authenticated
  USING (auth.uid() = coach_id);

-- Players can view their own connection
CREATE POLICY "Players can view their connection"
  ON public.coach_connections FOR SELECT TO authenticated
  USING (auth.uid() = player_id);

-- Players can request to join a coach
CREATE POLICY "Players can request to join coach"
  ON public.coach_connections FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = player_id AND status = 'pending');

-- Coaches can update (accept/reject) their connection requests
CREATE POLICY "Coaches can update connection status"
  ON public.coach_connections FOR UPDATE TO authenticated
  USING (auth.uid() = coach_id);

-- Players can delete their own connection
CREATE POLICY "Players can delete their connection"
  ON public.coach_connections FOR DELETE TO authenticated
  USING (auth.uid() = player_id);
