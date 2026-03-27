import { CheckCircle2, Circle, Clock } from 'lucide-react';

const MILESTONES = [
  { key: 'welcome_email_sent', sentAtKey: 'welcome_email_sent_at', label: 'Welcome Email', day: 0 },
  { key: 'week1_email_sent', sentAtKey: 'week1_email_sent_at', label: 'Week 1 Email', day: 7 },
  { key: 'month1_stay_email_sent', sentAtKey: 'month1_stay_email_sent_at', label: 'Month 1 Stay Email', day: 30 },
  { key: 'month1_newsletter_sent', sentAtKey: 'month1_newsletter_sent_at', label: 'Month 1 Newsletter', day: 30 },
  { key: 'month2_newsletter_sent', sentAtKey: 'month2_newsletter_sent_at', label: 'Month 2 Newsletter', day: 60 },
  { key: 'month3_newsletter_sent', sentAtKey: 'month3_newsletter_sent_at', label: 'Month 3 Newsletter', day: 90 },
];

export default function EngagementTimeline({ timeline, intakeDate }) {
  if (!timeline) {
    return <div className="card p-8 text-center text-gray-400">No engagement timeline found</div>;
  }

  const daysSinceIntake = Math.floor((Date.now() - new Date(intakeDate).getTime()) / (1000 * 60 * 60 * 24));
  const completedCount = MILESTONES.filter(m => timeline[m.key]).length;

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">90-Day Engagement Progress</span>
          <span className="text-sm font-bold text-navy-500">{completedCount}/{MILESTONES.length} sent</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-navy-500 to-gold-300 h-3 rounded-full transition-all duration-700"
            style={{ width: `${(completedCount / MILESTONES.length) * 100}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-1.5">Day {daysSinceIntake} of 90</p>
      </div>

      {/* Timeline items */}
      <div className="card p-5">
        <div className="relative">
          {MILESTONES.map((milestone, idx) => {
            const sent = timeline[milestone.key];
            const sentAt = timeline[milestone.sentAtKey];
            const isDue = daysSinceIntake >= milestone.day;
            const isOverdue = isDue && !sent;

            return (
              <div key={milestone.key} className="flex gap-4 pb-6 last:pb-0">
                {/* Line + icon */}
                <div className="flex flex-col items-center">
                  {sent ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-500 flex-shrink-0" />
                  ) : isOverdue ? (
                    <Clock className="w-6 h-6 text-amber-500 flex-shrink-0" />
                  ) : (
                    <Circle className="w-6 h-6 text-gray-300 flex-shrink-0" />
                  )}
                  {idx < MILESTONES.length - 1 && (
                    <div className={`w-0.5 flex-1 mt-1 ${sent ? 'bg-emerald-200' : 'bg-gray-200'}`} />
                  )}
                </div>
                {/* Content */}
                <div className="flex-1 min-w-0 pb-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${sent ? 'text-gray-900' : isOverdue ? 'text-amber-700' : 'text-gray-500'}`}>
                      {milestone.label}
                    </span>
                    <span className="text-xs text-gray-400">Day {milestone.day}</span>
                    {sent && <span className="badge bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">Sent</span>}
                    {isOverdue && <span className="badge bg-amber-50 text-amber-600 ring-1 ring-amber-200">Overdue</span>}
                  </div>
                  {sentAt && <p className="text-xs text-gray-400 mt-0.5">Sent on {new Date(sentAt).toLocaleString()}</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
