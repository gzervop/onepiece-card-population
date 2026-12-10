-- "Wanted" requests: a buyer asks for a card that isn't listed (or not in the condition they want).
-- Public after the buyer confirms their email and an admin approves, like listings.
-- Sellers answer with "I have one", stored as an inquiry of kind 'offer'.
PRAGMA defer_foreign_keys = true;

CREATE TABLE wanted (
  id TEXT PRIMARY KEY,
  card_id TEXT NOT NULL,
  condition TEXT NOT NULL,            -- 'any', 'raw' or 'graded'
  grader TEXT,                        -- for 'graded': PSA, BGS, ... or NULL for any company
  min_grade TEXT,                     -- for 'graded': lowest grade wanted, or NULL
  max_price_cents INTEGER,            -- NULL = make me an offer
  currency TEXT NOT NULL DEFAULT 'EUR',
  note TEXT,                          -- public
  buyer_name TEXT NOT NULL,           -- public nickname
  buyer_email TEXT NOT NULL,
  buyer_phone TEXT,
  private_comments TEXT,
  admin_notes TEXT,
  status TEXT NOT NULL DEFAULT 'unverified',  -- unverified, pending, live, found, expired, rejected, removed
  reject_reason TEXT,
  confirm_token TEXT,
  ip_hash TEXT,
  created_at TEXT NOT NULL,
  confirmed_at TEXT,
  approved_at TEXT,
  expires_at TEXT
);
CREATE INDEX wanted_card ON wanted (card_id, status);
CREATE INDEX wanted_status ON wanted (status, created_at);
CREATE UNIQUE INDEX wanted_token ON wanted (confirm_token) WHERE confirm_token IS NOT NULL;

-- Inquiries can now be about a listing (kind 'quote', from a buyer) or a wanted request (kind 'offer', from a seller).
-- buyer_name / buyer_email / buyer_phone hold whoever sent it.
CREATE TABLE inquiries_new (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL DEFAULT 'quote',
  listing_id TEXT REFERENCES listings (id),
  wanted_id TEXT REFERENCES wanted (id),
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  buyer_phone TEXT,
  message TEXT NOT NULL,
  offer_cents INTEGER,
  currency TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  admin_notes TEXT,
  ip_hash TEXT,
  created_at TEXT NOT NULL
);
INSERT INTO inquiries_new (id, kind, listing_id, buyer_name, buyer_email, buyer_phone, message, offer_cents, currency, status, admin_notes, ip_hash, created_at)
  SELECT i.id, 'quote', i.listing_id, i.buyer_name, i.buyer_email, i.buyer_phone, i.message, i.offer_cents, l.currency, i.status, i.admin_notes, i.ip_hash, i.created_at
  FROM inquiries i LEFT JOIN listings l ON l.id = i.listing_id;
-- messages points at inquiries, so it is set aside and rebuilt too: dropping a parent table that still has
-- children fails the foreign key check, even when a renamed copy takes its place.
CREATE TABLE messages_old AS SELECT * FROM messages;
DROP TABLE messages;
DROP TABLE inquiries;
ALTER TABLE inquiries_new RENAME TO inquiries;
CREATE TABLE messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  inquiry_id TEXT NOT NULL REFERENCES inquiries (id),
  to_role TEXT NOT NULL,          -- 'buyer' or 'seller'
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  admin_email TEXT NOT NULL,
  ok INTEGER NOT NULL DEFAULT 1,  -- 0 when the mail service refused it
  created_at TEXT NOT NULL,
  direction TEXT NOT NULL DEFAULT 'out',
  reply_token TEXT
);
INSERT INTO messages (id, inquiry_id, to_role, to_email, subject, body, admin_email, ok, created_at, direction, reply_token)
  SELECT id, inquiry_id, to_role, to_email, subject, body, admin_email, ok, created_at, direction, reply_token FROM messages_old;
DROP TABLE messages_old;
CREATE INDEX messages_inquiry ON messages (inquiry_id, created_at);
CREATE UNIQUE INDEX messages_token ON messages (reply_token) WHERE reply_token IS NOT NULL;
CREATE INDEX inquiries_listing ON inquiries (listing_id);
CREATE INDEX inquiries_wanted ON inquiries (wanted_id);
CREATE INDEX inquiries_status ON inquiries (status, created_at);
