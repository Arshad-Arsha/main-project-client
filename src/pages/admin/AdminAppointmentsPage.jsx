import { useState, useEffect } from 'react';
import { appointmentsAPI } from '../../services/api';
import toast from 'react-hot-toast';

function StatusBadge({ status }) {
  const map = { Pending: 'badge-pending', Confirmed: 'badge-confirmed', Completed: 'badge-completed' };
  return <span className={`badge ${map[status] || 'badge-pending'}`}>{status}</span>;
}

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  const fetchApts = async () => {
    try { const res = await appointmentsAPI.getAll(); setAppointments(res.data); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchApts(); }, []);

  const filtered = activeTab === 'all' ? appointments : appointments.filter(a => a.status === activeTab);

  const updateStatus = async (id, status) => {
    try { await appointmentsAPI.update(id, { status }); toast.success('Status updated'); fetchApts(); }
    catch { toast.error('Failed'); }
  };

  return (
    <div className="fade-in">
      <div className="page-header"><h1>Wellness Appointments</h1><p>Manage all employee wellness sessions</p></div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { s: 'Pending', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', emoji: '⏳' },
          { s: 'Confirmed', color: '#10b981', bg: 'rgba(16,185,129,0.12)', emoji: '✅' },
          { s: 'Completed', color: '#06b6d4', bg: 'rgba(6,182,212,0.12)', emoji: '🏁' },
        ].map(({ s, color, bg, emoji }) => (
          <div key={s} className="stat-card" style={{ cursor: 'pointer' }} onClick={() => setActiveTab(s)}>
            <div className="stat-icon" style={{ background: bg }}><span style={{ fontSize: 22 }}>{emoji}</span></div>
            <div className="stat-info"><div className="stat-value" style={{ color }}>{appointments.filter(a => a.status === s).length}</div><div className="stat-label">{s}</div></div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="tabs">
          {['all', 'Pending', 'Confirmed', 'Completed'].map(t => (
            <button key={t} className={`tab-btn ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>{t === 'all' ? 'All' : t}</button>
          ))}
        </div>

        {loading ? <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" /></div>
          : filtered.length === 0 ? <div className="empty-state"><div className="empty-icon">📅</div><h3>No appointments</h3></div>
          : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Employee</th><th>Counselor</th><th>Specialty</th><th>Date & Time</th><th>Type</th><th>Mode</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {filtered.map(a => (
                    <tr key={a.id}>
                      <td style={{ fontWeight: 600 }}>{a.employeeName}</td>
                      <td>{a.counselorName}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{a.counselorSpecialty}</td>
                      <td style={{ fontSize: 12 }}>{a.date} · {a.time}</td>
                      <td style={{ fontSize: 12 }}>{a.type}</td>
                      <td style={{ fontSize: 12 }}>{a.mode}</td>
                      <td><StatusBadge status={a.status} /></td>
                      <td>
                        <select className="form-select" style={{ padding: '4px 8px', fontSize: 12, width: 120 }}
                          value={a.status} onChange={e => updateStatus(a.id, e.target.value)}>
                          <option>Pending</option>
                          <option>Confirmed</option>
                          <option>Completed</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
    </div>
  );
}
