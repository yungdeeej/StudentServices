# MCG Student Retention & Services Automation System
## Claude Code Build Prompt

---

## PROJECT OVERVIEW

Build a full-stack web application called **MCG Student Services Hub** — an internal tool for MCG College Student Services staff to manage student retention, automate engagement workflows, and track at-risk students across their first 90 days (and beyond).

The system is built around the **MCG College Student Services Workflow** and is designed to:
- Accept a class list upload at the start of each intake month
- Auto-generate and schedule all engagement emails and touchpoints per student
- Surface at-risk students using an Early Alert Tracker
- Log all outreach activity (calls, emails, SMS)
- Track 90-day retention and graduation rates as the two primary KPIs

---

## TECH STACK

| Layer | Choice |
|-------|--------|
| Frontend | React + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | PostgreSQL (via Supabase or local PG) |
| Email Automation | Nodemailer (SMTP) or SendGrid API |
| File Upload | Multer + CSV/XLSX parsing (PapaParse or xlsx) |
| Auth | Simple JWT auth (staff login only, no student-facing login) |
| Scheduling | node-cron for automated email triggers |
| Hosting | Replit or DigitalOcean App Platform |

---

## CORE MODULES TO BUILD

### MODULE 1: Class List Upload & Student Initialization

**Purpose:** At the start of each intake month, a staff member uploads a class list. The system creates a student record for every row and initializes their 90-day engagement timeline.

**Functionality:**
- Upload interface accepts `.csv` or `.xlsx` files
- Expected columns: `First Name`, `Last Name`, `Email`, `Phone`, `Program`, `Campus`, `Intake Date`, `Student ID`
- On upload:
  - Parse and validate all rows
  - Create a `Student` record for each with status: `Active`
  - Generate a `EngagementTimeline` record with all scheduled touchpoints pre-populated based on intake date
  - Flag duplicate student IDs
  - Show upload summary: X students created, Y duplicates skipped, Z errors

**Database Tables:**
```sql
students (
  id, student_id, first_name, last_name, email, phone,
  program, campus, intake_date, status,
  risk_level (enum: low/medium/high/critical),
  created_at, updated_at
)

engagement_timelines (
  id, student_id,
  orientation_complete (bool),
  week1_email_sent (bool), week1_email_sent_at,
  month1_stay_email_sent (bool), month1_stay_email_sent_at,
  month2_newsletter_sent (bool), month2_newsletter_sent_at,
  month3_newsletter_sent (bool), month3_newsletter_sent_at,
  created_at
)
```

---

### MODULE 2: Automated Email Engine

**Purpose:** Auto-send templated emails at each milestone in the student's 90-day journey. All emails are pre-written with merge tags and sent via SMTP/SendGrid.

**Trigger Logic:**
All emails are triggered by `node-cron` jobs that run daily and check whether a student is due for a touchpoint based on their `intake_date`.

| Email | Trigger | From |
|-------|---------|------|
| Welcome / Orientation Email | Day 0 (on upload) | Student Services |
| Week 1 Engagement Email | Day 7 post-intake | Student Services |
| Month 1 Stay Email | Day 30 post-intake | Student Services |
| Month 1 Newsletter | Day 30 post-intake | Student Services |
| Month 2 Newsletter | Day 60 post-intake | Student Services |
| Month 3 Newsletter | Day 90 post-intake | Student Services |
| At-Risk Alert (Internal) | Triggered on flag | Auto-alert to staff |

**Email Templates to Build (full HTML email templates):**

---

#### EMAIL 1: Student Services Welcome Email (Day 0)
**Subject:** Welcome to MCG, {{first_name}}! Your Student Services Team is Here 🎓

```
Hi {{first_name}},

Welcome to MCG Career College! We're so glad you're here.

My name is [Student Services Rep Name], and I'm part of your Student Services team at the {{campus}} campus. Our job is simple: to make sure you have everything you need to succeed.

Here's what to expect from us over the coming weeks:
- Regular check-ins and newsletters
- Access to academic support, resources, and accommodations
- A community of peers and student leaders to connect with

📚 Your Student Services Moodle Shell is now live. Log in here: [MOODLE LINK]
📋 Have a question or need support? Submit a request here: [WEB FORM LINK]
📅 Want to book a 1:1 with your student advisor? [BOOKING LINK]

We'll be reaching out regularly — but you can always contact us first.

Warmly,
[Name]
Student Services | MCG Career College | {{campus}}
[Phone] | [Email]
```

---

#### EMAIL 2: Week 1 Engagement Email (Day 7)
**Subject:** One Week In — Here's What's Available to You, {{first_name}}

```
Hi {{first_name}},

You're one week into your program — great start!

This week, we want to make sure you know about two things:

🏠 Student Connect Rooms
Your Connect Room is a space to meet fellow students, get peer support, and engage with student leaders. Your room should have been introduced to you this week — if not, reach out and we'll get you connected.

💡 Enriched Academy (via Academic Strategies)
As part of your Academic Strategies class, you'll have access to Enriched Academy — a financial literacy and life skills platform. Make the most of it.

Need anything at all? Reply to this email or visit: [SUPPORT LINK]

Talk soon,
[Name]
Student Services | MCG Career College | {{campus}}
```

---

#### EMAIL 3: Month 1 Stay Email (Day 30)
**Subject:** 🎉 One Month Down, {{first_name}} — You're Doing It

```
Hi {{first_name}},

One month. Done.

That's not nothing — it takes real commitment to show up every day, especially in the early weeks. You should be proud of what you've started.

We put together a short video message just for you: [VIDEO LINK]

A few resources worth bookmarking as you head into Month 2:
- Academic Support: [LINK]
- Student Services Web Form: [LINK]
- Book a 1:1 with your advisor: [BOOKING LINK]
- MCG External Support Resources: [LINK]

Remember: if anything feels off — academically, personally, financially — our team is here. You don't have to wait until something becomes a problem.

Keep going.

[Name]
Student Services | MCG Career College | {{campus}}
```

---

#### EMAIL 4–6: Monthly Student Success Newsletters (Days 30, 60, 90)
**Subject (Month 1):** MCG Student Success | Month 1 Newsletter — {{program}} Cohort
**Subject (Month 2):** MCG Student Success | Month 2 Newsletter — {{program}} Cohort
**Subject (Month 3):** MCG Student Success | Month 3 Newsletter — {{program}} Cohort

```
Hi {{first_name}},

Here's your Month {{X}} Student Success Newsletter.

🗓️ UPCOMING EVENTS
[Event 1 — Name, Date, Description]
[Event 2 — Name, Date, Description]

🏆 STUDENT SPOTLIGHT
[Student or achievement highlight — to be filled by staff]

📚 RESOURCE OF THE MONTH
[Link + 1-sentence description]

💬 FROM STUDENT SERVICES
[Short message from Student Services team]

📅 CONNECT ROOM UPDATES
[Connect Room schedule or highlight]

Questions? We're one message away.
[Name] | Student Services | MCG | {{campus}}
[Email] | [Phone]

[Unsubscribe / Preferences Link]
```

---

#### EMAIL 7: Internal At-Risk Alert (Staff-Facing, Triggered on Flag)
**Subject:** ⚠️ At-Risk Alert: {{first_name}} {{last_name}} — {{program}} | {{campus}}

```
Flagged by: [System / Staff Name]
Date: {{today}}
Student: {{first_name}} {{last_name}} (ID: {{student_id}})
Program: {{program}} | Campus: {{campus}}
Risk Level: {{risk_level}}

Reason(s) Flagged:
{{risk_reasons}}

Current Status: {{status}}
Last Outreach: {{last_outreach_date}}

→ View Student Profile: [DASHBOARD LINK]
→ Log an Intervention: [LOG LINK]

This alert was auto-generated by the MCG Student Services Hub.
```

---

### MODULE 3: Early Alert Tracker

**Purpose:** Staff can manually flag students as at-risk OR the system can auto-flag based on data signals.

**Auto-Flag Triggers (if grade/attendance data is available via import):**
- Failing initial general or core course
- English Language or Computer Skills score below threshold
- Student is 65+ (age-based support flag)
- Missing grade recorded
- Missing BBB or manual attendance recorded
- Student submitted withdrawal or drop form

**Manual Flag:**
- Staff can open any student profile and click "Flag At-Risk"
- Select risk reasons from a checklist
- Set risk level: Medium / High / Critical
- Add a staff note
- System auto-sends the internal alert email to the assigned coordinator

**UI:**
- Filterable table: filter by campus, program, intake month, risk level, status
- Color-coded risk badges
- Quick actions: Log Call, Log Email, Flag, View Profile

---

### MODULE 4: Outreach Activity Log

**Purpose:** Every phone call, email, SMS, and in-person interaction with a student is logged here for accountability and continuity.

**Log Entry Fields:**
- Student (linked)
- Date/Time
- Outreach Type: Call / Voicemail / SMS / Email / In-Person / Form Submission
- Staff Member
- Notes / Outcome
- Follow-up Required (boolean)
- Follow-up Date (if yes)

**UI:**
- Visible on each Student Profile as a timeline
- Filterable global log view for supervisors

---

### MODULE 5: Student Profile

**Purpose:** Single source of truth for each student — all data, outreach history, flags, and engagement status in one view.

**Profile Sections:**
1. **Student Info** — Name, ID, Program, Campus, Intake Date, Status
2. **Engagement Timeline** — Visual checklist of all 90-day touchpoints (sent/not sent)
3. **Risk Profile** — Current risk level, flag reasons, flag history
4. **Outreach Log** — All logged interactions (chronological)
5. **Notes** — Free-form staff notes
6. **Quick Actions** — Log Outreach | Flag At-Risk | Send Email | Mark Withdrawn

---

### MODULE 6: Retention Dashboard (KPI View)

**Purpose:** Top-level view of the two primary KPIs — 90-Day Retention Rate and Graduation Rate — plus operational stats.

**Dashboard Cards:**
- Total Active Students (this intake)
- 90-Day Stay Rate (%) — students who passed day 90 / total enrolled
- At-Risk Count — broken down by risk level
- Graduation Rate (%) — linked to long-term status tracking
- Emails Sent This Month
- Pending Follow-Ups
- Students with Missing Outreach (no log in last 14 days)

**Filters:**
- By Campus
- By Program
- By Intake Month/Year

---

### MODULE 7: Settings & Configuration

**Purpose:** Allow staff leads to manage templates, SMTP config, staff accounts, and intake definitions.

**Settings Sections:**
- Email Templates (edit all 7 templates inline with merge tag reference)
- SMTP / Email Provider Config (host, port, user, API key)
- Staff Management (add/remove staff, assign campus)
- Intake Months (label intake cohorts by name for filtering)
- Notification Preferences (who receives internal at-risk alerts)

---

## DATA FLOW SUMMARY

```
CSV Upload
    ↓
Parse + Validate Students
    ↓
Create Student Records + Engagement Timelines
    ↓
Cron Job (runs daily)
    ↓
For each student: check intake_date + day offset
    ↓
If email due → send templated email → mark sent in DB
    ↓
Staff logs calls/interactions in Activity Log
    ↓
At-Risk flags trigger internal alert emails
    ↓
Dashboard reflects live KPIs
```

---

## AUTOMATED CRON SCHEDULE

```javascript
// Run every day at 8:00 AM MT
cron.schedule('0 8 * * *', async () => {
  const students = await getActiveStudents();
  for (const student of students) {
    const daysSinceIntake = getDaysSince(student.intake_date);
    const timeline = await getTimeline(student.id);

    if (daysSinceIntake >= 0 && !timeline.orientation_email_sent)
      await sendEmail(student, 'WELCOME');

    if (daysSinceIntake >= 7 && !timeline.week1_email_sent)
      await sendEmail(student, 'WEEK_1');

    if (daysSinceIntake >= 30 && !timeline.month1_stay_email_sent)
      await sendEmail(student, 'MONTH_1_STAY');

    if (daysSinceIntake >= 30 && !timeline.month1_newsletter_sent)
      await sendEmail(student, 'MONTH_1_NEWSLETTER');

    if (daysSinceIntake >= 60 && !timeline.month2_newsletter_sent)
      await sendEmail(student, 'MONTH_2_NEWSLETTER');

    if (daysSinceIntake >= 90 && !timeline.month3_newsletter_sent)
      await sendEmail(student, 'MONTH_3_NEWSLETTER');
  }
});
```

---

## FILE STRUCTURE

```
mcg-student-services/
├── client/                        # React frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Students.jsx
│   │   │   ├── StudentProfile.jsx
│   │   │   ├── EarlyAlertTracker.jsx
│   │   │   ├── Upload.jsx
│   │   │   └── Settings.jsx
│   │   ├── components/
│   │   │   ├── EngagementTimeline.jsx
│   │   │   ├── OutreachLog.jsx
│   │   │   ├── RiskBadge.jsx
│   │   │   ├── EmailStatusChip.jsx
│   │   │   └── KPICard.jsx
│   │   └── App.jsx
├── server/
│   ├── routes/
│   │   ├── students.js
│   │   ├── upload.js
│   │   ├── outreach.js
│   │   ├── alerts.js
│   │   └── settings.js
│   ├── services/
│   │   ├── emailService.js        # Send + template engine
│   │   ├── cronService.js         # Daily cron trigger logic
│   │   ├── parseService.js        # CSV/XLSX parsing
│   │   └── riskService.js         # Auto-flag logic
│   ├── templates/
│   │   ├── welcome.html
│   │   ├── week1.html
│   │   ├── month1_stay.html
│   │   ├── newsletter.html        # Reusable with month variable
│   │   └── alert_internal.html
│   ├── db/
│   │   ├── schema.sql
│   │   └── migrations/
│   └── index.js
├── .env
├── package.json
└── README.md
```

---

## ENV VARIABLES REQUIRED

```env
DATABASE_URL=postgresql://...
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your_sendgrid_api_key
SENDER_EMAIL=studentservices@mcgcollege.ca
SENDER_NAME=MCG Student Services
ALERT_RECIPIENT_EMAIL=coordinator@mcgcollege.ca
JWT_SECRET=your_jwt_secret
PORT=3000
```

---

## BUILD PHASES

### Phase 1 — Core Infrastructure (MVP)
- [ ] DB schema + migrations
- [ ] CSV/XLSX upload + student creation
- [ ] Engagement timeline initialization
- [ ] Basic student list + profile pages
- [ ] Manual outreach log

### Phase 2 — Email Automation
- [ ] Email template engine with merge tags
- [ ] All 6 student-facing email templates
- [ ] Daily cron job
- [ ] Email status tracking in DB + UI

### Phase 3 — Early Alert & Risk
- [ ] Manual risk flagging UI
- [ ] Internal alert email (EMAIL 7)
- [ ] Early Alert Tracker table with filters
- [ ] At-risk student routing to coordinator

### Phase 4 — Dashboard & Reporting
- [ ] KPI dashboard (retention rate, at-risk count, etc.)
- [ ] Campus/program/cohort filters
- [ ] Missing outreach flagging (>14 days no contact)

### Phase 5 — Settings & Polish
- [ ] Email template editor in UI
- [ ] SMTP configuration panel
- [ ] Staff management
- [ ] Auth (JWT login)
- [ ] Export: student list, outreach log, at-risk report (CSV)

---

## ADDITIONAL NOTES FOR CLAUDE CODE

1. **Multi-campus aware:** All data must be scoped to a campus. Staff can filter to their campus. Admin sees all.

2. **Merge tag format:** Use `{{variable_name}}` in all email templates. The email service replaces these at send time with real student data.

3. **No student-facing login:** This is an internal staff tool only. Students receive emails but never log into this system.

4. **Graceful CSV errors:** If a row in the CSV is missing required fields, skip it and report the error — never crash the full upload.

5. **Email preview before send:** In Settings > Templates, staff should be able to preview any template with dummy data before it goes live.

6. **Idempotency on cron:** If the cron job runs twice for the same day (restart edge case), it must never send duplicate emails. Always check `email_sent` boolean before sending.

7. **Survey placeholders:** The Post-Orientation Survey, Graduate Exit Survey, and Withdrawal Survey links are external (Google Forms or Typeform). Store the URLs in Settings and inject them as merge tags into relevant emails.

8. **Dean's List:** Build a placeholder tab on the dashboard for Dean's List tracking — don't fully implement in Phase 1, but reserve the data model.

9. **Timezone:** All dates/times must be stored and calculated in **Mountain Time (MT)** to match MCG's Calgary headquarters.

10. **Design language:** Clean, institutional but modern. Dark sidebar, white content area. MCG brand colors: use `#1B3A6B` (navy) as primary and `#F4A300` (gold) as accent. Font: `DM Sans` for UI, `Playfair Display` for headings.
