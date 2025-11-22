import { Hono } from "hono";
import { cors } from "hono/cors";
import { getCookie, setCookie } from "hono/cookie";
import z from "zod";
import {
  exchangeCodeForSessionToken,
  getOAuthRedirectUrl,
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
  getCurrentUser,
} from "@getmocha/users-service/backend";
import {
  ClickRequestSchema,
  BuyUpgradeRequestSchema,
  BuyBoosterRequestSchema,
  UnlockUniverseRequestSchema,
  UPGRADES,
  BOOSTERS,
  GEM_PACKAGES,
  COIN_PACKAGES,
  UNIVERSES,
} from "@/shared/types";

const BuyGemsRequestSchema = z.object({
  packageType: z.string(),
});

const CreatePaymentIntentSchema = z.object({
  packageType: z.string(),
  amount: z.number(),
});

// Worker environment with all required secrets
interface ExtendedEnv {
  DB: D1Database;
  MOCHA_USERS_SERVICE_API_URL: string;
  MOCHA_USERS_SERVICE_API_KEY: string;
  PAYPAL_CLIENT_ID?: string;
  PAYPAL_CLIENT_SECRET?: string;
  PAYPAL_WEBHOOK_ID?: string;
}

const app = new Hono<{ Bindings: ExtendedEnv }>();

app.use("/*", cors());

// OAuth redirect URL
app.get('/api/oauth/google/redirect_url', async (c) => {
  const redirectUrl = await getOAuthRedirectUrl('google', {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  return c.json({ redirectUrl }, 200);
});

// Exchange code for session token
app.post("/api/sessions", async (c) => {
  const body = await c.req.json();

  if (!body.code) {
    return c.json({ error: "No authorization code provided" }, 400);
  }

  const sessionToken = await exchangeCodeForSessionToken(body.code, {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 60 * 24 * 60 * 60, // 60 days
  });

  return c.json({ success: true }, 200);
});

// Get current user
app.get("/api/users/me", async (c) => {
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);
  
  if (!sessionToken) {
    return c.json({ user: null }, 200);
  }

  const user = await getCurrentUser(sessionToken, {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  return c.json(user, 200);
});

// Logout
app.get('/api/logout', async (c) => {
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);

  if (typeof sessionToken === 'string') {
    await deleteSession(sessionToken, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });
  }

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, '', {
    httpOnly: true,
    path: '/',
    sameSite: 'none',
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

// Get or create player
app.get("/api/player/:userId", async (c) => {
  const userId = c.req.param("userId");
  
  const existing = await c.env.DB.prepare(
    "SELECT * FROM players WHERE user_id = ?"
  ).bind(userId).first();

  if (existing) {
    // Map database snake_case to camelCase for frontend
    return c.json({
      id: existing.id,
      userId: existing.user_id,
      username: existing.username,
      totalClicks: existing.total_clicks,
      totalCoins: existing.total_coins,
      totalGems: existing.total_gems,
      currentUniverse: existing.current_universe,
      clickPower: existing.click_power,
      autoCoinsPerSec: existing.auto_coins_per_sec,
      createdAt: existing.created_at,
      updatedAt: existing.updated_at,
    });
  }

  // Create new player
  const result = await c.env.DB.prepare(
    `INSERT INTO players (user_id, username, total_clicks, total_coins, total_gems, current_universe, click_power, auto_coins_per_sec)
     VALUES (?, ?, 0, 0, 0, 0, 1, 0)`
  ).bind(userId, `Player${userId.slice(0, 6)}`).run();

  const newPlayer = await c.env.DB.prepare(
    "SELECT * FROM players WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  if (newPlayer) {
    // Map database snake_case to camelCase for frontend
    return c.json({
      id: newPlayer.id,
      userId: newPlayer.user_id,
      username: newPlayer.username,
      totalClicks: newPlayer.total_clicks,
      totalCoins: newPlayer.total_coins,
      totalGems: newPlayer.total_gems,
      currentUniverse: newPlayer.current_universe,
      clickPower: newPlayer.click_power,
      autoCoinsPerSec: newPlayer.auto_coins_per_sec,
      createdAt: newPlayer.created_at,
      updatedAt: newPlayer.updated_at,
    });
  }

  return c.json({ error: "Failed to create player" }, 500);
});

// Register clicks
app.post("/api/click", async (c) => {
  const body = await c.req.json();
  const { clicks } = ClickRequestSchema.parse(body);
  const userId = c.req.header("X-User-ID");

  if (!userId) {
    return c.json({ error: "User ID required" }, 401);
  }

  const player = await c.env.DB.prepare(
    "SELECT * FROM players WHERE user_id = ?"
  ).bind(userId).first();

  if (!player) {
    return c.json({ error: "Player not found" }, 404);
  }

  // Get player's current universe
  const currentUniverse = player.current_universe as number;
  
  // Calculate coins earned (1 coin per click * click power)
  let clickPower = player.click_power as number;
  
  // Apply universe bonuses to click power
  if (currentUniverse === 1) {
    // Crystal Cave: +2 click power
    clickPower += 2;
  } else if (currentUniverse === 2) {
    // Fire World: +5% click power
    clickPower = Math.floor(clickPower * 1.05);
  } else if (currentUniverse === 4) {
    // Future City: +25% click multiplier
    clickPower = Math.floor(clickPower * 1.25);
  }
  
  const coinsEarned = clicks * clickPower;
  const newTotalClicks = (player.total_clicks as number) + clicks;
  const newTotalCoins = (player.total_coins as number) + coinsEarned;
  
  // Calculate gem drops (0.5% chance per click)
  let gemsEarned = 0;
  for (let i = 0; i < clicks; i++) {
    if (Math.random() < 0.005) {
      gemsEarned++;
    }
  }
  const newTotalGems = (player.total_gems as number) + gemsEarned;

  await c.env.DB.prepare(
    `UPDATE players 
     SET total_clicks = ?, total_coins = ?, total_gems = ?, updated_at = CURRENT_TIMESTAMP 
     WHERE user_id = ?`
  ).bind(newTotalClicks, newTotalCoins, newTotalGems, userId).run();

  return c.json({
    totalClicks: newTotalClicks,
    totalCoins: newTotalCoins,
    totalGems: newTotalGems,
    coinsEarned,
    gemsEarned,
  });
});

// Buy upgrade
app.post("/api/upgrade", async (c) => {
  const body = await c.req.json();
  const { upgradeType } = BuyUpgradeRequestSchema.parse(body);
  const userId = c.req.header("X-User-ID");

  if (!userId) {
    return c.json({ error: "User ID required" }, 401);
  }

  const upgrade = UPGRADES[upgradeType as keyof typeof UPGRADES];
  if (!upgrade) {
    return c.json({ error: "Invalid upgrade type" }, 400);
  }

  const player = await c.env.DB.prepare(
    "SELECT * FROM players WHERE user_id = ?"
  ).bind(userId).first();

  if (!player) {
    return c.json({ error: "Player not found" }, 404);
  }

  const playerCoins = player.total_coins as number;
  if (playerCoins < upgrade.price) {
    return c.json({ error: "Not enough coins" }, 400);
  }

  // Check click power reset (midnight)
  const lastReset = player.last_click_power_reset ? new Date(player.last_click_power_reset as string) : null;
  const now = new Date();
  
  let currentClickPower = player.click_power as number;
  
  if (upgradeType.startsWith("CLICK_POWER") && lastReset) {
    // Check if we've crossed midnight since last reset
    const lastResetMidnight = new Date(lastReset);
    lastResetMidnight.setHours(0, 0, 0, 0);
    
    const currentMidnight = new Date(now);
    currentMidnight.setHours(0, 0, 0, 0);
    
    if (currentMidnight > lastResetMidnight) {
      currentClickPower = 1; // Reset to base
    }
  }

  // Check if click power upgrade is at max level
  if (upgradeType.startsWith("CLICK_POWER") && 'maxLevel' in upgrade) {
    if (currentClickPower >= 1 + upgrade.maxLevel) {
      return c.json({ error: "Click power upgrade maxed out. It will reset at midnight." }, 400);
    }
  }

  // Deduct coins
  const newCoins = playerCoins - upgrade.price;
  
  // Apply upgrade effect
  let updates: Record<string, number | string> = { total_coins: newCoins };
  
  if (upgradeType.startsWith("CLICK_POWER") && 'powerIncrease' in upgrade) {
    updates.click_power = currentClickPower + upgrade.powerIncrease;
    updates.last_click_power_reset = new Date().toISOString();
  } else if (upgradeType === "AUTO_COINS" && 'coinsPerSec' in upgrade) {
    updates.auto_coins_per_sec = (player.auto_coins_per_sec as number) + upgrade.coinsPerSec;
  }

  const setClause = Object.keys(updates).map(key => `${key} = ?`).join(", ");
  const values = Object.values(updates);

  await c.env.DB.prepare(
    `UPDATE players SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?`
  ).bind(...values, userId).run();

  // Record upgrade
  await c.env.DB.prepare(
    `INSERT INTO player_upgrades (player_id, upgrade_type, level) VALUES (?, ?, 1)`
  ).bind(player.id, upgradeType).run();

  return c.json({ success: true, newCoins, upgrade });
});

// Buy booster
app.post("/api/booster", async (c) => {
  const body = await c.req.json();
  const { boosterType } = BuyBoosterRequestSchema.parse(body);
  const userId = c.req.header("X-User-ID");

  if (!userId) {
    return c.json({ error: "User ID required" }, 401);
  }

  const booster = BOOSTERS[boosterType as keyof typeof BOOSTERS];
  if (!booster) {
    return c.json({ error: "Invalid booster type" }, 400);
  }

  const player = await c.env.DB.prepare(
    "SELECT * FROM players WHERE user_id = ?"
  ).bind(userId).first();

  if (!player) {
    return c.json({ error: "Player not found" }, 404);
  }

  // Check if player can afford
  const hasCoinPrice = "price" in booster;
  const hasGemPrice = "gemPrice" in booster;
  
  if (hasCoinPrice && (player.total_coins as number) < booster.price!) {
    return c.json({ error: "Not enough coins" }, 400);
  }
  
  if (hasGemPrice && (player.total_gems as number) < booster.gemPrice!) {
    return c.json({ error: "Not enough gems" }, 400);
  }

  // Deduct currency
  let newCoins = player.total_coins as number;
  let newGems = player.total_gems as number;
  
  if (hasCoinPrice) {
    newCoins -= booster.price!;
  }
  if (hasGemPrice) {
    newGems -= booster.gemPrice!;
  }

  await c.env.DB.prepare(
    `UPDATE players SET total_coins = ?, total_gems = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?`
  ).bind(newCoins, newGems, userId).run();

  // Get player's current universe for bonus calculation
  const currentUniverse = player.current_universe as number;
  
  // Calculate booster duration with universe bonuses
  let duration = booster.duration;
  
  // Energy Dimension: 2× booster duration
  if (currentUniverse === 5) {
    duration *= 2;
  }
  
  // Multiverse Core: 10× all boosts (duration and multiplier)
  if (currentUniverse === 7) {
    duration *= 10;
  }
  
  // Create booster with proper duration (in seconds)
  const expiresAt = new Date(Date.now() + (duration * 1000)).toISOString();
  let multiplier = 'multiplier' in booster ? booster.multiplier : 1;
  
  // Multiverse Core: 10× multiplier bonus
  if (currentUniverse === 7 && 'multiplier' in booster) {
    multiplier *= 10;
  }

  await c.env.DB.prepare(
    `INSERT INTO player_boosters (player_id, booster_type, expires_at, multiplier) VALUES (?, ?, ?, ?)`
  ).bind(player.id, boosterType, expiresAt, multiplier).run();

  // Show success notification
  return c.json({ 
    success: true, 
    expiresAt, 
    booster,
    newCoins,
    newGems,
    message: `${booster.name} activated for ${booster.duration} seconds!`
  });
});

// Get active boosters
app.get("/api/boosters/:userId", async (c) => {
  const userId = c.req.param("userId");
  
  const player = await c.env.DB.prepare(
    "SELECT * FROM players WHERE user_id = ?"
  ).bind(userId).first();

  if (!player) {
    return c.json({ error: "Player not found" }, 404);
  }

  const boosters = await c.env.DB.prepare(
    `SELECT * FROM player_boosters 
     WHERE player_id = ? AND expires_at > datetime('now')
     ORDER BY expires_at DESC`
  ).bind(player.id).all();

  return c.json(boosters.results);
});

// Buy gems with coins
app.post("/api/gems/buy", async (c) => {
  const body = await c.req.json();
  const { packageType } = BuyGemsRequestSchema.parse(body);
  const userId = c.req.header("X-User-ID");

  if (!userId) {
    return c.json({ error: "User ID required" }, 401);
  }

  const gemPackage = GEM_PACKAGES[packageType as keyof typeof GEM_PACKAGES];
  if (!gemPackage) {
    return c.json({ error: "Invalid gem package" }, 400);
  }

  const player = await c.env.DB.prepare(
    "SELECT * FROM players WHERE user_id = ?"
  ).bind(userId).first();

  if (!player) {
    return c.json({ error: "Player not found" }, 404);
  }

  if ((player.total_coins as number) < gemPackage.price) {
    return c.json({ error: "Not enough coins" }, 400);
  }

  const newCoins = (player.total_coins as number) - gemPackage.price;
  const newGems = (player.total_gems as number) + gemPackage.gems;

  await c.env.DB.prepare(
    `UPDATE players SET total_coins = ?, total_gems = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?`
  ).bind(newCoins, newGems, userId).run();

  return c.json({ success: true, newCoins, newGems, gemsAdded: gemPackage.gems });
});

// Get leaderboard
app.get("/api/leaderboard", async (c) => {
  const leaderboard = await c.env.DB.prepare(
    `SELECT p.username, p.total_clicks, p.total_coins,
     (SELECT MAX(u.universe_id) FROM player_unlocked_universes u WHERE u.player_id = p.id) as current_universe,
     CAST((p.total_clicks / 100) + 1 AS INTEGER) as level,
     ROW_NUMBER() OVER (ORDER BY p.total_clicks DESC) as rank
     FROM players p
     WHERE p.user_id NOT LIKE 'guest_%'
     ORDER BY p.total_clicks DESC
     LIMIT 100`
  ).all();

  return c.json(leaderboard.results);
});

// Update username
app.post("/api/player/update-username", async (c) => {
  const body = await c.req.json();
  const userId = c.req.header("X-User-ID");

  if (!userId) {
    return c.json({ error: "User ID required" }, 401);
  }

  const player = await c.env.DB.prepare(
    "SELECT * FROM players WHERE user_id = ?"
  ).bind(userId).first();

  if (!player) {
    return c.json({ error: "Player not found" }, 404);
  }

  await c.env.DB.prepare(
    `UPDATE players SET username = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?`
  ).bind(body.username, userId).run();

  return c.json({ success: true });
});

// Get unlocked universes for player
app.get("/api/player/:userId/unlocked-universes", async (c) => {
  const userId = c.req.param("userId");
  
  const player = await c.env.DB.prepare(
    "SELECT * FROM players WHERE user_id = ?"
  ).bind(userId).first();

  if (!player) {
    return c.json({ error: "Player not found" }, 404);
  }

  const unlocked = await c.env.DB.prepare(
    `SELECT universe_id FROM player_unlocked_universes WHERE player_id = ? ORDER BY universe_id`
  ).bind(player.id).all();

  return c.json({ unlockedUniverses: unlocked.results.map(r => r.universe_id) });
});

// Unlock universe (spend gems to unlock)
app.post("/api/universe/unlock", async (c) => {
  const body = await c.req.json();
  const { universeId } = UnlockUniverseRequestSchema.parse(body);
  const userId = c.req.header("X-User-ID");

  if (!userId) {
    return c.json({ error: "User ID required" }, 401);
  }

  const universe = UNIVERSES.find(u => u.id === universeId);
  if (!universe) {
    return c.json({ error: "Invalid universe" }, 400);
  }

  const player = await c.env.DB.prepare(
    "SELECT * FROM players WHERE user_id = ?"
  ).bind(userId).first();

  if (!player) {
    return c.json({ error: "Player not found" }, 404);
  }

  // Check if already unlocked
  const alreadyUnlocked = await c.env.DB.prepare(
    `SELECT * FROM player_unlocked_universes WHERE player_id = ? AND universe_id = ?`
  ).bind(player.id, universeId).first();

  if (alreadyUnlocked) {
    return c.json({ error: "Universe already unlocked" }, 400);
  }

  // Check if previous universe is unlocked (sequential unlocking)
  if (universeId > 0) {
    const previousUnlocked = await c.env.DB.prepare(
      `SELECT * FROM player_unlocked_universes WHERE player_id = ? AND universe_id = ?`
    ).bind(player.id, universeId - 1).first();

    if (!previousUnlocked) {
      const previousUniverse = UNIVERSES[universeId - 1];
      return c.json({ error: `You must unlock ${previousUniverse.name} first` }, 400);
    }
  }

  // Check if player has enough clicks AND gems (both required)
  const hasClicks = (player.total_clicks as number) >= universe.requiredClicks;
  const hasGems = (player.total_gems as number) >= universe.gemPrice;

  // Both clicks AND gems are required
  if (!hasClicks) {
    return c.json({ error: `Need ${universe.requiredClicks.toLocaleString()} clicks to unlock` }, 400);
  }
  
  if (!hasGems) {
    return c.json({ error: `Need ${universe.gemPrice} gems to unlock` }, 400);
  }

  // Deduct gems and unlock
  try {
    const newGems = (player.total_gems as number) - universe.gemPrice;
    
    // Update gems
    const result = await c.env.DB.prepare(
      `UPDATE players SET total_gems = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND total_gems >= ?`
    ).bind(newGems, userId, universe.gemPrice).run();

    // Check if update was successful
    if (result.meta.changes === 0) {
      return c.json({ error: "Failed to unlock universe - insufficient gems" }, 400);
    }

    // Record unlock
    await c.env.DB.prepare(
      `INSERT INTO player_unlocked_universes (player_id, universe_id) VALUES (?, ?)`
    ).bind(player.id, universeId).run();

    return c.json({ success: true, universe, newGems, unlocked: true });
  } catch (error) {
    console.error("Universe unlock error:", error);
    return c.json({ error: "Failed to unlock universe" }, 500);
  }
});

// Travel to universe (switch current universe)
app.post("/api/universe/travel", async (c) => {
  const body = await c.req.json();
  const { universeId } = UnlockUniverseRequestSchema.parse(body);
  const userId = c.req.header("X-User-ID");

  if (!userId) {
    return c.json({ error: "User ID required" }, 401);
  }

  const universe = UNIVERSES.find(u => u.id === universeId);
  if (!universe) {
    return c.json({ error: "Invalid universe" }, 400);
  }

  const player = await c.env.DB.prepare(
    "SELECT * FROM players WHERE user_id = ?"
  ).bind(userId).first();

  if (!player) {
    return c.json({ error: "Player not found" }, 404);
  }

  // Check if universe is unlocked
  const isUnlocked = await c.env.DB.prepare(
    `SELECT * FROM player_unlocked_universes WHERE player_id = ? AND universe_id = ?`
  ).bind(player.id, universeId).first();

  if (!isUnlocked) {
    return c.json({ error: "Universe not unlocked yet" }, 400);
  }

  // Travel to universe
  await c.env.DB.prepare(
    `UPDATE players SET current_universe = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?`
  ).bind(universeId, userId).run();

  return c.json({ success: true, universe });
});

// Create payment intent for coin purchase
app.post("/api/payment/create-intent", async (c) => {
  const body = await c.req.json();
  const { packageType, amount } = CreatePaymentIntentSchema.parse(body);
  const userId = c.req.header("X-User-ID");

  if (!userId) {
    return c.json({ error: "User ID required" }, 401);
  }

  const coinPackage = COIN_PACKAGES[packageType as keyof typeof COIN_PACKAGES];
  if (!coinPackage) {
    return c.json({ error: "Invalid coin package" }, 400);
  }

  // Check if PayPal is configured
  if (!c.env.PAYPAL_CLIENT_ID || !c.env.PAYPAL_CLIENT_SECRET) {
    return c.json({ 
      error: "Payment processing is not configured. Please contact support.",
      developerNote: "PayPal integration requires PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET to be configured"
    }, 503);
  }

  // Check if credentials are not just empty strings
  if (c.env.PAYPAL_CLIENT_ID.trim() === "" || c.env.PAYPAL_CLIENT_SECRET.trim() === "") {
    return c.json({ 
      error: "PayPal credentials are empty. Please configure your PayPal API keys.",
      developerNote: "PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET must contain valid values"
    }, 503);
  }

  try {
    // Get PayPal access token
    const authResponse = await fetch("https://api-m.paypal.com/v1/oauth2/token", {
      method: "POST",
      headers: {
        "Authorization": `Basic ${btoa(`${c.env.PAYPAL_CLIENT_ID}:${c.env.PAYPAL_CLIENT_SECRET}`)}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });

    const authData = await authResponse.json() as { 
      access_token?: string;
      error?: string;
      error_description?: string;
    };
    
    if (!authResponse.ok || !authData.access_token) {
      console.error("PayPal auth error:", authData);
      
      // Provide detailed error message for debugging
      const errorMessage = authData.error_description || authData.error || "Unknown error";
      return c.json({ 
        error: "Payment authentication failed. Please check your PayPal credentials.",
        details: errorMessage,
        developerNote: "Check that PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET are valid and match your PayPal app"
      }, 500);
    }

    // Create PayPal order
    const orderResponse = await fetch("https://api-m.paypal.com/v2/checkout/orders", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${authData.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [{
          amount: {
            currency_code: "USD",
            value: amount.toFixed(2),
          },
          description: `${coinPackage.name} - ${coinPackage.coins.toLocaleString()} game coins`,
          custom_id: JSON.stringify({ userId, packageType, coins: coinPackage.coins }),
        }],
        application_context: {
          return_url: `${new URL(c.req.url).origin}/payment/success`,
          cancel_url: `${new URL(c.req.url).origin}/?payment=cancelled`,
          brand_name: "Multiverse Clicker",
          user_action: "PAY_NOW",
        },
      }),
    });

    const orderData = await orderResponse.json() as { 
      id?: string; 
      links?: Array<{ rel: string; href: string }>;
      error?: { message?: string };
    };

    if (!orderResponse.ok) {
      console.error("PayPal order error:", orderData);
      return c.json({ error: "Payment processing failed" }, 500);
    }

    // Get approval URL
    const approvalUrl = orderData.links?.find(link => link.rel === "approve")?.href;

    return c.json({ 
      checkoutUrl: approvalUrl,
      orderId: orderData.id 
    });
  } catch (error) {
    console.error("Payment intent creation failed:", error);
    return c.json({ error: "Failed to create payment session" }, 500);
  }
});

// Handle successful payment callback
app.post("/api/payment/webhook", async (c) => {
  try {
    const body = await c.req.text();
    const event = JSON.parse(body);

    // PayPal webhook events
    if (event.event_type === "PAYMENT.CAPTURE.COMPLETED") {
      const resource = event.resource;
      const customId = resource.purchase_units?.[0]?.payments?.captures?.[0]?.custom_id;
      
      if (!customId) {
        return c.json({ received: true });
      }

      const { userId, packageType, coins } = JSON.parse(customId);

      // Add coins to player account
      const player = await c.env.DB.prepare(
        "SELECT * FROM players WHERE user_id = ?"
      ).bind(userId).first();

      if (player) {
        const newCoins = (player.total_coins as number) + coins;
        await c.env.DB.prepare(
          `UPDATE players SET total_coins = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?`
        ).bind(newCoins, userId).run();

        // Log transaction
        await c.env.DB.prepare(
          `INSERT INTO transactions (player_id, transaction_type, amount, package_type, stripe_session_id, created_at)
           VALUES (?, 'coin_purchase', ?, ?, ?, CURRENT_TIMESTAMP)`
        ).bind(player.id, coins, packageType, resource.id).run();
      }
    }

    return c.json({ received: true });
  } catch (error) {
    console.error("Webhook processing failed:", error);
    return c.json({ error: "Webhook processing failed" }, 500);
  }
});

// Payment success page handler
app.get("/payment/success", async (c) => {
  const token = c.req.query("token");
  const payerId = c.req.query("PayerID");
  
  if (!token || !payerId) {
    return c.redirect("/?payment=error");
  }

  try {
    // Get PayPal access token
    if (!c.env.PAYPAL_CLIENT_ID || !c.env.PAYPAL_CLIENT_SECRET) {
      return c.redirect("/?payment=error");
    }

    const authResponse = await fetch("https://api-m.paypal.com/v1/oauth2/token", {
      method: "POST",
      headers: {
        "Authorization": `Basic ${btoa(`${c.env.PAYPAL_CLIENT_ID}:${c.env.PAYPAL_CLIENT_SECRET}`)}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });

    const authData = await authResponse.json() as { access_token?: string };
    
    if (!authData.access_token) {
      return c.redirect("/?payment=error");
    }

    // Capture the order
    const captureResponse = await fetch(`https://api-m.paypal.com/v2/checkout/orders/${token}/capture`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${authData.access_token}`,
        "Content-Type": "application/json",
      },
    });

    const captureData = await captureResponse.json() as { status?: string; purchase_units?: any[] };

    if (captureData.status === "COMPLETED") {
      // Extract custom data
      const customId = captureData.purchase_units?.[0]?.payments?.captures?.[0]?.custom_id;
      
      if (customId) {
        const { userId, packageType, coins } = JSON.parse(customId);

        // Add coins to player account
        const player = await c.env.DB.prepare(
          "SELECT * FROM players WHERE user_id = ?"
        ).bind(userId).first();

        if (player) {
          const newCoins = (player.total_coins as number) + coins;
          await c.env.DB.prepare(
            `UPDATE players SET total_coins = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?`
          ).bind(newCoins, userId).run();

          // Log transaction
          await c.env.DB.prepare(
            `INSERT INTO transactions (player_id, transaction_type, amount, package_type, stripe_session_id, created_at)
             VALUES (?, 'coin_purchase', ?, ?, ?, CURRENT_TIMESTAMP)`
          ).bind(player.id, coins, packageType, token).run();
        }
      }

      return c.redirect("/?payment=success");
    }

    return c.redirect("/?payment=error");
  } catch (error) {
    console.error("Payment capture failed:", error);
    return c.redirect("/?payment=error");
  }
});

// Test endpoint to set preview account stats
app.post("/api/test/set-preview-stats", async (c) => {
  const userId = c.req.header("X-User-ID");

  if (!userId) {
    return c.json({ error: "User ID required" }, 401);
  }

  // Set test stats
  await c.env.DB.prepare(
    `UPDATE players 
     SET total_clicks = 20000000, 
         total_coins = 30000000, 
         total_gems = 10000,
         updated_at = CURRENT_TIMESTAMP 
     WHERE user_id = ?`
  ).bind(userId).run();

  return c.json({ success: true, message: "Preview stats set: 20M clicks, 30M coins, 10K gems" });
});

export default app;
