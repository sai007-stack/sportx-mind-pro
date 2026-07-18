import { auth, defineMcp } from "@lovable.dev/mcp-js";
import getMyStatsTool from "./tools/get-my-stats";
import listWorkoutSessionsTool from "./tools/list-workout-sessions";
import listCompetitionsTool from "./tools/list-competitions";

const projectRef = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? "project-ref-unset";

export default defineMcp({
  name: "ai-sports-coach-mcp",
  title: "AI Sports Coach",
  version: "0.1.0",
  instructions:
    "Tools for the AI Sports Coach app. Use `get_my_stats` for the signed-in athlete's points/streaks/medals, `list_workout_sessions` for their AI-analyzed training history (accuracy, medals, injury risk), and `list_competitions` to browse upcoming or past sports events.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [getMyStatsTool, listWorkoutSessionsTool, listCompetitionsTool],
});
