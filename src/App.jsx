import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Children from './pages/Children';
import Missions from './pages/Missions';
import Submissions from './pages/Submissions';
import Achievements from './pages/Achievements';
import AIChat from './pages/AIChat';
import Stats from './pages/Stats';
import Rewards from './pages/Rewards';
import Diary from './pages/Diary';
import Passport from './pages/Passport';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'100vh' }}>
      <div className="spinner" />
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <Routes>
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="children" element={<Children />} />
            <Route path="missions" element={<Missions />} />
            <Route path="submissions" element={<Submissions />} />
            <Route path="achievements" element={<Achievements />} />
            <Route path="rewards" element={<Rewards />} />
            <Route path="diary" element={<Diary />} />
            <Route path="passport" element={<Passport />} />
            <Route path="chat" element={<AIChat />} />
            <Route path="stats" element={<Stats />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
