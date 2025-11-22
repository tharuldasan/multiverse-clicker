import { Trophy, Medal, Crown } from "lucide-react";
import { useEffect, useState } from "react";

interface LeaderboardEntry {
  rank: number;
  username: string;
  total_clicks: number;
  total_coins: number;
  current_universe: number;
  level: number;
}

export default function LeaderboardPanel() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/leaderboard");
      const data = await response.json();
      setLeaderboard(data);
    } catch (error) {
      console.error("Failed to load leaderboard:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
    
    // Refresh leaderboard every 10 seconds
    const interval = setInterval(fetchLeaderboard, 10000);
    
    return () => clearInterval(interval);
  }, []);

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-6 h-6 text-yellow-400" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-300" />;
    if (rank === 3) return <Medal className="w-6 h-6 text-amber-600" />;
    return <Trophy className="w-5 h-5 text-white/60" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-white text-xl">Loading leaderboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-black/40 backdrop-blur-md rounded-2xl p-6 border-2 border-white/30 shadow-2xl">
        <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
          <Trophy className="w-8 h-8 text-yellow-400" />
          Players
        </h2>

        {leaderboard.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-white/70 text-lg">No players yet. Be the first!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {leaderboard.map((entry) => (
              <div
                key={entry.rank}
                className={`bg-white/10 backdrop-blur-sm rounded-xl p-4 border ${
                  entry.rank <= 3
                    ? "border-yellow-400/50"
                    : "border-white/20"
                } flex items-center gap-4`}
              >
                <div className="flex items-center justify-center w-12">
                  {getRankIcon(entry.rank)}
                </div>
                <div className="flex-1">
                  <div className="font-bold text-white text-lg">
                    {entry.username}
                  </div>
                  <div className="text-sm text-white/70">
                    Universe {entry.current_universe + 1}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-white">
                    Level {entry.level}
                  </div>
                  <div className="text-sm text-white/70">
                    {entry.total_clicks.toLocaleString()} clicks
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
