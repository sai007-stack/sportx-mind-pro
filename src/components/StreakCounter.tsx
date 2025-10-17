import { Card, CardContent } from '@/components/ui/card';
import { Flame } from 'lucide-react';

interface StreakCounterProps {
  currentStreak: number;
  bestStreak: number;
}

export const StreakCounter = ({ currentStreak, bestStreak }: StreakCounterProps) => {
  return (
    <Card className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20 border-orange-200 dark:border-orange-800">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-full ${currentStreak >= 5 ? 'bg-orange-500 animate-pulse' : 'bg-orange-200 dark:bg-orange-900'}`}>
              <Flame className={`h-6 w-6 ${currentStreak >= 5 ? 'text-white' : 'text-orange-600 dark:text-orange-400'}`} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Current Streak</p>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{currentStreak} days</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Best Streak</p>
            <p className="text-lg font-semibold text-orange-500">{bestStreak} days</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
