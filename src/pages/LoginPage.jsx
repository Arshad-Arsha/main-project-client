import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Eye, EyeOff, LogIn } from 'lucide-react';

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@careconnect.com', password: 'admin123', color: '#6366f1' },
  { label: 'Employee (John)', email: 'john@careconnect.com', password: 'john123', color: '#06b6d4' },
  { label: 'Employee (Sarah)', email: 'sarah@careconnect.com', password: 'sarah123', color: '#10b981' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginType, setLoginType] = useState('employee'); // 'employee' or 'admin'

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Please fill all fields');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch {
      toast.error('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (acc) => {
    setLoading(true);
    try {
      const user = await login(acc.email, acc.password);
      toast.success(`Welcome, ${user.name}!`);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch {
      toast.error('Login failed');
    } finally { setLoading(false); }
  };

  // Filter demo accounts based on loginType
  const filteredAccounts = DEMO_ACCOUNTS.filter(acc => {
    if (loginType === 'employee') return acc.label.includes('Employee');
    return true; // Admin view shows all
  });

  return (
    <div className="login-page">
      {/* Left branding panel */}
      <div className="login-left">
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
          {[...Array(5)].map((_, i) => (
            <div key={i} style={{
              position: 'absolute',
              width: `${150 + i * 80}px`, height: `${150 + i * 80}px`,
              borderRadius: '50%',
              border: '1px solid rgba(99,102,241,0.1)',
              top: `${20 + i * 10}%`, left: `${10 + i * 5}%`,
              transform: 'translate(-50%,-50%)',
            }} />
          ))}
        </div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 48 }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: 'linear-gradient(135deg,#6366f1,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>💊</div>
            <div>
              <div style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 800, fontSize: 24, background: 'linear-gradient(135deg,#818cf8,#06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>CareConnect</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>HR & Wellness Portal</div>
            </div>
          </div>
          <h1 style={{ fontSize: 42, lineHeight: 1.2, marginBottom: 20 }}>
            Your Workplace<br />
            <span style={{ background: 'linear-gradient(135deg,#818cf8,#06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Well-being Hub</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 16, maxWidth: 420, lineHeight: 1.7, marginBottom: 48 }}>
            Manage leaves, raise HR requests, book wellness consultations, and access company resources — all in one place.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {[
              { emoji: '📅', title: 'Leave Management', desc: 'Apply & track leaves' },
              { emoji: '🎫', title: 'HR Tickets', desc: 'Raise support requests' },
              { emoji: '🧘', title: 'Wellness Booking', desc: 'Schedule consultations' },
              { emoji: '📚', title: 'Knowledge Base', desc: 'Policies & resources' },
            ].map(f => (
              <div key={f.title} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 12, padding: '14px 16px', border: '1px solid rgba(255,255,255,0.07)' }}>
                <div style={{ fontSize: 22, marginBottom: 6 }}>{f.emoji}</div>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{f.title}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right login form */}
      <div className="login-right">
        <div className="login-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h2>{loginType === 'admin' ? 'Admin Portal' : 'Sign In'}</h2>
              <p>{loginType === 'admin' ? 'Administrative Access' : 'Access your CareConnect workspace'}</p>
            </div>
            {/* Login Type Switcher */}
            <div className="tabs" style={{ marginBottom: 0, padding: 3 }}>
              <button 
                onClick={() => setLoginType('employee')}
                className={`tab-btn ${loginType === 'employee' ? 'active' : ''}`}
                style={{ fontSize: 11, padding: '4px 10px' }}
              >Employee</button>
              <button 
                onClick={() => setLoginType('admin')}
                className={`tab-btn ${loginType === 'admin' ? 'active' : ''}`}
                style={{ fontSize: 11, padding: '4px 10px' }}
              >Admin</button>
            </div>
          </div>

          {/* Quick login */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>Quick Demo Access</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {filteredAccounts.map(acc => (
                <button key={acc.email} onClick={() => quickLogin(acc)} disabled={loading}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text)', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', fontFamily: 'Inter,sans-serif' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = acc.color}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
                >
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: acc.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{acc.label}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 'auto' }}>{acc.email}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>or sign in manually</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" placeholder="your@email.com"
                value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input className="form-input" type={showPass ? 'text' : 'password'} placeholder="••••••••"
                  value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  style={{ paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}>
              {loading ? <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> : <><LogIn size={16} /> Sign In</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
