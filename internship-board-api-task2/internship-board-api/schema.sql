-- SQLite-compatible schema for Internship Board API
CREATE TABLE IF NOT EXISTS internships (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  domain TEXT NOT NULL,
  work_type TEXT NOT NULL CHECK(work_type IN ('Remote', 'Hybrid', 'On-site')),
  location TEXT NOT NULL,
  stipend TEXT NOT NULL,
  duration TEXT NOT NULL,
  skills TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
