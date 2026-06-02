import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { leavesAPI, enumsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Plus, Calendar, Trash2, X } from 'lucide-react';
import { format } from 'date-fns';

function StatusBadge({ status }) {
  const map = { Pending: 'badge-pending', Approved: 'badge-approved', Rejected: 'badge-rejected' };
  return <span className={`badge ${map[status]}`}>{status}</span>;
}

export default function LeavesPage() {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [form, setForm] = useState({ type: '', startDate: '', endDate: '', reason: '' });
  const [submitting, setSubmitting] = useState(false);
  const [leaveTypes, setLeaveTypes] = useState([]);

  const fetchLeaves = async () => {
    try {
      const [res, e] = await Promise.all([leavesAPI.getAll({ employeeId: user.id }), enumsAPI.getAll()]);
      setLeaves(res.data);
      setLeaveTypes(e.data.leaveTypes || []);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchLeaves(); }, []);

  const filtered = activeTab === 'all' ? leaves : leaves.filter(l => l.status === activeTab);

  const calcDays = (s, e) => {
    if (!s || !e) return 0;
    const diff = new Date(e) - new Date(s);
    return Math.max(Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1, 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.type || !form.startDate || !form.endDate || !form.reason)
      return toast.error('Please fill all fields');
    if (new Date(form.endDate) < new Date(form.startDate))
      return toast.error('End date must be after start date');
    setSubmitting(true);
    try {
      await leavesAPI.create({
        ...form,
        employeeId: user.id,
        employeeName: user.name,
        department: user.department,
        days: calcDays(form.startDate, form.endDate),
      });
      toast.success('Leave request submitted!');
      setShowModal(false);
      setForm({ type: '', startDate: '', endDate: '', reason: '' });
      fetchLeaves();
    } catch { toast.error('Submission failed'); }
    finally { setSubmitting(false); }
  };

  const handleCancel = async (id) => {
    if (!confirm('Cancel this leave request?')) return;
    try { await leavesAPI.delete(id); toast.success('Request cancelled'); fetchLeaves(); }
    catch { toast.error('Failed'); }
  };

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1>Leave Management</h1>
          <p>Apply for leaves and track their status</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> Apply Leave</button>
      </div>

      {/* Balance cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Annual Leave', balance: user?.leaveBalance?.annual || 0, color: '#6366f1', emoji: '🌴' },
          { label: 'Sick Leave', balance: user?.leaveBalance?.sick || 0, color: '#ef4444', emoji: '🏥' },
          { label: 'Casual Leave', balance: user?.leaveBalance?.casual || 0, color: '#10b981', emoji: '☕' },
        ].map(c => (
          <div key={c.label} className="card" style={{ textAlign: 'center', borderColor: `${c.color}22` }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{c.emoji}</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: c.color, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{c.balance}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{c.label} Days</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="tabs" style={{ marginBottom: 20 }}>
          {['all', 'Pending', 'Approved', 'Rejected'].map(t => (
            <button key={t} className={`tab-btn ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
              {t === 'all' ? 'All' : t} {t !== 'all' && <span style={{ fontSize: 11 }}>({leaves.filter(l => l.status === t).length})</span>}
            </button>
          ))}
        </div>

        {loading ? <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" /></div>
          : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3>No leave requests</h3>
              <p>You haven't submitted any leave requests yet</p>
              <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setShowModal(true)}><Plus size={16} /> Apply Now</button>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Type</th><th>Period</th><th>Days</th><th>Reason</th><th>Status</th><th>Note</th><th></th></tr></thead>
                <tbody>
                  {filtered.map(l => (
                    <tr key={l.id}>
                      <td><span style={{ fontWeight: 600 }}>{l.type}</span></td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{l.startDate} → {l.endDate}</td>
                      <td><span style={{ fontWeight: 700 }}>{l.days}</span></td>
                      <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>{l.reason}</td>
                      <td><StatusBadge status={l.status} /></td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{l.reviewNote || '—'}</td>
                      <td>
                        {l.status === 'Pending' && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleCancel(l.id)}><Trash2 size={13} /></button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Apply for Leave</span>
              <button className="btn-icon" onClick={() => setShowModal(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Leave Type</label>
                <select className="form-select" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                  <option value="" style={{ color: '#000' }}>Select type</option>
                  {leaveTypes.map(t => <option key={t} style={{ color: '#000' }}>{t}</option>)}
                </select>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Start Date</label>
                  <input className="form-input" type="date" value={form.startDate} min={format(new Date(), 'yyyy-MM-dd')} onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date</label>
                  <input className="form-input" type="date" value={form.endDate} min={form.startDate || format(new Date(), 'yyyy-MM-dd')} onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))} />
                </div>
              </div>
              {form.startDate && form.endDate && (
                <div style={{ marginBottom: 14, padding: '10px 14px', borderRadius: 8, background: 'rgba(99,102,241,0.1)', fontSize: 13, color: 'var(--primary-light)' }}>
                  📅 Duration: <strong>{calcDays(form.startDate, form.endDate)} day(s)</strong>
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Reason</label>
                <textarea className="form-textarea" placeholder="Briefly describe the reason..." value={form.reason} onChange={e => setForm(p => ({ ...p, reason: e.target.value }))} rows={3} />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Submitting…' : <><Calendar size={15} /> Submit Request</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
