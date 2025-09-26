import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Progress } from "../components/ui/progress";
import { useToast } from "../hooks/use-toast";
import { 
  Bell, 
  Users, 
  Clock, 
  Trophy, 
  Play, 
  Eye, 
  Check, 
  X,
  TrendingUp,
  Target,
  Zap
} from "lucide-react";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";

const mockPlayerRequests = [
  { id: 1, name: "Ananya Reddy", sport: "Basketball", avatar: "/api/placeholder/32/32" },
  { id: 2, name: "Vikram Singh", sport: "Football", avatar: "/api/placeholder/32/32" },
  { id: 3, name: "Meena Joseph", sport: "Athletics", avatar: "/api/placeholder/32/32" },
];

const mockConnectedPlayers = [
  { 
    id: 1, 
    name: "Rohit Kumar", 
    sport: "Football", 
    height: "175 cm", 
    weight: "70 kg",
    avatar: "/api/placeholder/40/40",
    stats: {
      speed: 85,
      accuracy: 78,
      endurance: 92
    }
  },
  { 
    id: 2, 
    name: "Sanya Kapoor", 
    sport: "Basketball", 
    height: "168 cm", 
    weight: "62 kg",
    avatar: "/api/placeholder/40/40",
    stats: {
      speed: 79,
      accuracy: 88,
      endurance: 81
    }
  },
];

const mockNotifications = [
  { id: 1, message: "Ananya uploaded a new basketball practice video.", time: "2 min ago", type: "video" },
  { id: 2, message: "Meena sent you a connection request.", time: "15 min ago", type: "request" },
  { id: 3, message: "Rohit updated his football dashboard.", time: "1 hour ago", type: "update" },
];

const mockPlayerData = {
  1: {
    name: "Rohit Kumar",
    sport: "Football",
    stats: {
      speed: { value: 85, data: [75, 78, 82, 85, 87, 85, 89] },
      accuracy: { value: 78, data: [70, 72, 75, 78, 76, 80, 78] },
      endurance: { value: 92, data: [85, 87, 90, 92, 88, 91, 92] }
    },
    videos: [
      { id: 1, title: "Dribbling Practice", date: "2024-01-15", thumbnail: "/api/placeholder/200/120" },
      { id: 2, title: "Penalty Shots", date: "2024-01-10", thumbnail: "/api/placeholder/200/120" },
    ]
  },
  2: {
    name: "Sanya Kapoor",
    sport: "Basketball",
    stats: {
      speed: { value: 79, data: [72, 75, 77, 79, 81, 78, 82] },
      accuracy: { value: 88, data: [80, 82, 85, 88, 86, 90, 88] },
      endurance: { value: 81, data: [75, 78, 80, 81, 79, 83, 81] }
    },
    videos: [
      { id: 1, title: "Free Throw Practice", date: "2024-01-12", thumbnail: "/api/placeholder/200/120" },
      { id: 2, title: "Defensive Drills", date: "2024-01-08", thumbnail: "/api/placeholder/200/120" },
    ]
  }
};

const CoachDashboard = () => {
  const [selectedPlayer, setSelectedPlayer] = useState<number | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleAcceptRequest = (playerId: number, playerName: string) => {
    toast({
      title: "Request Accepted",
      description: `${playerName} has been added to your connected players.`,
    });
  };

  const handleRejectRequest = (playerId: number, playerName: string) => {
    toast({
      title: "Request Rejected",
      description: `Connection request from ${playerName} has been declined.`,
    });
  };

  const handleAnalyzeVideo = async (videoId: number, playerName: string) => {
    setIsAnalyzing(true);
    
    // Simulate AI analysis
    setTimeout(() => {
      const feedback = "Your shooting form is improving, but adjust your elbow angle for better accuracy. Focus on following through with your wrist.";
      
      toast({
        title: "Analysis Complete",
        description: "AI feedback has been generated for the video.",
      });

      // Simulate voice feedback
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(feedback);
        utterance.rate = 0.9;
        utterance.pitch = 1;
        speechSynthesis.speak(utterance);
      }
      
      setIsAnalyzing(false);
    }, 3000);
  };

  if (selectedPlayer) {
    const playerData = mockPlayerData[selectedPlayer as keyof typeof mockPlayerData];
    
    return (
      <Layout>
        <div className="min-h-screen bg-background p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <Button
                  variant="outline"
                  onClick={() => setSelectedPlayer(null)}
                  className="mb-4"
                >
                  ← Back to Dashboard
                </Button>
                <h1 className="text-3xl font-bold text-foreground">
                  {playerData.name} - {playerData.sport} Dashboard
                </h1>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Player Stats */}
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-primary" />
                      Performance Metrics
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {Object.entries(playerData.stats).map(([stat, data]) => (
                        <div key={stat} className="space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="font-medium capitalize">{stat}</span>
                            <span className="text-2xl font-bold text-primary">{data.value}%</span>
                          </div>
                          <Progress value={data.value} className="h-2" />
                          <div className="h-24">
                            <ResponsiveContainer width="100%" height="100%">
                              <LineChart data={data.data.map((value, index) => ({ value, day: index + 1 }))}>
                                <Line 
                                  type="monotone" 
                                  dataKey="value" 
                                  stroke="hsl(var(--primary))" 
                                  strokeWidth={2}
                                  dot={false}
                                />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Training Videos */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Play className="h-5 w-5 text-secondary" />
                      Training Videos
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {playerData.videos.map((video) => (
                        <div key={video.id} className="card-sport">
                          <img 
                            src={video.thumbnail} 
                            alt={video.title}
                            className="w-full h-32 object-cover rounded-lg mb-3"
                          />
                          <h4 className="font-semibold mb-2">{video.title}</h4>
                          <p className="text-muted-foreground text-sm mb-3">{video.date}</p>
                          <Button 
                            onClick={() => handleAnalyzeVideo(video.id, playerData.name)}
                            disabled={isAnalyzing}
                            className="w-full btn-sport"
                          >
                            {isAnalyzing ? (
                              <>
                                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                                Analyzing...
                              </>
                            ) : (
                              <>
                                <Zap className="h-4 w-4 mr-2" />
                                Analyze Video
                              </>
                            )}
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* AI Feedback Panel */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-secondary" />
                      Latest AI Feedback
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="p-4 bg-muted rounded-lg">
                        <p className="text-sm text-muted-foreground mb-2">Last Analysis:</p>
                        <p className="text-foreground">
                          "Your shooting form is improving, but adjust your elbow angle for better accuracy. 
                          Focus on following through with your wrist."
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Bell className="h-4 w-4" />
                        Voice feedback will play automatically after analysis
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Banner */}
          <div className="card-gradient mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src="/api/placeholder/64/64" alt="Coach Rahul Sharma" />
                  <AvatarFallback>RS</AvatarFallback>
                </Avatar>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Welcome, Coach Rahul Sharma 👋
                  </h1>
                  <p className="text-muted-foreground mt-1">Manage your players and track their progress</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div className="card-sport">
                  <Users className="h-6 w-6 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-primary">12</div>
                  <div className="text-sm text-muted-foreground">Connected Players</div>
                </div>
                <div className="card-sport">
                  <Clock className="h-6 w-6 text-secondary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-secondary">3</div>
                  <div className="text-sm text-muted-foreground">Pending Requests</div>
                </div>
                <div className="card-sport">
                  <Trophy className="h-6 w-6 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-primary">3</div>
                  <div className="text-sm text-muted-foreground">Sports</div>
                </div>
              </div>
            </div>
            
            <div className="mt-4 flex gap-2 flex-wrap">
              <Badge variant="secondary">Basketball</Badge>
              <Badge variant="secondary">Football</Badge>
              <Badge variant="secondary">Athletics</Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Player Requests Section */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-secondary" />
                    Player Requests
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockPlayerRequests.map((request) => (
                      <div key={request.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={request.avatar} alt={request.name} />
                            <AvatarFallback>{request.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-semibold">{request.name}</div>
                            <div className="text-sm text-muted-foreground">Sport: {request.sport}</div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleAcceptRequest(request.id, request.name)}
                            className="btn-sport"
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRejectRequest(request.id, request.name)}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Connected Players Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    Connected Players
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockConnectedPlayers.map((player) => (
                      <div key={player.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={player.avatar} alt={player.name} />
                            <AvatarFallback>{player.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-semibold">{player.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {player.sport} | Height: {player.height} | Weight: {player.weight}
                            </div>
                          </div>
                        </div>
                        <Button
                          onClick={() => setSelectedPlayer(player.id)}
                          className="btn-sport"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View Dashboard
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Notifications Section */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5 text-secondary" />
                    Notifications
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {mockNotifications.map((notification) => (
                      <div key={notification.id} className="p-3 bg-muted rounded-lg">
                        <p className="text-sm text-foreground mb-1">{notification.message}</p>
                        <p className="text-xs text-muted-foreground">{notification.time}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CoachDashboard;