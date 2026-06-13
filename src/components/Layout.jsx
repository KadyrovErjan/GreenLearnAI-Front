import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, Target, ClipboardList,
  Trophy, MessageCircle, BarChart2, LogOut, Leaf,
  Gift, BookOpen, Globe
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Главная', exact: true },
  { to: '/children', icon: Users, label: 'Дети' },
  { to: '/missions', icon: Target, label: 'Задания' },
  { to: '/submissions', icon: ClipboardList, label: 'Проверка' },
  { to: '/rewards', icon: Gift, label: 'Награды' },
  { to: '/achievements', icon: Trophy, label: 'Достижения' },
  { to: '/diary', icon: BookOpen, label: 'Дневник' },
  { to: '/passport', icon: Globe, label: 'Eco Passport' },
  { to: '/chat', icon: MessageCircle, label: 'AI-помощник' },
  { to: '/stats', icon: BarChart2, label: 'Статистика' },
];

export default function Layout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    signOut();
    navigate('/login');
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <Leaf size={24} color="#16a34a" />
          <span>GreenLearn</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ to, icon: Icon, label, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="avatar-circle">
              {user?.username?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <p className="user-name">{user?.username}</p>
              <p className="user-email">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="logout-btn" title="Выйти">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
