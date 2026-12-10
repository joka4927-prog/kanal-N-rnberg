-- Phone-link clicks on the website, counted per day (Europe/Berlin), page path and placement.
-- Aggregated at write time: no IP address, no user agent, no timestamp finer than the day, no identifier.
-- Rows older than CALL_CLICK_RETENTION_DAYS are deleted by the daily cron.
CREATE TABLE IF NOT EXISTS call_clicks_daily (
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  placement TEXT NOT NULL,
  clicks INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, path, placement)
);
