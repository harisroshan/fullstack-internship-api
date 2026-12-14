const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

let dbInstance = null;

async function getDb() {
  if (dbInstance) {
    return dbInstance;
  }

  const dbPath = path.join(__dirname, '..', 'internships.sqlite');
  dbInstance = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  await dbInstance.exec(`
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
    )
  `);

  return dbInstance;
}

module.exports = { getDb };
