-- Orders, customer accounts, reminders. Safe to run more than once.
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL UNIQUE,
  user_id TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  lang TEXT NOT NULL DEFAULT 'ka',
  name TEXT, phone TEXT, mode TEXT NOT NULL, address TEXT, recipient TEXT,
  date TEXT NOT NULL, time TEXT NOT NULL,
  items TEXT NOT NULL, extras TEXT NOT NULL DEFAULT '[]',
  fee REAL NOT NULL DEFAULT 0, total REAL NOT NULL,
  card TEXT, note TEXT, admin_note TEXT,
  history TEXT NOT NULL DEFAULT '[]',
  scrub INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS orders_status ON orders (status, date);
CREATE INDEX IF NOT EXISTS orders_user ON orders (user_id);
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  google_sub TEXT UNIQUE,
  name TEXT, phone TEXT,
  lang TEXT NOT NULL DEFAULT 'ka',
  favs TEXT NOT NULL DEFAULT '[]',
  reminders_ok_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS user_sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS user_sessions_user ON user_sessions (user_id);
CREATE TABLE IF NOT EXISTS login_codes (email TEXT PRIMARY KEY, code_hash TEXT NOT NULL, expires_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS addresses (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, label TEXT, address TEXT NOT NULL, phone TEXT);
CREATE INDEX IF NOT EXISTS addresses_user ON addresses (user_id);
CREATE TABLE IF NOT EXISTS reminders (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, title TEXT NOT NULL, month INTEGER NOT NULL, day INTEGER NOT NULL, days_before INTEGER NOT NULL DEFAULT 3, sent_for TEXT);
CREATE INDEX IF NOT EXISTS reminders_user ON reminders (user_id);
CREATE TABLE IF NOT EXISTS rate_limits (key TEXT PRIMARY KEY, n INTEGER NOT NULL, reset_at INTEGER NOT NULL);
