-- Buyer–seller chat, opened from the control panel with "Mark as valid seller" on a quote request or offer.
-- Each side gets its own secret link (/chat?t=...), so we know who wrote what. OPGrails can read and write too.
CREATE TABLE chats (
  id TEXT PRIMARY KEY,
  inquiry_id TEXT NOT NULL UNIQUE REFERENCES inquiries (id),
  buyer_token TEXT NOT NULL UNIQUE,
  seller_token TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'open',      -- open, closed
  verified_by TEXT NOT NULL,                -- admin email that marked the seller valid
  created_at TEXT NOT NULL,
  closed_at TEXT,
  last_message_at TEXT,
  -- Email alerts about new messages, at most one per side every 30 minutes.
  buyer_notified_at TEXT,
  seller_notified_at TEXT,
  admin_notified_at TEXT,
  buyer_seen_at TEXT,
  seller_seen_at TEXT
);

CREATE TABLE chat_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chat_id TEXT NOT NULL REFERENCES chats (id),
  author TEXT NOT NULL,                     -- buyer, seller, opgrails
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX chat_messages_chat ON chat_messages (chat_id, id);
