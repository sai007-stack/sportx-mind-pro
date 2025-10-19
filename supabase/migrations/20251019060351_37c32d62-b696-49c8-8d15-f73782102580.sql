-- Create enum for competition level
CREATE TYPE public.competition_level AS ENUM ('college', 'state', 'national', 'international');

-- Create competitions table
CREATE TABLE public.competitions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  sport_type TEXT NOT NULL,
  level competition_level NOT NULL,
  location TEXT NOT NULL,
  competition_date DATE NOT NULL,
  registration_link TEXT,
  description TEXT,
  prize_details TEXT,
  past_winners JSONB DEFAULT '[]'::jsonb,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.competitions ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access
CREATE POLICY "Competitions are publicly readable" 
ON public.competitions 
FOR SELECT 
USING (true);

-- Create index for filtering
CREATE INDEX idx_competitions_sport_level ON public.competitions(sport_type, level);
CREATE INDEX idx_competitions_date ON public.competitions(competition_date);

-- Add trigger for updated_at
CREATE TRIGGER update_competitions_updated_at
BEFORE UPDATE ON public.competitions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();