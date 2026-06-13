import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { getChildren, getChildStats } from '../api';

const COLORS = ['#16a34a', '#2563eb', '#d97706', '#dc2626', '#7c3aed', '#0891b2'];

export default function Stats() {
  const [children, setChildren] = useState([]);
  const [selected, setSelected] = useState('');
  const [statsRes, setStatsRes] = useState(null); // { id, data }

  useEffect(() => {
    getChildren().then(r => {
      const list = r.data.results || r.data;
      setChildren(list);
      if (list.length > 0) setSelected(list[0].id);
    });
  }, []);

  useEffect(() => {
    if (!selected) return;
    let active = true;
    getChildStats(selected)
      .then(r => { if (active) setStatsRes({ id: selected, data: r.data }); })
      .catch(() => { if (active) setStatsRes({ id: selected, data: null }); });
    return () => { active = false; };
  }, [selected]);

  const stats = statsRes?.id === selected ? statsRes.data : null;
  const loading = !!selected && statsRes?.id !== selected;

  const categoryData = stats
    ? Object.entries(stats.submissions_by_category).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">📊 Статистика</h1>
          <p className="page-subtitle">Прогресс и активность</p>
        </div>
        {children.length > 0 && (
          <select className="form-select" style={{ width: 'auto' }} value={selected} onChange={e => setSelected(e.target.value)}>
            {children.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        )}
      </div>

      {children.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <p className="empty-title">Нет детей для отображения статистики</p>
        </div>
      )}

      {loading && <div className="loading-center"><div className="spinner" /></div>}

      {stats && !loading && (
        <>
          <div className="grid-4" style={{ marginBottom: 24 }}>
            <div className="stat-card">
              <div className="stat-icon green">✅</div>
              <div>
                <div className="stat-value">{stats.approved_submissions}</div>
                <div className="stat-label">Выполнено заданий</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon amber">⭐</div>
              <div>
                <div className="stat-value">{stats.total_points}</div>
                <div className="stat-label">Всего баллов</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon blue">🏆</div>
              <div>
                <div className="stat-value">{stats.achievements_count}</div>
                <div className="stat-label">Достижений</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon red">🔥</div>
              <div>
                <div className="stat-value">{stats.streak_days}</div>
                <div className="stat-label">Дней подряд</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
            <div className="card">
              <h3 className="card-title" style={{ marginBottom: 16 }}>Процент выполнения</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ position: 'relative', width: 80, height: 80 }}>
                  <svg viewBox="0 0 80 80" width="80" height="80">
                    <circle cx="40" cy="40" r="32" fill="none" stroke="#e2e8f0" strokeWidth="8" />
                    <circle
                      cx="40" cy="40" r="32" fill="none" stroke="#16a34a" strokeWidth="8"
                      strokeDasharray={`${(stats.completion_rate / 100) * 201} 201`}
                      strokeLinecap="round"
                      transform="rotate(-90 40 40)"
                    />
                  </svg>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700 }}>
                    {stats.completion_rate}%
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>
                    ✅ Одобрено: {stats.approved_submissions}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>
                    ❌ Отклонено: {stats.rejected_submissions}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    ⏳ Ожидает: {stats.pending_submissions}
                  </div>
                </div>
              </div>
              {stats.favorite_category && (
                <div style={{ marginTop: 16, padding: '10px 14px', background: 'var(--green-light)', borderRadius: 8 }}>
                  <span style={{ fontSize: 13, color: 'var(--green-dark)' }}>
                    ❤️ Любимая категория: <strong>{stats.favorite_category}</strong>
                  </span>
                </div>
              )}
            </div>

            <div className="card">
              <h3 className="card-title" style={{ marginBottom: 16 }}>По категориям</h3>
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, value }) => `${name}: ${value}`} labelLine={false} fontSize={11}>
                      {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 14 }}>Нет данных</div>
              )}
            </div>
          </div>

          {stats.points_by_week.length > 0 && (
            <div className="card">
              <h3 className="card-title" style={{ marginBottom: 16 }}>Баллы по неделям</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={stats.points_by_week}>
                  <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="points" fill="#16a34a" radius={[4, 4, 0, 0]} name="Баллы" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
    </div>
  );
}
