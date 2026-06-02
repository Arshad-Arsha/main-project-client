import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ticketsAPI, enumsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Plus, MessageSquare, X, Send } from 'lucide-react';

function StatusBadge({ status }) {
  const map = { Open: 'badge-open', 'In Progress': 'badge-in-progress', Resolved: 'badge-resolved' };
  return <span className={`badge ${map[status] || 'badge-open'}`}>{status}</span>;
}
function PriBadge({ p }) {
  return <span className={`badge badge-${p.toLowerCase()}`}>{p}</span>;
}

export default function TicketsPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [selected, setSelected] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [comment, setComment] = useState('');
  const [form, setForm] = useState({ category: '', subject: '', description: '', priority: 'Medium' });
  const [categories, setCategories] = useState([]);
  const [priorities, setPriorities] = useState([]);

  const fetchTickets = async () => {
    try {
      const [res, e] = await Promise.all([ticketsAPI.getAll({ employeeId: user.id }), enumsAPI.getAll()]);
      setTickets(res.data);
      setCategories(e.data.ticketCategories || []);
      setPriorities(e.data.ticketPriorities || []);
    }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTickets(); }, []);

  const filtered = activeTab === 'all' ? tickets : tickets.filter(t => t.status === activeTab);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.category || !form.subject || !form.description) return toast.error('Fill all fields');
    try {
      await ticketsAPI.create({ ...form, employeeId: user.id, employeeName: user.name, department: user.department });
      toast.success('Ticket created!');
      setShowNew(false);
      setForm({ category: '', subject: '', description: '', priority: 'Medium' });
      fetchTickets();
    } catch { toast.error('Failed to create ticket'); }
  };

  const handleComment = async () => {
    if (!comment.trim()) return;
    try {
      const res = await ticketsAPI.addComment(selected.id, { author: user.name, text: comment });
      setSelected(res.data);
      setComment('');
      fetchTickets();
    } catch { toast.error('Failed to add comment'); }
  };

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div><h1>HR Tickets</h1><p>Raise and track HR support requests</p></div>
        <button className="btn btn-primary" onClick={() => setShowNew(true)}><Plus size={16} /> New Ticket</button>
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
          : filtered.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">🎫</div><h3>No tickets</h3><p>No HR tickets found</p></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filtered.map(t => (
                <div key={t.id} onClick={() => setSelected(t)}
                  style={{ padding: 16, borderRadius: 12, border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)', cursor: 'pointer', transition: 'all 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.3)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{t.subject}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{t.category} · #{t.id}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 400 }}>{t.description}</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, flexShrink: 0 }}>
                      <StatusBadge status={t.status} />
                      <PriBadge p={t.priority} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 10, fontSize: 11, color: 'var(--text-muted)' }}>
                    <span><MessageSquare size={12} style={{ verticalAlign: 'middle', marginRight: 3 }} />{t.comments?.length || 0} comments</span>
                    <span>{new Date(t.createdAt).toLocaleDateString()}</span>
                    {t.assignedTo && <span>Assigned: {t.assignedTo}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
      </div>

      {/* New Ticket Modal */}
      {showNew && (
        <div className="modal-overlay" onClick={() => setShowNew(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Create HR Ticket</span>
              <button onClick={() => setShowNew(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-select" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                    <option value="" style={{ color: '#000' }}>Select category</option>
                    {categories.map(c => <option key={c} style={{ color: '#000' }}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-select" value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}>
                    {priorities.map(p => <option key={p} style={{ color: '#000' }}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Subject</label>
                <input className="form-input" placeholder="Brief description of your issue" value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" placeholder="Provide detailed information..." value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={4} />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowNew(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary"><Send size={15} /> Submit Ticket</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Ticket #{selected.id}</span>
              <button onClick={() => setSelected(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
            </div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
              <StatusBadge status={selected.status} />
              <PriBadge p={selected.priority} />
              <span className="badge" style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)' }}>{selected.category}</span>
            </div>
            <h3 style={{ marginBottom: 8 }}>{selected.subject}</h3>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 20, lineHeight: 1.6 }}>{selected.description}</p>

            <div className="divider" />
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Comments ({selected.comments?.length || 0})</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16, maxHeight: 200, overflowY: 'auto' }}>
              {selected.comments?.length ? selected.comments.map((c, i) => (
                <div key={i} style={{ padding: '10px 12px', borderRadius: 10, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)' }}>
                  <div style={{ fontWeight: 600, fontSize: 12, marginBottom: 4, color: 'var(--primary-light)' }}>{c.author}</div>
                  <div style={{ fontSize: 13 }}>{c.text}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>{new Date(c.time).toLocaleString()}</div>
                </div>
              )) : <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No comments yet.</div>}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="form-input" placeholder="Add a comment..." value={comment} onChange={e => setComment(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleComment()} />
              <button className="btn btn-primary" onClick={handleComment}><Send size={14} /></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
