import { useState } from "react";

interface ClickRipple {
  id: number;
  x: number;
  y: number;
}

export default function ClickAnimation({ onClick }: { onClick: () => void }) {
  const [ripples, setRipples] = useState<ClickRipple[]>([]);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    onClick();
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    
    setRipples(prev => [...prev, { id, x, y }]);
    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== id));
    }, 600);
  };

  return (
    <div 
      onClick={handleClick}
      className="relative cursor-pointer"
      style={{ WebkitTapHighlightColor: 'transparent' }}
    >
      {ripples.map(ripple => (
        <div
          key={ripple.id}
          className="absolute pointer-events-none"
          style={{
            left: ripple.x,
            top: ripple.y,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div className="w-4 h-4 rounded-full bg-white/50 animate-ripple" />
        </div>
      ))}
      <style>{`
        @keyframes ripple {
          0% {
            transform: scale(1);
            opacity: 1;
          }
          100% {
            transform: scale(20);
            opacity: 0;
          }
        }
        .animate-ripple {
          animation: ripple 0.6s ease-out;
        }
      `}</style>
    </div>
  );
}
