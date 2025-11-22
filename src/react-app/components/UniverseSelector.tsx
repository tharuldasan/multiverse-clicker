import { useState } from "react";
import { Check, Gem, MousePointer, Lock, Sparkles, MapPin } from "lucide-react";
import { useGameState } from "@/react-app/hooks/useGameState";
import { UNIVERSES } from "@/shared/types";

export default function UniverseSelector() {
  const { currentUniverse, clickCount, gemCount, unlockedUniverses, unlockUniverse, travelToUniverse } = useGameState();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="mb-8">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-black/40 backdrop-blur-md rounded-2xl px-6 py-3 border-2 border-white/40 hover:bg-black/50 hover:border-white/60 transition-all shadow-2xl"
      >
        <div className="flex items-center gap-3">
          <img 
            src={currentUniverse.imageUrl || currentUniverse.emoji} 
            alt={currentUniverse.name}
            className="w-12 h-12 object-contain"
          />
          <div className="text-left">
            <div className="text-xs font-semibold text-white/90">Current Universe</div>
            <div className="text-lg font-bold text-white">{currentUniverse.name}</div>
            <div className="text-xs text-white/70">{currentUniverse.bonus}</div>
          </div>
        </div>
      </button>

      {isOpen && (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {UNIVERSES.map((universe) => {
            const hasRequiredClicks = clickCount >= universe.requiredClicks;
            const hasRequiredGems = gemCount >= universe.gemPrice;
            const previousUniverseUnlocked = universe.id === 0 || unlockedUniverses.includes(universe.id - 1);
            const canUnlock = hasRequiredClicks && hasRequiredGems && previousUniverseUnlocked;
            const isUnlocked = unlockedUniverses.includes(universe.id);
            const isCurrent = currentUniverse.id === universe.id;

            return (
              <div
                key={universe.id}
                className={`rounded-2xl p-6 border-2 relative overflow-hidden ${
                  isCurrent 
                    ? "border-yellow-400 bg-gradient-to-br from-yellow-500/30 to-orange-500/30" 
                    : isUnlocked
                    ? `bg-gradient-to-br ${universe.background} border-white/40`
                    : "bg-black/60 border-white/20"
                }`}
                style={
                  isUnlocked || isCurrent
                    ? {
                        backgroundImage: universe.bgUrl ? `url(${universe.bgUrl})` : undefined,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }
                    : undefined
                }
              >
                {/* Dark overlay for readability */}
                <div className={`absolute inset-0 ${
                  isUnlocked || isCurrent ? 'bg-black/50' : 'bg-black/70'
                } backdrop-blur-sm`} />
                
                {/* Lock badge */}
                {!isUnlocked && (
                  <div className="absolute top-4 right-4 bg-red-500 rounded-full p-2 z-10">
                    <Lock className="w-5 h-5 text-white" />
                  </div>
                )}
                
                {/* Active badge */}
                {isCurrent && (
                  <div className="absolute top-4 right-4 bg-green-500 rounded-full p-2 z-10">
                    <Check className="w-5 h-5 text-white" />
                  </div>
                )}
                
                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <img 
                        src={universe.imageUrl || universe.emoji} 
                        alt={universe.name}
                        className="w-16 h-16 object-contain drop-shadow-lg"
                      />
                      <div>
                        <h3 className="text-xl font-bold text-white drop-shadow-lg">{universe.name}</h3>
                        <p className="text-sm text-white/90 drop-shadow-md">{universe.bonus}</p>
                      </div>
                    </div>
                  </div>

                  {!isUnlocked && (
                    <div className="space-y-2">
                      {!previousUniverseUnlocked && (
                        <div className="flex items-center gap-2 text-red-400">
                          <Lock className="w-4 h-4" />
                          <span className="text-sm font-semibold">
                            Unlock {UNIVERSES[universe.id - 1].name} first
                          </span>
                        </div>
                      )}
                      
                      <div className={`flex items-center gap-2 ${hasRequiredClicks ? 'text-green-400' : 'text-white/80'}`}>
                        <MousePointer className="w-4 h-4" />
                        <span className="text-sm font-semibold">
                          {hasRequiredClicks ? '✓' : ''} {universe.requiredClicks.toLocaleString()} clicks required
                        </span>
                      </div>
                      
                      {universe.gemPrice > 0 && (
                        <div className={`flex items-center gap-2 ${hasRequiredGems ? 'text-green-400' : 'text-white/80'}`}>
                          <Gem className="w-4 h-4" />
                          <span className="text-sm font-semibold">
                            {hasRequiredGems ? '✓' : ''} {universe.gemPrice} gems required
                          </span>
                        </div>
                      )}
                      
                      {canUnlock && (
                        <button
                          onClick={() => unlockUniverse(universe.id)}
                          className="w-full py-2 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg shadow-cyan-500/50 animate-pulse"
                        >
                          <Sparkles className="w-5 h-5" />
                          Unlock for {universe.gemPrice} gems
                        </button>
                      )}
                    </div>
                  )}

                  {isUnlocked && !isCurrent && (
                    <button
                      onClick={() => travelToUniverse(universe.id)}
                      className="w-full py-2 px-4 rounded-xl font-semibold bg-white hover:bg-white/90 text-purple-900 transition-all shadow-lg flex items-center justify-center gap-2"
                    >
                      <MapPin className="w-5 h-5" />
                      Travel Here
                    </button>
                  )}
                  
                  {isCurrent && (
                    <div className="w-full py-2 px-4 rounded-xl font-semibold bg-green-500/50 text-white text-center flex items-center justify-center gap-2">
                      <Check className="w-5 h-5" />
                      Current Location
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
