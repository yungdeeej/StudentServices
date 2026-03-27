const cron = require('node-cron');
const pool = require('../db/pool');
const { sendEmail } = require('./emailService');

function getDaysSince(intakeDate) {
  const now = new Date();
  const intake = new Date(intakeDate);
  const diffTime = now.getTime() - intake.getTime();
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

function startCronJobs() {
  // Run every day at 8:00 AM Mountain Time
  cron.schedule('0 8 * * *', async () => {
    console.log('[CRON] Running daily email check...');
    try {
      const studentsResult = await pool.query(
        "SELECT s.*, et.id as timeline_id, et.welcome_email_sent, et.week1_email_sent, et.month1_stay_email_sent, et.month1_newsletter_sent, et.month2_newsletter_sent, et.month3_newsletter_sent FROM students s JOIN engagement_timelines et ON et.student_id = s.id WHERE s.status = 'Active' AND s.email IS NOT NULL"
      );

      for (const student of studentsResult.rows) {
        const days = getDaysSince(student.intake_date);

        if (days >= 0 && !student.welcome_email_sent) {
          const sent = await sendEmail(student, 'WELCOME');
          if (sent) await pool.query('UPDATE engagement_timelines SET welcome_email_sent = true, welcome_email_sent_at = NOW() WHERE id = $1', [student.timeline_id]);
        }

        if (days >= 7 && !student.week1_email_sent) {
          const sent = await sendEmail(student, 'WEEK_1');
          if (sent) await pool.query('UPDATE engagement_timelines SET week1_email_sent = true, week1_email_sent_at = NOW() WHERE id = $1', [student.timeline_id]);
        }

        if (days >= 30 && !student.month1_stay_email_sent) {
          const sent = await sendEmail(student, 'MONTH_1_STAY');
          if (sent) await pool.query('UPDATE engagement_timelines SET month1_stay_email_sent = true, month1_stay_email_sent_at = NOW() WHERE id = $1', [student.timeline_id]);
        }

        if (days >= 30 && !student.month1_newsletter_sent) {
          const sent = await sendEmail(student, 'MONTH_1_NEWSLETTER');
          if (sent) await pool.query('UPDATE engagement_timelines SET month1_newsletter_sent = true, month1_newsletter_sent_at = NOW() WHERE id = $1', [student.timeline_id]);
        }

        if (days >= 60 && !student.month2_newsletter_sent) {
          const sent = await sendEmail(student, 'MONTH_2_NEWSLETTER');
          if (sent) await pool.query('UPDATE engagement_timelines SET month2_newsletter_sent = true, month2_newsletter_sent_at = NOW() WHERE id = $1', [student.timeline_id]);
        }

        if (days >= 90 && !student.month3_newsletter_sent) {
          const sent = await sendEmail(student, 'MONTH_3_NEWSLETTER');
          if (sent) await pool.query('UPDATE engagement_timelines SET month3_newsletter_sent = true, month3_newsletter_sent_at = NOW() WHERE id = $1', [student.timeline_id]);
        }
      }

      console.log(`[CRON] Processed ${studentsResult.rows.length} students.`);
    } catch (err) {
      console.error('[CRON] Error:', err.message);
    }
  }, { timezone: 'America/Edmonton' });

  console.log('[CRON] Daily email job scheduled for 8:00 AM MT');
}

module.exports = { startCronJobs };
