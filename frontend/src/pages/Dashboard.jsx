import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getLinks, createLink, createCustomLink, deleteLink } from '../api/links';
import { upgradeToPremium } from '../api/auth';
import LinkCard from '../components/LinkCard';
import DashboardHeader from '../components/DashboardHeader';

function StatCard({ label, value, sub, accent }) {
  return (
    <div className={`glass-card rounded-2xl p-5 relative overflow-hidden group hover:-translate-y-0.5 transition-transform duration-300`}>
      <div className={`absolute top-0 right-0 w-24 h-24 bg-linear-to-br ${accent} rounded-full blur-2xl opacity-60 group-hover:opacity-80 transition-opacity`} />
      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider relative">{label}</p>
      <p className="text-3xl font-extrabold text-gray-900 dark:text-white mt-2 relative">
        {value}
        {sub && <span className="text-base font-normal text-gray-400 dark:text-gray-500">{sub}</span>}
      </p>
    </div>
  );
}

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newUrl, setNewUrl] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [showCustom, setShowCustom] = useState(false);
  const [upgrading, setUpgrading] = useState(false);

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

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newUrl.trim()) return;
    setError('');
    setCreating(true);

    try {
      await createLink(newUrl.trim());
      setNewUrl('');
      await fetchLinks();
      await refreshUser();
    } catch (err) {
      setError(err.message);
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
      await createCustomLink(customUrl.trim(), customCode.trim());
      setCustomUrl('');
      setCustomCode('');
      setShowCustom(false);
      await fetchLinks();
      await refreshUser();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (shortCode) => {
    await deleteLink(shortCode);
    await fetchLinks();
    await refreshUser();
  };

  const handleUpgrade = async () => {
    setUpgrading(true);
    try {
      await upgradeToPremium();
      await refreshUser();
      await fetchLinks();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpgrading(false);
    }
  };

  const linkUsagePercent = Math.min(((user?.number_of_links ?? links.length) / maxLinks) * 100, 100);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f]">
      <DashboardHeader
        onUpgrade={handleUpgrade}
        upgrading={upgrading}
        isPremium={user?.is_premium_user}
      />

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <StatCard
            label="Total Visits"
            value={totalVisits}
            accent="from-indigo-500/20 to-violet-500/20"
          />
          <StatCard
            label="Links"
            value={user?.number_of_links ?? links.length}
            sub={` / ${maxLinks}`}
            accent="from-violet-500/20 to-purple-500/20"
          />
          <StatCard
            label="Plan"
            value={user?.is_premium_user ? 'Pro' : 'Free'}
            accent={user?.is_premium_user ? 'from-amber-500/20 to-orange-500/20' : 'from-emerald-500/20 to-teal-500/20'}
          />
        </div>

        {/* Usage bar */}
        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
            <span>Link quota</span>
            <span>{user?.number_of_links ?? links.length} / {maxLinks}</span>
          </div>
          <div className="h-2 rounded-full bg-gray-200 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-linear-to-r from-indigo-500 to-violet-500 transition-all duration-500"
              style={{ width: `${linkUsagePercent}%` }}
            />
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6 shadow-sm">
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

          <form onSubmit={handleCreate} className="flex gap-2">
            <input
              type="url"
              required
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://example.com/your-long-url"
              className="flex-1 px-4 py-3 border border-gray-300 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-violet-500 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={creating}
              className="px-6 py-3 bg-linear-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold rounded-xl hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 shrink-0 transition-all shadow-md shadow-indigo-500/20"
            >
              {creating ? '…' : 'Shorten'}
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
                  <div className="flex gap-2">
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
                    <button
                      type="submit"
                      disabled={creating}
                      className="px-5 py-3 bg-linear-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold rounded-xl hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 shrink-0"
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
                </form>
              )}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            Your links
            {!loading && links.length > 0 && (
              <span className="text-xs font-normal text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-white/5 px-2 py-0.5 rounded-full">
                {links.length}
              </span>
            )}
          </h2>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="glass-card rounded-2xl p-5 h-24 animate-pulse" />
              ))}
            </div>
          ) : links.length === 0 ? (
            <div className="text-center py-16 glass-card rounded-2xl">
              <span className="text-4xl">🔗</span>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-3">No links yet. Create your first one above.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {links.map((link) => (
                <LinkCard
                  key={link.id}
                  link={link}
                  isPremium={user?.is_premium_user}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
