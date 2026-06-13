import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, Star, Flame } from 'lucide-react';
import { getChildren, createChild, updateChild, deleteChild } from '../api';

function ChildModal({ child, onClose, onSaved }) {
  const [form, setForm] = useState({ name: child?.name || '', age: child?.age || 5 });
  const [loading, setLoading] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (child) {
        const { data } = await updateChild(child.id, form);
        onSaved(data, true);
      } else {
        const { data } = await createChild(form);
        onSaved(data, false);
      }
      toast.success(child ? 'Изменения сохранены' : 'Ребёнок добавлен!');
      onClose();
    } catch (err) {
      const msg = err.response?.data
        ? Object.values(err.response.data).flat().join(', ')
        : 'Ошибка';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2 className="modal-title">{child ? 'Редактировать профиль' : 'Добавить ребёнка'}</h2>
        <form onSubmit={handle}>
          <div className="form-group">
            <label className="form-label">Имя</label>
            <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Имя ребёнка" required />
          </div>
          <div className="form-group">
            <label className="form-label">Возраст (2–17 лет)</label>
            <input className="form-input" type="number" min={2} max={17} value={form.age} onChange={e => setForm({ ...form, age: +e.target.value })} required />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Отмена</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Сохранение...' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Children() {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | child object

  useEffect(() => {
    getChildren()
      .then(r => setChildren(r.data.results || r.data))
      .finally(() => setLoading(false));
  }, []);

  const handleSaved = (data, isEdit) => {
    if (isEdit) setChildren(c => c.map(x => x.id === data.id ? data : x));
    else setChildren(c => [...c, data]);
    setModal(null);
  };

  const handleDelete = async (id) => {
    if (!confirm('Удалить профиль ребёнка? Все его данные будут потеряны.')) return;
    try {
      await deleteChild(id);
      setChildren(c => c.filter(x => x.id !== id));
      toast.success('Профиль удалён');
    } catch {
      toast.error('Ошибка при удалении');
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">👶 Дети</h1>
          <p className="page-subtitle">Управление профилями ваших детей</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('add')}>
          <Plus size={16} /> Добавить ребёнка
        </button>
      </div>

      {children.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👨‍👩‍👧</div>
          <p className="empty-title">Нет профилей детей</p>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 20 }}>Добавьте ребёнка, чтобы начать</p>
          <button className="btn btn-primary" onClick={() => setModal('add')}>
            <Plus size={16} /> Добавить ребёнка
          </button>
        </div>
      ) : (
        <div className="grid-auto">
          {children.map(child => {
            const levelPct = Math.min(((child.total_points % 200) / 200) * 100, 100);
            return (
              <div key={child.id} className="child-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div className="child-avatar">{child.name[0]}</div>
                  <div className="actions">
                    <button className="btn btn-sm btn-secondary" onClick={() => setModal(child)} title="Редактировать">
                      <Edit2 size={14} />
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(child.id)} title="Удалить">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="child-name">{child.name}</div>
                <div className="child-age">{child.age} лет</div>

                <div style={{ display: 'flex', gap: 16, marginTop: 14 }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--green)' }}>{child.level}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Уровень</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: '#d97706', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Star size={14} fill="#d97706" /> {child.total_points}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Баллов</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: '#ef4444', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Flame size={14} /> {child.streak_days}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Серия</div>
                  </div>
                </div>

                <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                  <span>До уровня {child.level + 1}</span>
                  <span>{Math.round(levelPct)}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${levelPct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal && (
        <ChildModal
          child={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
