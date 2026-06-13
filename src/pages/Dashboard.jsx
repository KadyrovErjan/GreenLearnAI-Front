import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Target, ClipboardList, Trophy, Star, Flame } from 'lucide-react';
import { getDashboard } from '../api';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboard()
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  const children = data?.children || [];
  const totalPending = children.reduce((s, c) => s + c.pending_submissions, 0);
  const totalAchievements = children.reduce((s, c) => s + c.achievements_count, 0);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🌿 Главная</h1>
        <p className="page-subtitle">Обзор активности вашей семьи</p>
      </div>

      <div className="grid-4" style={{ marginBottom: 28 }}>
        <div className="stat-card">
          <div className="stat-icon green"><Users size={22} /></div>
          <div>
            <div className="stat-value">{children.length}</div>
            <div className="stat-label">Детей</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber"><ClipboardList size={22} /></div>
          <div>
            <div className="stat-value">{totalPending}</div>
            <div className="stat-label">Ожидают проверки</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue"><Trophy size={22} /></div>
          <div>
            <div className="stat-value">{totalAchievements}</div>
            <div className="stat-label">Достижений</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><Target size={22} /></div>
          <div>
            <div className="stat-value">{children.reduce((s, c) => s + (c.child?.total_points || 0), 0)}</div>
            <div className="stat-label">Всего баллов</div>
          </div>
        </div>
      </div>

      {children.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👶</div>
          <p className="empty-title">Добавьте первого ребёнка</p>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 20 }}>
            Создайте профиль ребёнка, чтобы начать выполнять задания
          </p>
          <Link to="/children" className="btn btn-primary">Добавить ребёнка</Link>
        </div>
      ) : (
        <>
          <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Дети</h2>
          <div className="grid-auto">
            {children.map(({ child, pending_submissions }) => {
              const levelPct = Math.min(((child.total_points % 200) / 200) * 100, 100);
              return (
                <div key={child.id} className="child-card">
                  <div className="child-avatar">{child.name[0]}</div>
                  <div className="child-name">{child.name}</div>
                  <div className="child-age">{child.age} лет • Уровень {child.level}</div>

                  <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: 'var(--text-muted)' }}>
                      <Star size={14} color="#d97706" fill="#d97706" />
                      {child.total_points} баллов
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: 'var(--text-muted)' }}>
                      <Flame size={14} color="#ef4444" />
                      {child.streak_days} дней
                    </div>
                  </div>

                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${levelPct}%` }} />
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                    {pending_submissions > 0 && (
                      <Link to="/submissions" className="btn btn-sm btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                        📋 {pending_submissions} на проверке
                      </Link>
                    )}
                    <Link to="/stats" className="btn btn-sm btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                      📊 Статистика
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {totalPending > 0 && (
        <div style={{ marginTop: 24, padding: '16px 20px', background: '#fef3c7', borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 14, color: '#92400e', fontWeight: 500 }}>
            ⏳ {totalPending} задани{totalPending === 1 ? 'е' : 'й'} ожидают вашей проверки
          </span>
          <Link to="/submissions" className="btn btn-sm" style={{ background: '#d97706', color: 'white', borderColor: '#d97706' }}>
            Проверить
          </Link>
        </div>
      )}
    </div>
  );
}
