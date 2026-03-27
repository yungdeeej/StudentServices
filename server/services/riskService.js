const pool = require('../db/pool');

async function autoFlagAtRiskStudents() {
  try {
    // Flag students with no outreach in 14+ days
    const missingOutreach = await pool.query(`
      SELECT s.id, s.student_id, s.first_name, s.last_name
      FROM students s
      WHERE s.status = 'Active'
        AND s.risk_level = 'low'
        AND NOT EXISTS (
          SELECT 1 FROM outreach_logs ol
          WHERE ol.student_id = s.id
          AND ol.created_at >= NOW() - INTERVAL '14 days'
        )
        AND s.intake_date <= NOW() - INTERVAL '14 days'
    `);

    for (const student of missingOutreach.rows) {
      // Check if already flagged recently
      const existing = await pool.query(
        "SELECT id FROM risk_flags WHERE student_id = $1 AND resolved = false AND reasons @> ARRAY['Missing outreach (14+ days)']",
        [student.id]
      );

      if (existing.rows.length === 0) {
        await pool.query(
          `INSERT INTO risk_flags (student_id, risk_level, reasons, notes)
           VALUES ($1, 'medium', ARRAY['Missing outreach (14+ days)'], 'Auto-flagged by system')`,
          [student.id]
        );
        await pool.query(
          "UPDATE students SET risk_level = 'medium', updated_at = NOW() WHERE id = $1 AND risk_level = 'low'",
          [student.id]
        );
      }
    }

    return missingOutreach.rows.length;
  } catch (err) {
    console.error('[RISK] Auto-flag error:', err.message);
    return 0;
  }
}

module.exports = { autoFlagAtRiskStudents };
