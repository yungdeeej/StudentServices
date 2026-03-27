import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import {
  Users, TrendingUp, AlertTriangle, Mail, PhoneCall, UserX,
  ChevronDown, GraduationCap
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const RISK_COLORS = { medium: '#f59e0b', high: '#f97316', critical: '#ef4444' };
const STATUS_COLORS = { Active: '#10b981', 'At-Risk': '#f59e0b', Withdrawn: '#ef4444', Graduated: '#6366f1', 'On Leave': '#8b5cf6', Dismissed: '#6b7280' };

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({});
  const [filterOptions, setFilterOptions] = useState({ campuses: [], programs: [], intakeMonths: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/students/filters').then(setFilterOptions).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.campus) params.set('campus', filters.campus);
    if (filters.program) params.set('program', filters.program);
    if (filters.intake_month) params.set('intake_month', filters.intake_month);
    api.get(`/dashboard/stats?${params}`).then(setStats).catch(() => {}).finally(() => setLoading(false));
  }, [filters]);

  if (loading || !stats) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-navy-500 border-t-transparent rounded-full" /></div>;

  const statusData = Object.entries(stats.statusBreakdown || {}).map(([name, value]) => ({ name, value }));
  const riskData = Object.entries(stats.atRiskCounts || {}).map(([name, value]) => ({ name, value }));
  const totalAtRisk = riskData.reduce((sum, r) => sum + r.value, 0);

  const kpis = [
    { label: 'Active Students', value: stats.totalActive, icon: Users, color: 'bg-emerald-500', lightBg: 'bg-emerald-50' },
    { label: '90-Day Retention', value: stats.retentionRate !== null ? `${stats.retentionRate}%` : 'N/A', icon: TrendingUp, color: 'bg-navy-500', lightBg: 'bg-navy-50' },
    { label: 'At-Risk Students', value: totalAtRisk, icon: AlertTriangle, color: 'bg-amber-500', lightBg: 'bg-amber-50' },
    { label: 'Emails This Month', value: stats.emailsSentThisMonth, icon: Mail, color: 'bg-blue-500', lightBg: 'bg-blue-50' },
    { label: 'Pending Follow-Ups', value: stats.pendingFollowUps, icon: PhoneCall, color: 'bg-purple-500', lightBg: 'bg-purple-50' },
    { label: 'Missing Outreach', value: stats.missingOutreach, icon: UserX, color: 'bg-red-500', lightBg: 'bg-red-50' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Student retention and engagement overview</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select className="select-field !w-auto text-sm" value={filters.campus || ''} onChange={e => setFilters(f => ({ ...f, campus: e.target.value || undefined }))}>
            <option value="">All Campuses</option>
            {filterOptions.campuses.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="select-field !w-auto text-sm" value={filters.program || ''} onChange={e => setFilters(f => ({ ...f, program: e.target.value || undefined }))}>
            <option value="">All Programs</option>
            {filterOptions.programs.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <select className="select-field !w-auto text-sm" value={filters.intake_month || ''} onChange={e => setFilters(f => ({ ...f, intake_month: e.target.value || undefined }))}>
            <option value="">All Intakes</option>
            {filterOptions.intakeMonths.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi, i) => (
          <div key={i} className="card p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">{kpi.label}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{kpi.value}</p>
              </div>
              <div className={`${kpi.lightBg} p-2.5 rounded-xl`}>
                <kpi.icon className={`w-5 h-5 ${kpi.color.replace('bg-', 'text-')}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Status Breakdown */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Student Status Breakdown</h3>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px' }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {statusData.map((entry, idx) => (
                    <Cell key={idx} fill={STATUS_COLORS[entry.name] || '#6b7280'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-400">No student data yet</div>
          )}
        </div>

        {/* Risk Distribution */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">At-Risk Distribution</h3>
          {riskData.length > 0 ? (
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={riskData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {riskData.map((entry, idx) => (
                      <Cell key={idx} fill={RISK_COLORS[entry.name] || '#6b7280'} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
              <GraduationCap className="w-12 h-12 mb-2 text-gray-300" />
              <p>No at-risk students</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
