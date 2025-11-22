
CREATE TABLE players (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL UNIQUE,
  username TEXT NOT NULL,
  total_clicks INTEGER DEFAULT 0,
  total_coins INTEGER DEFAULT 0,
  total_gems INTEGER DEFAULT 0,
  current_universe INTEGER DEFAULT 0,
  click_power INTEGER DEFAULT 1,
  auto_coins_per_sec INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE player_upgrades (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id INTEGER NOT NULL,
  upgrade_type TEXT NOT NULL,
  level INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE player_boosters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id INTEGER NOT NULL,
  booster_type TEXT NOT NULL,
  expires_at DATETIME NOT NULL,
  multiplier INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_players_user_id ON players(user_id);
CREATE INDEX idx_player_upgrades_player_id ON player_upgrades(player_id);
CREATE INDEX idx_player_boosters_player_id ON player_boosters(player_id);
