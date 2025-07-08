import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PartyPopperAnimationProps {
  isVisible: boolean;
  onComplete?: () => void;
}

export default function PartyPopperAnimation({ isVisible, onComplete }: PartyPopperAnimationProps) {
  const confettiRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isVisible && confettiRef.current) {
      // Create confetti particles
      const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#f0932b', '#eb4d4b', '#6c5ce7'];
      const particles = 50;
      
      for (let i = 0; i < particles; i++) {
        const particle = document.createElement('div');
        particle.className = 'absolute w-2 h-2 rounded-full animate-bounce';
        particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 2 + 's';
        particle.style.animationDuration = (Math.random() * 3 + 2) + 's';
        confettiRef.current.appendChild(particle);
      }

      // Clean up after animation
      const timer = setTimeout(() => {
        if (confettiRef.current) {
          confettiRef.current.innerHTML = '';
        }
        onComplete?.();
      }, 3000);

      // Force close after 5 seconds if animation gets stuck
      const forceCloseTimer = setTimeout(() => {
        if (confettiRef.current) {
          confettiRef.current.innerHTML = '';
        }
        onComplete?.();
      }, 5000);

      return () => {
        clearTimeout(timer);
        clearTimeout(forceCloseTimer);
      };
    }
  }, [isVisible, onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          ref={confettiRef}
          className="fixed inset-0 pointer-events-none z-50"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
          transition={{ duration: 0.5 }}
        >
          {/* Celebration text */}
          <motion.div
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
          >
            <div className="text-6xl">🎉</div>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400 text-center mt-2">
              Success!
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}