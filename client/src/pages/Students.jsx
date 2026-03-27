import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import { Search, Filter, ChevronLeft, ChevronRight, Eye, Users } from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import StatusBadge from '../components/StatusBadge';

export default function Students() {
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});
  const [filterOptions, setFilterOptions] = useState({ campuses: [], programs: [], intakeMonths: [] });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    api.get('/students/filters').then(setFilterOptions).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 25 });
    if (search) params.set('search', search);
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    api.get(`/students?${params}`)
      .then(data => { setStudents(data.students); setTotal(data.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, search, filters]);

  const totalPages = Math.ceil(total / 25);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-900">Students</h1>
          <p className="text-gray-500 text-sm mt-1">{total} total students</p>
        </div>
        <Link to="/upload" className="btn-primary inline-flex items-center gap-2 self-start">
          <Users className="w-4 h-4" /> Upload Class List
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, ID, or email..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="input-field pl-10"
            />
          </div>
          <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary inline-flex items-center gap-2">
            <Filter className="w-4 h-4" /> Filters
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-3 pt-3 border-t border-gray-100">
            <select className="select-field" value={filters.campus || ''} onChange={e => { setFilters(f => ({ ...f, campus: e.target.value || undefined })); setPage(1); }}>
              <option value="">All Campuses</option>
              {filterOptions.campuses.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="select-field" value={filters.program || ''} onChange={e => { setFilters(f => ({ ...f, program: e.target.value || undefined })); setPage(1); }}>
              <option value="">All Programs</option>
              {filterOptions.programs.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <select className="select-field" value={filters.status || ''} onChange={e => { setFilters(f => ({ ...f, status: e.target.value || undefined })); setPage(1); }}>
              <option value="">All Statuses</option>
              {['Active', 'At-Risk', 'Withdrawn', 'Graduated', 'On Leave', 'Dismissed'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select className="select-field" value={filters.risk_level || ''} onChange={e => { setFilters(f => ({ ...f, risk_level: e.target.value || undefined })); setPage(1); }}>
              <option value="">All Risk Levels</option>
              {['low', 'medium', 'high', 'critical'].map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Student</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden sm:table-cell">ID</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">Program</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden lg:table-cell">Campus</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Risk</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden lg:table-cell">Intake</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan="8" className="text-center py-12 text-gray-400"><div className="animate-spin w-6 h-6 border-2 border-navy-500 border-t-transparent rounded-full mx-auto" /></td></tr>
              ) : students.length === 0 ? (
                <tr><td colSpan="8" className="text-center py-12 text-gray-400">No students found</td></tr>
              ) : (
                students.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-navy-50 flex items-center justify-center text-navy-600 text-xs font-bold flex-shrink-0">
                          {s.first_name?.[0]}{s.last_name?.[0]}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900 truncate">{s.first_name} {s.last_name}</p>
                          <p className="text-gray-500 text-xs truncate">{s.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 hidden sm:table-cell font-mono text-xs">{s.student_id}</td>
                    <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{s.program}</td>
                    <td className="px-4 py-3 text-gray-600 hidden lg:table-cell">{s.campus}</td>
                    <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                    <td className="px-4 py-3"><RiskBadge level={s.risk_level} /></td>
                    <td className="px-4 py-3 text-gray-500 hidden lg:table-cell">{new Date(s.intake_date).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <Link to={`/students/${s.id}`} className="text-navy-500 hover:text-navy-700 transition-colors">
                        <Eye className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
            <div className="flex gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary !px-2 !py-1 disabled:opacity-40">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary !px-2 !py-1 disabled:opacity-40">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
