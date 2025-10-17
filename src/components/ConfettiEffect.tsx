import { useEffect } from 'react';

interface ConfettiEffectProps {
  trigger: boolean;
}

export const ConfettiEffect = ({ trigger }: ConfettiEffectProps) => {
  useEffect(() => {
    if (!trigger) return;

    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

    const randomInRange = (min: number, max: number) => {
      return Math.random() * (max - min) + min;
    };

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);

      // Create confetti particles
      const particles = Array.from({ length: Math.floor(particleCount) }).map(() => {
        const particle = document.createElement('div');
        particle.style.cssText = `
          position: fixed;
          width: 10px;
          height: 10px;
          background-color: ${['#FFD700', '#FF6B6B', '#4ECDC4', '#95E1D3', '#F38181'][Math.floor(Math.random() * 5)]};
          left: ${randomInRange(0, 100)}vw;
          top: -10px;
          opacity: 1;
          pointer-events: none;
          z-index: 9999;
          animation: confetti-fall ${randomInRange(2, 4)}s linear forwards;
          transform: rotate(${randomInRange(0, 360)}deg);
        `;
        document.body.appendChild(particle);
        
        setTimeout(() => particle.remove(), 4000);
        return particle;
      });
    }, 250);

    // Add keyframes if not already added
    if (!document.querySelector('#confetti-keyframes')) {
      const style = document.createElement('style');
      style.id = 'confetti-keyframes';
      style.textContent = `
        @keyframes confetti-fall {
          to {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }

    return () => clearInterval(interval);
  }, [trigger]);

  return null;
};
