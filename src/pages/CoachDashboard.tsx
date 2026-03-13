import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Progress } from "../components/ui/progress";
import { useToast } from "../hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Bell,
  Users,
  Trophy,
  Eye,
  TrendingUp,
  Target,
  Activity,
  AlertTriangle,
  ArrowLeft,
  BarChart3,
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
  email: string;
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

const CoachDashboard = () => {
  const [players, setPlayers] = useState<PlayerSummary[]>([]);
  const [selectedPlayer, setSelectedPlayer] = useState<PlayerSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchAllPlayerData();
  }, []);

  const fetchAllPlayerData = async () => {
    setIsLoading(true);
    try {
      // Fetch all workout sessions
      const { data: sessions, error } = await supabase
        .from("workout_sessions")
        .select("*")
        .order("workout_date", { ascending: false });

      if (error) throw error;

      if (!sessions || sessions.length === 0) {
        setPlayers([]);
        setIsLoading(false);
        return;
      }

      // Group sessions by user_id
      const grouped: Record<string, WorkoutSession[]> = {};
      sessions.forEach((s) => {
        if (!grouped[s.user_id]) grouped[s.user_id] = [];
        grouped[s.user_id].push(s);
      });

      // Build player summaries
      const playerSummaries: PlayerSummary[] = Object.entries(grouped).map(
        ([userId, userSessions]) => {
          const totalPoints = userSessions.reduce((sum, s) => sum + s.points_earned, 0);
          const avgAccuracy =
            userSessions.reduce((sum, s) => sum + s.accuracy, 0) / userSessions.length;
          const goldMedals = userSessions.filter((s) => s.medal_type === "gold").length;
          const silverMedals = userSessions.filter((s) => s.medal_type === "silver").length;
          const sports = [...new Set(userSessions.map((s) => s.sport))];
          const avgInjuryRisk =
            userSessions.filter((s) => s.injury_risk_percentage != null).length > 0
              ? userSessions
                  .filter((s) => s.injury_risk_percentage != null)
                  .reduce((sum, s) => sum + (s.injury_risk_percentage || 0), 0) /
                userSessions.filter((s) => s.injury_risk_percentage != null).length
              : 0;

          return {
            user_id: userId,
            email: `Player ${userId.substring(0, 8)}`,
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
      console.error("Error fetching player data:", error);
      toast({
        title: "Error",
        description: "Failed to load player data.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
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
            <Button
              variant="outline"
              onClick={() => setSelectedPlayer(null)}
              className="mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>

            <h1 className="text-3xl font-bold text-foreground mb-2">
              {selectedPlayer.email}
            </h1>
            <div className="flex gap-2 mb-6 flex-wrap">
              {selectedPlayer.sports.map((sport) => (
                <Badge key={sport} variant="secondary" className="capitalize">
                  {sport}
                </Badge>
              ))}
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              <Card>
                <CardContent className="pt-4 text-center">
                  <p className="text-2xl font-bold text-primary">{selectedPlayer.totalSessions}</p>
                  <p className="text-sm text-muted-foreground">Sessions</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 text-center">
                  <p className="text-2xl font-bold text-primary">{selectedPlayer.avgAccuracy}%</p>
                  <p className="text-sm text-muted-foreground">Avg Accuracy</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 text-center">
                  <p className="text-2xl font-bold text-primary">{selectedPlayer.totalPoints}</p>
                  <p className="text-sm text-muted-foreground">Total Points</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 text-center">
                  <p className="text-2xl font-bold text-yellow-500">🥇 {selectedPlayer.goldMedals}</p>
                  <p className="text-sm text-muted-foreground">Gold Medals</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 text-center">
                  <p className="text-2xl font-bold text-destructive">{selectedPlayer.avgInjuryRisk}%</p>
                  <p className="text-sm text-muted-foreground">Avg Injury Risk</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Accuracy Trend */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Accuracy Trend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" fontSize={12} />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="accuracy"
                          stroke="hsl(var(--primary))"
                          strokeWidth={2}
                          dot
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Injury Risk Trend */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                    Injury Risk Trend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" fontSize={12} />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="injuryRisk"
                          stroke="hsl(var(--destructive))"
                          strokeWidth={2}
                          dot
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Session History */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-primary" />
                    Session History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {selectedPlayer.sessions.map((session) => (
                      <div
                        key={session.id}
                        className="flex items-center justify-between p-4 bg-muted rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <Badge className="capitalize">{session.sport}</Badge>
                          <div>
                            <p className="font-medium">
                              Accuracy: {session.accuracy}% | +{session.points_earned} pts
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(session.workout_date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {session.medal_type === "gold" && <span className="text-xl">🥇</span>}
                          {session.medal_type === "silver" && <span className="text-xl">🥈</span>}
                          {session.injury_risk_percentage != null &&
                            session.injury_risk_percentage > 30 && (
                              <Badge variant="destructive" className="text-xs">
                                ⚠️ {session.injury_risk_percentage}% risk
                              </Badge>
                            )}
                        </div>
                      </div>
                    ))}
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
                <h1 className="text-3xl font-bold text-foreground">
                  Coach Dashboard 👋
                </h1>
                <p className="text-muted-foreground mt-1">
                  View all players' real performance data and analytics
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="card-sport">
                  <Users className="h-6 w-6 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-primary">{players.length}</div>
                  <div className="text-sm text-muted-foreground">Players</div>
                </div>
                <div className="card-sport">
                  <BarChart3 className="h-6 w-6 text-secondary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-secondary">
                    {players.reduce((sum, p) => sum + p.totalSessions, 0)}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Sessions</div>
                </div>
                <div className="card-sport">
                  <Trophy className="h-6 w-6 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-primary">
                    {[...new Set(players.flatMap((p) => p.sports))].length}
                  </div>
                  <div className="text-sm text-muted-foreground">Sports</div>
                </div>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
              <span className="ml-3 text-muted-foreground">Loading player data...</span>
            </div>
          ) : players.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Player Data Yet</h3>
                <p className="text-muted-foreground">
                  Players need to complete workout sessions for their data to appear here.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {/* All Players */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    All Players ({players.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {players.map((player) => (
                      <div
                        key={player.user_id}
                        className="flex items-center justify-between p-4 bg-muted rounded-lg flex-wrap gap-4"
                      >
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback>
                              {player.email.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-semibold">{player.email}</div>
                            <div className="text-sm text-muted-foreground">
                              {player.sports.join(", ")} | {player.totalSessions} sessions |{" "}
                              Avg: {player.avgAccuracy}%
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex gap-2">
                            {player.goldMedals > 0 && (
                              <Badge variant="secondary">🥇 {player.goldMedals}</Badge>
                            )}
                            {player.silverMedals > 0 && (
                              <Badge variant="secondary">🥈 {player.silverMedals}</Badge>
                            )}
                          </div>
                          <div className="text-right mr-2">
                            <span className="text-lg font-bold text-primary">
                              {player.totalPoints}
                            </span>
                            <span className="text-sm text-muted-foreground"> pts</span>
                          </div>
                          <Button
                            onClick={() => setSelectedPlayer(player)}
                            className="btn-sport"
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default CoachDashboard;
