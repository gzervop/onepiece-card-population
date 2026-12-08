-- Replies from buyers and sellers through the private link in panel emails.
-- direction: 'out' = we sent it, 'in' = they replied. reply_token: the secret in the "Reply here" link of an 'out' email.
ALTER TABLE messages ADD COLUMN direction TEXT NOT NULL DEFAULT 'out';
ALTER TABLE messages ADD COLUMN reply_token TEXT;
CREATE UNIQUE INDEX messages_token ON messages (reply_token) WHERE reply_token IS NOT NULL;
