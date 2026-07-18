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
  name: "list_competitions",
  title: "List competitions",
  description:
    "List upcoming or past sports competitions with name, sport, level, date, location, and registration link. Optional filters by sport, level, and upcoming/past.",
  inputSchema: {
    sport: z.string().describe("Optional sport filter (e.g. 'football', 'running')."),
    level: z.string().describe("Optional level filter: 'college', 'state', or 'national'."),
    when: z.enum(["upcoming", "past", "all"]).describe("Time filter. Defaults to 'upcoming'."),
    limit: z.number().int().describe("Max results (1-100). Defaults to 20."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ sport, level, when, limit }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const capped = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const today = new Date().toISOString().slice(0, 10);
    let q = supabaseForUser(ctx)
      .from("competitions")
      .select("id, name, sport, level, competition_date, location, description, registration_link")
      .limit(capped);
    if (sport && sport.trim()) q = q.eq("sport", sport.trim().toLowerCase());
    if (level && level.trim()) q = q.eq("level", level.trim().toLowerCase());
    const mode = when ?? "upcoming";
    if (mode === "upcoming") q = q.gte("competition_date", today).order("competition_date", { ascending: true });
    else if (mode === "past") q = q.lt("competition_date", today).order("competition_date", { ascending: false });
    else q = q.order("competition_date", { ascending: false });
    const { data, error } = await q;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data ?? [], null, 2) }],
      structuredContent: { competitions: data ?? [] },
    };
  },
});
