import { Coins, Gem } from "lucide-react";
import { useGameState } from "@/react-app/hooks/useGameState";

export default function CurrencyDisplay() {
  const { clickCount, coinCount, gemCount } = useGameState();

  return (
    <div className="flex gap-2 items-center justify-center mb-4 flex-wrap">
      <div className="bg-black/40 backdrop-blur-md rounded-xl px-4 py-2 border border-white/30 shadow-lg">
        <div className="text-xs font-semibold text-white/70">Clicks</div>
        <div className="text-lg font-bold text-white">{clickCount.toLocaleString()}</div>
      </div>
      
      <div className="bg-black/40 backdrop-blur-md rounded-xl px-4 py-2 border border-yellow-400/50 shadow-lg flex items-center gap-2">
        <Coins className="w-5 h-5 text-yellow-300" />
        <div>
          <div className="text-xs font-semibold text-white/70">Coins</div>
          <div className="text-lg font-bold text-yellow-300">{coinCount.toLocaleString()}</div>
        </div>
      </div>
      
      <div className="bg-black/40 backdrop-blur-md rounded-xl px-4 py-2 border border-cyan-400/50 shadow-lg flex items-center gap-2">
        <Gem className="w-5 h-5 text-cyan-300" />
        <div>
          <div className="text-xs font-semibold text-white/70">Gems</div>
          <div className="text-lg font-bold text-cyan-300">{gemCount.toLocaleString()}</div>
        </div>
      </div>
    </div>
  );
}
