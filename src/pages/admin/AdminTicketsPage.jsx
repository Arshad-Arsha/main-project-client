import { useState, useEffect } from 'react';
import { ticketsAPI, enumsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { X, Send } from 'lucide-react';

function StatusBadge({ status }) {
  const map = { Open: 'badge-open', 'In Progress': 'badge-in-progress', Resolved: 'badge-resolved' };
  return <span className={`badge ${map[status] || 'badge-open'}`}>{status}</span>;
}

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [comment, setComment] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [ticketStatuses, setTicketStatuses] = useState([]);

  const fetchTickets = async () => {
    try {
      const [res, e] = await Promise.all([ticketsAPI.getAll(), enumsAPI.getAll()]);
      setTickets(res.data);
      setTicketStatuses(e.data.ticketStatuses || []);
    }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchTickets(); }, []);

  const filtered = activeTab === 'all' ? tickets : tickets.filter(t => t.status === activeTab);

  const updateStatus = async (id, status) => {
    try {
      await ticketsAPI.update(id, { status, assignedTo: 'Admin User' });
      toast.success(`Status updated to ${status}`);
      if (selected?.id === id) setSelected(prev => ({ ...prev, status, assignedTo: 'Admin User' }));
      fetchTickets();
    } catch { toast.error('Failed'); }
  };

  const handleComment = async () => {
    if (!comment.trim()) return;
    try {
      const res = await ticketsAPI.addComment(selected.id, { author: 'Admin User', text: comment });
      setSelected(res.data); setComment(''); fetchTickets();
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="fade-in">
      <div className="page-header"><h1>HR Ticket Management</h1><p>Review and resolve employee HR tickets</p></div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { s: 'Open', color: '#6366f1', bg: 'rgba(99,102,241,0.12)', emoji: '📬' },
          { s: 'In Progress', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', emoji: '⚙️' },
          { s: 'Resolved', color: '#10b981', bg: 'rgba(16,185,129,0.12)', emoji: '✅' },
        ].map(({ s, color, bg, emoji }) => (
          <div key={s} className="stat-card" style={{ cursor: 'pointer' }} onClick={() => setActiveTab(s)}>
            <div className="stat-icon" style={{ background: bg }}><span style={{ fontSize: 22 }}>{emoji}</span></div>
            <div className="stat-info"><div className="stat-value" style={{ color }}>{tickets.filter(t => t.status === s).length}</div><div className="stat-label">{s}</div></div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="tabs">
          {['all', 'Open', 'In Progress', 'Resolved'].map(t => (
            <button key={t} className={`tab-btn ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
              {t === 'all' ? 'All' : t}
            </button>
          ))}
        </div>

        {loading ? <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" /></div>
          : filtered.length === 0 ? <div className="empty-state"><div className="empty-icon">🎫</div><h3>No tickets</h3></div>
          : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Subject</th><th>Employee</th><th>Category</th><th>Priority</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
                <tbody>
                  {filtered.map(t => (
                    <tr key={t.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(t)}>
                      <td style={{ fontWeight: 600 }}>{t.subject}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{t.employeeName}</td>
                      <td>{t.category}</td>
                      <td><span className={`badge badge-${t.priority.toLowerCase()}`}>{t.priority}</span></td>
                      <td><StatusBadge status={t.status} /></td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(t.createdAt).toLocaleDateString()}</td>
                      <td onClick={e => e.stopPropagation()}>
                        <select className="form-select" style={{ padding: '4px 8px', fontSize: 12, width: 120 }}
                          value={t.status} onChange={e => updateStatus(t.id, e.target.value)}>
                          {ticketStatuses.map(s => <option key={s} style={{ color: '#000' }}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Ticket #{selected.id}</span>
              <button onClick={() => setSelected(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <StatusBadge status={selected.status} />
              <span className={`badge badge-${selected.priority.toLowerCase()}`}>{selected.priority}</span>
              <span className="badge" style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)' }}>{selected.category}</span>
            </div>
            <h3 style={{ marginBottom: 8 }}>{selected.subject}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.6, marginBottom: 16 }}>{selected.description}</p>
            <div className="info-row"><span className="info-label">Submitted by</span><span>{selected.employeeName} ({selected.department})</span></div>
            <div className="info-row"><span className="info-label">Assigned to</span><span>{selected.assignedTo || 'Unassigned'}</span></div>
            <div className="divider" />
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Comments</div>
            <div style={{ maxHeight: 160, overflowY: 'auto', marginBottom: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {selected.comments?.length ? selected.comments.map((c, i) => (
                <div key={i} style={{ padding: '10px 12px', borderRadius: 10, background: 'rgba(255,255,255,0.04)' }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--primary-light)', marginBottom: 4 }}>{c.author}</div>
                  <div style={{ fontSize: 13 }}>{c.text}</div>
                </div>
              )) : <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No comments</div>}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="form-input" placeholder="Add admin comment..." value={comment} onChange={e => setComment(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleComment()} />
              <button className="btn btn-primary" onClick={handleComment}><Send size={14} /></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
