const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const { authenticateToken } = require('../middleware/auth');

// GET /api/students - List all students with filters
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { campus, program, status, risk_level, intake_month, search, page = 1, limit = 50 } = req.query;
    let query = 'SELECT * FROM students WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (campus) { query += ` AND campus = $${paramIndex++}`; params.push(campus); }
    if (program) { query += ` AND program = $${paramIndex++}`; params.push(program); }
    if (status) { query += ` AND status = $${paramIndex++}`; params.push(status); }
    if (risk_level) { query += ` AND risk_level = $${paramIndex++}`; params.push(risk_level); }
    if (intake_month) {
      query += ` AND TO_CHAR(intake_date, 'YYYY-MM') = $${paramIndex++}`;
      params.push(intake_month);
    }
    if (search) {
      query += ` AND (LOWER(first_name) LIKE $${paramIndex} OR LOWER(last_name) LIKE $${paramIndex} OR LOWER(student_id) LIKE $${paramIndex} OR LOWER(email) LIKE $${paramIndex})`;
      params.push(`%${search.toLowerCase()}%`);
      paramIndex++;
    }

    // Count total
    const countResult = await pool.query(query.replace('SELECT *', 'SELECT COUNT(*)'), params);
    const total = parseInt(countResult.rows[0].count);

    query += ' ORDER BY created_at DESC';
    query += ` LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));

    const result = await pool.query(query, params);
    res.json({ students: result.rows, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/students/filters - Get unique filter values
router.get('/filters', authenticateToken, async (req, res) => {
  try {
    const [campuses, programs, intakeMonths] = await Promise.all([
      pool.query('SELECT DISTINCT campus FROM students WHERE campus IS NOT NULL ORDER BY campus'),
      pool.query('SELECT DISTINCT program FROM students WHERE program IS NOT NULL ORDER BY program'),
      pool.query("SELECT DISTINCT TO_CHAR(intake_date, 'YYYY-MM') as month FROM students ORDER BY month DESC")
    ]);
    res.json({
      campuses: campuses.rows.map(r => r.campus),
      programs: programs.rows.map(r => r.program),
      intakeMonths: intakeMonths.rows.map(r => r.month)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/students/:id - Get single student with all related data
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const [student, timeline, riskFlags, outreach, notes] = await Promise.all([
      pool.query('SELECT * FROM students WHERE id = $1', [id]),
      pool.query('SELECT * FROM engagement_timelines WHERE student_id = $1', [id]),
      pool.query('SELECT rf.*, s.first_name as flagged_by_name, s.last_name as flagged_by_last FROM risk_flags rf LEFT JOIN staff s ON rf.flagged_by = s.id WHERE rf.student_id = $1 ORDER BY rf.created_at DESC', [id]),
      pool.query('SELECT ol.*, s.first_name as staff_first, s.last_name as staff_last FROM outreach_logs ol LEFT JOIN staff s ON ol.staff_id = s.id WHERE ol.student_id = $1 ORDER BY ol.created_at DESC', [id]),
      pool.query('SELECT sn.*, s.first_name as staff_first, s.last_name as staff_last FROM student_notes sn LEFT JOIN staff s ON sn.staff_id = s.id WHERE sn.student_id = $1 ORDER BY sn.created_at DESC', [id])
    ]);

    if (student.rows.length === 0) return res.status(404).json({ error: 'Student not found' });

    res.json({
      ...student.rows[0],
      timeline: timeline.rows[0] || null,
      riskFlags: riskFlags.rows,
      outreach: outreach.rows,
      notes: notes.rows
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/students/:id - Update student
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, risk_level, email, phone, program, campus } = req.body;
    const result = await pool.query(
      `UPDATE students SET status = COALESCE($1, status), risk_level = COALESCE($2, risk_level),
       email = COALESCE($3, email), phone = COALESCE($4, phone), program = COALESCE($5, program),
       campus = COALESCE($6, campus), updated_at = NOW() WHERE id = $7 RETURNING *`,
      [status, risk_level, email, phone, program, campus, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Student not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/students/:id/notes - Add a note
router.post('/:id/notes', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const result = await pool.query(
      'INSERT INTO student_notes (student_id, staff_id, content) VALUES ($1, $2, $3) RETURNING *',
      [id, req.user.id, content]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
