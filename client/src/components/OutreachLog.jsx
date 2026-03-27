import { Phone, Mail, MessageSquare, User, Clock, Calendar } from 'lucide-react';

const TYPE_ICONS = { Call: Phone, Voicemail: Phone, SMS: MessageSquare, Email: Mail, 'In-Person': User, 'Form Submission': MessageSquare };
const TYPE_COLORS = { Call: 'bg-blue-50 text-blue-600', Voicemail: 'bg-purple-50 text-purple-600', SMS: 'bg-green-50 text-green-600', Email: 'bg-navy-50 text-navy-600', 'In-Person': 'bg-amber-50 text-amber-600', 'Form Submission': 'bg-gray-50 text-gray-600' };

export default function OutreachLogComponent({ logs }) {
  if (!logs || logs.length === 0) {
    return <div className="card p-8 text-center text-gray-400">No outreach interactions logged yet</div>;
  }

  return (
    <div className="space-y-3">
      {logs.map(log => {
        const Icon = TYPE_ICONS[log.outreach_type] || Phone;
        const colorClass = TYPE_COLORS[log.outreach_type] || 'bg-gray-50 text-gray-600';
        return (
          <div key={log.id} className="card p-4">
            <div className="flex items-start gap-3">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`badge ${colorClass}`}>{log.outreach_type}</span>
                  {log.follow_up_required && <span className="badge bg-amber-50 text-amber-600 ring-1 ring-amber-200">Follow-up</span>}
                </div>
                {log.notes && <p className="text-sm text-gray-700 mt-1">{log.notes}</p>}
                {log.outcome && <p className="text-sm text-gray-500 mt-0.5"><strong>Outcome:</strong> {log.outcome}</p>}
                <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(log.created_at).toLocaleString()}</span>
                  {log.staff_first && <span>by {log.staff_first} {log.staff_last}</span>}
                  {log.follow_up_date && (
                    <span className="flex items-center gap-1 text-amber-500"><Calendar className="w-3 h-3" />{new Date(log.follow_up_date).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
