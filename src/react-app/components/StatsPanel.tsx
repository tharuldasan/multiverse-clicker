import { TrendingUp, Target, Award } from "lucide-react";
import { useGameState } from "@/react-app/hooks/useGameState";

export default function StatsPanel() {
  const { clickCount, clickPower, currentUniverse } = useGameState();

  // Level calculation: level 1 = 0-99 clicks, level 2 = 100-199 clicks, etc.
  const level = Math.floor(clickCount / 100) + 1;
  const clicksInCurrentLevel = clickCount % 100;
  const clicksNeededForNextLevel = 100;
  const progress = (clicksInCurrentLevel / clicksNeededForNextLevel) * 100;

  return (
    <div className="bg-black/40 backdrop-blur-md rounded-2xl p-6 border-2 border-white/30 shadow-2xl">
      <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
        <Award className="w-6 h-6" />
        Player Stats
      </h3>
      
      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-white/80 font-semibold">Level {level}</span>
            <span className="text-white/60 text-sm">{clicksInCurrentLevel} / {clicksNeededForNextLevel}</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-3 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/10 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-4 h-4 text-white/60" />
              <span className="text-xs text-white/60">Click Power</span>
            </div>
            <div className="text-2xl font-bold text-white">{clickPower}</div>
          </div>

          <div className="bg-white/10 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-white/60" />
              <span className="text-xs text-white/60">Universe</span>
            </div>
            <div className="text-2xl font-bold text-white">{currentUniverse.id + 1}/8</div>
          </div>
        </div>
      </div>
    </div>
  );
}
