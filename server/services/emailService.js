const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const pool = require('../db/pool');

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function replaceMergeTags(template, data) {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) => data[key] || match);
}

async function getSettings() {
  const result = await pool.query('SELECT key, value FROM settings');
  return result.rows.reduce((acc, r) => ({ ...acc, [r.key]: r.value }), {});
}

async function sendEmail(student, emailType) {
  try {
    const settings = await getSettings();
    const templatePath = path.join(__dirname, '../templates', getTemplateFile(emailType));

    if (!fs.existsSync(templatePath)) {
      console.error(`Template not found: ${templatePath}`);
      return false;
    }

    const template = fs.readFileSync(templatePath, 'utf-8');
    const data = {
      first_name: student.first_name,
      last_name: student.last_name,
      campus: student.campus || 'MCG',
      program: student.program || '',
      student_id: student.student_id,
      moodle_link: settings.moodle_link || '#',
      web_form_link: settings.web_form_link || '#',
      booking_link: settings.booking_link || '#',
      support_link: settings.support_link || '#',
      academic_support_link: settings.academic_support_link || '#',
      external_resources_link: settings.external_resources_link || '#',
      today: new Date().toLocaleDateString('en-CA', { timeZone: 'America/Edmonton' }),
      X: getMonthNumber(emailType),
    };

    const html = replaceMergeTags(template, data);
    const subject = replaceMergeTags(getSubject(emailType), data);

    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"${process.env.SENDER_NAME}" <${process.env.SENDER_EMAIL}>`,
      to: student.email,
      subject,
      html,
    });

    // Log the email
    await pool.query(
      'INSERT INTO email_log (student_id, email_type, subject, recipient_email, status) VALUES ($1, $2, $3, $4, $5)',
      [student.id, emailType, subject, student.email, 'sent']
    );

    return true;
  } catch (err) {
    console.error(`Failed to send ${emailType} to ${student.email}:`, err.message);
    await pool.query(
      'INSERT INTO email_log (student_id, email_type, subject, recipient_email, status, error_message) VALUES ($1, $2, $3, $4, $5, $6)',
      [student.id, emailType, getSubject(emailType), student.email, 'failed', err.message]
    );
    return false;
  }
}

function getTemplateFile(type) {
  const map = {
    WELCOME: 'welcome.html',
    WEEK_1: 'week1.html',
    MONTH_1_STAY: 'month1_stay.html',
    MONTH_1_NEWSLETTER: 'newsletter.html',
    MONTH_2_NEWSLETTER: 'newsletter.html',
    MONTH_3_NEWSLETTER: 'newsletter.html',
    AT_RISK_ALERT: 'alert_internal.html',
  };
  return map[type] || 'welcome.html';
}

function getSubject(type) {
  const map = {
    WELCOME: 'Welcome to MCG, {{first_name}}! Your Student Services Team is Here',
    WEEK_1: 'One Week In — Here\'s What\'s Available to You, {{first_name}}',
    MONTH_1_STAY: 'One Month Down, {{first_name}} — You\'re Doing It',
    MONTH_1_NEWSLETTER: 'MCG Student Success | Month 1 Newsletter — {{program}} Cohort',
    MONTH_2_NEWSLETTER: 'MCG Student Success | Month 2 Newsletter — {{program}} Cohort',
    MONTH_3_NEWSLETTER: 'MCG Student Success | Month 3 Newsletter — {{program}} Cohort',
    AT_RISK_ALERT: 'At-Risk Alert: {{first_name}} {{last_name}} — {{program}} | {{campus}}',
  };
  return map[type] || 'MCG Student Services';
}

function getMonthNumber(type) {
  if (type === 'MONTH_1_NEWSLETTER') return '1';
  if (type === 'MONTH_2_NEWSLETTER') return '2';
  if (type === 'MONTH_3_NEWSLETTER') return '3';
  return '';
}

module.exports = { sendEmail, replaceMergeTags, getSettings };
