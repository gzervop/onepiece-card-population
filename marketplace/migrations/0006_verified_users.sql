-- Verified users, by email: set from the control panel (Live listings, Wanted, quote requests, Users page,
-- or "Mark as valid seller"). A verified email skips the confirmation email and shows a "Verified" badge.
CREATE TABLE verified_users (
  email TEXT PRIMARY KEY,
  verified_by TEXT NOT NULL,
  verified_at TEXT NOT NULL,
  note TEXT
);
