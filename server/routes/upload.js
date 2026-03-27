const express = require('express');
const router = express.Router();
const multer = require('multer');
const { parseUpload } = require('../services/parseService');
const pool = require('../db/pool');
const { authenticateToken } = require('../middleware/auth');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// POST /api/upload - Upload CSV/XLSX class list
router.post('/', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const rows = parseUpload(req.file);
    const results = { created: 0, duplicates: 0, errors: [], total: rows.length };

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      try {
        // Validate required fields
        if (!row.student_id || !row.first_name || !row.last_name || !row.intake_date) {
          results.errors.push({ row: i + 2, message: 'Missing required fields (Student ID, First Name, Last Name, Intake Date)' });
          continue;
        }

        // Check for duplicate
        const existing = await pool.query('SELECT id FROM students WHERE student_id = $1', [row.student_id]);
        if (existing.rows.length > 0) {
          results.duplicates++;
          continue;
        }

        // Create student
        const studentResult = await pool.query(
          `INSERT INTO students (student_id, first_name, last_name, email, phone, program, campus, intake_date)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
          [row.student_id, row.first_name, row.last_name, row.email || null, row.phone || null, row.program || null, row.campus || null, row.intake_date]
        );

        // Create engagement timeline
        await pool.query(
          'INSERT INTO engagement_timelines (student_id) VALUES ($1)',
          [studentResult.rows[0].id]
        );

        results.created++;
      } catch (err) {
        results.errors.push({ row: i + 2, message: err.message });
      }
    }

    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
