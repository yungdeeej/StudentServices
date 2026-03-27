const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const bcrypt = require('bcryptjs');
const { authenticateToken, requireRole } = require('../middleware/auth');

// GET /api/settings - Get all settings
router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT key, value FROM settings');
    const settings = result.rows.reduce((acc, r) => ({ ...acc, [r.key]: r.value }), {});
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/settings - Update settings
router.put('/', authenticateToken, requireRole('admin', 'coordinator'), async (req, res) => {
  try {
    const entries = Object.entries(req.body);
    for (const [key, value] of entries) {
      await pool.query(
        'INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = $2, updated_at = NOW()',
        [key, value]
      );
    }
    res.json({ message: 'Settings updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/settings/staff - List staff
router.get('/staff', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query('SELECT id, email, first_name, last_name, role, campus, is_active, created_at FROM staff ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/settings/staff - Add staff member
router.post('/staff', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { email, password, first_name, last_name, role, campus } = req.body;
    const password_hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO staff (email, password_hash, first_name, last_name, role, campus) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, email, first_name, last_name, role, campus',
      [email, password_hash, first_name, last_name, role || 'staff', campus]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Email already exists' });
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
