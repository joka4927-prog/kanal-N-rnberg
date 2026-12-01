-- Customer inquiries submitted through the website contact form.
-- Personal data is kept only for LEAD_RETENTION_DAYS (deleted by the daily cron).
CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  dedupe_key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL,
  service TEXT NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  page_url TEXT,
  -- Salted SHA-256 of the client IP; the raw IP is never stored.
  ip_hash TEXT,
  user_agent TEXT,
  -- pending | sent | notification_failed
  notification_status TEXT NOT NULL DEFAULT 'pending',
  notification_attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT
);

CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads (created_at);
CREATE INDEX IF NOT EXISTS idx_leads_notification_status ON leads (notification_status);
