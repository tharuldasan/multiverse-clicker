import { useState } from "react";
import { X, Coins, Gem, Zap, TrendingUp, Sparkles, CreditCard, DollarSign } from "lucide-react";
import { useGameState } from "@/react-app/hooks/useGameState";
import { UPGRADES, BOOSTERS, GEM_PACKAGES, COIN_PACKAGES } from "@/shared/types";

interface ShopPanelProps {
  isOpen: boolean;
  onClose?: () => void;
}

export default function ShopPanel({ isOpen, onClose }: ShopPanelProps) {
  const { buyUpgrade, buyBooster, buyGems, coinCount, gemCount, userId } = useGameState();
  const [activeTab, setActiveTab] = useState<"upgrades" | "boosters" | "gems" | "coins">("upgrades");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  if (!isOpen) return null;

  const showCloseButton = !!onClose;

  const handleBuyCoinPackage = async (packageType: string) => {
    const coinPackage = COIN_PACKAGES[packageType as keyof typeof COIN_PACKAGES];
    if (!coinPackage) return;

    setIsProcessingPayment(true);

    try {
      // Create payment intent
      const response = await fetch("/api/payment/create-intent", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "X-User-ID": userId
        },
        body: JSON.stringify({ 
          packageType,
          amount: coinPackage.priceUSD 
        }),
      });

      const data = await response.json();

      if (data.error) {
        let errorMsg = data.error;
        if (data.details) {
          errorMsg += `\n\nDetails: ${data.details}`;
        }
        if (data.developerNote) {
          errorMsg += `\n\nNote: ${data.developerNote}`;
        }
        alert(errorMsg);
        return;
      }

      // Redirect to Google Pay / Stripe Checkout
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch (error) {
      console.error("Payment failed:", error);
      alert("Payment processing failed. Please try again.");
    } finally {
      setIsProcessingPayment(false);
    }
  };

  return (
    <div className={showCloseButton ? "fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" : ""}>
      <div className={`bg-gradient-to-br from-purple-900/90 to-blue-900/90 rounded-3xl p-8 w-full max-h-[80vh] overflow-y-auto border border-white/20 shadow-2xl ${showCloseButton ? 'max-w-2xl' : ''}`}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-white">Shop</h2>
          {showCloseButton && (
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6">
          <button
            onClick={() => setActiveTab("upgrades")}
            className={`py-3 px-4 rounded-xl font-semibold transition-all ${
              activeTab === "upgrades"
                ? "bg-white text-purple-900"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <TrendingUp className="w-5 h-5 inline mr-1" />
            Upgrades
          </button>
          <button
            onClick={() => setActiveTab("boosters")}
            className={`py-3 px-4 rounded-xl font-semibold transition-all ${
              activeTab === "boosters"
                ? "bg-white text-purple-900"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <Zap className="w-5 h-5 inline mr-1" />
            Boosters
          </button>
          <button
            onClick={() => setActiveTab("gems")}
            className={`py-3 px-4 rounded-xl font-semibold transition-all ${
              activeTab === "gems"
                ? "bg-white text-purple-900"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <Sparkles className="w-5 h-5 inline mr-1" />
            Gems
          </button>
          <button
            onClick={() => setActiveTab("coins")}
            className={`py-3 px-4 rounded-xl font-semibold transition-all ${
              activeTab === "coins"
                ? "bg-white text-purple-900"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <DollarSign className="w-5 h-5 inline mr-1" />
            Buy Coins
          </button>
        </div>

        {/* Upgrades */}
        {activeTab === "upgrades" && (
          <div className="space-y-4">
            {Object.values(UPGRADES).map((upgrade) => (
              <div
                key={upgrade.type}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20"
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="text-xl font-bold text-white">{upgrade.name}</h3>
                    <p className="text-sm text-white/60">{upgrade.effect}</p>
                  </div>
                  <button
                    onClick={() => buyUpgrade(upgrade.type)}
                    disabled={coinCount < upgrade.price}
                    className={`px-6 py-2 rounded-xl font-semibold flex items-center gap-2 transition-all ${
                      coinCount >= upgrade.price
                        ? "bg-yellow-500 hover:bg-yellow-600 text-black"
                        : "bg-gray-500 text-gray-300 cursor-not-allowed"
                    }`}
                  >
                    <Coins className="w-5 h-5" />
                    {upgrade.price.toLocaleString()}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Boosters */}
        {activeTab === "boosters" && (
          <div className="space-y-4">
            {Object.values(BOOSTERS).map((booster) => {
              const hasGemPrice = "gemPrice" in booster;
              const price = hasGemPrice ? booster.gemPrice : booster.price;
              const canAfford = hasGemPrice ? gemCount >= price! : coinCount >= price!;

              return (
                <div
                  key={booster.type}
                  className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h3 className="text-xl font-bold text-white">{booster.name}</h3>
                      <p className="text-sm text-white/60">
                        {booster.duration}s duration
                        {'multiplier' in booster && booster.multiplier ? ` • ${booster.multiplier}× multiplier` : ''}
                        {'clicksPerSec' in booster && booster.clicksPerSec ? ` • ${booster.clicksPerSec} clicks/sec` : ''}
                      </p>
                    </div>
                    <button
                      onClick={() => buyBooster(booster.type)}
                      disabled={!canAfford}
                      className={`px-6 py-2 rounded-xl font-semibold flex items-center gap-2 transition-all ${
                        canAfford
                          ? hasGemPrice
                            ? "bg-cyan-500 hover:bg-cyan-600 text-black"
                            : "bg-yellow-500 hover:bg-yellow-600 text-black"
                          : "bg-gray-500 text-gray-300 cursor-not-allowed"
                      }`}
                    >
                      {hasGemPrice ? (
                        <Gem className="w-5 h-5" />
                      ) : (
                        <Coins className="w-5 h-5" />
                      )}
                      {price!.toLocaleString()}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Gems */}
        {activeTab === "gems" && (
          <div className="space-y-4">
            <div className="bg-cyan-500/20 border border-cyan-400/50 rounded-xl p-4 mb-4">
              <p className="text-white text-center">
                💎 Exchange your coins for premium gems!
              </p>
            </div>
            {Object.values(GEM_PACKAGES).map((pack) => (
              <div
                key={pack.type}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20"
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="text-xl font-bold text-white">{pack.name}</h3>
                    <p className="text-sm text-white/60">Get {pack.gems} gems</p>
                  </div>
                  <button
                    onClick={() => buyGems(pack.type)}
                    disabled={coinCount < pack.price}
                    className={`px-6 py-2 rounded-xl font-semibold flex items-center gap-2 transition-all ${
                      coinCount >= pack.price
                        ? "bg-yellow-500 hover:bg-yellow-600 text-black"
                        : "bg-gray-500 text-gray-300 cursor-not-allowed"
                    }`}
                  >
                    <Coins className="w-5 h-5" />
                    {pack.price.toLocaleString()}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Buy Coins with Real Money */}
        {activeTab === "coins" && (
          <div className="space-y-4">
            <div className="bg-green-500/20 border border-green-400/50 rounded-xl p-4 mb-4">
              <p className="text-white text-center font-semibold">
                💰 Purchase coins with secure payment via PayPal
              </p>
              <p className="text-white/70 text-center text-sm mt-2">
                All transactions are secured through PayPal payment gateway
              </p>
            </div>
            {Object.values(COIN_PACKAGES).map((pack) => (
              <div
                key={pack.type}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20 hover:border-green-400/50 transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="text-xl font-bold text-white">{pack.name}</h3>
                    <p className="text-sm text-white/60">
                      <Coins className="w-4 h-4 inline mr-1" />
                      {pack.coins.toLocaleString()} coins
                    </p>
                  </div>
                  <button
                    onClick={() => handleBuyCoinPackage(pack.type)}
                    disabled={isProcessingPayment}
                    className="px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-all bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg shadow-green-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <CreditCard className="w-5 h-5" />
                    ${pack.priceUSD.toFixed(2)} USD
                  </button>
                </div>
              </div>
            ))}
            
            <div className="bg-blue-500/10 border border-blue-400/30 rounded-xl p-4 mt-6">
              <p className="text-white/80 text-center text-xs">
                🔒 Secure Payment via PayPal • Credit Cards • Debit Cards • Bank Accounts
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
