import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Calendar, FileText, Ticket, BookOpen,
  Users, Settings, LogOut, Bell, BarChart2, ChevronRight
} from 'lucide-react';

const EMPLOYEE_NAV = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Leave Management', icon: Calendar, path: '/leaves' },
  { label: 'HR Tickets', icon: Ticket, path: '/tickets' },
  { label: 'Wellness Booking', icon: FileText, path: '/appointments' },
  { label: 'Knowledge Base', icon: BookOpen, path: '/resources' },
];

const ADMIN_NAV = [
  { label: 'Admin Dashboard', icon: BarChart2, path: '/admin' },
  { label: 'Employees', icon: Users, path: '/admin/employees' },
  { label: 'Leave Approvals', icon: Calendar, path: '/admin/leaves' },
  { label: 'HR Tickets', icon: Ticket, path: '/admin/tickets' },
  { label: 'Appointments', icon: FileText, path: '/admin/appointments' },
  { label: 'Announcements', icon: Bell, path: '/admin/announcements' },
];

export default function Sidebar({ mobileOpen, setMobileOpen }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const nav = user?.role === 'admin' ? ADMIN_NAV : EMPLOYEE_NAV;

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <>
      {mobileOpen && (
        <div className="mobile-overlay" onClick={() => setMobileOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99, backdropFilter: 'blur(2px)' }} />
      )}
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">💊</div>
          <div>
            <div className="logo-text gradient-text">CareConnect</div>
            <div className="logo-sub">HR & Wellness Portal</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">
            {user?.role === 'admin' ? 'Admin Panel' : 'My Workspace'}
          </div>
          {nav.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/dashboard' || item.path === '/admin'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <item.icon size={17} />
              {item.label}
            </NavLink>
          ))}

          {user?.role === 'admin' && (
            <>
              <div className="nav-section-label" style={{ marginTop: 12 }}>Employee View</div>
              {EMPLOYEE_NAV.map(item => (
                <NavLink
                  key={item.path + '-emp'}
                  to={item.path}
                  end={item.path === '/dashboard'}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setMobileOpen(false)}
                >
                  <item.icon size={17} />
                  {item.label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="avatar">{user?.avatar || '?'}</div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{user?.role} · {user?.department}</div>
            </div>
            <button onClick={handleLogout} className="btn-icon" title="Logout" style={{ cursor: 'pointer', background: 'transparent', border: 'none', color: 'var(--text-muted)' }}>
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
