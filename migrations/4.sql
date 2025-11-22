
CREATE TABLE transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id INTEGER NOT NULL,
  transaction_type TEXT NOT NULL,
  amount INTEGER NOT NULL,
  package_type TEXT,
  stripe_session_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_transactions_player_id ON transactions(player_id);
CREATE INDEX idx_transactions_stripe_session ON transactions(stripe_session_id);
