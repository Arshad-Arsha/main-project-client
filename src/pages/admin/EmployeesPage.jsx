import { useState, useEffect } from 'react';
import { usersAPI, enumsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit2, X, Search } from 'lucide-react';

export default function EmployeesPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'employee', department: 'IT', phone: '' });
  const [depts, setDepts] = useState([]);
  const [roles, setRoles] = useState([]);

  const fetchUsers = async () => {
    try {
      const [res, e] = await Promise.all([usersAPI.getAll(), enumsAPI.getAll()]);
      setUsers(res.data);
      setDepts(e.data.departments || []);
      setRoles(e.data.roles || []);
    }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchUsers(); }, []);

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.department.toLowerCase().includes(search.toLowerCase())
  );

  const openEdit = (u) => {
    setEditing(u);
    setForm({ name: u.name, email: u.email, password: '', role: u.role, department: u.department, phone: u.phone || '' });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || (!editing && !form.password)) return toast.error('Fill required fields');
    try {
      const data = { ...form, avatar: form.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() };
      if (!form.password) delete data.password;
      if (editing) { await usersAPI.update(editing.id, data); toast.success('Employee updated'); }
      else { await usersAPI.create({ ...data, joinDate: new Date().toISOString().split('T')[0] }); toast.success('Employee added'); }
      setShowModal(false); setEditing(null);
      setForm({ name: '', email: '', password: '', role: 'employee', department: 'IT', phone: '' });
      fetchUsers();
    } catch { toast.error('Operation failed'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this employee?')) return;
    try { await usersAPI.delete(id); toast.success('Deleted'); fetchUsers(); }
    catch { toast.error('Failed'); }
  };

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div><h1>Employee Management</h1><p>Manage all employees and their profiles</p></div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setForm({ name: '', email: '', password: '', role: 'employee', department: 'IT', phone: '' }); setShowModal(true); }}>
          <Plus size={16} /> Add Employee
        </button>
      </div>

      <div className="card">
        <div style={{ marginBottom: 16 }}>
          <div className="search-bar">
            <Search size={16} color="var(--text-muted)" />
            <input placeholder="Search by name, email, department..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {loading ? <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" /></div> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Employee</th><th>Email</th><th>Department</th><th>Role</th><th>Joined</th><th>Leave Balance</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar" style={{ width: 34, height: 34, fontSize: 12 }}>{u.avatar}</div>
                        <span style={{ fontWeight: 600 }}>{u.name}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                    <td>{u.department}</td>
                    <td><span className={`badge ${u.role === 'admin' ? 'badge-open' : 'badge-confirmed'}`} style={{ textTransform: 'capitalize' }}>{u.role}</span></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{u.joinDate}</td>
                    <td style={{ fontSize: 12 }}>
                      <span title="Annual">🌴 {u.leaveBalance?.annual}</span>
                      {' · '}
                      <span title="Sick">🏥 {u.leaveBalance?.sick}</span>
                      {' · '}
                      <span title="Casual">☕ {u.leaveBalance?.casual}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(u)}><Edit2 size={13} /></button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="empty-state"><div className="empty-icon">👥</div><h3>No employees found</h3></div>}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editing ? 'Edit Employee' : 'Add Employee'}</span>
              <button onClick={() => setShowModal(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group"><label className="form-label">Full Name *</label><input className="form-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="John Smith" /></div>
                <div className="form-group"><label className="form-label">Email *</label><input className="form-input" type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="john@company.com" /></div>
                <div className="form-group"><label className="form-label">Password {editing ? '(leave blank to keep)' : '*'}</label><input className="form-input" type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder="••••••••" /></div>
                <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+91 ..." /></div>
                <div className="form-group"><label className="form-label">Department</label><select className="form-select" value={form.department} onChange={e => setForm(p => ({ ...p, department: e.target.value }))}>{depts.map(d => <option key={d} style={{ color: '#000' }}>{d}</option>)}</select></div>
                <div className="form-group"><label className="form-label">Role</label><select className="form-select" value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}>{roles.map(r => <option key={r} style={{ color: '#000' }}>{r}</option>)}</select></div>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Add Employee'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
