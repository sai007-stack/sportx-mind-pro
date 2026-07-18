import { createClient } from "@supabase/supabase-js";
import { defineTool, type ToolContext } from "@lovable.dev/mcp-js";
import { z } from "zod";

function supabaseForUser(ctx: ToolContext) {
  return createClient((globalThis as any).process.env.SUPABASE_URL!, (globalThis as any).process.env.SUPABASE_PUBLISHABLE_KEY!, {
    global: { headers: { Authorization: `Bearer ${ctx.getToken()}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export default defineTool({
  name: "list_workout_sessions",
  title: "List workout sessions",
  description:
    "List the signed-in athlete's most recent AI-analyzed workout sessions, including sport, accuracy, points, medal, and injury-risk data.",
  inputSchema: {
    limit: z.number().int().describe("Maximum sessions to return (1-100). Defaults to 20."),
    sport: z.string().describe("Optional sport filter (e.g. 'football', 'cricket', 'swimming')."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ limit, sport }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const capped = Math.min(Math.max(Number(limit) || 20, 1), 100);
    let query = supabaseForUser(ctx)
      .from("workout_sessions")
      .select("id, sport, accuracy, points_earned, medal_type, injury_risk_percentage, affected_body_parts, workout_date, created_at")
      .eq("user_id", ctx.getUserId())
      .order("workout_date", { ascending: false })
      .limit(capped);
    if (sport && sport.trim()) query = query.eq("sport", sport.trim().toLowerCase());
    const { data, error } = await query;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data ?? [], null, 2) }],
      structuredContent: { sessions: data ?? [] },
    };
  },
});
