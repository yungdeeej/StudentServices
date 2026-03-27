import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import { Save, UserPlus, Link as LinkIcon, Mail, Users, CheckCircle2 } from 'lucide-react';

export default function Settings() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('links');
  const [settings, setSettings] = useState({});
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [newStaff, setNewStaff] = useState({ email: '', password: '', first_name: '', last_name: '', role: 'staff', campus: '' });

  useEffect(() => {
    Promise.all([
      api.get('/settings').then(setSettings),
      user?.role === 'admin' ? api.get('/settings/staff').then(setStaff) : Promise.resolve()
    ]).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleSaveSettings = async () => {
    try {
      await api.put('/settings', settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddStaff = async () => {
    try {
      const result = await api.post('/settings/staff', newStaff);
      setStaff(s => [result, ...s]);
      setNewStaff({ email: '', password: '', first_name: '', last_name: '', role: 'staff', campus: '' });
    } catch (err) {
      alert(err.message);
    }
  };

  const tabs = [
    { id: 'links', label: 'Links & URLs', icon: LinkIcon },
    { id: 'email', label: 'Email Config', icon: Mail },
    ...(user?.role === 'admin' ? [{ id: 'staff', label: 'Staff', icon: Users }] : []),
  ];

  const linkFields = [
    { key: 'moodle_link', label: 'Moodle Shell URL' },
    { key: 'web_form_link', label: 'Web Form URL' },
    { key: 'booking_link', label: 'Booking Link URL' },
    { key: 'support_link', label: 'Support Page URL' },
    { key: 'academic_support_link', label: 'Academic Support URL' },
    { key: 'external_resources_link', label: 'External Resources URL' },
    { key: 'post_orientation_survey', label: 'Post-Orientation Survey URL' },
    { key: 'graduate_exit_survey', label: 'Graduate Exit Survey URL' },
    { key: 'withdrawal_survey', label: 'Withdrawal Survey URL' },
  ];

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-navy-500 border-t-transparent rounded-full" /></div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-heading text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Configure links, email, and staff accounts</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
              activeTab === tab.id ? 'text-navy-500 border-navy-500' : 'text-gray-500 border-transparent hover:text-gray-700'
            }`}
          >
            <tab.icon className="w-4 h-4" /> {tab.label}
          </button>
        ))}
      </div>

      {/* Links */}
      {activeTab === 'links' && (
        <div className="card p-6 space-y-4">
          <p className="text-sm text-gray-500 mb-4">These URLs are used as merge tags in email templates. Update them to match your institution's links.</p>
          {linkFields.map(field => (
            <div key={field.key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
              <input
                value={settings[field.key] || ''}
                onChange={e => setSettings(s => ({ ...s, [field.key]: e.target.value }))}
                className="input-field"
                placeholder="https://..."
              />
            </div>
          ))}
          <div className="flex items-center gap-3 pt-2">
            <button onClick={handleSaveSettings} className="btn-primary inline-flex items-center gap-2">
              <Save className="w-4 h-4" /> Save Settings
            </button>
            {saved && <span className="text-sm text-emerald-600 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Saved!</span>}
          </div>
        </div>
      )}

      {/* Email Config */}
      {activeTab === 'email' && (
        <div className="card p-6">
          <p className="text-sm text-gray-500 mb-4">Email configuration is managed via environment variables on the server. Contact your system administrator to update SMTP settings.</p>
          <div className="bg-navy-50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-navy-700 mb-2">Current Environment Variables</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm font-mono">
              <div><span className="text-gray-500">SMTP_HOST:</span> <span className="text-navy-700">Configured</span></div>
              <div><span className="text-gray-500">SMTP_PORT:</span> <span className="text-navy-700">Configured</span></div>
              <div><span className="text-gray-500">SENDER_EMAIL:</span> <span className="text-navy-700">Configured</span></div>
              <div><span className="text-gray-500">SENDER_NAME:</span> <span className="text-navy-700">Configured</span></div>
            </div>
          </div>
        </div>
      )}

      {/* Staff Management */}
      {activeTab === 'staff' && (
        <div className="space-y-4">
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><UserPlus className="w-4 h-4" /> Add New Staff Member</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input value={newStaff.first_name} onChange={e => setNewStaff(s => ({ ...s, first_name: e.target.value }))} className="input-field" placeholder="First Name" />
              <input value={newStaff.last_name} onChange={e => setNewStaff(s => ({ ...s, last_name: e.target.value }))} className="input-field" placeholder="Last Name" />
              <input value={newStaff.email} onChange={e => setNewStaff(s => ({ ...s, email: e.target.value }))} className="input-field" placeholder="Email" type="email" />
              <input value={newStaff.password} onChange={e => setNewStaff(s => ({ ...s, password: e.target.value }))} className="input-field" placeholder="Password" type="password" />
              <select value={newStaff.role} onChange={e => setNewStaff(s => ({ ...s, role: e.target.value }))} className="select-field">
                <option value="staff">Staff</option>
                <option value="coordinator">Coordinator</option>
                <option value="admin">Admin</option>
              </select>
              <input value={newStaff.campus} onChange={e => setNewStaff(s => ({ ...s, campus: e.target.value }))} className="input-field" placeholder="Campus" />
            </div>
            <button onClick={handleAddStaff} className="btn-primary mt-3 inline-flex items-center gap-2">
              <UserPlus className="w-4 h-4" /> Add Staff
            </button>
          </div>

          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Name</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Email</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Role</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Campus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {staff.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-medium">{s.first_name} {s.last_name}</td>
                    <td className="px-4 py-3 text-gray-600">{s.email}</td>
                    <td className="px-4 py-3"><span className="badge bg-navy-50 text-navy-600">{s.role}</span></td>
                    <td className="px-4 py-3 text-gray-600">{s.campus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
