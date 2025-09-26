import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Upload, Play, Users, TrendingUp, Video, Award } from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();
  const [isPublic, setIsPublic] = useState(true);
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  
  // Fetch authentication state
  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // User data from authentication
  const userData = {
    name: user?.user_metadata?.name || user?.user_metadata?.full_name || "",
    sport: "Cricket",
    aiScore: 78,
    privacy: isPublic ? "Public" : "Private"
  };

  // Function to get personalized name with fallback
  const getPlayerName = () => {
    return userData.name && userData.name.trim() ? userData.name : "Player";
  };

  // Mock progress data for charts
  const progressData = [
    { week: 'Week 1', score: 65 },
    { week: 'Week 2', score: 68 },
    { week: 'Week 3', score: 72 },
    { week: 'Week 4', score: 75 },
    { week: 'Week 5', score: 78 },
  ];

  // Mock uploaded videos
  const uploadedVideos = [
    { id: 1, name: "Batting Practice Session 1", date: "2025-01-15", thumbnail: "/placeholder.svg" },
    { id: 2, name: "Bowling Technique Analysis", date: "2025-01-12", thumbnail: "/placeholder.svg" },
  ];

  // Training videos - Replace with your actual video URLs and thumbnails
  const trainingVideos = [
    { 
      id: 1, 
      title: "Perfect Cricket Stance", 
      duration: "5:30", 
      thumbnail: "/placeholder.svg", // Replace with actual thumbnail URL
      videoUrl: "https://your-video-url.com/video1.mp4" // Add actual video URL
    },
    { 
      id: 2, 
      title: "Advanced Batting Techniques", 
      duration: "8:15", 
      thumbnail: "/placeholder.svg", // Replace with actual thumbnail URL
      videoUrl: "https://your-video-url.com/video2.mp4" // Add actual video URL
    },
    { 
      id: 3, 
      title: "Fielding Fundamentals", 
      duration: "6:45", 
      thumbnail: "/placeholder.svg", // Replace with actual thumbnail URL
      videoUrl: "https://your-video-url.com/video3.mp4" // Add actual video URL
    },
    { 
      id: 4, 
      title: "Bowling Accuracy Drills", 
      duration: "7:20", 
      thumbnail: "/placeholder.svg", // Replace with actual thumbnail URL
      videoUrl: "https://your-video-url.com/video4.mp4" // Add actual video URL
    },
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-background py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Welcome Section */}
          <div className="mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  Welcome, {getPlayerName()} 👋
                </h1>
                <p className="text-muted-foreground">
                  Continue your {userData.sport} training journey with AI-powered insights.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge 
                  variant={isPublic ? "default" : "secondary"}
                  className="flex items-center gap-2"
                >
                  <Users className="w-4 h-4" />
                  {userData.privacy}
                </Badge>
                {isPublic && (
                  <Button onClick={() => navigate('/leaderboard')} variant="outline">
                    <Award className="w-4 h-4 mr-2" />
                    View Leaderboard
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Main Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* AI Skill Score */}
            <Card className="lg:col-span-1">
              <CardHeader className="text-center">
                <CardTitle className="flex items-center justify-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  AI Skill Score
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="relative w-32 h-32 mx-auto mb-4">
                  <div className="w-32 h-32 rounded-full bg-gradient-to-r from-primary/20 to-secondary/20 flex items-center justify-center">
                    <div className="text-3xl font-bold text-primary">{userData.aiScore}</div>
                  </div>
                </div>
                <Progress value={userData.aiScore} className="w-full mb-2" />
                <p className="text-sm text-muted-foreground">
                  Great progress! Keep training to reach 85+
                </p>
              </CardContent>
            </Card>

            {/* Progress Chart */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Weekly Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={progressData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="score" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={3}
                      dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Videos Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Uploaded Videos */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Video className="w-5 h-5 text-primary" />
                  Your Videos
                </CardTitle>
                <Button onClick={() => navigate('/video-upload')} size="sm">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Video
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {uploadedVideos.map((video) => (
                    <div key={video.id} className="flex items-center gap-4 p-3 rounded-lg border hover:bg-accent transition-colors">
                      <img 
                        src={video.thumbnail} 
                        alt={video.name}
                        className="w-16 h-12 rounded object-cover bg-muted"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{video.name}</h4>
                        <p className="text-xs text-muted-foreground">{video.date}</p>
                      </div>
                      <Button size="sm" variant="ghost">
                        <Play className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  {uploadedVideos.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                      No videos uploaded yet. Start by uploading your first training video!
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Training Videos */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Play className="w-5 h-5 text-secondary" />
                  Training Videos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  {trainingVideos.map((video) => (
                    <div key={video.id} className="group cursor-pointer">
                      <div className="relative mb-2">
                        <img 
                          src={video.thumbnail} 
                          alt={video.title}
                          className="w-full h-24 rounded object-cover bg-muted group-hover:opacity-80 transition-opacity"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded group-hover:bg-black/40 transition-colors">
                          <Play className="w-6 h-6 text-white" />
                        </div>
                        <div className="absolute bottom-1 right-1 bg-black/80 text-white text-xs px-1 rounded">
                          {video.duration}
                        </div>
                      </div>
                      <h4 className="font-medium text-sm line-clamp-2">{video.title}</h4>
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
};

export default Dashboard;