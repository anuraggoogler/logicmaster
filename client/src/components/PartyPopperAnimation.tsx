import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

interface PartyPopperAnimationProps {
  isVisible: boolean;
  onClose: () => void;
  onComplete?: () => void;
}

export default function PartyPopperAnimation({ 
  isVisible, 
  onClose, 
  onComplete 
}: PartyPopperAnimationProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isVisible) {
      // Auto-close after 5 seconds
      const timer = setTimeout(() => {
        onClose();
        onComplete?.();
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose, onComplete]);

  if (!mounted || !isVisible) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      <div className="relative">
        {/* Celebration Text */}
        <div className="text-4xl font-bold text-yellow-500 animate-bounce">
          🎉 Success! 🎉
        </div>
        
        {/* Confetti Effect */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-ping"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${1 + Math.random() * 2}s`,
              }}
            >
              <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
            </div>
          ))}
          {[...Array(20)].map((_, i) => (
            <div
              key={i + 20}
              className="absolute animate-ping"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${1 + Math.random() * 2}s`,
              }}
            >
              <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
            </div>
          ))}
          {[...Array(20)].map((_, i) => (
            <div
              key={i + 40}
              className="absolute animate-ping"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${1 + Math.random() * 2}s`,
              }}
            >
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            </div>
          ))}
        </div>
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 pointer-events-auto"
        >
          ✕
        </button>
      </div>
    </div>,
    document.body
  );
}