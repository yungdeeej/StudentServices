const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const { authenticateToken } = require('../middleware/auth');

// GET /api/dashboard/stats
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const { campus, program, intake_month } = req.query;
    let whereClause = ' WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (campus) { whereClause += ` AND campus = $${paramIndex++}`; params.push(campus); }
    if (program) { whereClause += ` AND program = $${paramIndex++}`; params.push(program); }
    if (intake_month) { whereClause += ` AND TO_CHAR(intake_date, 'YYYY-MM') = $${paramIndex++}`; params.push(intake_month); }

    const [totalActive, atRiskCounts, retentionRate, emailsSent, pendingFollowUps, missingOutreach, statusBreakdown] = await Promise.all([
      pool.query(`SELECT COUNT(*) FROM students ${whereClause} AND status = 'Active'`, params),
      pool.query(`SELECT risk_level, COUNT(*) FROM students ${whereClause} AND risk_level != 'low' GROUP BY risk_level`, params),
      pool.query(`SELECT
        COUNT(CASE WHEN status IN ('Active', 'Graduated') AND intake_date <= NOW() - INTERVAL '90 days' THEN 1 END) as retained,
        COUNT(CASE WHEN intake_date <= NOW() - INTERVAL '90 days' THEN 1 END) as total_past_90
        FROM students ${whereClause}`, params),
      pool.query(`SELECT COUNT(*) FROM email_log WHERE sent_at >= DATE_TRUNC('month', NOW())`),
      pool.query(`SELECT COUNT(*) FROM outreach_logs WHERE follow_up_required = true AND (follow_up_date IS NULL OR follow_up_date <= NOW())`),
      pool.query(`SELECT COUNT(DISTINCT s.id) FROM students s ${whereClause} AND s.status = 'Active' AND NOT EXISTS (SELECT 1 FROM outreach_logs ol WHERE ol.student_id = s.id AND ol.created_at >= NOW() - INTERVAL '14 days')`, params),
      pool.query(`SELECT status, COUNT(*) FROM students ${whereClause} GROUP BY status`, params)
    ]);

    const retained = parseInt(retentionRate.rows[0]?.retained || 0);
    const totalPast90 = parseInt(retentionRate.rows[0]?.total_past_90 || 0);

    res.json({
      totalActive: parseInt(totalActive.rows[0].count),
      retentionRate: totalPast90 > 0 ? Math.round((retained / totalPast90) * 100) : null,
      atRiskCounts: atRiskCounts.rows.reduce((acc, r) => ({ ...acc, [r.risk_level]: parseInt(r.count) }), {}),
      emailsSentThisMonth: parseInt(emailsSent.rows[0].count),
      pendingFollowUps: parseInt(pendingFollowUps.rows[0].count),
      missingOutreach: parseInt(missingOutreach.rows[0].count),
      statusBreakdown: statusBreakdown.rows.reduce((acc, r) => ({ ...acc, [r.status]: parseInt(r.count) }), {})
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
