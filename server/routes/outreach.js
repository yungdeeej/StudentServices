const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const { authenticateToken } = require('../middleware/auth');

// GET /api/outreach - Global outreach log
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { student_id, staff_id, outreach_type, follow_up, page = 1, limit = 50 } = req.query;
    let query = `SELECT ol.*, s.first_name as student_first, s.last_name as student_last, s.student_id as sid,
                  st.first_name as staff_first, st.last_name as staff_last
                 FROM outreach_logs ol
                 LEFT JOIN students s ON ol.student_id = s.id
                 LEFT JOIN staff st ON ol.staff_id = st.id WHERE 1=1`;
    const params = [];
    let paramIndex = 1;

    if (student_id) { query += ` AND ol.student_id = $${paramIndex++}`; params.push(student_id); }
    if (staff_id) { query += ` AND ol.staff_id = $${paramIndex++}`; params.push(staff_id); }
    if (outreach_type) { query += ` AND ol.outreach_type = $${paramIndex++}`; params.push(outreach_type); }
    if (follow_up === 'true') { query += ' AND ol.follow_up_required = true'; }

    const countQuery = query.replace(/SELECT.*FROM/, 'SELECT COUNT(*) FROM');
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count);

    query += ' ORDER BY ol.created_at DESC';
    query += ` LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));

    const result = await pool.query(query, params);
    res.json({ logs: result.rows, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/outreach - Log new outreach
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { student_id, outreach_type, notes, outcome, follow_up_required, follow_up_date } = req.body;
    const result = await pool.query(
      `INSERT INTO outreach_logs (student_id, staff_id, outreach_type, notes, outcome, follow_up_required, follow_up_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [student_id, req.user.id, outreach_type, notes, outcome, follow_up_required || false, follow_up_date || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
