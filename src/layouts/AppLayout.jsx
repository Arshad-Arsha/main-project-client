import { useState, useEffect, useRef } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { Menu, Bell, X, Megaphone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Toaster } from 'react-hot-toast';
import { announcementsAPI } from '../services/api';

export default function AppLayout() {
  const [mobileOpen, setMobileOpen]   = useState(false);
  const [notifOpen, setNotifOpen]     = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [readIds, setReadIds]         = useState(() => {
    try { return JSON.parse(localStorage.getItem('cc_read_notifs') || '[]'); } catch { return []; }
  });
  const notifRef = useRef(null);
  const { user } = useAuth();

  // Fetch announcements once on mount
  useEffect(() => {
    announcementsAPI.getAll()
      .then(res => setAnnouncements(res.data || []))
      .catch(() => {});
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    if (notifOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [notifOpen]);

  const unreadCount = announcements.filter(a => !readIds.includes(a.id || a._id)).length;

  const markAllRead = () => {
    const ids = announcements.map(a => a.id || a._id);
    setReadIds(ids);
    localStorage.setItem('cc_read_notifs', JSON.stringify(ids));
  };

  const toggleNotif = () => {
    setNotifOpen(prev => !prev);
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - d) / 1000);
    if (diff < 60)   return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <div className="app-layout">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="main-content">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              className="btn-icon"
              onClick={() => setMobileOpen(true)}
              style={{ display: 'none', background: 'transparent', border: '1px solid var(--border)', cursor: 'pointer', color: 'var(--text)', borderRadius: 8, padding: 8 }}
              id="menu-toggle"
            >
              <Menu size={18} />
            </button>
            <span className="gradient-text" style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 800, fontSize: 18 }}>
              CareConnect
            </span>
          </div>

          <div className="topbar-actions">
            {/* Notification Bell */}
            <div ref={notifRef} style={{ position: 'relative' }}>
              <button
                id="notif-bell-btn"
                className={`btn-icon${unreadCount > 0 ? ' notif-dot' : ''}`}
                onClick={toggleNotif}
                style={{ position: 'relative', cursor: 'pointer', color: notifOpen ? 'var(--primary-light)' : 'var(--text-muted)', background: notifOpen ? 'rgba(99,102,241,0.15)' : undefined }}
                aria-label="Notifications"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="notif-count-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                )}
              </button>

              {/* Dropdown Panel */}
              {notifOpen && (
                <div className="notif-dropdown">
                  <div className="notif-header">
                    <span className="notif-title">Notifications</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {unreadCount > 0 && (
                        <button className="notif-mark-read" onClick={markAllRead}>
                          Mark all read
                        </button>
                      )}
                      <button className="btn-icon" onClick={() => setNotifOpen(false)} style={{ padding: 4, color: 'var(--text-muted)' }}>
                        <X size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="notif-list">
                    {announcements.length === 0 ? (
                      <div className="notif-empty">
                        <Megaphone size={28} style={{ opacity: 0.3, marginBottom: 8 }} />
                        <div>No announcements yet</div>
                      </div>
                    ) : (
                      announcements.slice(0, 8).map(a => {
                        const id = a.id || a._id;
                        const isRead = readIds.includes(id);
                        return (
                          <div key={id} className={`notif-item${isRead ? '' : ' notif-unread'}`}>
                            <div className="notif-icon">📢</div>
                            <div className="notif-body">
                              <div className="notif-item-title">{a.title || 'Announcement'}</div>
                              {a.message && (
                                <div className="notif-item-msg">{a.message}</div>
                              )}
                              <div className="notif-item-time">{formatTime(a.createdAt)}</div>
                            </div>
                            {!isRead && <span className="notif-unread-dot" />}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="avatar" style={{ cursor: 'pointer' }}>{user?.avatar}</div>
          </div>
        </header>

        <main className="page-content fade-in">
          <Outlet />
        </main>
      </div>

      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#1a1a2e', color: '#f1f5f9', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12 },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
    </div>
  );
}
