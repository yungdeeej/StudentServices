import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import { Phone, Mail, MessageSquare, User, Clock, Calendar } from 'lucide-react';

const TYPE_ICONS = { Call: Phone, Voicemail: Phone, SMS: MessageSquare, Email: Mail, 'In-Person': User, 'Form Submission': MessageSquare };
const TYPE_COLORS = { Call: 'bg-blue-50 text-blue-600', Voicemail: 'bg-purple-50 text-purple-600', SMS: 'bg-green-50 text-green-600', Email: 'bg-navy-50 text-navy-600', 'In-Person': 'bg-amber-50 text-amber-600', 'Form Submission': 'bg-gray-50 text-gray-600' };

export default function OutreachLog() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 30 });
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    api.get(`/outreach?${params}`)
      .then(data => { setLogs(data.logs); setTotal(data.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, filters]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-gray-900">Outreach Activity Log</h1>
        <p className="text-gray-500 text-sm mt-1">{total} logged interaction{total !== 1 ? 's' : ''}</p>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-3">
          <select className="select-field !w-auto" value={filters.outreach_type || ''} onChange={e => setFilters(f => ({ ...f, outreach_type: e.target.value || undefined }))}>
            <option value="">All Types</option>
            {['Call', 'Voicemail', 'SMS', 'Email', 'In-Person', 'Form Submission'].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select className="select-field !w-auto" value={filters.follow_up || ''} onChange={e => setFilters(f => ({ ...f, follow_up: e.target.value || undefined }))}>
            <option value="">All</option>
            <option value="true">Pending Follow-Up</option>
          </select>
        </div>
      </div>

      {/* Log entries */}
      {loading ? (
        <div className="flex items-center justify-center h-32"><div className="animate-spin w-6 h-6 border-2 border-navy-500 border-t-transparent rounded-full" /></div>
      ) : logs.length === 0 ? (
        <div className="card p-12 text-center text-gray-400">
          <Phone className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>No outreach logged yet</p>
        </div>
      ) : (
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
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`badge ${colorClass}`}>{log.outreach_type}</span>
                      <Link to={`/students/${log.student_id}`} className="font-medium text-gray-900 hover:text-navy-500 text-sm transition-colors">
                        {log.student_first} {log.student_last}
                      </Link>
                      <span className="text-xs text-gray-400 font-mono">{log.sid}</span>
                    </div>
                    {log.notes && <p className="text-sm text-gray-600 mt-1">{log.notes}</p>}
                    {log.outcome && <p className="text-sm text-gray-500 mt-0.5"><strong>Outcome:</strong> {log.outcome}</p>}
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(log.created_at).toLocaleString()}</span>
                      {log.staff_first && <span>by {log.staff_first} {log.staff_last}</span>}
                      {log.follow_up_required && (
                        <span className="flex items-center gap-1 text-amber-500 font-medium">
                          <Calendar className="w-3 h-3" />Follow-up {log.follow_up_date ? `on ${new Date(log.follow_up_date).toLocaleDateString()}` : 'required'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
