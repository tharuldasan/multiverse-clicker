import { User, Edit2, Save, Award, Calendar, TrendingUp, LogIn, LogOut, Building2 } from "lucide-react";
import { useGameState } from "@/react-app/hooks/useGameState";
import { useAuth } from "@getmocha/users-service/react";
import { useState } from "react";

export default function ProfilePanel() {
  const { player, clickCount, coinCount, gemCount, currentUniverse, refreshPlayer } = useGameState();
  const { user, redirectToLogin, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState(player?.username || "Player");
  const [showBrandPage, setShowBrandPage] = useState(false);

  const handleSaveUsername = async () => {
    try {
      await fetch("/api/player/update-username", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-User-ID": user?.id || player?.userId || "",
        },
        body: JSON.stringify({ username }),
      });
      setIsEditing(false);
      await refreshPlayer();
    } catch (error) {
      console.error("Failed to update username:", error);
    }
  };

  const accountAge = player?.createdAt 
    ? Math.floor((Date.now() - new Date(player.createdAt).getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  const level = Math.floor(clickCount / 100) + 1;

  if (showBrandPage) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => setShowBrandPage(false)}
          className="text-white/80 hover:text-white mb-4"
        >
          ← Back to Profile
        </button>
        <div className="bg-black/40 backdrop-blur-md rounded-2xl p-8 border-2 border-white/30 shadow-2xl text-center">
          <Building2 className="w-24 h-24 text-yellow-400 mx-auto mb-6" />
          <h1 className="text-4xl font-bold text-white mb-4">TDT Creations</h1>
          <div className="space-y-3 text-white/90 text-lg">
            <p><span className="font-semibold">Boss:</span> Tharul</p>
            <p><span className="font-semibold">Origin:</span> Sri Lankan Company</p>
          </div>
          <div className="mt-8 pt-6 border-t border-white/20">
            <p className="text-white/70 italic">Creating innovative gaming experiences</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-black/40 backdrop-blur-md rounded-2xl p-6 border-2 border-white/30 shadow-2xl">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center overflow-hidden">
            {user?.google_user_data?.picture ? (
              <img src={user.google_user_data.picture} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10 text-white" />
            )}
          </div>
          <div className="flex-1">
            {isEditing ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-white/20 text-white px-4 py-2 rounded-lg border border-white/30 flex-1"
                  placeholder="Enter username"
                />
                <button
                  onClick={handleSaveUsername}
                  className="bg-green-500 hover:bg-green-600 text-white p-2 rounded-lg transition-colors"
                >
                  <Save className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h2 className="text-3xl font-bold text-white">
                  {player?.username || username}
                </h2>
                <button
                  onClick={() => {
                    setUsername(player?.username || username);
                    setIsEditing(true);
                  }}
                  className="text-white/60 hover:text-white transition-colors"
                >
                  <Edit2 className="w-5 h-5" />
                </button>
              </div>
            )}
            <div className="flex items-center gap-2 text-white/70 mt-1">
              <Award className="w-4 h-4" />
              <span>Level {level}</span>
            </div>
          </div>
        </div>

        {/* Auth Buttons */}
        {!user ? (
          <div className="mb-6 space-y-2">
            <button
              onClick={redirectToLogin}
              className="w-full bg-white hover:bg-white/90 text-purple-900 font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="w-5 h-5" />
              Login with Google
            </button>
            <p className="text-white/60 text-xs text-center">
              Playing as guest. Login to save your progress across devices.
            </p>
          </div>
        ) : (
          <div className="mb-6">
            <p className="text-white/80 text-sm mb-2">Logged in as: {user.email}</p>
            <button
              onClick={logout}
              className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-2 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-xl p-4">
            <div className="text-white/60 text-sm mb-1">Total Clicks</div>
            <div className="text-2xl font-bold text-white">
              {clickCount.toLocaleString()}
            </div>
          </div>
          <div className="bg-white/10 rounded-xl p-4">
            <div className="text-white/60 text-sm mb-1">Total Coins</div>
            <div className="text-2xl font-bold text-yellow-300">
              {coinCount.toLocaleString()}
            </div>
          </div>
          <div className="bg-white/10 rounded-xl p-4">
            <div className="text-white/60 text-sm mb-1">Total Gems</div>
            <div className="text-2xl font-bold text-cyan-300">
              {gemCount.toLocaleString()}
            </div>
          </div>
          <div className="bg-white/10 rounded-xl p-4">
            <div className="text-white/60 text-sm mb-1">Current Universe</div>
            <div className="text-2xl font-bold text-white">
              {currentUniverse.name}
            </div>
          </div>
          <div className="bg-white/10 rounded-xl p-4">
            <div className="text-white/60 text-sm mb-1 flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              Account Age
            </div>
            <div className="text-2xl font-bold text-white">
              {accountAge} days
            </div>
          </div>
          <div className="bg-white/10 rounded-xl p-4">
            <div className="text-white/60 text-sm mb-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              Player Level
            </div>
            <div className="text-2xl font-bold text-white">{level}</div>
          </div>
        </div>
      </div>

      

      {/* Brand Section */}
      <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 backdrop-blur-md rounded-2xl p-6 border-2 border-yellow-400/30 shadow-2xl">
        <button
          onClick={() => setShowBrandPage(true)}
          className="w-full text-center hover:scale-105 transition-transform"
        >
          <Building2 className="w-12 h-12 text-yellow-400 mx-auto mb-2" />
          <h3 className="text-xl font-bold text-white">TDT Creations</h3>
          <p className="text-white/70 text-sm mt-1">Click to learn more</p>
        </button>
      </div>

      </div>
  );
}
