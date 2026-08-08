import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getLinks, createLink, createCustomLink, deleteLink } from '../api/links';
import { upgradeToPremium } from '../api/auth';
import LinkCard from '../components/LinkCard';
import DashboardHeader from '../components/DashboardHeader';
import useReveal from '../hooks/useReveal';

const SORTS = [
  { id: 'newest', label: 'Newest' },
  { id: 'clicks', label: 'Most clicks' },
  { id: 'alpha', label: 'A–Z' },
];

function StatCard({ label, value, sub, icon, accent }) {
  return (
    <div className="glass-card rounded-2xl p-5 relative overflow-hidden group hover:-translate-y-0.5 transition-transform duration-300">
      <div className={`absolute top-0 right-0 w-24 h-24 bg-linear-to-br ${accent} rounded-full blur-2xl opacity-60 group-hover:opacity-80 transition-opacity`} />
      <div className="flex items-center justify-between relative">
        <div>
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{label}</p>
          <p className="text-3xl font-extrabold text-gray-900 dark:text-white mt-2">
            {value}
            {sub && <span className="text-base font-normal text-gray-400 dark:text-gray-500">{sub}</span>}
          </p>
        </div>
        <span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-linear-to-br ${accent} text-xl`}>
          {icon}
        </span>
      </div>
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function getFirstName(email = '') {
  const name = email.split('@')[0];
  if (!name) return '';
  const capitalized = name.charAt(0).toUpperCase() + name.slice(1);
  return capitalized.replace(/[._-]/g, ' ').split(' ')[0];
}

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const { success, error: toastError } = useToast();
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newUrl, setNewUrl] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [expirationDate, setExpirationDate] = useState('');
  const [customExpirationDate, setCustomExpirationDate] = useState('');
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [showCustom, setShowCustom] = useState(false);
  const [upgrading, setUpgrading] = useState(false);
  const [created, setCreated] = useState(null);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [copied, setCopied] = useState(false);

  useReveal();

  const fetchLinks = useCallback(async () => {
    try {
      const data = await getLinks();
      setLinks(data);
    } catch {
      setLinks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  const totalVisits = links.reduce((sum, l) => sum + (l.link_used_count || 0), 0);
  const maxLinks = user?.is_premium_user ? 50 : 10;
  const linkCount = user?.number_of_links ?? links.length;
  const linkUsagePercent = Math.min((linkCount / maxLinks) * 100, 100);

  const filteredLinks = useMemo(() => {
    let result = links;
    const q = search.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (l) =>
          (l.original_link || '').toLowerCase().includes(q) ||
          (l.shortened_link || '').toLowerCase().includes(q)
      );
    }
    const sorted = [...result];
    if (sort === 'clicks') {
      sorted.sort((a, b) => (b.link_used_count || 0) - (a.link_used_count || 0));
    } else if (sort === 'alpha') {
      sorted.sort((a, b) => (a.original_link || '').localeCompare(b.original_link || ''));
    } else {
      sorted.sort((a, b) => (b.id || 0) - (a.id || 0));
    }
    return sorted;
  }, [links, search, sort]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newUrl.trim()) return;
    setError('');
    setCreating(true);

    try {
      const data = await createLink(newUrl.trim(), expirationDate || null);
      setNewUrl('');
      setExpirationDate('');
      setCreated(data);
      success('Link created');
      await fetchLinks();
      await refreshUser();
    } catch (err) {
      setError(err.message);
      toastError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleCreateCustom = async (e) => {
    e.preventDefault();
    if (!customUrl.trim() || !customCode.trim()) return;
    setError('');
    setCreating(true);

    try {
      const data = await createCustomLink(customUrl.trim(), customCode.trim(), customExpirationDate || null);
      setCustomUrl('');
      setCustomCode('');
      setCustomExpirationDate('');
      setShowCustom(false);
      setCreated(data);
      success('Custom link created');
      await fetchLinks();
      await refreshUser();
    } catch (err) {
      setError(err.message);
      toastError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (shortCode) => {
    try {
      await deleteLink(shortCode);
      success('Link deleted');
      await fetchLinks();
      await refreshUser();
    } catch (err) {
      toastError(err.message);
    }
  };

  const handleUpgrade = async () => {
    setUpgrading(true);
    try {
      await upgradeToPremium();
      await refreshUser();
      await fetchLinks();
      success('Welcome to Premium! 🎉');
    } catch (err) {
      setError(err.message);
      toastError(err.message);
    } finally {
      setUpgrading(false);
    }
  };

  const copyCreated = async () => {
    if (!created?.shortened_link) return;
    await navigator.clipboard.writeText(created.shortened_link);
    setCopied(true);
    success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const firstName = getFirstName(user?.email);
  const nearQuota = !user?.is_premium_user && linkUsagePercent >= 80;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0b0b14] relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-linear-to-b from-indigo-500/[0.06] to-transparent dark:from-violet-500/10" />
      <div className="glow-orb w-72 h-72 bg-indigo-400/20 dark:bg-indigo-600/15 -top-32 -right-24" />
      <div className="glow-orb w-64 h-64 bg-violet-400/20 dark:bg-violet-600/15 top-24 -left-28" style={{ animationDelay: '3s' }} />

      <DashboardHeader
        onUpgrade={handleUpgrade}
        upgrading={upgrading}
        isPremium={user?.is_premium_user}
      />

      <main className="relative max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-2xl glass-card">
          <div className="absolute inset-0 bg-linear-to-br from-indigo-50 via-white to-violet-50 dark:from-indigo-950/40 dark:via-[#0b0b14] dark:to-violet-950/30 animate-gradient" />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIHN0cm9rZT0iIzYzNjZmMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMDUiPjxwYXRoIGQ9Ik0wIDYwVjBoNjB2NjBIeiIvPjxwYXRoIGQ9Ik02MCA2MEgwVjBoNjB2NjB6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-60 dark:opacity-40" />
          <div className="glow-orb w-64 h-64 bg-indigo-400/25 dark:bg-indigo-600/20 -top-24 -right-20" />
          <div className="relative px-6 sm:px-8 py-8 sm:py-10">
            <div className="flex flex-wrap items-end justify-between gap-4" data-reveal>
              <div>
                <p className="flex items-center gap-2 text-sm sm:text-base font-semibold text-indigo-600 dark:text-violet-400">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
                  </span>
                  {greeting()}{firstName && `, ${firstName}`} 👋
                </p>
                <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight mt-2">
                  Shorten, share,{' '}
                  <span className="text-gradient">track.</span>
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  Here&apos;s how your links are performing today.
                </p>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 bg-white/60 dark:bg-white/5 border border-gray-200 dark:border-white/10 px-3 py-1.5 rounded-lg">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4" data-reveal style={{ transitionDelay: '100ms' }}>
          <StatCard
            label="Total Visits"
            value={totalVisits}
            icon="📈"
            accent="from-indigo-500/20 to-violet-500/20"
          />
          <StatCard
            label="Links"
            value={linkCount}
            sub={` / ${maxLinks}`}
            icon="🔗"
            accent="from-violet-500/20 to-purple-500/20"
          />
          <StatCard
            label="Plan"
            value={user?.is_premium_user ? 'Pro' : 'Free'}
            icon={user?.is_premium_user ? '⭐' : '🌱'}
            accent={user?.is_premium_user ? 'from-amber-500/20 to-orange-500/20' : 'from-emerald-500/20 to-teal-500/20'}
          />
        </div>

        {/* Usage bar */}
        <div className="glass-card rounded-2xl p-5" data-reveal style={{ transitionDelay: '200ms' }}>
          <div className="flex items-center justify-between text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
            <span className="flex items-center gap-2">
              Link quota
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-semibold">
                {Math.round(linkUsagePercent)}% used
              </span>
            </span>
            <span>{linkCount} / {maxLinks}</span>
          </div>
          <div className="h-2.5 rounded-full bg-gray-200 dark:bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                nearQuota
                  ? 'bg-linear-to-r from-amber-500 to-orange-500'
                  : 'bg-linear-to-r from-indigo-500 to-violet-500'
              }`}
              style={{ width: `${Math.max(linkUsagePercent, 2)}%` }}
            />
          </div>
          {nearQuota && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-4 py-3">
              <p className="text-sm text-amber-800 dark:text-amber-300 font-medium">
                You&apos;re almost out of link slots.
              </p>
              <button
                onClick={handleUpgrade}
                disabled={upgrading}
                className="text-xs font-semibold bg-linear-to-r from-amber-500 to-orange-500 text-white px-4 py-2 rounded-lg hover:from-amber-400 hover:to-orange-400 disabled:opacity-50 transition-all shadow-sm"
              >
                {upgrading ? 'Upgrading…' : 'Upgrade free →'}
              </button>
            </div>
          )}
        </div>

        {/* Create form */}
        <div className="glass-card rounded-2xl p-6 shadow-sm" data-reveal style={{ transitionDelay: '300ms' }}>
          <div className="flex items-center gap-3 mb-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500/10 to-violet-500/10 dark:from-indigo-500/20 dark:to-violet-500/20 text-xl">
              🔗
            </span>
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white">Create a new link</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">Paste any URL to get a short link instantly</p>
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl px-4 py-3 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              required
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://example.com/your-long-url"
              className="flex-1 px-4 py-3 border border-gray-300 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-violet-500 focus:border-transparent"
            />
            <input
              type="date"
              value={expirationDate}
              onChange={(e) => setExpirationDate(e.target.value)}
              className="px-4 py-3 border border-gray-300 dark:border-white/10 rounded-xl text-sm bg-white dark:bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-violet-500 focus:border-transparent"
              title="Expiration date (optional)"
            />
            <button
              type="submit"
              disabled={creating}
              className="px-6 py-3 bg-linear-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold rounded-xl hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 shrink-0 transition-all shadow-md shadow-indigo-500/20 active:scale-[0.98]"
            >
              {creating ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Shortening…
                </span>
              ) : (
                'Shorten'
              )}
            </button>
          </form>

          {user?.is_premium_user && (
            <div className="mt-4">
              {!showCustom ? (
                <button
                  onClick={() => setShowCustom(true)}
                  className="text-sm text-indigo-600 dark:text-violet-400 hover:underline font-medium"
                >
                  + Create custom alias
                </button>
              ) : (
                <form onSubmit={handleCreateCustom} className="mt-3 space-y-3 border-t border-gray-100 dark:border-white/[0.06] pt-4">
                  <input
                    type="url"
                    required
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    placeholder="Original URL"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-violet-500"
                  />
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      required
                      value={customCode}
                      onChange={(e) => setCustomCode(e.target.value)}
                      placeholder="Custom alias (e.g. my-link)"
                      pattern="[A-Za-z0-9_-]{3,30}"
                      title="3–30 characters: letters, numbers, hyphens, underscores"
                      className="flex-1 px-4 py-3 border border-gray-300 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-violet-500"
                    />
                    <input
                      type="date"
                      value={customExpirationDate}
                      onChange={(e) => setCustomExpirationDate(e.target.value)}
                      className="flex-1 sm:flex-none px-4 py-3 border border-gray-300 dark:border-white/10 rounded-xl text-sm bg-white dark:bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-violet-500 focus:border-transparent"
                      title="Expiration date (optional)"
                    />
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="submit"
                        disabled={creating}
                        className="flex-1 sm:flex-none px-5 py-3 bg-linear-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold rounded-xl hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50"
                      >
                        Create
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowCustom(false)}
                        className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          )}

          {created && (
            <div className="mt-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 px-4 py-3">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 uppercase tracking-wide">
                  Your short link is ready
                </p>
                <a
                  href={created.shortened_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sm:ml-auto text-sm text-indigo-600 dark:text-violet-400 font-mono font-medium hover:underline break-all"
                >
                  {created.shortened_link}
                </a>
                <button
                  onClick={copyCreated}
                  className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all shrink-0 ${
                    copied
                      ? 'bg-emerald-500 text-white'
                      : 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-500/30'
                  }`}
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Links list */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
              Your links
              {!loading && links.length > 0 && (
                <span className="text-xs font-normal text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-white/5 px-2 py-0.5 rounded-full">
                  {links.length}
                </span>
              )}
            </h2>

            {!loading && links.length > 0 && (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-none sm:min-w-52">
                  <svg
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500"
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                  </svg>
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search links…"
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-white/10 rounded-xl text-sm bg-white dark:bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-violet-500 focus:border-transparent"
                  />
                </div>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort links"
                  className="px-3 py-2 border border-gray-300 dark:border-white/10 rounded-xl text-sm bg-white dark:bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-violet-500"
                >
                  {SORTS.map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {loading ? (
            <div className="space-y-3" data-reveal>
              {[1, 2, 3].map((i) => (
                <div key={i} className="glass-card rounded-2xl p-5 h-24 animate-pulse" />
              ))}
            </div>
          ) : filteredLinks.length === 0 ? (
            <div className="text-center py-16 glass-card rounded-2xl">
              {search ? (
                <>
                  <span className="text-4xl">🔍</span>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mt-3">No links match &quot;{search}&quot;.</p>
                  <button
                    onClick={() => setSearch('')}
                    className="mt-3 text-sm text-indigo-600 dark:text-violet-400 hover:underline font-medium"
                  >
                    Clear search
                  </button>
                </>
              ) : (
                <>
                  <span className="text-4xl">🔗</span>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mt-3">No links yet. Create your first one above.</p>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredLinks.map((link) => (
                <LinkCard
                  key={link.id}
                  link={link}
                  isPremium={user?.is_premium_user}
                  onDelete={handleDelete}
                  onUpdate={fetchLinks}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}