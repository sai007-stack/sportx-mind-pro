import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Trophy, TrendingUp, Award, Flame, AlertTriangle } from 'lucide-react';
import { ConfettiEffect } from './ConfettiEffect';

interface SessionSummaryCardProps {
  accuracy: number;
  points: number;
  medal: 'gold' | 'silver' | 'none';
  streakUpdate: {
    current: number;
    increased: boolean;
  };
  certificateEarned?: boolean;
  injuryRiskPercentage?: number;
  affectedBodyParts?: string[];
}

export const SessionSummaryCard = ({
  accuracy,
  points,
  medal,
  streakUpdate,
  certificateEarned = false,
  injuryRiskPercentage = 0,
  affectedBodyParts = [],
}: SessionSummaryCardProps) => {
  const hasAward = medal !== 'none' || certificateEarned;

  return (
    <>
      <ConfettiEffect trigger={hasAward} />
      <Card className="w-full max-w-md mx-auto bg-gradient-to-br from-primary/5 to-secondary/5 border-2">
        <CardHeader>
          <CardTitle className="text-center flex items-center justify-center gap-2">
            <Trophy className="h-6 w-6 text-primary" />
            Session Complete!
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Accuracy Score */}
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Accuracy</p>
            <p className="text-4xl font-bold text-primary">{accuracy.toFixed(1)}%</p>
          </div>

          {/* Points Earned */}
          <div className="flex items-center justify-center gap-2 p-3 bg-background rounded-lg">
            <TrendingUp className="h-5 w-5 text-green-500" />
            <span className="text-lg font-semibold">+{points} Points</span>
          </div>

          {/* Streak */}
          <div className="flex items-center justify-center gap-2 p-3 bg-background rounded-lg">
            <Flame className={streakUpdate.current >= 5 ? "h-5 w-5 text-orange-500" : "h-5 w-5 text-muted-foreground"} />
            <span className="text-lg">
              {streakUpdate.increased ? '🔥' : ''} {streakUpdate.current} Day Streak
            </span>
          </div>

          {/* Injury Risk Alert */}
          {injuryRiskPercentage > 0 && (
            <Alert variant="destructive" className="border-2">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <p className="font-semibold mb-1">Injury Risk: {injuryRiskPercentage}%</p>
                {affectedBodyParts.length > 0 && (
                  <p className="text-sm">Areas: {affectedBodyParts.join(', ')}</p>
                )}
              </AlertDescription>
            </Alert>
          )}

          {/* Awards */}
          {(medal !== 'none' || certificateEarned) && (
            <div className="space-y-2 pt-2 border-t">
              <p className="text-center text-sm font-semibold flex items-center justify-center gap-2">
                <Award className="h-4 w-4" />
                Awards Earned
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {medal === 'gold' && (
                  <Badge className="text-lg px-4 py-2 bg-gradient-to-r from-yellow-400 to-yellow-600">
                    🥇 Gold Medal
                  </Badge>
                )}
                {medal === 'silver' && (
                  <Badge className="text-lg px-4 py-2 bg-gradient-to-r from-gray-300 to-gray-500">
                    🥈 Silver Medal
                  </Badge>
                )}
                {certificateEarned && (
                  <Badge className="text-lg px-4 py-2 bg-gradient-to-r from-purple-400 to-purple-600">
                    📜 Certificate
                  </Badge>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
};
