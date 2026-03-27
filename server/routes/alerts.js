const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const { authenticateToken } = require('../middleware/auth');

// GET /api/alerts - List at-risk students
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { campus, program, risk_level, resolved, page = 1, limit = 50 } = req.query;
    let query = `SELECT rf.*, s.first_name, s.last_name, s.student_id as sid, s.program, s.campus, s.status, s.email,
                  st.first_name as flagged_by_first, st.last_name as flagged_by_last
                 FROM risk_flags rf
                 JOIN students s ON rf.student_id = s.id
                 LEFT JOIN staff st ON rf.flagged_by = st.id WHERE 1=1`;
    const params = [];
    let paramIndex = 1;

    if (campus) { query += ` AND s.campus = $${paramIndex++}`; params.push(campus); }
    if (program) { query += ` AND s.program = $${paramIndex++}`; params.push(program); }
    if (risk_level) { query += ` AND rf.risk_level = $${paramIndex++}`; params.push(risk_level); }
    if (resolved !== undefined) { query += ` AND rf.resolved = $${paramIndex++}`; params.push(resolved === 'true'); }

    const countQuery = query.replace(/SELECT.*FROM/, 'SELECT COUNT(*) FROM');
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count);

    query += ' ORDER BY rf.created_at DESC';
    query += ` LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));

    const result = await pool.query(query, params);
    res.json({ alerts: result.rows, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/alerts - Flag a student as at-risk
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { student_id, risk_level, reasons, notes } = req.body;

    // Create risk flag
    const flag = await pool.query(
      `INSERT INTO risk_flags (student_id, flagged_by, risk_level, reasons, notes)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [student_id, req.user.id, risk_level, reasons, notes]
    );

    // Update student risk level
    await pool.query(
      'UPDATE students SET risk_level = $1, status = $2, updated_at = NOW() WHERE id = $3',
      [risk_level, 'At-Risk', student_id]
    );

    res.status(201).json(flag.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/alerts/:id/resolve - Resolve a risk flag
router.put('/:id/resolve', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE risk_flags SET resolved = true, resolved_at = NOW(), resolved_by = $1 WHERE id = $2 RETURNING *',
      [req.user.id, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Alert not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
