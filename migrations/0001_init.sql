-- 明細（MFのCSVから取り込む）
CREATE TABLE transactions (
  id TEXT PRIMARY KEY,            -- MFの明細ID
  date TEXT NOT NULL,             -- YYYY-MM-DD（支払った日）
  content TEXT NOT NULL,
  amount INTEGER NOT NULL,        -- 支出はマイナス、収入はプラス
  institution TEXT NOT NULL,
  large_category TEXT NOT NULL,
  middle_category TEXT NOT NULL,
  memo TEXT NOT NULL DEFAULT '',
  is_target INTEGER NOT NULL,     -- 計算対象なら1
  is_transfer INTEGER NOT NULL,   -- 振替なら1
  row TEXT NOT NULL,              -- 家計管理表の行（自炊・外食など）
  source TEXT NOT NULL DEFAULT 'mf-csv',
  imported_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_transactions_date ON transactions(date);

-- 毎月の予算（表の行ごと）
CREATE TABLE budgets (
  row TEXT PRIMARY KEY,
  amount INTEGER NOT NULL CHECK (amount >= 0),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 取り込みの記録
CREATE TABLE imports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source TEXT NOT NULL,
  file_name TEXT NOT NULL,
  row_count INTEGER NOT NULL,
  date_from TEXT,
  date_to TEXT,
  imported_at TEXT NOT NULL DEFAULT (datetime('now'))
);
