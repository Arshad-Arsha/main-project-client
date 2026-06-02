import { useState, useEffect } from 'react';
import { resourcesAPI } from '../services/api';
import { Search, Clock, Tag } from 'lucide-react';

const CATEGORIES = ['All', 'Wellness', 'Mental Health', 'HR Policy'];
const TYPE_EMOJI = { Article: '📰', Policy: '📋', Video: '🎬' };

export default function ResourcesPage() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    resourcesAPI.getAll().then(r => setResources(r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = resources.filter(r => {
    const matchCat = category === 'All' || r.category === category;
    const matchSearch = r.title.toLowerCase().includes(search.toLowerCase()) || r.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const featured = filtered.filter(r => r.featured);
  const rest = filtered.filter(r => !r.featured);

  return (
    <div className="fade-in">
      <div className="page-header"><h1>Knowledge Base</h1><p>Policies, wellness guides, and company resources</p></div>

      {/* Search + Filter */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
          <Search size={16} color="var(--text-muted)" />
          <input placeholder="Search resources..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className={`btn ${category === c ? 'btn-primary' : 'btn-secondary'} btn-sm`}>{c}</button>
          ))}
        </div>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" /></div> : (
        <>
          {featured.length > 0 && (
            <div style={{ marginBottom: 28 }}>
              <div className="section-header"><span className="section-title">⭐ Featured</span></div>
              <div className="grid-3">
                {featured.map(r => <ResourceCard key={r.id} r={r} featured />)}
              </div>
            </div>
          )}
          {rest.length > 0 && (
            <div>
              <div className="section-header"><span className="section-title">All Resources</span><span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{rest.length} items</span></div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {rest.map(r => <ResourceCard key={r.id} r={r} list />)}
              </div>
            </div>
          )}
          {filtered.length === 0 && (
            <div className="empty-state"><div className="empty-icon">📚</div><h3>No resources found</h3><p>Try a different search or category</p></div>
          )}
        </>
      )}
    </div>
  );
}

function ResourceCard({ r, featured, list }) {
  const catColors = { Wellness: '#6366f1', 'Mental Health': '#06b6d4', 'HR Policy': '#f59e0b' };
  const color = catColors[r.category] || '#6366f1';

  if (list) return (
    <div className="resource-card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{TYPE_EMOJI[r.type] || '📄'}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{r.title}</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.description.slice(0, 100)}…</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end', flexShrink: 0 }}>
        <span className="badge" style={{ background: `${color}22`, color }}>{r.category}</span>
        <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}><Clock size={11} /> {r.readTime}</span>
      </div>
    </div>
  );

  return (
    <div className="resource-card" style={{ borderTop: `3px solid ${color}` }}>
      <div style={{ fontSize: 28, marginBottom: 10 }}>{TYPE_EMOJI[r.type] || '📄'}</div>
      <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
        <span className="badge" style={{ background: `${color}22`, color }}>{r.type}</span>
        <span className="badge" style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)' }}>{r.category}</span>
      </div>
      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8, lineHeight: 1.4 }}>{r.title}</div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 12 }}>{r.description}</div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {r.tags.map(t => <span key={t} style={{ fontSize: 11, color: 'var(--text-muted)', padding: '2px 8px', borderRadius: 20, background: 'rgba(255,255,255,0.06)' }}>#{t}</span>)}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, color: 'var(--text-muted)' }}>
        <span><Clock size={11} style={{ verticalAlign: 'middle', marginRight: 3 }} />{r.readTime} read</span>
        <button className="btn btn-primary btn-sm">Read →</button>
      </div>
    </div>
  );
}
