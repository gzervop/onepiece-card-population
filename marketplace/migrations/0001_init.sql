-- Listings: one photo of one exact printing, offered by a collector.
CREATE TABLE listings (
  id TEXT PRIMARY KEY,
  card_id TEXT NOT NULL,
  photo_key TEXT NOT NULL,
  description TEXT NOT NULL,
  condition TEXT NOT NULL,          -- 'raw' or 'graded'
  grader TEXT,                      -- PSA, BGS, CGC, ...
  grade TEXT,
  price_cents INTEGER,              -- NULL = price on request
  currency TEXT NOT NULL DEFAULT 'EUR',
  seller_name TEXT NOT NULL,
  -- Private: never returned by the public API.
  seller_email TEXT NOT NULL,
  seller_phone TEXT,
  private_comments TEXT,
  admin_notes TEXT,
  ip_hash TEXT,
  confirm_token TEXT,
  reject_reason TEXT,
  -- unverified -> pending -> live -> sold | expired | removed ; pending -> rejected
  status TEXT NOT NULL DEFAULT 'unverified',
  created_at TEXT NOT NULL,
  confirmed_at TEXT,
  approved_at TEXT,
  expires_at TEXT
);
CREATE INDEX listings_card ON listings (card_id, status);
CREATE INDEX listings_status ON listings (status, created_at);
CREATE INDEX listings_email ON listings (seller_email);
CREATE INDEX listings_ip ON listings (ip_hash, created_at);

-- Get Quote requests from buyers (used from phase 2).
CREATE TABLE inquiries (
  id TEXT PRIMARY KEY,
  listing_id TEXT NOT NULL REFERENCES listings (id),
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  buyer_phone TEXT,
  message TEXT NOT NULL,
  offer_cents INTEGER,
  status TEXT NOT NULL DEFAULT 'new',
  admin_notes TEXT,
  ip_hash TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX inquiries_listing ON inquiries (listing_id);
CREATE INDEX inquiries_status ON inquiries (status, created_at);

-- Every admin action: who, what, when.
CREATE TABLE admin_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_email TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT NOT NULL,
  detail TEXT,
  created_at TEXT NOT NULL
);

-- Banned senders, by email or hashed IP.
CREATE TABLE blocked (
  value TEXT PRIMARY KEY,
  reason TEXT,
  created_at TEXT NOT NULL
);
