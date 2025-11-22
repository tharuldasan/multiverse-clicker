import { useState, useEffect } from "react";
import { ShoppingBag, Award, TrendingUp, Users, User } from "lucide-react";
import { useGameState } from "@/react-app/hooks/useGameState";
import ClickButton from "@/react-app/components/ClickButton";
import CurrencyDisplay from "@/react-app/components/CurrencyDisplay";
import ShopPanel from "@/react-app/components/ShopPanel";
import UniverseSelector from "@/react-app/components/UniverseSelector";
import AnimatedBackground from "@/react-app/components/AnimatedBackground";
import ParticleEffect from "@/react-app/components/ParticleEffect";
import StatsPanel from "@/react-app/components/StatsPanel";
import LeaderboardPanel from "@/react-app/components/LeaderboardPanel";
import ProfilePanel from "@/react-app/components/ProfilePanel";

type Tab = "home" | "shop" | "stats" | "leaderboard" | "profile";

export default function Home() {
  const { loading, currentUniverse, clickPower } = useGameState();
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [coinGain, setCoinGain] = useState(0);
  const [showTip, setShowTip] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTip(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-purple-900 to-blue-900">
        <div className="text-white text-2xl">Loading...</div>
      </div>
    );
  }

  const handleClickWithEffect = () => {
    setCoinGain(clickPower);
  };

  return (
    <div className={`h-screen bg-gradient-to-br ${currentUniverse.background} relative overflow-hidden flex flex-col`}>
      {/* Animated background */}
      <AnimatedBackground imageUrl={currentUniverse.bgUrl} />

      {/* Main content area - scrollable if needed but optimized to fit */}
      <div className="flex-1 relative z-10 overflow-y-auto">
        {activeTab === "home" && (
          <div className="container mx-auto px-4 py-6 h-full flex flex-col">
            {/* Header */}
            <div className="text-center mb-4">
              <h1 className="text-5xl md:text-6xl font-bold text-white mb-2 drop-shadow-[0_5px_15px_rgba(0,0,0,0.8)]" style={{ textShadow: '0 0 40px rgba(255,255,255,0.5)' }}>
                Multiverse Clicker
              </h1>
              <p className="text-lg font-semibold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                Click your way through infinite universes
              </p>
            </div>

            {/* Currency Display */}
            <CurrencyDisplay />

            {/* Universe Selector */}
            <div className="flex justify-center mb-4">
              <UniverseSelector />
            </div>

            {/* Click Button - centered and prominent */}
            <div className="flex-1 flex items-center justify-center relative">
              <div onClick={handleClickWithEffect}>
                <ClickButton />
              </div>
              <ParticleEffect trigger={coinGain} />
            </div>

            {/* Quick Tips */}
            {showTip && (
              <div className="mt-4 bg-black/30 backdrop-blur-md rounded-xl p-3 border border-white/20 transition-opacity duration-500">
                <p className="text-white/90 text-sm text-center">
                  💡 Tip: Gems drop rarely from clicks and can unlock premium content!
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "shop" && (
          <div className="container mx-auto px-4 py-6">
            <ShopPanel isOpen={true} onClose={() => setActiveTab("home")} />
          </div>
        )}

        {activeTab === "stats" && (
          <div className="container mx-auto px-4 py-6">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-4xl font-bold text-white mb-6 text-center">Player Statistics</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <StatsPanel />
                <div className="bg-black/40 backdrop-blur-md rounded-2xl p-6 border-2 border-white/30 shadow-2xl">
                  <h3 className="text-2xl font-bold text-white mb-3">💡 How to Play</h3>
                  <div className="space-y-2 text-white/90">
                    <p>🖱️ Click the big button to earn coins</p>
                    <p>🛒 Buy upgrades in the shop to boost your power</p>
                    <p>🌌 Unlock new universes for powerful bonuses</p>
                    <p>⚡ Use boosters for temporary mega gains</p>
                    <p>💎 Gems unlock premium content faster</p>
                    <p>✨ Rare gem drops from clicking (0.5% chance)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "leaderboard" && (
          <div className="container mx-auto px-4 py-6">
            <div className="max-w-4xl mx-auto">
              <LeaderboardPanel />
            </div>
          </div>
        )}

        {activeTab === "profile" && (
          <div className="container mx-auto px-4 py-6">
            <div className="max-w-4xl mx-auto">
              <ProfilePanel />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="relative z-20 bg-black/40 backdrop-blur-xl border-t-2 border-white/20">
        <div className="container mx-auto px-2 sm:px-4">
          <div className="flex justify-around items-center py-2 sm:py-3">
            <button
              onClick={() => setActiveTab("home")}
              className={`flex flex-col items-center gap-0.5 sm:gap-1 px-2 sm:px-6 py-2 rounded-xl transition-all ${
                activeTab === "home"
                  ? "bg-white/20 text-white"
                  : "text-white/60 hover:text-white hover:bg-white/10"
              }`}
            >
              <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-xs font-semibold">Home</span>
            </button>

            <button
              onClick={() => setActiveTab("shop")}
              className={`flex flex-col items-center gap-0.5 sm:gap-1 px-2 sm:px-6 py-2 rounded-xl transition-all ${
                activeTab === "shop"
                  ? "bg-white/20 text-white"
                  : "text-white/60 hover:text-white hover:bg-white/10"
              }`}
            >
              <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-xs font-semibold">Shop</span>
            </button>

            <button
              onClick={() => setActiveTab("stats")}
              className={`flex flex-col items-center gap-0.5 sm:gap-1 px-2 sm:px-6 py-2 rounded-xl transition-all ${
                activeTab === "stats"
                  ? "bg-white/20 text-white"
                  : "text-white/60 hover:text-white hover:bg-white/10"
              }`}
            >
              <Award className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-xs font-semibold">Stats</span>
            </button>

            <button
              onClick={() => setActiveTab("leaderboard")}
              className={`flex flex-col items-center gap-0.5 sm:gap-1 px-2 sm:px-6 py-2 rounded-xl transition-all ${
                activeTab === "leaderboard"
                  ? "bg-white/20 text-white"
                  : "text-white/60 hover:text-white hover:bg-white/10"
              }`}
            >
              <Users className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-xs font-semibold hidden sm:inline">Leaderboard</span>
              <span className="text-xs font-semibold sm:hidden">Board</span>
            </button>

            <button
              onClick={() => setActiveTab("profile")}
              className={`flex flex-col items-center gap-0.5 sm:gap-1 px-2 sm:px-6 py-2 rounded-xl transition-all ${
                activeTab === "profile"
                  ? "bg-white/20 text-white"
                  : "text-white/60 hover:text-white hover:bg-white/10"
              }`}
            >
              <User className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-xs font-semibold">Profile</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
