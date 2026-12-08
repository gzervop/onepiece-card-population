-- Emails sent from the control panel about a quote request (to the buyer or the seller).
CREATE TABLE messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  inquiry_id TEXT NOT NULL REFERENCES inquiries (id),
  to_role TEXT NOT NULL,          -- 'buyer' or 'seller'
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  admin_email TEXT NOT NULL,
  ok INTEGER NOT NULL DEFAULT 1,  -- 0 when the mail service refused it
  created_at TEXT NOT NULL
);
CREATE INDEX messages_inquiry ON messages (inquiry_id, created_at);
