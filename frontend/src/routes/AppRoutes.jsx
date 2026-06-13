import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import StudyRoom from '../pages/StudyRoom';
import Profile from '../pages/Profile';
import NotFound from '../pages/NotFound';
import GoogleOnboarding from '../pages/GoogleOnboarding';

const Protected = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full" />
          <p className="text-slate-400 text-sm">Loading...</p>
        </div>
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
};

const Guest = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full" />
          <p className="text-slate-400 text-sm">Loading...</p>
        </div>
      </div>
    );
  }
  return !user ? children : <Navigate to="/dashboard" replace />;
};

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Guest><Login /></Guest>} />
      <Route path="/home" element={<Home />} />
      <Route path="/login" element={<Guest><Login /></Guest>} />
      <Route path="/register" element={<Guest><Register /></Guest>} />
      <Route path="/auth/onboarding" element={<Guest><GoogleOnboarding /></Guest>} />
      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/room/:id" element={<Protected><StudyRoom /></Protected>} />
      <Route path="/profile" element={<Protected><Profile /></Protected>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
