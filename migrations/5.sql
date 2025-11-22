
CREATE TABLE player_unlocked_universes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id INTEGER NOT NULL,
  universe_id INTEGER NOT NULL,
  unlocked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(player_id, universe_id)
);

-- Migrate existing players - they have unlocked universe 0 (Pixel Plains)
INSERT INTO player_unlocked_universes (player_id, universe_id)
SELECT id, 0 FROM players;

-- Also unlock the current universe they're on
INSERT OR IGNORE INTO player_unlocked_universes (player_id, universe_id)
SELECT id, current_universe FROM players WHERE current_universe > 0;
