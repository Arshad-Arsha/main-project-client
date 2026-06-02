import { useState, useEffect } from 'react';
import { leavesAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, X } from 'lucide-react';

function StatusBadge({ status }) {
  const map = { Pending: 'badge-pending', Approved: 'badge-approved', Rejected: 'badge-rejected' };
  return <span className={`badge ${map[status]}`}>{status}</span>;
}

export default function AdminLeavesPage() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Pending');
  const [reviewing, setReviewing] = useState(null);
  const [note, setNote] = useState('');

  const fetchLeaves = async () => {
    try { const res = await leavesAPI.getAll(); setLeaves(res.data); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchLeaves(); }, []);

  const filtered = leaves.filter(l => l.status === activeTab);

  const handleAction = async (id, status) => {
    try {
      await leavesAPI.update(id, { status, reviewedBy: 'Admin User', reviewNote: note });
      toast.success(`Leave ${status.toLowerCase()}!`);
      setReviewing(null); setNote('');
      fetchLeaves();
    } catch { toast.error('Action failed'); }
  };

  return (
    <div className="fade-in">
      <div className="page-header"><h1>Leave Approvals</h1><p>Review and manage employee leave requests</p></div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Pending', count: leaves.filter(l => l.status === 'Pending').length, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', emoji: '⏳' },
          { label: 'Approved', count: leaves.filter(l => l.status === 'Approved').length, color: '#10b981', bg: 'rgba(16,185,129,0.12)', emoji: '✅' },
          { label: 'Rejected', count: leaves.filter(l => l.status === 'Rejected').length, color: '#ef4444', bg: 'rgba(239,68,68,0.12)', emoji: '❌' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ cursor: 'pointer' }} onClick={() => setActiveTab(s.label)}>
            <div className="stat-icon" style={{ background: s.bg }}><span style={{ fontSize: 22 }}>{s.emoji}</span></div>
            <div className="stat-info"><div className="stat-value" style={{ color: s.color }}>{s.count}</div><div className="stat-label">{s.label} Leaves</div></div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="tabs" style={{ marginBottom: 20 }}>
          {['Pending', 'Approved', 'Rejected'].map(t => (
            <button key={t} className={`tab-btn ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>{t}</button>
          ))}
        </div>

        {loading ? <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" /></div>
          : filtered.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📭</div><h3>No {activeTab.toLowerCase()} leaves</h3></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Employee</th><th>Department</th><th>Type</th><th>Period</th><th>Days</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {filtered.map(l => (
                    <tr key={l.id}>
                      <td><span style={{ fontWeight: 600 }}>{l.employeeName}</span></td>
                      <td style={{ color: 'var(--text-muted)' }}>{l.department}</td>
                      <td>{l.type}</td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{l.startDate} → {l.endDate}</td>
                      <td style={{ fontWeight: 700 }}>{l.days}</td>
                      <td style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-muted)', fontSize: 12 }}>{l.reason}</td>
                      <td><StatusBadge status={l.status} /></td>
                      <td>
                        {l.status === 'Pending' && (
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-success btn-sm" onClick={() => { setReviewing({ ...l, action: 'Approved' }); }}><CheckCircle size={13} /> Approve</button>
                            <button className="btn btn-danger btn-sm" onClick={() => { setReviewing({ ...l, action: 'Rejected' }); }}><XCircle size={13} /> Reject</button>
                          </div>
                        )}
                        {l.status !== 'Pending' && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{l.reviewNote || '—'}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>

      {/* Review Modal */}
      {reviewing && (
        <div className="modal-overlay" onClick={() => setReviewing(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{reviewing.action === 'Approved' ? '✅ Approve' : '❌ Reject'} Leave</span>
              <button onClick={() => setReviewing(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
            </div>
            <div style={{ padding: '14px 16px', borderRadius: 10, background: 'rgba(255,255,255,0.04)', marginBottom: 16 }}>
              <div className="info-row"><span className="info-label">Employee</span><span style={{ fontWeight: 600 }}>{reviewing.employeeName}</span></div>
              <div className="info-row"><span className="info-label">Leave Type</span><span>{reviewing.type}</span></div>
              <div className="info-row"><span className="info-label">Period</span><span>{reviewing.startDate} → {reviewing.endDate}</span></div>
              <div className="info-row"><span className="info-label">Days</span><span style={{ fontWeight: 700 }}>{reviewing.days}</span></div>
            </div>
            <div className="form-group">
              <label className="form-label">Review Note (optional)</label>
              <textarea className="form-textarea" rows={3} placeholder="Add a note for the employee..." value={note} onChange={e => setNote(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setReviewing(null)}>Cancel</button>
              <button className={`btn ${reviewing.action === 'Approved' ? 'btn-success' : 'btn-danger'}`} onClick={() => handleAction(reviewing.id, reviewing.action)}>
                {reviewing.action === 'Approved' ? <><CheckCircle size={15} /> Approve</> : <><XCircle size={15} /> Reject</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
