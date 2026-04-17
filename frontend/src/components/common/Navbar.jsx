import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className="bg-gray-900 border-b border-gray-800 px-4 py-3 flex items-center justify-between sticky top-0 z-50">
      <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2">
        <span className="text-2xl">🎯</span>
        <span className="font-bold text-lg text-white">FocusHub</span>
      </Link>

      <div className="flex items-center gap-3">
        <button onClick={toggle} className="btn-ghost p-2 rounded-lg text-lg">
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        {user ? (
          <>
            <Link to="/profile" className="btn-ghost text-sm flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center text-xs font-bold">
                {user.displayName?.[0]?.toUpperCase() || user.username?.[0]?.toUpperCase() || 'U'}
              </span>
              <span className="hidden sm:inline text-gray-300">{user.displayName || user.username}</span>
            </Link>
            <button onClick={handleLogout} className="btn-ghost text-sm text-red-400">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn-ghost text-sm">Login</Link>
            <Link to="/register" className="btn-primary text-sm">Get Started</Link>
          </>
        )}
      </div>
    </nav>
  );
}
