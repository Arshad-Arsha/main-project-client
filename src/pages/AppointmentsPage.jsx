import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { appointmentsAPI, counselorsAPI, enumsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Plus, Star, X, Calendar } from 'lucide-react';

function StatusBadge({ status }) {
  const map = { Pending: 'badge-pending', Confirmed: 'badge-confirmed', Completed: 'badge-completed' };
  return <span className={`badge ${map[status] || 'badge-pending'}`}>{status}</span>;
}

export default function AppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [counselors, setCounselors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [step, setStep] = useState(1);
  const [selected, setSelected] = useState(null); // selected counselor
  const [form, setForm] = useState({ type: '', date: '', time: '', mode: 'Video Call', notes: '' });
  const [apptTypes, setApptTypes] = useState([]);
  const [modes, setModes] = useState([]);

  const fetchData = async () => {
    try {
      const [a, c, e] = await Promise.all([
        appointmentsAPI.getAll({ employeeId: user.id }),
        counselorsAPI.getAll(),
        enumsAPI.getAll(),
      ]);
      setAppointments(a.data);
      setCounselors(c.data);
      setApptTypes(e.data.appointmentTypes || []);
      setModes(e.data.appointmentModes || []);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleBook = async () => {
    if (!selected || !form.type || !form.date || !form.time || !form.mode)
      return toast.error('Please complete all fields');
    try {
      await appointmentsAPI.create({
        employeeId: user.id,
        employeeName: user.name,
        counselorName: selected.name,
        counselorSpecialty: selected.specialty,
        ...form,
      });
      toast.success('Appointment booked!');
      setShowModal(false);
      setStep(1); setSelected(null);
      setForm({ type: '', date: '', time: '', mode: 'Video Call', notes: '' });
      fetchData();
    } catch { toast.error('Booking failed'); }
  };

  const handleCancel = async (id) => {
    if (!confirm('Cancel this appointment?')) return;
    try { await appointmentsAPI.delete(id); toast.success('Cancelled'); fetchData(); }
    catch { toast.error('Failed'); }
  };

  const upcoming = appointments.filter(a => a.status !== 'Completed');
  const past = appointments.filter(a => a.status === 'Completed');

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div><h1>Wellness Appointments</h1><p>Book sessions with our wellness experts</p></div>
        <button className="btn btn-primary" onClick={() => { setShowModal(true); setStep(1); }}><Plus size={16} /> Book Session</button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 24 }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 28, marginBottom: 6 }}>📅</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--primary)' }}>{upcoming.length}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Upcoming Sessions</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 28, marginBottom: 6 }}>✅</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--success)' }}>{past.length}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Completed Sessions</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 28, marginBottom: 6 }}>👩‍⚕️</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--secondary)' }}>{counselors.filter(c => c.available).length}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Available Counselors</div>
        </div>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" /></div> : (
        <>
          {/* Upcoming */}
          {upcoming.length > 0 && (
            <div className="card" style={{ marginBottom: 20 }}>
              <div className="section-header"><span className="section-title">Upcoming Sessions</span></div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 14 }}>
                {upcoming.map(a => (
                  <div key={a.id} style={{ padding: 16, borderRadius: 12, border: '1px solid rgba(99,102,241,0.2)', background: 'rgba(99,102,241,0.06)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg,#6366f1,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 16 }}>{a.counselorName.split(' ').map(n => n[0]).join('').slice(0, 2)}</div>
                      <StatusBadge status={a.status} />
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{a.counselorName}</div>
                    <div style={{ fontSize: 12, color: 'var(--secondary)', marginBottom: 8 }}>{a.counselorSpecialty}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>📅 {a.date} · {a.time}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>📍 {a.mode} · {a.type}</div>
                    <button className="btn btn-danger btn-sm" onClick={() => handleCancel(a.id)}><X size={12} /> Cancel</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Past */}
          {past.length > 0 && (
            <div className="card">
              <div className="section-header"><span className="section-title">Session History</span></div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Counselor</th><th>Specialty</th><th>Date</th><th>Type</th><th>Mode</th><th>Status</th></tr></thead>
                  <tbody>
                    {past.map(a => (
                      <tr key={a.id}>
                        <td style={{ fontWeight: 600 }}>{a.counselorName}</td>
                        <td style={{ color: 'var(--text-muted)' }}>{a.counselorSpecialty}</td>
                        <td>{a.date}</td>
                        <td>{a.type}</td>
                        <td>{a.mode}</td>
                        <td><StatusBadge status={a.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {appointments.length === 0 && (
            <div className="empty-state card"><div className="empty-icon">🧘</div><h3>No appointments yet</h3><p>Book your first wellness session</p><button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setShowModal(true)}><Plus size={15} /> Book Now</button></div>
          )}
        </>
      )}

      {/* Booking Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Book Wellness Session</span>
              <button onClick={() => setShowModal(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
            </div>

            {/* Step indicator */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
              {['Choose Counselor', 'Pick Schedule', 'Confirm'].map((s, i) => (
                <div key={s} style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: step > i ? 'var(--primary)' : step === i + 1 ? 'var(--primary)' : 'rgba(255,255,255,0.08)', color: step >= i + 1 ? 'white' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 6px', fontSize: 13, fontWeight: 700 }}>{i + 1}</div>
                  <div style={{ fontSize: 11, color: step === i + 1 ? 'var(--primary-light)' : 'var(--text-muted)' }}>{s}</div>
                </div>
              ))}
            </div>

            {/* Step 1: Select Counselor */}
            {step === 1 && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                  {counselors.map(c => (
                    <div key={c.id} onClick={() => c.available && setSelected(c)}
                      style={{ padding: 14, borderRadius: 12, border: `1px solid ${selected?.id === c.id ? 'var(--primary)' : 'var(--border)'}`, background: selected?.id === c.id ? 'rgba(99,102,241,0.1)' : 'rgba(255,255,255,0.02)', cursor: c.available ? 'pointer' : 'not-allowed', opacity: c.available ? 1 : 0.5, transition: 'all 0.2s' }}>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8 }}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 14 }}>{c.image}</div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 13 }}>{c.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--secondary)' }}>{c.specialty}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
                        <span>⭐ {c.rating} · {c.experience}</span>
                        <span style={{ color: c.available ? 'var(--success)' : 'var(--danger)' }}>{c.available ? '● Available' : '● Unavailable'}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button className="btn btn-primary" disabled={!selected} onClick={() => setStep(2)}>Next →</button>
                </div>
              </div>
            )}

            {/* Step 2: Schedule */}
            {step === 2 && (
              <div>
                <div className="form-grid" style={{ marginBottom: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Session Type</label>
                    <select className="form-select" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                      <option value="" style={{ color: '#000' }}>Select type</option>
                      {apptTypes.map(t => <option key={t} style={{ color: '#000' }}>{t}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Mode</label>
                    <select className="form-select" value={form.mode} onChange={e => setForm(p => ({ ...p, mode: e.target.value }))}>
                      {modes.map(m => <option key={m} style={{ color: '#000' }}>{m}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input className="form-input" type="date" value={form.date} min={new Date().toISOString().split('T')[0]} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Time Slot</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {selected?.slots.map(s => (
                      <button key={s} type="button" className={`slot-btn ${form.time === s ? 'selected' : ''}`} onClick={() => setForm(p => ({ ...p, time: s }))}>{s}</button>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Notes (optional)</label>
                  <textarea className="form-textarea" rows={2} placeholder="Any specific concerns..." value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} />
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                  <button className="btn btn-secondary" onClick={() => setStep(1)}>← Back</button>
                  <button className="btn btn-primary" onClick={() => setStep(3)} disabled={!form.type || !form.date || !form.time}>Next →</button>
                </div>
              </div>
            )}

            {/* Step 3: Confirm */}
            {step === 3 && (
              <div>
                <div style={{ padding: 20, borderRadius: 14, background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', marginBottom: 20 }}>
                  <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 12 }}>Booking Summary</div>
                  {[
                    ['Counselor', selected?.name],
                    ['Specialty', selected?.specialty],
                    ['Type', form.type],
                    ['Date', form.date],
                    ['Time', form.time],
                    ['Mode', form.mode],
                    ['Notes', form.notes || 'None'],
                  ].map(([k, v]) => (
                    <div className="info-row" key={k}><span className="info-label">{k}</span><span style={{ fontWeight: 600 }}>{v}</span></div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                  <button className="btn btn-secondary" onClick={() => setStep(2)}>← Edit</button>
                  <button className="btn btn-primary" onClick={handleBook}><Calendar size={15} /> Confirm Booking</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
