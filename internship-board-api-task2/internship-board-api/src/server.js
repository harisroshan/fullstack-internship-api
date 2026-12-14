const express = require('express');
const cors = require('cors');
const { getDb } = require('./db');
const { validateInternshipInput } = require('./validation');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

function formatInternship(row) {
  let parsedSkills = [];
  try {
    parsedSkills = JSON.parse(row.skills);
  } catch {
    parsedSkills = row.skills ? row.skills.split(',').map(s => s.trim()) : [];
  }

  return {
    id: row.id,
    title: row.title,
    company: row.company,
    domain: row.domain,
    work_type: row.work_type,
    location: row.location,
    stipend: row.stipend,
    duration: row.duration,
    skills: parsedSkills,
    description: row.description,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Internship Board API is running'
  });
});

// 1. LIST endpoint with pagination and filtering
app.get('/api/internships', async (req, res, next) => {
  try {
    const db = await getDb();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 6));
    const offset = (page - 1) * limit;

    const { search, domain, work_type } = req.query;
    const conditions = [];
    const params = [];

    if (domain && domain !== 'all') {
      conditions.push('LOWER(domain) = LOWER(?)');
      params.push(domain.trim());
    }

    if (work_type && work_type !== 'all') {
      conditions.push('LOWER(work_type) = LOWER(?)');
      params.push(work_type.trim());
    }

    if (search && search.trim() !== '') {
      const term = `%${search.trim().toLowerCase()}%`;
      conditions.push('(LOWER(title) LIKE ? OR LOWER(company) LIKE ? OR LOWER(skills) LIKE ? OR LOWER(location) LIKE ?)');
      params.push(term, term, term, term);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRow = await db.get(
      `SELECT COUNT(*) as total FROM internships ${whereClause}`,
      params
    );
    const total = countRow.total;
    const totalPages = Math.ceil(total / limit) || 1;

    const rows = await db.all(
      `SELECT * FROM internships ${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.status(200).json({
      success: true,
      data: rows.map(formatInternship),
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    });
  } catch (err) {
    next(err);
  }
});

// 2. DETAIL endpoint
app.get('/api/internships/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_ID', message: 'Internship ID must be a valid integer' }
      });
    }

    const db = await getDb();
    const row = await db.get('SELECT * FROM internships WHERE id = ?', [id]);

    if (!row) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: `Internship with ID ${id} was not found` }
      });
    }

    res.status(200).json({
      success: true,
      data: formatInternship(row)
    });
  } catch (err) {
    next(err);
  }
});

// 3. CREATE endpoint
app.post('/api/internships', async (req, res, next) => {
  try {
    const errors = validateInternshipInput(req.body, false);
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid internship input data',
          details: errors
        }
      });
    }

    const { title, company, domain, work_type, location, stipend, duration, skills, description } = req.body;
    const db = await getDb();

    const result = await db.run(
      `INSERT INTO internships (title, company, domain, work_type, location, stipend, duration, skills, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        company.trim(),
        domain.trim(),
        work_type,
        location.trim(),
        stipend.trim(),
        duration.trim(),
        JSON.stringify(skills.map(s => s.trim())),
        description.trim()
      ]
    );

    const created = await db.get('SELECT * FROM internships WHERE id = ?', [result.lastID]);

    res.status(201).json({
      success: true,
      data: formatInternship(created)
    });
  } catch (err) {
    next(err);
  }
});

// 4. UPDATE endpoint (supports full or partial updates)
app.put('/api/internships/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_ID', message: 'Internship ID must be a valid integer' }
      });
    }

    const db = await getDb();
    const existing = await db.get('SELECT * FROM internships WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: `Internship with ID ${id} was not found` }
      });
    }

    const errors = validateInternshipInput(req.body, true);
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid internship update data',
          details: errors
        }
      });
    }

    const updatedData = {
      title: req.body.title !== undefined ? req.body.title.trim() : existing.title,
      company: req.body.company !== undefined ? req.body.company.trim() : existing.company,
      domain: req.body.domain !== undefined ? req.body.domain.trim() : existing.domain,
      work_type: req.body.work_type !== undefined ? req.body.work_type : existing.work_type,
      location: req.body.location !== undefined ? req.body.location.trim() : existing.location,
      stipend: req.body.stipend !== undefined ? req.body.stipend.trim() : existing.stipend,
      duration: req.body.duration !== undefined ? req.body.duration.trim() : existing.duration,
      skills: req.body.skills !== undefined ? JSON.stringify(req.body.skills.map(s => s.trim())) : existing.skills,
      description: req.body.description !== undefined ? req.body.description.trim() : existing.description
    };

    await db.run(
      `UPDATE internships
       SET title = ?, company = ?, domain = ?, work_type = ?, location = ?, stipend = ?, duration = ?, skills = ?, description = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        updatedData.title,
        updatedData.company,
        updatedData.domain,
        updatedData.work_type,
        updatedData.location,
        updatedData.stipend,
        updatedData.duration,
        updatedData.skills,
        updatedData.description,
        id
      ]
    );

    const updatedRow = await db.get('SELECT * FROM internships WHERE id = ?', [id]);

    res.status(200).json({
      success: true,
      data: formatInternship(updatedRow)
    });
  } catch (err) {
    next(err);
  }
});

// 5. DELETE endpoint
app.delete('/api/internships/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_ID', message: 'Internship ID must be a valid integer' }
      });
    }

    const db = await getDb();
    const existing = await db.get('SELECT * FROM internships WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: `Internship with ID ${id} was not found` }
      });
    }

    await db.run('DELETE FROM internships WHERE id = ?', [id]);

    res.status(200).json({
      success: true,
      message: `Internship with ID ${id} deleted successfully`
    });
  } catch (err) {
    next(err);
  }
});

// 404 Route handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `Endpoint ${req.method} ${req.originalUrl} does not exist`
    }
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: { code: 'INVALID_JSON', message: 'Malformed JSON in request body' }
    });
  }
  res.status(500).json({
    success: false,
    error: { code: 'INTERNAL_SERVER_ERROR', message: 'An unexpected server error occurred' }
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
