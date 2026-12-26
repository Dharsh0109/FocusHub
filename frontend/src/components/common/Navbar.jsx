import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/dashboard', icon: '⊞', label: 'Rooms' },
  { to: '/profile',   icon: '◎', label: 'Profile' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  /* Top bar — only shown on non-auth pages */
  return (
    <>
      {/* ── Top bar ── */}
      <header className="sticky top-0 z-40 bg-[#ECE9E4]/80 backdrop-blur-md border-b border-[#F2EFE9] px-5 py-3 flex items-center justify-between">
        <Link
          to={user ? '/dashboard' : '/'}
          className="flex items-center gap-2"
          aria-label="FocusHub home"
        >
          <span className="text-xl" aria-hidden="true">🎯</span>
          <span className="font-extrabold text-base text-[#18181B] tracking-tight">FocusHub</span>
        </Link>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-2 px-3 py-1.5 rounded-pill hover:bg-[#F7F5F0] transition-colors"
                aria-label="Your profile"
              >
                <span
                  className="w-7 h-7 rounded-full bg-[#18181B] flex items-center justify-center text-xs font-bold text-white"
                  aria-hidden="true"
                >
                  {(user.displayName?.[0] || user.username?.[0] || 'U').toUpperCase()}
                </span>
                <span className="hidden sm:inline text-sm font-semibold text-[#18181B]">
                  {user.displayName || user.username}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="text-xs font-semibold text-[#DC2626] hover:text-[#B91C1C] px-3 py-1.5 rounded-pill hover:bg-[#FEE2E2] transition-colors"
                aria-label="Sign out"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login"    className="btn-ghost text-sm">Sign in</Link>
              <Link to="/register" className="btn-primary text-sm">Get Started</Link>
            </>
          )}
        </div>
      </header>

      {/* ── Floating bottom dock (authenticated only) ── */}
      {user && (
        <nav
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 bg-white/90 backdrop-blur-md border border-[#F2EFE9] rounded-pill px-2 py-1.5 shadow-bento"
          aria-label="Main navigation"
        >
          {NAV.map(({ to, icon, label }) => {
            const active = location.pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={active ? 'dock-item-active' : 'dock-item'}
                aria-current={active ? 'page' : undefined}
              >
                <span className="text-base leading-none" aria-hidden="true">{icon}</span>
                <span>{label}</span>
              </Link>
            );
          })}
          <div className="w-px h-6 bg-[#F2EFE9] mx-1" aria-hidden="true" />
          <button
            onClick={handleLogout}
            className="dock-item text-[#DC2626] hover:bg-[#FEE2E2]"
            aria-label="Sign out"
          >
            <span className="text-base leading-none" aria-hidden="true">↩</span>
            <span>Out</span>
          </button>
        </nav>
      )}
    </>
  );
}
