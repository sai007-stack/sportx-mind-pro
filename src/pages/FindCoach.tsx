import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Search, UserPlus, Check, Clock, ArrowLeft, X } from "lucide-react";
import { Input } from "@/components/ui/input";

interface Coach {
  id: string;
  name: string;
  email: string;
}

const FindCoach = () => {
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [myConnection, setMyConnection] = useState<any>(null);
  const [sendingTo, setSendingTo] = useState<string | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/login");
        return;
      }

      // Fetch coaches list
      const { data: coachData, error: coachError } = await supabase.functions.invoke("list-coaches");
      if (coachError) throw coachError;
      setCoaches(coachData.coaches || []);

      // Fetch my existing connection
      const { data: conn } = await supabase
        .from("coach_connections")
        .select("*")
        .eq("player_id", session.user.id)
        .maybeSingle();

      setMyConnection(conn);
    } catch (error: any) {
      console.error("Error loading coaches:", error);
      toast({ title: "Error", description: "Failed to load coaches.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const sendRequest = async (coachId: string) => {
    setSendingTo(coachId);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.from("coach_connections").insert({
        coach_id: coachId,
        player_id: user.id,
        status: "pending",
      });

      if (error) throw error;

      toast({ title: "Request Sent!", description: "Your coach will review your request." });
      await loadData();
    } catch (error: any) {
      console.error("Error sending request:", error);
      toast({ title: "Error", description: error.message || "Failed to send request.", variant: "destructive" });
    } finally {
      setSendingTo(null);
    }
  };

  const cancelRequest = async () => {
    try {
      const { error } = await supabase
        .from("coach_connections")
        .delete()
        .eq("id", myConnection.id);

      if (error) throw error;
      toast({ title: "Request Cancelled" });
      setMyConnection(null);
      await loadData();
    } catch (error: any) {
      toast({ title: "Error", description: "Failed to cancel.", variant: "destructive" });
    }
  };

  const filteredCoaches = coaches.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getConnectionStatus = (coachId: string) => {
    if (!myConnection) return null;
    if (myConnection.coach_id === coachId) return myConnection.status;
    return null;
  };

  return (
    <Layout>
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-3xl mx-auto">
          <Button variant="outline" onClick={() => navigate("/dashboard")} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
          </Button>

          <h1 className="text-3xl font-bold text-foreground mb-2">Find a Coach</h1>
          <p className="text-muted-foreground mb-6">
            Send a request to a coach to get personalized feedback on your training.
          </p>

          {myConnection?.status === "accepted" && (
            <Card className="mb-6 border-green-500/50 bg-green-500/10">
              <CardContent className="py-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Check className="h-5 w-5 text-green-500" />
                  <span className="font-medium">
                    You're connected to{" "}
                    {coaches.find((c) => c.id === myConnection.coach_id)?.name || "your coach"}
                  </span>
                </div>
                <Button variant="outline" size="sm" onClick={cancelRequest}>
                  <X className="h-4 w-4 mr-1" /> Disconnect
                </Button>
              </CardContent>
            </Card>
          )}

          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search coaches by name or email..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
            </div>
          ) : filteredCoaches.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No coaches found. Ask your coach to sign up!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredCoaches.map((coach) => {
                const status = getConnectionStatus(coach.id);
                return (
                  <Card key={coach.id}>
                    <CardContent className="py-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>{coach.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold">{coach.name}</p>
                          <p className="text-sm text-muted-foreground">{coach.email}</p>
                        </div>
                      </div>

                      {status === "accepted" ? (
                        <Badge className="bg-green-500/20 text-green-600 border-green-500/30">
                          <Check className="h-3 w-3 mr-1" /> Connected
                        </Badge>
                      ) : status === "pending" ? (
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">
                            <Clock className="h-3 w-3 mr-1" /> Pending
                          </Badge>
                          <Button variant="ghost" size="sm" onClick={cancelRequest}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : myConnection ? (
                        <Badge variant="outline" className="text-muted-foreground">
                          Already connected
                        </Badge>
                      ) : (
                        <Button
                          onClick={() => sendRequest(coach.id)}
                          disabled={sendingTo === coach.id}
                          className="btn-sport"
                        >
                          <UserPlus className="h-4 w-4 mr-2" />
                          {sendingTo === coach.id ? "Sending..." : "Request"}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default FindCoach;
