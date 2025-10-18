-- Add injury risk tracking columns to workout_sessions
ALTER TABLE workout_sessions
ADD COLUMN IF NOT EXISTS injury_risk_percentage integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS affected_body_parts text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS injury_warnings text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS preventive_actions text[] DEFAULT '{}';

-- Add comment for documentation
COMMENT ON COLUMN workout_sessions.injury_risk_percentage IS 'Calculated injury risk percentage (0-100)';
COMMENT ON COLUMN workout_sessions.affected_body_parts IS 'Array of body parts at risk';
COMMENT ON COLUMN workout_sessions.injury_warnings IS 'Array of specific injury warnings detected';
COMMENT ON COLUMN workout_sessions.preventive_actions IS 'Array of recommended preventive actions';