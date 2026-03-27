-- MCG Student Services Hub - Database Schema
-- All dates/times in Mountain Time (America/Edmonton)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Staff / Users table
CREATE TABLE IF NOT EXISTS staff (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role VARCHAR(50) DEFAULT 'staff' CHECK (role IN ('admin', 'coordinator', 'staff')),
  campus VARCHAR(100),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Students table
CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id VARCHAR(50) UNIQUE NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  program VARCHAR(200),
  campus VARCHAR(100),
  intake_date DATE NOT NULL,
  status VARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Active', 'At-Risk', 'Withdrawn', 'Graduated', 'On Leave', 'Dismissed')),
  risk_level VARCHAR(20) DEFAULT 'low' CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Engagement Timelines
CREATE TABLE IF NOT EXISTS engagement_timelines (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  orientation_complete BOOLEAN DEFAULT false,
  welcome_email_sent BOOLEAN DEFAULT false,
  welcome_email_sent_at TIMESTAMPTZ,
  week1_email_sent BOOLEAN DEFAULT false,
  week1_email_sent_at TIMESTAMPTZ,
  month1_stay_email_sent BOOLEAN DEFAULT false,
  month1_stay_email_sent_at TIMESTAMPTZ,
  month1_newsletter_sent BOOLEAN DEFAULT false,
  month1_newsletter_sent_at TIMESTAMPTZ,
  month2_newsletter_sent BOOLEAN DEFAULT false,
  month2_newsletter_sent_at TIMESTAMPTZ,
  month3_newsletter_sent BOOLEAN DEFAULT false,
  month3_newsletter_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Early Alert / Risk Flags
CREATE TABLE IF NOT EXISTS risk_flags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  flagged_by UUID REFERENCES staff(id),
  risk_level VARCHAR(20) NOT NULL CHECK (risk_level IN ('medium', 'high', 'critical')),
  reasons TEXT[] NOT NULL,
  notes TEXT,
  resolved BOOLEAN DEFAULT false,
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES staff(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Outreach Activity Log
CREATE TABLE IF NOT EXISTS outreach_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  staff_id UUID REFERENCES staff(id),
  outreach_type VARCHAR(50) NOT NULL CHECK (outreach_type IN ('Call', 'Voicemail', 'SMS', 'Email', 'In-Person', 'Form Submission')),
  notes TEXT,
  outcome TEXT,
  follow_up_required BOOLEAN DEFAULT false,
  follow_up_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Student Notes
CREATE TABLE IF NOT EXISTS student_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  staff_id UUID REFERENCES staff(id),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Settings (key-value store for config)
CREATE TABLE IF NOT EXISTS settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key VARCHAR(255) UNIQUE NOT NULL,
  value TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Email log for tracking all sent emails
CREATE TABLE IF NOT EXISTS email_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE SET NULL,
  email_type VARCHAR(50) NOT NULL,
  subject VARCHAR(500),
  recipient_email VARCHAR(255),
  status VARCHAR(20) DEFAULT 'sent' CHECK (status IN ('sent', 'failed', 'pending')),
  error_message TEXT,
  sent_at TIMESTAMPTZ DEFAULT NOW()
);

-- Intake cohorts
CREATE TABLE IF NOT EXISTS intake_cohorts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(200) NOT NULL,
  intake_date DATE NOT NULL,
  campus VARCHAR(100),
  program VARCHAR(200),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_students_campus ON students(campus);
CREATE INDEX IF NOT EXISTS idx_students_program ON students(program);
CREATE INDEX IF NOT EXISTS idx_students_status ON students(status);
CREATE INDEX IF NOT EXISTS idx_students_risk_level ON students(risk_level);
CREATE INDEX IF NOT EXISTS idx_students_intake_date ON students(intake_date);
CREATE INDEX IF NOT EXISTS idx_engagement_student ON engagement_timelines(student_id);
CREATE INDEX IF NOT EXISTS idx_risk_flags_student ON risk_flags(student_id);
CREATE INDEX IF NOT EXISTS idx_outreach_student ON outreach_logs(student_id);
CREATE INDEX IF NOT EXISTS idx_email_log_student ON email_log(student_id);

-- Insert default admin user (password: admin123 - change immediately)
INSERT INTO staff (email, password_hash, first_name, last_name, role, campus)
VALUES ('admin@mcgcollege.ca', '$2a$10$placeholder', 'Admin', 'User', 'admin', 'Calgary')
ON CONFLICT (email) DO NOTHING;

-- Insert default settings
INSERT INTO settings (key, value) VALUES
  ('moodle_link', 'https://moodle.mcgcollege.ca'),
  ('web_form_link', 'https://forms.mcgcollege.ca/support'),
  ('booking_link', 'https://calendly.com/mcg-student-services'),
  ('support_link', 'https://support.mcgcollege.ca'),
  ('academic_support_link', 'https://mcgcollege.ca/academic-support'),
  ('external_resources_link', 'https://mcgcollege.ca/resources'),
  ('post_orientation_survey', 'https://forms.google.com/post-orientation'),
  ('graduate_exit_survey', 'https://forms.google.com/graduate-exit'),
  ('withdrawal_survey', 'https://forms.google.com/withdrawal')
ON CONFLICT (key) DO NOTHING;
