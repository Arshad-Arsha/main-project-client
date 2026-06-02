import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { dashboardAPI, leavesAPI, ticketsAPI, appointmentsAPI, announcementsAPI, attendanceAPI } from '../services/api';
import { Calendar, Ticket, Heart, Clock, CheckCircle, XCircle, AlertCircle, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { format, parseISO } from 'date-fns';

const MONTH_DATA = [
  { month: 'Jan', leaves: 5, tickets: 3, appointments: 8 },
  { month: 'Feb', leaves: 7, tickets: 5, appointments: 12 },
  { month: 'Mar', leaves: 4, tickets: 8, appointments: 10 },
  { month: 'Apr', leaves: 9, tickets: 6, appointments: 15 },
  { month: 'May', leaves: 3, tickets: 4, appointments: 7 },
];

const STATUS_COLORS = { Pending: '#f59e0b', Approved: '#10b981', Rejected: '#ef4444', Open: '#6366f1', Confirmed: '#10b981', Completed: '#06b6d4' };

export default function DashboardPage() {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.getEmployee().then(res => {
      const d = res.data;
      // We still map these for existing UI logic that filters them
      // But the backend already returns summaries if we wanted to use them
      setLeaves(d.recentLeaves || []);
      setTickets(d.recentTickets || []);
      setAppointments(d.recentAppointments || []);
      setAttendance(d.attendanceData || []);
      
      // Fetch announcements separately as they are global/static
      announcementsAPI.getAll().then(resAnn => setAnnouncements(resAnn.data));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><div className="spinner" /></div>;

  const lb = user?.leaveBalance || {};
  const pendingLeaves = leaves.filter(l => l.status === 'Pending').length;
  const openTickets = tickets.filter(t => t.status === 'Open' || t.status === 'In Progress').length;
  const upcomingApts = appointments.filter(a => a.status === 'Confirmed' || a.status === 'Pending').length;
  const presentDays = attendance.filter(a => a.status === 'Present').length;

  const pieData = [
    { name: 'Annual', value: lb.annual || 0, color: '#6366f1' },
    { name: 'Sick', value: lb.sick || 0, color: '#06b6d4' },
    { name: 'Casual', value: lb.casual || 0, color: '#10b981' },
  ];

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>Good {getGreeting()}, {user?.name?.split(' ')[0]}! 👋</h1>
        <p>Here's what's happening in your workspace today — {format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard icon="📅" label="Pending Leaves" value={pendingLeaves} sub="awaiting approval" color="#6366f1" bg="rgba(99,102,241,0.12)" />
        <StatCard icon="🎫" label="Open Tickets" value={openTickets} sub="in progress" color="#f59e0b" bg="rgba(245,158,11,0.12)" />
        <StatCard icon="🧘" label="Upcoming Sessions" value={upcomingApts} sub="wellness bookings" color="#06b6d4" bg="rgba(6,182,212,0.12)" />
        <StatCard icon="⏰" label="Days Present" value={presentDays} sub={`this month (${attendance.length} tracked)`} color="#10b981" bg="rgba(16,185,129,0.12)" />
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Activity Chart */}
        <div className="card">
          <div className="section-header"><span className="section-title">Monthly Activity</span><TrendingUp size={16} color="var(--text-muted)" /></div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={MONTH_DATA}>
              <defs>
                <linearGradient id="gLeave" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gTicket" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#f1f5f9' }} />
              <Area type="monotone" dataKey="leaves" stroke="#6366f1" fill="url(#gLeave)" strokeWidth={2} name="Leaves" />
              <Area type="monotone" dataKey="tickets" stroke="#f59e0b" fill="url(#gTicket)" strokeWidth={2} name="Tickets" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Leave Balance */}
        <div className="card">
          <div className="section-header"><span className="section-title">Leave Balance</span></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <PieChart width={120} height={120}>
              <Pie data={pieData} cx={55} cy={55} innerRadius={35} outerRadius={55} dataKey="value" strokeWidth={0}>
                {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
            </PieChart>
            <div style={{ flex: 1 }}>
              {pieData.map(p => (
                <div key={p.name} style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, display: 'inline-block' }} />
                      {p.name} Leave
                    </span>
                    <span style={{ fontWeight: 700 }}>{p.value} days</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${Math.min((p.value / 25) * 100, 100)}%`, background: p.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Recent Leaves */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Recent Leave Requests</span>
            <Calendar size={16} color="var(--text-muted)" />
          </div>
          {leaves.slice(0, 3).length ? leaves.slice(0, 3).map(l => (
            <div key={l.id} className="info-row">
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{l.type}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{l.startDate} → {l.endDate}</div>
              </div>
              <StatusBadge status={l.status} />
            </div>
          )) : <div className="empty-state" style={{ padding: '20px 0' }}><p>No leave requests yet</p></div>}
        </div>

        {/* Announcements */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Announcements</span>
            <span style={{ fontSize: 11, color: 'var(--primary-light)', cursor: 'pointer' }}>View all</span>
          </div>
          {announcements.slice(0, 3).map(a => (
            <div key={a.id} style={{ marginBottom: 14, padding: 14, borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 16 }}>{a.type === 'Event' ? '🎉' : a.type === 'Policy Update' ? '📋' : '🔔'}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{a.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{a.message.slice(0, 90)}…</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Appointments */}
      {appointments.filter(a => a.status !== 'Completed').length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <div className="section-header"><span className="section-title">Upcoming Wellness Sessions</span><Heart size={16} color="var(--text-muted)" /></div>
          <div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 4 }}>
            {appointments.filter(a => a.status !== 'Completed').map(a => (
              <div key={a.id} style={{ minWidth: 220, padding: 16, borderRadius: 12, background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', flexShrink: 0 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{a.date} · {a.time}</div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2 }}>{a.counselorName}</div>
                <div style={{ fontSize: 12, color: 'var(--secondary)' }}>{a.counselorSpecialty}</div>
                <StatusBadge status={a.status} style={{ marginTop: 8 }} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, sub, color, bg }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: bg, color }}><span style={{ fontSize: 22 }}>{icon}</span></div>
      <div className="stat-info">
        <div className="stat-value" style={{ color }}>{value}</div>
        <div className="stat-label">{label}</div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    Pending: 'badge-pending', Approved: 'badge-approved', Rejected: 'badge-rejected',
    Open: 'badge-open', 'In Progress': 'badge-in-progress', Resolved: 'badge-resolved',
    Confirmed: 'badge-confirmed', Completed: 'badge-completed',
  };
  return <span className={`badge ${map[status] || 'badge-pending'}`}>{status}</span>;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  return 'Evening';
}
