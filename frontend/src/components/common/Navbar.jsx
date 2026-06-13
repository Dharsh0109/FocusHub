import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className="bg-white border-b border-slate-200 px-5 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
      <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2">
        <span className="text-2xl">🎯</span>
        <span className="font-bold text-lg text-slate-900 tracking-tight">FocusHub</span>
      </Link>

      <div className="flex items-center gap-2">
        {user ? (
          <>
            <Link
              to="/profile"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <span className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white">
                {user.displayName?.[0]?.toUpperCase() || user.username?.[0]?.toUpperCase() || 'U'}
              </span>
              <span className="hidden sm:inline text-sm font-medium text-slate-700">
                {user.displayName || user.username}
              </span>
            </Link>
            <button
              onClick={handleLogout}
              className="text-sm font-medium text-red-500 hover:text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn-ghost text-sm">Sign in</Link>
            <Link to="/register" className="btn-primary text-sm">Get Started</Link>
          </>
        )}
      </div>
    </nav>
  );
}
