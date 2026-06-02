import { useState, useEffect } from 'react';
import { announcementsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, X } from 'lucide-react';

const TYPES = ['Event', 'Policy Update', 'Reminder', 'Alert', 'General'];
const PRIORITIES = ['low', 'medium', 'high'];

export default function AnnouncementsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', type: 'General', priority: 'medium', author: 'Admin Team', expiresAt: '' });

  const fetchItems = async () => {
    try { const res = await announcementsAPI.getAll(); setItems(res.data); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchItems(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title || !form.message) return toast.error('Fill all fields');
    try {
      await announcementsAPI.create(form);
      toast.success('Announcement posted!');
      setShowModal(false);
      setForm({ title: '', message: '', type: 'General', priority: 'medium', author: 'Admin Team', expiresAt: '' });
      fetchItems();
    } catch { toast.error('Failed'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this announcement?')) return;
    try { await announcementsAPI.delete(id); toast.success('Deleted'); fetchItems(); }
    catch { toast.error('Failed'); }
  };

  const TYPE_EMOJI = { Event: '🎉', 'Policy Update': '📋', Reminder: '🔔', Alert: '⚠️', General: '📢' };
  const PRI_COLORS = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' };

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div><h1>Announcements</h1><p>Post and manage company announcements</p></div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> New Announcement</button>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" /></div>
        : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {items.map(a => (
              <div key={a.id} className="card card-hover" style={{ borderLeft: `4px solid ${PRI_COLORS[a.priority]}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: 20 }}>{TYPE_EMOJI[a.type] || '📢'}</span>
                      <span className={`badge badge-${a.priority === 'high' ? 'high' : a.priority === 'medium' ? 'medium' : 'low'}`}>{a.priority}</span>
                      <span className="badge" style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)' }}>{a.type}</span>
                    </div>
                    <h3 style={{ fontSize: 16, marginBottom: 8 }}>{a.title}</h3>
                    <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 10 }}>{a.message}</p>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      By {a.author} · {new Date(a.createdAt).toLocaleDateString()}
                      {a.expiresAt && ` · Expires ${new Date(a.expiresAt).toLocaleDateString()}`}
                    </div>
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(a.id)} style={{ marginLeft: 16, flexShrink: 0 }}><Trash2 size={13} /></button>
                </div>
              </div>
            ))}
            {items.length === 0 && <div className="empty-state card"><div className="empty-icon">📢</div><h3>No announcements</h3><p>Post your first announcement!</p></div>}
          </div>
        )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">New Announcement</span>
              <button onClick={() => setShowModal(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="form-group"><label className="form-label">Title *</label><input className="form-input" placeholder="Announcement title..." value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} /></div>
              <div className="form-grid">
                <div className="form-group"><label className="form-label">Type</label><select className="form-select" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>{TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
                <div className="form-group"><label className="form-label">Priority</label><select className="form-select" value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}>{PRIORITIES.map(p => <option key={p}>{p}</option>)}</select></div>
              </div>
              <div className="form-grid">
                <div className="form-group"><label className="form-label">Author</label><input className="form-input" value={form.author} onChange={e => setForm(p => ({ ...p, author: e.target.value }))} /></div>
                <div className="form-group"><label className="form-label">Expires On</label><input className="form-input" type="date" value={form.expiresAt} onChange={e => setForm(p => ({ ...p, expiresAt: e.target.value }))} /></div>
              </div>
              <div className="form-group"><label className="form-label">Message *</label><textarea className="form-textarea" rows={4} placeholder="Announcement content..." value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} /></div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary"><Plus size={15} /> Post</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
