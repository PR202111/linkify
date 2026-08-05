import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

export default function DashboardHeader({ onUpgrade, upgrading, isPremium }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 glass border-b border-gray-200/60 dark:border-white/[0.06]">
      <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2 group">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-indigo-600 to-violet-600 text-white text-sm font-bold shadow-md shadow-indigo-500/20">
              S
            </span>
            <div>
              <h1 className="text-base font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-violet-400 transition-colors">
                ShortLink
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[180px] sm:max-w-none">{user?.email}</p>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {isPremium ? (
            <span className="text-xs font-bold bg-linear-to-r from-amber-400 to-orange-500 text-white px-3 py-1.5 rounded-full shadow-sm">
              Premium
            </span>
          ) : (
            <button
              onClick={onUpgrade}
              disabled={upgrading}
              className="text-xs font-semibold bg-linear-to-r from-amber-500 to-orange-500 text-white px-3 py-1.5 rounded-lg hover:from-amber-400 hover:to-orange-400 disabled:opacity-50 transition-all shadow-sm"
            >
              {upgrading ? 'Upgrading…' : 'Upgrade free'}
            </button>
          )}
          <ThemeToggle />
          <button
            onClick={handleLogout}
            className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white px-2 py-1 transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
