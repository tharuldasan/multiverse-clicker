import { useEffect, useState } from "react";

interface Particle {
  id: number;
  x: number;
  y: number;
  value: string;
}

export default function ParticleEffect({ trigger }: { trigger: number }) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (trigger === 0) return;

    const particle: Particle = {
      id: Date.now(),
      x: Math.random() * 100 - 50,
      y: -20,
      value: `+${trigger}`,
    };

    setParticles(prev => [...prev, particle]);

    setTimeout(() => {
      setParticles(prev => prev.filter(p => p.id !== particle.id));
    }, 2000);
  }, [trigger]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-visible">
      {particles.map(particle => (
        <div
          key={particle.id}
          className="absolute text-2xl font-bold text-yellow-300 animate-float-up"
          style={{
            left: `calc(50% + ${particle.x}px)`,
            top: `calc(50% + ${particle.y}px)`,
            animation: 'floatUp 2s ease-out forwards',
          }}
        >
          {particle.value}
        </div>
      ))}
      <style>{`
        @keyframes floatUp {
          0% {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
          100% {
            transform: translateY(-100px) scale(1.5);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
