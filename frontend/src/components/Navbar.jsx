import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const [open, setOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `px-4 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'text-indigo-600 dark:text-violet-400'
        : 'text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-violet-400'
    }`;

  return (
    <header className="sticky top-0 z-50 glass border-b border-gray-200/60 dark:border-white/[0.06]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group" onClick={() => setOpen(false)}>
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-indigo-600 to-violet-600 text-white text-sm font-bold shadow-lg shadow-indigo-500/25 group-hover:shadow-indigo-500/40 transition-shadow">
            S
          </span>
          <span className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-violet-400 transition-colors">
            ShortLink
          </span>
        </Link>

        <nav className="hidden sm:flex items-center gap-2">
          <ThemeToggle />

          {loading ? (
            <div className="h-9 w-24 bg-gray-100 dark:bg-white/5 rounded-xl animate-pulse" />
          ) : user ? (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <button
                onClick={logout}
                className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden lg:block px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-violet-400 transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 text-sm font-semibold bg-linear-to-r from-indigo-600 to-violet-600 text-white rounded-xl hover:from-indigo-500 hover:to-violet-500 transition-all shadow-md shadow-indigo-500/20 hover:shadow-indigo-500/30 active:scale-[0.97]"
              >
                Get started
              </Link>
            </>
          )}
        </nav>

        {/* Mobile actions */}
        <div className="flex sm:hidden items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 dark:border-white/10 bg-white/60 dark:bg-white/5 text-gray-600 dark:text-gray-300 hover:border-indigo-300 dark:hover:border-violet-500/40 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              {open ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="sm:hidden border-t border-gray-200/60 dark:border-white/[0.06] bg-white/90 dark:bg-[#0c0c13]/95 backdrop-blur-xl px-4 py-4 space-y-1">
          {user ? (
            <>
              <p className="px-3 pb-2 text-xs text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
              <NavLink
                to="/dashboard"
                onClick={() => setOpen(false)}
                className="block px-4 py-2.5 text-sm font-medium rounded-xl text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-white/5"
              >
                Dashboard
              </NavLink>
              <button
                onClick={() => {
                  setOpen(false);
                  logout();
                }}
                className="w-full text-left px-4 py-2.5 text-sm font-medium rounded-xl text-gray-600 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-500/10"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="block px-4 py-2.5 text-sm font-medium rounded-xl text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-white/5"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                onClick={() => setOpen(false)}
                className="block px-4 py-2.5 text-sm font-semibold rounded-xl text-center bg-linear-to-r from-indigo-600 to-violet-600 text-white"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
