import z from "zod";

// Universe types
export const UniverseSchema = z.object({
  id: z.number(),
  name: z.string(),
  requiredClicks: z.number(),
  gemPrice: z.number(),
  bonus: z.string(),
  emoji: z.string(),
  background: z.string(),
  imageUrl: z.string().optional(),
  bgUrl: z.string().optional(),
});

export type Universe = z.infer<typeof UniverseSchema>;

// Player types
export const PlayerSchema = z.object({
  id: z.number(),
  userId: z.string(),
  username: z.string(),
  totalClicks: z.number(),
  totalCoins: z.number(),
  totalGems: z.number(),
  currentUniverse: z.number(),
  clickPower: z.number(),
  autoCoinsPerSec: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Player = z.infer<typeof PlayerSchema>;

// API request/response types
export const ClickRequestSchema = z.object({
  clicks: z.number().int().positive(),
});

export const BuyUpgradeRequestSchema = z.object({
  upgradeType: z.string(),
});

export const BuyBoosterRequestSchema = z.object({
  boosterType: z.string(),
});

export const UnlockUniverseRequestSchema = z.object({
  universeId: z.number().int(),
});

// Booster types
export const BoosterSchema = z.object({
  id: z.number(),
  playerId: z.number(),
  boosterType: z.string(),
  expiresAt: z.string(),
  multiplier: z.number(),
  createdAt: z.string(),
});

export type Booster = z.infer<typeof BoosterSchema>;

// Upgrade types
export const UpgradeSchema = z.object({
  id: z.number(),
  playerId: z.number(),
  upgradeType: z.string(),
  level: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Upgrade = z.infer<typeof UpgradeSchema>;

// Game constants
export const UNIVERSES: Universe[] = [
  { id: 0, name: "Pixel Plains", requiredClicks: 0, gemPrice: 0, bonus: "None", emoji: "🌍", background: "from-green-500 to-blue-500", imageUrl: "https://mocha-cdn.com/019a959b-b3ba-77c2-a891-d88e190561cd/pixel-art-earth-globe-icon_1102-3934.png", bgUrl: "https://mocha-cdn.com/019a99ef-63e8-7409-b154-ed21af59b4b5/bg-pixel-plains.png" },
  { id: 1, name: "Crystal Cave", requiredClicks: 100, gemPrice: 2, bonus: "+2 click power", emoji: "💎", background: "from-purple-400 to-indigo-500", imageUrl: "https://mocha-cdn.com/019a99ef-63e8-7409-b154-ed21af59b4b5/crystal-cave-icon-removebg-preview.png", bgUrl: "https://mocha-cdn.com/019a99ef-63e8-7409-b154-ed21af59b4b5/bg-crystal-cave.png" },
  { id: 2, name: "Fire World", requiredClicks: 1000, gemPrice: 20, bonus: "+5% click power", emoji: "🔥", background: "from-orange-500 to-red-600", imageUrl: "https://mocha-cdn.com/019a959b-b3ba-77c2-a891-d88e190561cd/universe-fire-world2.png", bgUrl: "https://mocha-cdn.com/019a99ef-63e8-7409-b154-ed21af59b4b5/bg-fire-world.png" },
  { id: 3, name: "Ice Planet", requiredClicks: 10000, gemPrice: 50, bonus: "+10% auto-coins", emoji: "❄️", background: "from-cyan-400 to-blue-600", imageUrl: "https://mocha-cdn.com/019a959b-b3ba-77c2-a891-d88e190561cd/new.png", bgUrl: "https://mocha-cdn.com/019a99ef-63e8-7409-b154-ed21af59b4b5/bg-ice-planet.png" },
  { id: 4, name: "Future City", requiredClicks: 50000, gemPrice: 80, bonus: "+25% click multiplier", emoji: "🤖", background: "from-purple-500 to-pink-600", imageUrl: "https://mocha-cdn.com/019a959b-b3ba-77c2-a891-d88e190561cd/universe-future-city2.png", bgUrl: "https://mocha-cdn.com/019a99ef-63e8-7409-b154-ed21af59b4b5/bg-future-city.png" },
  { id: 5, name: "Energy Dimension", requiredClicks: 200000, gemPrice: 150, bonus: "2× booster duration", emoji: "⚡", background: "from-yellow-400 to-orange-500", imageUrl: "https://mocha-cdn.com/019a99ef-63e8-7409-b154-ed21af59b4b5/thunder-symbol-circular-orange-color-transition-free-vector-removebg-preview.png", bgUrl: "https://mocha-cdn.com/019a99ef-63e8-7409-b154-ed21af59b4b5/bg-energy-dimension.png" },
  { id: 6, name: "God Realm", requiredClicks: 1000000, gemPrice: 300, bonus: "+5 gems per minute", emoji: "👑", background: "from-yellow-300 to-amber-600", imageUrl: "https://mocha-cdn.com/019a959b-b3ba-77c2-a891-d88e190561cd/universe-god-realm2.png", bgUrl: "https://mocha-cdn.com/019a99ef-63e8-7409-b154-ed21af59b4b5/bg-god-realm.png" },
  { id: 7, name: "Multiverse Core", requiredClicks: 10000000, gemPrice: 500, bonus: "All boosts ×10", emoji: "🌀", background: "from-indigo-600 to-purple-900", imageUrl: "https://mocha-cdn.com/019a99ef-63e8-7409-b154-ed21af59b4b5/new22.png", bgUrl: "https://mocha-cdn.com/019a99ef-63e8-7409-b154-ed21af59b4b5/bg-multiverse-core.png" },
];

export const UPGRADES = {
  CLICK_POWER_1: { type: "CLICK_POWER_1", name: "Click Power +1", effect: "Stronger clicks (Max 10)", price: 100, powerIncrease: 1, maxLevel: 10 },
  AUTO_COINS: { type: "AUTO_COINS", name: "Auto-Coins +1/sec", effect: "Passive income", price: 1000, coinsPerSec: 1 },
  OFFLINE_EARNINGS: { type: "OFFLINE_EARNINGS", name: "Offline Earnings", effect: "Earn while offline", price: 10000 },
  UNIVERSE_BOOST: { type: "UNIVERSE_BOOST", name: "Universe Boost", effect: "Boost universe effect", price: 20000 },
};

export const GEM_PACKAGES = {
  TINY: { type: "TINY", name: "Tiny Gem Pack", gems: 2, price: 2000 },
  SMALL: { type: "SMALL", name: "Small Gem Pack", gems: 5, price: 5000 },
  MEDIUM: { type: "MEDIUM", name: "Medium Gem Pack", gems: 15, price: 15000 },
  LARGE: { type: "LARGE", name: "Large Gem Pack", gems: 50, price: 50000 },
  MEGA: { type: "MEGA", name: "Mega Gem Pack", gems: 100, price: 100000 },
  ULTRA: { type: "ULTRA", name: "Ultra Gem Pack", gems: 250, price: 250000 },
};

export const BOOSTERS = {
  CLICK_2X: { type: "CLICK_2X", name: "2× Click Boost", duration: 30, price: 300, multiplier: 2 },
  CLICK_5X: { type: "CLICK_5X", name: "5× Click Boost", duration: 20, price: 1000, multiplier: 5 },
  CLICK_10X: { type: "CLICK_10X", name: "10× Click Boost", duration: 10, gemPrice: 5, multiplier: 10 },
  AUTO_MINI: { type: "AUTO_MINI", name: "Mini Auto", duration: 20, price: 800, clicksPerSec: 20 },
  AUTO_SUPER: { type: "AUTO_SUPER", name: "Super Auto", duration: 20, price: 1500, clicksPerSec: 50 },
  AUTO_ULTRA: { type: "AUTO_ULTRA", name: "Ultra Auto", duration: 20, gemPrice: 10, clicksPerSec: 100 },
};

export const COIN_PACKAGES = {
  STARTER: { type: "STARTER", name: "Starter Pack", coins: 10000, priceUSD: 0.99 },
  SMALL: { type: "SMALL", name: "Small Pack", coins: 25000, priceUSD: 2.49 },
  MEDIUM: { type: "MEDIUM", name: "Value Pack", coins: 50000, priceUSD: 4.99 },
  LARGE: { type: "LARGE", name: "Mega Pack", coins: 150000, priceUSD: 14.99 },
  SUPER: { type: "SUPER", name: "Super Pack", coins: 300000, priceUSD: 29.99 },
  ULTIMATE: { type: "ULTIMATE", name: "Ultimate Pack", coins: 500000, priceUSD: 49.99 },
  LEGENDARY: { type: "LEGENDARY", name: "Legendary Pack", coins: 1000000, priceUSD: 99.99 },
};
