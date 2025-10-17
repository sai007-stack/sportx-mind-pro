import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Award, Lock } from 'lucide-react';

interface BadgeGalleryProps {
  currentStreak: number;
  bestStreak: number;
}

export const BadgeGallery = ({ currentStreak, bestStreak }: BadgeGalleryProps) => {
  const badges = [
    { name: '5-Day Starter', icon: '⭐', required: 5, earned: bestStreak >= 5 },
    { name: '7-Day Warrior', icon: '💪', required: 7, earned: bestStreak >= 7 },
    { name: '30-Day Champion', icon: '🏆', required: 30, earned: bestStreak >= 30 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="h-5 w-5" />
          Badge Collection
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {badges.map((badge) => (
            <div
              key={badge.name}
              className={`p-4 rounded-lg border-2 transition-all ${
                badge.earned
                  ? 'bg-gradient-to-br from-primary/10 to-secondary/10 border-primary'
                  : 'bg-muted/50 border-muted opacity-60'
              }`}
            >
              <div className="text-center space-y-2">
                <div className="text-4xl">{badge.earned ? badge.icon : <Lock className="h-8 w-8 mx-auto text-muted-foreground" />}</div>
                <p className="font-semibold text-sm">{badge.name}</p>
                <Badge variant={badge.earned ? 'default' : 'outline'} className="text-xs">
                  {badge.earned ? 'Earned!' : `${badge.required} days required`}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
