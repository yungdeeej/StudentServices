import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import { AlertTriangle, Filter, Eye, CheckCircle2 } from 'lucide-react';
import RiskBadge from '../components/RiskBadge';

export default function EarlyAlertTracker() {
  const [alerts, setAlerts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ resolved: 'false' });
  const [filterOptions, setFilterOptions] = useState({ campuses: [], programs: [] });

  useEffect(() => {
    api.get('/students/filters').then(setFilterOptions).catch(() => {});
  }, []);

  const loadAlerts = () => {
    setLoading(true);
    const params = new URLSearchParams(filters);
    api.get(`/alerts?${params}`)
      .then(data => { setAlerts(data.alerts); setTotal(data.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadAlerts(); }, [filters]);

  const handleResolve = async (flagId) => {
    await api.put(`/alerts/${flagId}/resolve`);
    loadAlerts();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-900">Early Alert Tracker</h1>
          <p className="text-gray-500 text-sm mt-1">{total} alert{total !== 1 ? 's' : ''} found</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-3">
          <select className="select-field !w-auto" value={filters.campus || ''} onChange={e => setFilters(f => ({ ...f, campus: e.target.value || undefined }))}>
            <option value="">All Campuses</option>
            {filterOptions.campuses.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="select-field !w-auto" value={filters.program || ''} onChange={e => setFilters(f => ({ ...f, program: e.target.value || undefined }))}>
            <option value="">All Programs</option>
            {filterOptions.programs.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <select className="select-field !w-auto" value={filters.risk_level || ''} onChange={e => setFilters(f => ({ ...f, risk_level: e.target.value || undefined }))}>
            <option value="">All Risk Levels</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
          <select className="select-field !w-auto" value={filters.resolved || ''} onChange={e => setFilters(f => ({ ...f, resolved: e.target.value || undefined }))}>
            <option value="false">Active Alerts</option>
            <option value="true">Resolved</option>
            <option value="">All</option>
          </select>
        </div>
      </div>

      {/* Alerts list */}
      {loading ? (
        <div className="flex items-center justify-center h-32"><div className="animate-spin w-6 h-6 border-2 border-navy-500 border-t-transparent rounded-full" /></div>
      ) : alerts.length === 0 ? (
        <div className="card p-12 text-center text-gray-400">
          <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-emerald-300" />
          <p className="font-medium">No alerts match your filters</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map(alert => (
            <div key={alert.id} className={`card p-5 border-l-4 ${
              alert.resolved ? 'border-gray-300 opacity-70' :
              alert.risk_level === 'critical' ? 'border-red-500' :
              alert.risk_level === 'high' ? 'border-orange-500' : 'border-amber-500'
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    alert.risk_level === 'critical' ? 'bg-red-50' : alert.risk_level === 'high' ? 'bg-orange-50' : 'bg-amber-50'
                  }`}>
                    <AlertTriangle className={`w-5 h-5 ${
                      alert.risk_level === 'critical' ? 'text-red-500' : alert.risk_level === 'high' ? 'text-orange-500' : 'text-amber-500'
                    }`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <Link to={`/students/${alert.student_id}`} className="font-semibold text-gray-900 hover:text-navy-500 transition-colors">
                        {alert.first_name} {alert.last_name}
                      </Link>
                      <RiskBadge level={alert.risk_level} />
                      {alert.resolved && <span className="badge bg-gray-100 text-gray-600">Resolved</span>}
                    </div>
                    <p className="text-sm text-gray-500">{alert.program} · {alert.campus} · ID: {alert.sid}</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {alert.reasons?.map((r, i) => (
                        <span key={i} className="text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded">{r}</span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-center">
                  <Link to={`/students/${alert.student_id}`} className="btn-secondary !text-xs !px-2.5 !py-1.5 inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" /> View
                  </Link>
                  {!alert.resolved && (
                    <button onClick={() => handleResolve(alert.id)} className="btn-primary !text-xs !px-2.5 !py-1.5 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Resolve
                    </button>
                  )}
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Flagged {alert.flagged_by_first ? `by ${alert.flagged_by_first} ${alert.flagged_by_last}` : 'by system'} on {new Date(alert.created_at).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
