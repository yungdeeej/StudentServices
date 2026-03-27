import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../utils/api';
import {
  ArrowLeft, Phone, Mail, MapPin, Calendar, AlertTriangle, MessageSquare,
  CheckCircle2, XCircle, Clock, Send, Flag, UserMinus
} from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import StatusBadge from '../components/StatusBadge';
import EngagementTimeline from '../components/EngagementTimeline';
import OutreachLogComponent from '../components/OutreachLog';

export default function StudentProfile() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('timeline');
  const [showFlagModal, setShowFlagModal] = useState(false);
  const [showOutreachModal, setShowOutreachModal] = useState(false);
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [noteContent, setNoteContent] = useState('');

  const loadStudent = () => {
    api.get(`/students/${id}`).then(setStudent).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { loadStudent(); }, [id]);

  const handleStatusChange = async (status) => {
    await api.put(`/students/${id}`, { status });
    loadStudent();
  };

  const handleAddNote = async () => {
    if (!noteContent.trim()) return;
    await api.post(`/students/${id}/notes`, { content: noteContent });
    setNoteContent('');
    setShowNoteForm(false);
    loadStudent();
  };

  if (loading || !student) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-navy-500 border-t-transparent rounded-full" /></div>;

  const tabs = [
    { id: 'timeline', label: 'Engagement Timeline' },
    { id: 'outreach', label: 'Outreach Log' },
    { id: 'risk', label: 'Risk Profile' },
    { id: 'notes', label: 'Notes' },
  ];

  const daysSinceIntake = Math.floor((Date.now() - new Date(student.intake_date).getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link to="/students" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-navy-500 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Students
      </Link>

      {/* Student header */}
      <div className="card p-6">
        <div className="flex flex-col lg:flex-row lg:items-start gap-6">
          {/* Avatar + name */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-navy-500 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
              {student.first_name?.[0]}{student.last_name?.[0]}
            </div>
            <div>
              <h1 className="font-heading text-2xl font-bold text-gray-900">{student.first_name} {student.last_name}</h1>
              <p className="text-gray-500 font-mono text-sm">ID: {student.student_id}</p>
              <div className="flex items-center gap-2 mt-1">
                <StatusBadge status={student.status} />
                <RiskBadge level={student.risk_level} />
              </div>
            </div>
          </div>

          {/* Info grid */}
          <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center gap-2 text-gray-600"><Mail className="w-4 h-4 text-gray-400" /><span className="truncate">{student.email || 'N/A'}</span></div>
            <div className="flex items-center gap-2 text-gray-600"><Phone className="w-4 h-4 text-gray-400" /><span>{student.phone || 'N/A'}</span></div>
            <div className="flex items-center gap-2 text-gray-600"><MapPin className="w-4 h-4 text-gray-400" /><span>{student.campus}</span></div>
            <div className="flex items-center gap-2 text-gray-600"><Calendar className="w-4 h-4 text-gray-400" /><span>Day {daysSinceIntake}</span></div>
          </div>

          {/* Quick actions */}
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setShowOutreachModal(true)} className="btn-primary !text-sm !px-3 !py-2 inline-flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" /> Log Outreach
            </button>
            <button onClick={() => setShowFlagModal(true)} className="btn-gold !text-sm !px-3 !py-2 inline-flex items-center gap-1.5">
              <Flag className="w-3.5 h-3.5" /> Flag At-Risk
            </button>
            {student.status === 'Active' && (
              <button onClick={() => handleStatusChange('Withdrawn')} className="btn-danger !text-sm !px-3 !py-2 inline-flex items-center gap-1.5">
                <UserMinus className="w-3.5 h-3.5" /> Withdrawn
              </button>
            )}
          </div>
        </div>

        {/* Program info bar */}
        <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-4 text-sm text-gray-600">
          <span><strong>Program:</strong> {student.program}</span>
          <span><strong>Intake:</strong> {new Date(student.intake_date).toLocaleDateString()}</span>
          <span><strong>Campus:</strong> {student.campus}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
              activeTab === tab.id ? 'text-navy-500 border-navy-500' : 'text-gray-500 border-transparent hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'timeline' && <EngagementTimeline timeline={student.timeline} intakeDate={student.intake_date} />}
      {activeTab === 'outreach' && <OutreachLogComponent logs={student.outreach} studentId={id} onUpdate={loadStudent} />}
      {activeTab === 'risk' && (
        <div className="space-y-4">
          {student.riskFlags?.length === 0 ? (
            <div className="card p-8 text-center text-gray-400">
              <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-emerald-300" />
              <p>No risk flags on record</p>
            </div>
          ) : (
            student.riskFlags.map(flag => (
              <div key={flag.id} className={`card p-5 border-l-4 ${flag.resolved ? 'border-gray-300' : flag.risk_level === 'critical' ? 'border-red-500' : flag.risk_level === 'high' ? 'border-orange-500' : 'border-amber-500'}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <RiskBadge level={flag.risk_level} />
                      {flag.resolved && <span className="badge bg-gray-100 text-gray-600">Resolved</span>}
                    </div>
                    <div className="mt-2 space-y-1">
                      {flag.reasons?.map((r, i) => (
                        <p key={i} className="text-sm text-gray-700 flex items-center gap-2"><AlertTriangle className="w-3.5 h-3.5 text-amber-500" />{r}</p>
                      ))}
                    </div>
                    {flag.notes && <p className="text-sm text-gray-500 mt-2 italic">{flag.notes}</p>}
                    <p className="text-xs text-gray-400 mt-2">
                      Flagged {flag.flagged_by_name ? `by ${flag.flagged_by_name} ${flag.flagged_by_last}` : 'by system'} on {new Date(flag.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  {!flag.resolved && (
                    <button onClick={async () => { await api.put(`/alerts/${flag.id}/resolve`); loadStudent(); }} className="btn-secondary !text-xs !px-2 !py-1">
                      Resolve
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
      {activeTab === 'notes' && (
        <div className="space-y-4">
          <button onClick={() => setShowNoteForm(!showNoteForm)} className="btn-secondary inline-flex items-center gap-2">
            <MessageSquare className="w-4 h-4" /> Add Note
          </button>
          {showNoteForm && (
            <div className="card p-4 space-y-3">
              <textarea
                value={noteContent}
                onChange={e => setNoteContent(e.target.value)}
                className="input-field h-24 resize-none"
                placeholder="Type your note..."
              />
              <div className="flex gap-2">
                <button onClick={handleAddNote} className="btn-primary !text-sm">Save Note</button>
                <button onClick={() => { setShowNoteForm(false); setNoteContent(''); }} className="btn-secondary !text-sm">Cancel</button>
              </div>
            </div>
          )}
          {student.notes?.length === 0 ? (
            <div className="card p-8 text-center text-gray-400">No notes yet</div>
          ) : (
            student.notes.map(note => (
              <div key={note.id} className="card p-4">
                <p className="text-sm text-gray-700">{note.content}</p>
                <p className="text-xs text-gray-400 mt-2">{note.staff_first} {note.staff_last} · {new Date(note.created_at).toLocaleString()}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Flag Modal */}
      {showFlagModal && <FlagModal studentId={id} onClose={() => setShowFlagModal(false)} onSave={() => { setShowFlagModal(false); loadStudent(); }} />}

      {/* Outreach Modal */}
      {showOutreachModal && <OutreachModal studentId={id} onClose={() => setShowOutreachModal(false)} onSave={() => { setShowOutreachModal(false); loadStudent(); }} />}
    </div>
  );
}

function FlagModal({ studentId, onClose, onSave }) {
  const [riskLevel, setRiskLevel] = useState('medium');
  const [reasons, setReasons] = useState([]);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const reasonOptions = [
    'Failing initial general or core course',
    'English Language score below threshold',
    'Computer Skills score below threshold',
    'Student is 65+ (age-based support)',
    'Missing grade recorded',
    'Missing attendance recorded',
    'Submitted withdrawal form',
    'Submitted drop form',
    'Missing outreach (14+ days)',
    'Other',
  ];

  const toggleReason = (r) => setReasons(prev => prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r]);

  const handleSave = async () => {
    if (reasons.length === 0) return;
    setSaving(true);
    try {
      await api.post('/alerts', { student_id: studentId, risk_level: riskLevel, reasons, notes });
      onSave();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b border-gray-100">
          <h2 className="font-heading text-xl font-bold text-gray-900">Flag Student At-Risk</h2>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Risk Level</label>
            <select value={riskLevel} onChange={e => setRiskLevel(e.target.value)} className="select-field">
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Reasons</label>
            <div className="space-y-2">
              {reasonOptions.map(r => (
                <label key={r} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={reasons.includes(r)} onChange={() => toggleReason(r)} className="rounded border-gray-300 text-navy-500 focus:ring-navy-500" />
                  {r}
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} className="input-field h-20 resize-none" placeholder="Additional context..." />
          </div>
        </div>
        <div className="p-6 border-t border-gray-100 flex gap-2 justify-end">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={handleSave} disabled={saving || reasons.length === 0} className="btn-danger disabled:opacity-50 inline-flex items-center gap-2">
            {saving ? <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <Flag className="w-4 h-4" />}
            Flag At-Risk
          </button>
        </div>
      </div>
    </div>
  );
}

function OutreachModal({ studentId, onClose, onSave }) {
  const [form, setForm] = useState({ outreach_type: 'Call', notes: '', outcome: '', follow_up_required: false, follow_up_date: '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.post('/outreach', { student_id: studentId, ...form });
      onSave();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b border-gray-100">
          <h2 className="font-heading text-xl font-bold text-gray-900">Log Outreach</h2>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Type</label>
            <select value={form.outreach_type} onChange={e => setForm(f => ({ ...f, outreach_type: e.target.value }))} className="select-field">
              {['Call', 'Voicemail', 'SMS', 'Email', 'In-Person', 'Form Submission'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes</label>
            <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="input-field h-20 resize-none" placeholder="What was discussed..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Outcome</label>
            <input value={form.outcome} onChange={e => setForm(f => ({ ...f, outcome: e.target.value }))} className="input-field" placeholder="Result of the interaction" />
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.follow_up_required} onChange={e => setForm(f => ({ ...f, follow_up_required: e.target.checked }))} className="rounded border-gray-300 text-navy-500 focus:ring-navy-500" />
            Follow-up required
          </label>
          {form.follow_up_required && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Follow-up Date</label>
              <input type="date" value={form.follow_up_date} onChange={e => setForm(f => ({ ...f, follow_up_date: e.target.value }))} className="input-field" />
            </div>
          )}
        </div>
        <div className="p-6 border-t border-gray-100 flex gap-2 justify-end">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary disabled:opacity-50 inline-flex items-center gap-2">
            {saving ? <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <Send className="w-4 h-4" />}
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
