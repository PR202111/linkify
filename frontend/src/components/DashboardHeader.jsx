import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { upgradeToPremium } from '../api/auth';
import ThemeToggle from './ThemeToggle';

export default function DashboardHeader({
  onUpgrade,
  upgrading: upgradingProp,
  isPremium: isPremiumProp,
}) {
  const { user, refreshUser, logout } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const onBio = location.pathname.startsWith('/bio');
  const [upgradingLocal, setUpgradingLocal] =
    useState(false);

  const isPremium = isPremiumProp ?? user?.is_premium_user;
  const upgrading = upgradingProp ?? upgradingLocal;

  const handleUpgrade = async () => {
    if (onUpgrade) {
      return onUpgrade();
    }

    setUpgradingLocal(true);
    try {
      await upgradeToPremium();
      await refreshUser();
      success('Welcome to Premium! 🎉');
    } catch (err) {
      toastError(err.message);
    } finally {
      setUpgradingLocal(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 glass border-b border-gray-200/60 dark:border-white/[0.06]">
      <div className="max-w-4xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-3 min-w-0 group">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-600 to-violet-600 text-white text-sm font-bold shadow-md shadow-indigo-500/20">
            L
          </span>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-violet-400 transition-colors">
              Linkify
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[110px] sm:max-w-[220px]">
              {user?.email}
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <nav className="hidden md:flex items-center gap-1 mr-1">
            <Link
              to="/dashboard"
              className={`text-sm px-3 py-1.5 rounded-lg font-medium transition-colors ${
                !onBio
                  ? 'text-indigo-600 dark:text-violet-400 bg-indigo-50 dark:bg-violet-500/10'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Links
            </Link>
            <Link
              to="/bio"
              className={`text-sm px-3 py-1.5 rounded-lg font-medium transition-colors ${
                onBio
                  ? 'text-indigo-600 dark:text-violet-400 bg-indigo-50 dark:bg-violet-500/10'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Bio pages
            </Link>
          </nav>
          {isPremium ? (
            <span className="hidden sm:inline-flex text-xs font-bold bg-linear-to-r from-amber-400 to-orange-500 text-white px-3 py-1.5 rounded-full shadow-sm">
              Premium
            </span>
          ) : (
            <button
              onClick={handleUpgrade}
              disabled={upgrading}
              className="text-xs font-semibold bg-linear-to-r from-amber-500 to-orange-500 text-white px-2.5 sm:px-3 py-1.5 rounded-lg hover:from-amber-400 hover:to-orange-400 disabled:opacity-50 transition-all shadow-sm"
            >
              {upgrading ? 'Upgrading…' : 'Upgrade free'}
            </button>
          )}
          <ThemeToggle />
          <Link
            to="/account"
            title="Account settings"
            className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white px-2 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.28z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="hidden sm:inline">Settings</span>
          </Link>
          <button
            onClick={handleLogout}
            title="Sign out"
            className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white px-2 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
          >
            <svg className="w-4 h-4 sm:hidden" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
            </svg>
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
