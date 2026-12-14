# Internship Board REST API & Persistent Data (Task 2)

A RESTful API built with **Node.js**, **Express**, and **SQLite** for managing internship records with input validation, pagination, filtering, and standardized JSON responses.

## Passing Checklist Coverage

- **Data Model & Response Format:** Defined in `schema.sql` and `src/db.js`. All responses follow a consistent `{ success, data, meta }` or `{ success, error }` envelope.
- **CRUD Endpoints:** Implemented full `GET` (list & detail), `POST` (create), `PUT` (update), and `DELETE` endpoints in `src/server.js`.
- **Validation & Error Handling:** Input validation in `src/validation.js` returns `400 Bad Request` with field-level details, `404 Not Found` for missing IDs, and `500` for unexpected errors.
- **Portfolio Upgrade Included:** Seed script (`npm run seed`), sample JSON dataset (`data/seed-data.json`), SQL schema (`schema.sql`), and ready-to-run `curl-examples.sh`.

---

## Data Model (`internships` table)

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Unique internship identifier |
| `title` | `TEXT` | `NOT NULL` | Role title (e.g., Frontend Engineering Intern) |
| `company` | `TEXT` | `NOT NULL` | Organization name |
| `domain` | `TEXT` | `NOT NULL` | Category (Engineering, Design, Data Science, Product) |
| `work_type` | `TEXT` | `CHECK IN ('Remote', 'Hybrid', 'On-site')` | Work mode |
| `location` | `TEXT` | `NOT NULL` | City/Country or Remote |
| `stipend` | `TEXT` | `NOT NULL` | Monthly compensation |
| `duration` | `TEXT` | `NOT NULL` | Length of internship |
| `skills` | `TEXT` | `NOT NULL` | JSON-serialized array of required skills |
| `description` | `TEXT` | `NOT NULL` | Role responsibilities |
| `created_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Record creation timestamp |
| `updated_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Record last-updated timestamp |

---

## Setup & Running Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Seed the SQLite database with sample records:**
   ```bash
   npm run seed
   ```

3. **Start the server:**
   ```bash
   npm start
   ```
   The API will run at `http://localhost:3000`.

---

## API Endpoints & Response Format

### 1. List Internships (with Pagination & Filters)
`GET /api/internships?page=1&limit=6&domain=Engineering&work_type=Remote&search=React`

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Frontend Engineering Intern",
      "company": "CloudPulse Technologies",
      "domain": "Engineering",
      "work_type": "Remote",
      "location": "Bengaluru, India",
      "stipend": "₹35,000 / month",
      "duration": "6 Months",
      "skills": ["HTML", "CSS", "JavaScript", "React", "Accessibility"],
      "description": "Build responsive, WCAG-compliant user interfaces..."
    }
  ],
  "meta": {
    "page": 1,
    "limit": 6,
    "total": 8,
    "totalPages": 2,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### 2. Get Internship Details
`GET /api/internships/:id`
- Returns `200 OK` with `{ "success": true, "data": { ... } }` or `404 Not Found`.

### 3. Create Internship
`POST /api/internships`
- Validates all required fields (`title`, `company`, `domain`, `work_type`, `location`, `stipend`, `duration`, `skills` array, `description`).
- Returns `201 Created` with the newly created record, or `400 Bad Request` on validation failure.

### 4. Update Internship
`PUT /api/internships/:id`
- Supports full or partial updates. Returns `200 OK` or `400`/`404`.

### 5. Delete Internship
`DELETE /api/internships/:id`
- Deletes the record from SQLite and returns `200 OK` or `404 Not Found`.

### Error Response Envelope (`400`, `404`, `500`)
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid internship input data",
    "details": [
      { "field": "work_type", "message": "work_type must be one of: Remote, Hybrid, On-site" }
    ]
  }
}
```
