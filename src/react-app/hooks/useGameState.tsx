import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { Player, UNIVERSES, Universe } from "@/shared/types";
import { soundEffects } from "@/react-app/utils/soundEffects";

interface GameState {
  player: Player | null;
  userId: string;
  currentUniverse: Universe;
  loading: boolean;
  clickCount: number;
  coinCount: number;
  gemCount: number;
  clickPower: number;
  isClicking: boolean;
  unlockedUniverses: number[];
  handleClick: () => void;
  refreshPlayer: () => Promise<void>;
  buyUpgrade: (upgradeType: string) => Promise<void>;
  buyBooster: (boosterType: string) => Promise<void>;
  buyGems: (packageType: string) => Promise<void>;
  unlockUniverse: (universeId: number) => Promise<void>;
  travelToUniverse: (universeId: number) => Promise<void>;
  setPreviewStats: () => Promise<void>;
}

const GameContext = createContext<GameState | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [player, setPlayer] = useState<Player | null>(null);
  const [loading, setLoading] = useState(true);
  const [clickCount, setClickCount] = useState(0);
  const [coinCount, setCoinCount] = useState(0);
  const [gemCount, setGemCount] = useState(0);
  const [clickPower, setClickPower] = useState(1);
  const [isClicking, setIsClicking] = useState(false);
  const [pendingClicks, setPendingClicks] = useState(0);
  const [unlockedUniverses, setUnlockedUniverses] = useState<number[]>([0]);
  
  // Use authenticated user ID if available, otherwise generate a temporary one
  const [userId] = useState(() => {
    const stored = localStorage.getItem("multiverse_user_id");
    if (stored) return stored;
    const newId = `guest_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem("multiverse_user_id", newId);
    return newId;
  });
  
  // Use authenticated user ID when available
  const effectiveUserId = user?.id || userId;

  const currentUniverse = UNIVERSES[player?.currentUniverse || 0];

  // Load player data
  const refreshPlayer = useCallback(async () => {
    try {
      const response = await fetch(`/api/player/${effectiveUserId}`);
      const data = await response.json();
      setPlayer(data);
      setClickCount(data.totalClicks || 0);
      setCoinCount(data.totalCoins || 0);
      setGemCount(data.totalGems || 0);
      setClickPower(data.clickPower || 1);

      // Load unlocked universes
      const unlockedResponse = await fetch(`/api/player/${effectiveUserId}/unlocked-universes`);
      const unlockedData = await unlockedResponse.json();
      setUnlockedUniverses(unlockedData.unlockedUniverses || [0]);
    } catch (error) {
      console.error("Failed to load player:", error);
    } finally {
      setLoading(false);
    }
  }, [effectiveUserId]);

  useEffect(() => {
    refreshPlayer();
  }, [effectiveUserId, refreshPlayer]);

  // Batch send clicks every 500ms
  useEffect(() => {
    if (pendingClicks === 0) return;

    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/click", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-User-ID": effectiveUserId,
          },
          body: JSON.stringify({ clicks: pendingClicks }),
        });
        
        const data = await response.json();
        setClickCount(data.totalClicks);
        setCoinCount(data.totalCoins);
        setGemCount(data.totalGems);
        setPendingClicks(0);
      } catch (error) {
        console.error("Failed to register clicks:", error);
        setPendingClicks(0);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [pendingClicks, effectiveUserId]);

  const handleClick = useCallback(() => {
    soundEffects.playClick();
    setIsClicking(true);
    setClickCount(prev => prev + 1);
    setCoinCount(prev => prev + clickPower);
    setPendingClicks(prev => prev + 1);
    
    // 0.5% chance to earn a gem on each click
    if (Math.random() < 0.005) {
      setGemCount(prev => prev + 1);
      soundEffects.playLevelUp();
      // Show gem notification
      const gemNotif = document.createElement('div');
      gemNotif.className = 'fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-cyan-500 text-white px-8 py-4 rounded-2xl text-2xl font-bold shadow-2xl z-50 animate-bounce';
      gemNotif.textContent = '💎 +1 Gem!';
      document.body.appendChild(gemNotif);
      setTimeout(() => gemNotif.remove(), 2000);
    }
    
    setTimeout(() => setIsClicking(false), 100);
  }, [clickPower]);

  const buyUpgrade = async (upgradeType: string) => {
    try {
      const response = await fetch("/api/upgrade", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-User-ID": effectiveUserId,
        },
        body: JSON.stringify({ upgradeType }),
      });

      const data = await response.json();
      if (data.error) {
        alert(data.error);
        return;
      }

      soundEffects.playPurchase();
      
      // Show upgrade purchase notification
      const upgradeNotif = document.createElement('div');
      upgradeNotif.className = 'fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-12 py-6 rounded-3xl text-2xl font-bold shadow-2xl z-50 border-4 border-white/50';
      upgradeNotif.innerHTML = `<div class="text-center">
        <div class="text-4xl mb-2">✨</div>
        <div>Upgrade Purchased!</div>
      </div>`;
      document.body.appendChild(upgradeNotif);
      setTimeout(() => upgradeNotif.remove(), 1500);
      
      await refreshPlayer();
    } catch (error) {
      console.error("Failed to buy upgrade:", error);
      alert("Failed to purchase upgrade. Please try again.");
    }
  };

  const buyBooster = async (boosterType: string) => {
    try {
      const response = await fetch("/api/booster", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-User-ID": effectiveUserId,
        },
        body: JSON.stringify({ boosterType }),
      });

      const data = await response.json();
      if (data.error) {
        alert(data.error);
        return;
      }

      soundEffects.playPurchase();
      
      // Show booster activation notification
      if (data.message) {
        const boosterNotif = document.createElement('div');
        boosterNotif.className = 'fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-orange-500 to-red-600 text-white px-12 py-6 rounded-3xl text-2xl font-bold shadow-2xl z-50 border-4 border-white/50';
        boosterNotif.innerHTML = `<div class="text-center">
          <div class="text-4xl mb-2">⚡</div>
          <div>${data.message}</div>
        </div>`;
        document.body.appendChild(boosterNotif);
        setTimeout(() => boosterNotif.remove(), 2000);
      }
      
      await refreshPlayer();
    } catch (error) {
      console.error("Failed to buy booster:", error);
      alert("Failed to activate booster. Please try again.");
    }
  };

  const buyGems = async (packageType: string) => {
    try {
      const response = await fetch("/api/gems/buy", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-User-ID": effectiveUserId,
        },
        body: JSON.stringify({ packageType }),
      });

      const data = await response.json();
      if (data.error) {
        alert(data.error);
        return;
      }

      soundEffects.playPurchase();
      await refreshPlayer();
    } catch (error) {
      console.error("Failed to buy gems:", error);
    }
  };

  const unlockUniverse = async (universeId: number) => {
    try {
      const response = await fetch("/api/universe/unlock", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-User-ID": effectiveUserId,
        },
        body: JSON.stringify({ universeId }),
      });

      const data = await response.json();
      if (data.error) {
        alert(data.error);
        return;
      }

      // Update local state immediately with the new gems value
      if (data.newGems !== undefined) {
        setGemCount(data.newGems);
      }
      
      // Update unlocked universes list
      if (data.unlocked) {
        setUnlockedUniverses(prev => [...prev, universeId]);
      }
      
      soundEffects.playUnlock();
      
      // Show unlock notification
      const unlockNotif = document.createElement('div');
      unlockNotif.className = 'fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-12 py-6 rounded-3xl text-3xl font-bold shadow-2xl z-50 border-4 border-white/50';
      unlockNotif.innerHTML = `<div class="text-center">
        <div class="text-4xl mb-2">🎉</div>
        <div>Universe Unlocked!</div>
        <div class="text-xl mt-2">${data.universe.name}</div>
      </div>`;
      document.body.appendChild(unlockNotif);
      setTimeout(() => unlockNotif.remove(), 3000);
      
      await refreshPlayer();
    } catch (error) {
      console.error("Failed to unlock universe:", error);
      alert("Failed to unlock universe. Please try again.");
    }
  };

  const travelToUniverse = async (universeId: number) => {
    try {
      const response = await fetch("/api/universe/travel", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-User-ID": effectiveUserId,
        },
        body: JSON.stringify({ universeId }),
      });

      const data = await response.json();
      if (data.error) {
        alert(data.error);
        return;
      }
      
      // Play universe-specific travel sound
      soundEffects.playUniverseTravel(universeId);
      
      // Show travel notification
      const travelNotif = document.createElement('div');
      travelNotif.className = 'fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-12 py-6 rounded-3xl text-3xl font-bold shadow-2xl z-50 border-4 border-white/50';
      travelNotif.innerHTML = `<div class="text-center">
        <div class="text-4xl mb-2">🌌</div>
        <div>Traveling to</div>
        <div class="text-xl mt-2">${UNIVERSES[universeId].name}</div>
      </div>`;
      document.body.appendChild(travelNotif);
      
      // Immediately update the player's current universe in local state
      if (player) {
        setPlayer({ ...player, currentUniverse: universeId });
      }
      
      // Refresh player data from server to ensure sync
      await refreshPlayer();
      
      // Remove notification after delay
      setTimeout(() => {
        travelNotif.remove();
      }, 1500);
    } catch (error) {
      console.error("Failed to travel to universe:", error);
      alert("Failed to travel to universe. Please try again.");
    }
  };

  const setPreviewStats = async () => {
    try {
      const response = await fetch("/api/test/set-preview-stats", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-User-ID": effectiveUserId,
        },
      });

      const data = await response.json();
      if (data.error) {
        alert(data.error);
        return;
      }

      alert("Preview stats set: 20M clicks, 30M coins, 10K gems");
      await refreshPlayer();
    } catch (error) {
      console.error("Failed to set preview stats:", error);
    }
  };

  return (
    <GameContext.Provider
      value={{
        player,
        userId,
        currentUniverse,
        loading,
        clickCount,
        coinCount,
        gemCount,
        clickPower,
        isClicking,
        unlockedUniverses,
        handleClick,
        refreshPlayer,
        buyUpgrade,
        buyBooster,
        buyGems,
        unlockUniverse,
        travelToUniverse,
        setPreviewStats,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGameState() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGameState must be used within GameProvider");
  }
  return context;
}
