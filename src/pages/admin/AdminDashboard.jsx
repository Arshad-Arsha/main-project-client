import { useState, useEffect } from 'react';
import { analyticsAPI, leavesAPI, ticketsAPI, appointmentsAPI } from '../../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [recentTickets, setRecentTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.getOverview().then(res => {
      const data = res.data;
      // Backend returns KPI numbers nested under `kpi`; flatten them for convenience
      const normalized = {
        ...data,
        totalEmployees:       data.kpi?.totalEmployees        ?? data.totalEmployees,
        pendingLeaves:        data.kpi?.pendingLeaves         ?? data.totalPendingLeaves,
        openTickets:          data.kpi?.openTickets           ?? data.totalOpenTickets,
        upcomingAppointments: data.kpi?.upcomingAppointments  ?? data.upcomingAppointments,
      };
      setAnalytics(normalized);
      // pendingLeaves and openTickets from the top-level are arrays of recent items
      setRecentLeaves(data.pendingLeaves || []);
      setRecentTickets(data.openTickets || []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><div className="spinner" /></div>;

  const leaveTypeData = Object.entries(analytics?.leaveByType || {}).map(([name, value]) => ({ name, value }));
  const ticketStatusData = Object.entries(analytics?.ticketsByStatus || {}).map(([name, value]) => ({ name, value }));

  return (
    <div className="fade-in">
      <div className="page-header"><h1>Admin Dashboard</h1><p>Organization overview and management</p></div>

      {/* KPI Cards */}
      <div className="stats-grid">
        <StatCard emoji="👥" label="Total Employees" value={analytics?.totalEmployees} color="#6366f1" bg="rgba(99,102,241,0.12)" />
        <StatCard emoji="📅" label="Pending Leaves" value={analytics?.pendingLeaves} color="#f59e0b" bg="rgba(245,158,11,0.12)" />
        <StatCard emoji="🎫" label="Open Tickets" value={analytics?.openTickets} color="#ef4444" bg="rgba(239,68,68,0.12)" />
        <StatCard emoji="🧘" label="Active Sessions" value={analytics?.upcomingAppointments} color="#10b981" bg="rgba(16,185,129,0.12)" />
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Monthly Activity Chart */}
        <div className="card">
          <div className="section-header"><span className="section-title">Monthly Activity</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={analytics?.monthlyActivity || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#f1f5f9' }} />
              <Bar dataKey="leaves" fill="#6366f1" radius={[4, 4, 0, 0]} name="Leaves" />
              <Bar dataKey="tickets" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Tickets" />
              <Bar dataKey="appointments" fill="#10b981" radius={[4, 4, 0, 0]} name="Appointments" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Charts */}
        <div className="card">
          <div className="section-header"><span className="section-title">Leave Distribution</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={leaveTypeData} cx="50%" cy="50%" outerRadius={80} dataKey="value" nameKey="name" label={({ name, percent }) => `${name.split(' ')[0]} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {leaveTypeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#f1f5f9' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid-2">
        {/* Pending Leaves */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Pending Leave Requests</span>
            <a href="/admin/leaves" style={{ fontSize: 12, color: 'var(--primary-light)' }}>View all →</a>
          </div>
          {recentLeaves.length ? recentLeaves.map(l => (
            <div key={l.id} className="info-row">
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{l.employeeName}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{l.type} · {l.days} day(s)</div>
              </div>
              <span className="badge badge-pending">Pending</span>
            </div>
          )) : <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: '12px 0' }}>No pending leaves 🎉</div>}
        </div>

        {/* Open Tickets */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Open HR Tickets</span>
            <a href="/admin/tickets" style={{ fontSize: 12, color: 'var(--primary-light)' }}>View all →</a>
          </div>
          {recentTickets.length ? recentTickets.map(t => (
            <div key={t.id} className="info-row">
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{t.subject}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t.employeeName} · {t.category}</div>
              </div>
              <span className={`badge badge-${t.priority.toLowerCase()}`}>{t.priority}</span>
            </div>
          )) : <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: '12px 0' }}>No open tickets 🎉</div>}
        </div>
      </div>
    </div>
  );
}

function StatCard({ emoji, label, value, color, bg }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: bg }}><span style={{ fontSize: 22 }}>{emoji}</span></div>
      <div className="stat-info">
        <div className="stat-value" style={{ color }}>{value ?? '—'}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}
