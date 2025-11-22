import { useGameState } from "@/react-app/hooks/useGameState";
import { useState } from "react";

export default function ClickButton() {
  const { handleClick, isClicking, currentUniverse, clickPower } = useGameState();
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number }>>([]);

  const onButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    handleClick();
    
    // Create particle effect
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    
    setParticles(prev => [...prev, { id, x, y }]);
    setTimeout(() => {
      setParticles(prev => prev.filter(p => p.id !== id));
    }, 1000);
  };

  return (
    <div className="relative flex items-center justify-center">
      <button
        onClick={onButtonClick}
        className={`
          relative w-64 h-64 rounded-full
          bg-gradient-to-br ${currentUniverse.background}
          shadow-2xl transition-all duration-100
          hover:scale-105 active:scale-95
          ${isClicking ? 'scale-95' : 'scale-100'}
          border-4 border-white/30
          flex items-center justify-center
          overflow-hidden
        `}
      >
        <div className="absolute inset-0 bg-white/10 rounded-full animate-pulse" />
        
        {/* Colored circular background behind icon */}
        <div 
          className={`absolute w-44 h-44 rounded-full bg-gradient-to-br ${currentUniverse.background} opacity-90 blur-lg`}
        />
        
        <img 
          src={currentUniverse.imageUrl || currentUniverse.emoji} 
          alt={currentUniverse.name}
          className="relative z-10 w-32 h-32 object-contain drop-shadow-2xl"
        />
        
        {/* Particles */}
        {particles.map(particle => (
          <div
            key={particle.id}
            className="absolute pointer-events-none"
            style={{
              left: particle.x,
              top: particle.y,
              animation: 'particle-burst 1s ease-out forwards',
            }}
          >
            <div className="w-4 h-4 rounded-full bg-yellow-400 opacity-75" />
          </div>
        ))}
        
        <style>{`
          @keyframes particle-burst {
            0% {
              transform: translate(-50%, -50%) scale(1);
              opacity: 1;
            }
            100% {
              transform: translate(-50%, -150%) scale(2);
              opacity: 0;
            }
          }
        `}</style>
      </button>
      
      {/* Click power indicator */}
      <div className="absolute -bottom-16 text-center bg-black/40 backdrop-blur-md rounded-xl px-6 py-2 border-2 border-white/30">
        <div className="text-sm font-semibold text-white/90 mb-1">Click Power</div>
        <div className="text-3xl font-bold text-white" key={clickPower}>+{clickPower}</div>
      </div>
    </div>
  );
}
