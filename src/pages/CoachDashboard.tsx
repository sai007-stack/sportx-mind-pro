import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { useToast } from "../hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Bell,
  Users,
  Trophy,
  Eye,
  TrendingUp,
  Activity,
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Check,
  X,
  Clock,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface WorkoutSession {
  id: string;
  user_id: string;
  accuracy: number;
  points_earned: number;
  medal_type: string;
  sport: string;
  workout_date: string;
  injury_risk_percentage: number | null;
  affected_body_parts: any;
  injury_warnings: any;
  preventive_actions: any;
  created_at: string;
}

interface PlayerSummary {
  user_id: string;
  displayName: string;
  sessions: WorkoutSession[];
  totalPoints: number;
  avgAccuracy: number;
  totalSessions: number;
  goldMedals: number;
  silverMedals: number;
  sports: string[];
  latestSession: WorkoutSession | null;
  avgInjuryRisk: number;
}

interface PendingRequest {
  id: string;
  player_id: string;
  playerName: string;
  playerEmail: string;
  created_at: string;
}

const CoachDashboard = () => {
  const [players, setPlayers] = useState<PlayerSummary[]>([]);
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([]);
  const [selectedPlayer, setSelectedPlayer] = useState<PlayerSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/login", { replace: true });
        return;
      }
      if (user.user_metadata?.role !== "Coach") {
        navigate("/dashboard", { replace: true });
        return;
      }
      fetchDashboardData();
    })();
  }, [navigate]);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/login");
        return;
      }

      // Fetch all connections for this coach
      const { data: connections, error: connError } = await supabase
        .from("coach_connections")
        .select("*")
        .eq("coach_id", user.id);

      if (connError) throw connError;

      const accepted = (connections || []).filter((c) => c.status === "accepted");
      const pending = (connections || []).filter((c) => c.status === "pending");

      // Get player names via edge function
      const { data: coachListData } = await supabase.functions.invoke("list-coaches");
      // We'll also need player info — let's use a simpler approach with user IDs
      // For now show player IDs, we can enhance later

      // Build pending requests
      const pendingReqs: PendingRequest[] = pending.map((p) => ({
        id: p.id,
        player_id: p.player_id,
        playerName: `Player ${p.player_id.substring(0, 8)}`,
        playerEmail: "",
        created_at: p.created_at,
      }));
      setPendingRequests(pendingReqs);

      if (accepted.length === 0) {
        setPlayers([]);
        setIsLoading(false);
        return;
      }

      // Fetch workout sessions for connected players only
      const playerIds = accepted.map((c) => c.player_id);
      const { data: sessions, error } = await supabase
        .from("workout_sessions")
        .select("*")
        .in("user_id", playerIds)
        .order("workout_date", { ascending: false });

      if (error) throw error;

      // Group sessions by user_id
      const grouped: Record<string, WorkoutSession[]> = {};
      // Initialize all connected players (even those with no sessions)
      playerIds.forEach((pid) => { grouped[pid] = []; });
      (sessions || []).forEach((s) => {
        if (!grouped[s.user_id]) grouped[s.user_id] = [];
        grouped[s.user_id].push(s);
      });

      const playerSummaries: PlayerSummary[] = Object.entries(grouped).map(
        ([userId, userSessions]) => {
          const totalPoints = userSessions.reduce((sum, s) => sum + s.points_earned, 0);
          const avgAccuracy =
            userSessions.length > 0
              ? userSessions.reduce((sum, s) => sum + s.accuracy, 0) / userSessions.length
              : 0;
          const goldMedals = userSessions.filter((s) => s.medal_type === "gold").length;
          const silverMedals = userSessions.filter((s) => s.medal_type === "silver").length;
          const sports = [...new Set(userSessions.map((s) => s.sport))];
          const riskSessions = userSessions.filter((s) => s.injury_risk_percentage != null);
          const avgInjuryRisk =
            riskSessions.length > 0
              ? riskSessions.reduce((sum, s) => sum + (s.injury_risk_percentage || 0), 0) / riskSessions.length
              : 0;

          return {
            user_id: userId,
            displayName: `Player ${userId.substring(0, 8)}`,
            sessions: userSessions,
            totalPoints,
            avgAccuracy: Math.round(avgAccuracy * 10) / 10,
            totalSessions: userSessions.length,
            goldMedals,
            silverMedals,
            sports,
            latestSession: userSessions[0] || null,
            avgInjuryRisk: Math.round(avgInjuryRisk),
          };
        }
      );

      setPlayers(playerSummaries);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast({ title: "Error", description: "Failed to load dashboard data.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequest = async (requestId: string, action: "accepted" | "rejected") => {
    try {
      const { error } = await supabase
        .from("coach_connections")
        .update({ status: action, updated_at: new Date().toISOString() })
        .eq("id", requestId);

      if (error) throw error;

      toast({ title: action === "accepted" ? "Player Accepted!" : "Request Rejected" });
      await fetchDashboardData();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  // Player detail view
  if (selectedPlayer) {
    const chartData = selectedPlayer.sessions
      .slice()
      .reverse()
      .map((s, i) => ({
        session: i + 1,
        accuracy: s.accuracy,
        points: s.points_earned,
        injuryRisk: s.injury_risk_percentage || 0,
        date: new Date(s.workout_date).toLocaleDateString(),
      }));

    return (
      <Layout>
        <div className="min-h-screen bg-background p-6">
          <div className="max-w-7xl mx-auto">
            <Button variant="outline" onClick={() => setSelectedPlayer(null)} className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
            </Button>

            <h1 className="text-3xl font-bold text-foreground mb-2">{selectedPlayer.displayName}</h1>
            <div className="flex gap-2 mb-6 flex-wrap">
              {selectedPlayer.sports.map((sport) => (
                <Badge key={sport} variant="secondary" className="capitalize">{sport}</Badge>
              ))}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              <Card><CardContent className="pt-4 text-center"><p className="text-2xl font-bold text-primary">{selectedPlayer.totalSessions}</p><p className="text-sm text-muted-foreground">Sessions</p></CardContent></Card>
              <Card><CardContent className="pt-4 text-center"><p className="text-2xl font-bold text-primary">{selectedPlayer.avgAccuracy}%</p><p className="text-sm text-muted-foreground">Avg Accuracy</p></CardContent></Card>
              <Card><CardContent className="pt-4 text-center"><p className="text-2xl font-bold text-primary">{selectedPlayer.totalPoints}</p><p className="text-sm text-muted-foreground">Total Points</p></CardContent></Card>
              <Card><CardContent className="pt-4 text-center"><p className="text-2xl font-bold">🥇 {selectedPlayer.goldMedals}</p><p className="text-sm text-muted-foreground">Gold Medals</p></CardContent></Card>
              <Card><CardContent className="pt-4 text-center"><p className="text-2xl font-bold text-destructive">{selectedPlayer.avgInjuryRisk}%</p><p className="text-sm text-muted-foreground">Avg Injury Risk</p></CardContent></Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5 text-primary" />Accuracy Trend</CardTitle></CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" fontSize={12} />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Line type="monotone" dataKey="accuracy" stroke="hsl(var(--primary))" strokeWidth={2} dot />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-destructive" />Injury Risk Trend</CardTitle></CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" fontSize={12} />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Line type="monotone" dataKey="injuryRisk" stroke="hsl(var(--destructive))" strokeWidth={2} dot />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader><CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5 text-primary" />Session History</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {selectedPlayer.sessions.map((session) => (
                      <div key={session.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                        <div className="flex items-center gap-4">
                          <Badge className="capitalize">{session.sport}</Badge>
                          <div>
                            <p className="font-medium">Accuracy: {session.accuracy}% | +{session.points_earned} pts</p>
                            <p className="text-sm text-muted-foreground">{new Date(session.workout_date).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {session.medal_type === "gold" && <span className="text-xl">🥇</span>}
                          {session.medal_type === "silver" && <span className="text-xl">🥈</span>}
                          {session.injury_risk_percentage != null && session.injury_risk_percentage > 30 && (
                            <Badge variant="destructive" className="text-xs">⚠️ {session.injury_risk_percentage}% risk</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                    {selectedPlayer.sessions.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">No workout sessions yet.</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // Main dashboard
  return (
    <Layout>
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Banner */}
          <div className="card-gradient mb-8">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Coach Dashboard 👋</h1>
                <p className="text-muted-foreground mt-1">Manage your players and track their performance</p>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="card-sport">
                  <Users className="h-6 w-6 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-primary">{players.length}</div>
                  <div className="text-sm text-muted-foreground">Players</div>
                </div>
                <div className="card-sport">
                  <Clock className="h-6 w-6 text-secondary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-secondary">{pendingRequests.length}</div>
                  <div className="text-sm text-muted-foreground">Pending</div>
                </div>
                <div className="card-sport">
                  <BarChart3 className="h-6 w-6 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-primary">
                    {players.reduce((sum, p) => sum + p.totalSessions, 0)}
                  </div>
                  <div className="text-sm text-muted-foreground">Sessions</div>
                </div>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
              <span className="ml-3 text-muted-foreground">Loading dashboard...</span>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Pending Requests */}
              {pendingRequests.length > 0 && (
                <Card className="border-orange-500/30">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Bell className="h-5 w-5 text-orange-500" />
                      Pending Requests ({pendingRequests.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {pendingRequests.map((req) => (
                        <div key={req.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarFallback>{req.playerName.substring(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-semibold">{req.playerName}</p>
                              <p className="text-sm text-muted-foreground">
                                Requested {new Date(req.created_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => handleRequest(req.id, "accepted")} className="btn-sport">
                              <Check className="h-4 w-4 mr-1" /> Accept
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleRequest(req.id, "rejected")}>
                              <X className="h-4 w-4 mr-1" /> Reject
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Connected Players */}
              {players.length === 0 ? (
                <Card>
                  <CardContent className="py-16 text-center">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No Connected Players</h3>
                    <p className="text-muted-foreground">
                      Players can find you and send a connection request from their dashboard.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-primary" />
                      My Players ({players.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {players.map((player) => (
                        <div key={player.user_id} className="flex items-center justify-between p-4 bg-muted rounded-lg flex-wrap gap-4">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarFallback>{player.displayName.substring(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-semibold">{player.displayName}</div>
                              <div className="text-sm text-muted-foreground">
                                {player.sports.length > 0 ? player.sports.join(", ") : "No sport yet"} | {player.totalSessions} sessions | Avg: {player.avgAccuracy}%
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex gap-2">
                              {player.goldMedals > 0 && <Badge variant="secondary">🥇 {player.goldMedals}</Badge>}
                              {player.silverMedals > 0 && <Badge variant="secondary">🥈 {player.silverMedals}</Badge>}
                            </div>
                            <div className="text-right mr-2">
                              <span className="text-lg font-bold text-primary">{player.totalPoints}</span>
                              <span className="text-sm text-muted-foreground"> pts</span>
                            </div>
                            <Button onClick={() => setSelectedPlayer(player)} className="btn-sport">
                              <Eye className="h-4 w-4 mr-2" /> View Details
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default CoachDashboard;
