// Gamification utility functions

export const calculatePoints = (accuracy: number): number => {
  // Base points on accuracy percentage
  return Math.round(accuracy * 10);
};

export const getMedalType = (accuracy: number): 'gold' | 'silver' | 'none' => {
  if (accuracy >= 95) return 'gold';
  if (accuracy >= 85) return 'silver';
  return 'none';
};

export const checkCertificateEligibility = (
  totalPoints: number,
  bestStreak: number
): boolean => {
  return totalPoints >= 1000 || bestStreak >= 30;
};

export const getStreakBadge = (streak: number): { name: string; icon: string } | null => {
  if (streak >= 30) return { name: '30-Day Champion', icon: '🏆' };
  if (streak >= 7) return { name: '7-Day Warrior', icon: '💪' };
  if (streak >= 5) return { name: '5-Day Starter', icon: '⭐' };
  return null;
};

export const updateStreak = (
  lastWorkoutDate: string | null,
  currentStreak: number
): { newStreak: number; streakBroken: boolean } => {
  if (!lastWorkoutDate) {
    return { newStreak: 1, streakBroken: false };
  }

  const last = new Date(lastWorkoutDate);
  const today = new Date();
  
  // Reset time part for accurate day comparison
  last.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  
  const daysDiff = Math.floor((today.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
  
  if (daysDiff === 0) {
    // Same day workout - maintain streak
    return { newStreak: currentStreak, streakBroken: false };
  } else if (daysDiff === 1) {
    // Consecutive day - increment streak
    return { newStreak: currentStreak + 1, streakBroken: false };
  } else {
    // Streak broken - restart
    return { newStreak: 1, streakBroken: true };
  }
};
