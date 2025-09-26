import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Trophy, Medal, Award, Users, Lock, Unlock, ArrowLeft } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const Leaderboard = () => {
  const navigate = useNavigate();
  const [selectedSport, setSelectedSport] = useState("Basketball");
  const [isPublicProfile, setIsPublicProfile] = useState(true);

  const leaderboardData = {
    Basketball: [
      { rank: 1, name: "Ananya Reddy", score: 92, progress: 92 },
      { rank: 2, name: "Sanya Kapoor", score: 85, progress: 85 },
      { rank: 3, name: "Meena Joseph", score: 78, progress: 78 },
      { rank: 4, name: "Arjun Nair", score: 74, progress: 74 },
      { rank: 5, name: "Priya Menon", score: 70, progress: 70 },
    ],
    Football: [
      { rank: 1, name: "Rohit Kumar", score: 88, progress: 88 },
      { rank: 2, name: "Vikram Singh", score: 80, progress: 80 },
      { rank: 3, name: "Arjun Nair", score: 74, progress: 74 },
      { rank: 4, name: "Aditya Verma", score: 71, progress: 71 },
      { rank: 5, name: "Kiran Patel", score: 68, progress: 68 },
    ],
    Athletics: [
      { rank: 1, name: "Priya Menon", score: 95, progress: 95 },
      { rank: 2, name: "Aditya Verma", score: 89, progress: 89 },
      { rank: 3, name: "Kiran Patel", score: 83, progress: 83 },
      { rank: 4, name: "Meena Joseph", score: 79, progress: 79 },
      { rank: 5, name: "Sanya Kapoor", score: 76, progress: 76 },
    ],
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Award className="w-6 h-6 text-amber-600" />;
      default:
        return <span className="w-6 h-6 flex items-center justify-center text-lg font-bold text-muted-foreground">{rank}</span>;
    }
  };

  const getRankBadgeColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-yellow-400 to-yellow-600";
      case 2:
        return "bg-gradient-to-r from-gray-300 to-gray-500";
      case 3:
        return "bg-gradient-to-r from-amber-400 to-amber-600";
      default:
        return "bg-gradient-to-r from-primary/20 to-primary/30";
    }
  };

  const currentData = leaderboardData[selectedSport as keyof typeof leaderboardData] || [];

  return (
    <div className="min-h-screen bg-background pt-20">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <Button
                variant="outline"
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </Button>
            </div>
            <div className="text-center">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-4">
                Leaderboard Rankings
              </h1>
              <p className="text-muted-foreground text-lg">
                Compete with athletes in your sport and climb the rankings
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Sport Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  Select Sport
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={selectedSport} onValueChange={setSelectedSport}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose a sport" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Basketball">Basketball</SelectItem>
                    <SelectItem value="Football">Football</SelectItem>
                    <SelectItem value="Athletics">Athletics</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Privacy Toggle */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {isPublicProfile ? (
                    <Unlock className="w-5 h-5 text-secondary" />
                  ) : (
                    <Lock className="w-5 h-5 text-muted-foreground" />
                  )}
                  Profile Visibility
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {isPublicProfile 
                        ? "Your ranking is visible to everyone" 
                        : "Your profile is hidden from leaderboards"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Private</span>
                    <Switch
                      checked={isPublicProfile}
                      onCheckedChange={setIsPublicProfile}
                    />
                    <span className="text-sm text-muted-foreground">Public</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Leaderboard */}
          <Card className="bg-gradient-to-br from-card to-card/50">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="w-6 h-6 text-primary" />
                  {selectedSport} Leaderboard
                </div>
                <Badge variant="outline" className="text-primary border-primary">
                  {currentData.length} Players
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">Rank</TableHead>
                      <TableHead>Player Name</TableHead>
                      <TableHead>Sport</TableHead>
                      <TableHead className="text-center">Score</TableHead>
                      <TableHead className="w-48">Progress</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentData.map((player) => (
                      <TableRow 
                        key={player.rank} 
                        className={`hover:bg-accent/50 transition-colors ${
                          player.rank <= 3 ? 'bg-gradient-to-r from-primary/5 to-secondary/5' : ''
                        }`}
                      >
                        <TableCell>
                          <div className={`flex items-center justify-center w-10 h-10 rounded-full ${getRankBadgeColor(player.rank)}`}>
                            {getRankIcon(player.rank)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-foreground">
                            {player.name}
                            {player.rank <= 3 && (
                              <Badge variant="outline" className="ml-2 text-xs">
                                Top {player.rank}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{selectedSport}</Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="text-2xl font-bold text-primary">
                            {player.score}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Performance</span>
                              <span className="font-medium">{player.progress}%</span>
                            </div>
                            <Progress 
                              value={player.progress} 
                              className="h-2"
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Status Message */}
          {!isPublicProfile && (
            <Card className="mt-6 border-muted">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center gap-3 text-muted-foreground">
                  <Lock className="w-5 h-5" />
                  <p>Your profile is currently private and won't appear in the leaderboard rankings.</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsPublicProfile(true)}
                  >
                    Make Public
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;