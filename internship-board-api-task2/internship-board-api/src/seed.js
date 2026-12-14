const fs = require('fs');
const path = require('path');
const { getDb } = require('./db');

async function seedDatabase() {
  try {
    const db = await getDb();
    const seedFile = path.join(__dirname, '..', 'data', 'seed-data.json');
    const records = JSON.parse(fs.readFileSync(seedFile, 'utf-8'));

    await db.run('DELETE FROM internships');
    await db.run("DELETE FROM sqlite_sequence WHERE name='internships'");

    for (const item of records) {
      await db.run(
        `INSERT INTO internships (title, company, domain, work_type, location, stipend, duration, skills, description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.title,
          item.company,
          item.domain,
          item.work_type,
          item.location,
          item.stipend,
          item.duration,
          JSON.stringify(item.skills),
          item.description
        ]
      );
    }

    console.log(`Successfully seeded ${records.length} internship records into SQLite.`);
    process.exit(0);
  } catch (err) {
    console.error('Error seeding database:', err);
    process.exit(1);
  }
}

seedDatabase();
