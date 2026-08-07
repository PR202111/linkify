import { useState } from 'react';
import { useToast } from '../context/ToastContext';
import AnalyticsPanel from './AnalyticsPanel';
import QRCodeModal from './QRCodeModal';
import { updateLink } from '../api/links';

const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:8000';

function PencilIcon({ ...props }) {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zM19.5 8.25l.5 4.5-4.5.5M12 12l6.75-6.75" />
    </svg>
  );
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function truncate(str, len = 50) {
  if (str.length <= len) return str;
  return str.slice(0, len) + '…';
}

function getDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function getFavicon(url) {
  try {
    const { protocol, host } = new URL(url);
    return `${protocol}//${host}/favicon.ico`;
  } catch {
    return null;
  }
}

export default function LinkCard({ link, isPremium, onDelete, onUpdate }) {
  const { success, error: toastError } = useToast();
  const [expanded, setExpanded] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editOriginal, setEditOriginal] = useState(link.original_link);
  const [editExpiration, setEditExpiration] = useState(
    link.expiration_date ? new Date(link.expiration_date).toISOString().split('T')[0] : ''
  );
  const [saving, setSaving] = useState(false);

  const fullUrl = `${BASE_URL}/${link.shortened_link}`;
  const domain = getDomain(link.original_link);
  const favicon = getFavicon(link.original_link);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    success('Link copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async () => {
    if (!confirm('Delete this link?')) return;
    setDeleting(true);
    try {
      await onDelete(link.shortened_link);
    } catch {
      toastError('Failed to delete link');
    } finally {
      setDeleting(false);
    }
  };

  const handleSave = async () => {
    if (!editOriginal.trim()) return;
    setSaving(true);
    try {
      const data = await updateLink(link.shortened_link, {
        original_link: editOriginal.trim(),
        expiration_date: editExpiration || null,
      });
      setEditing(false);
      success('Link updated');
      if (onUpdate) onUpdate(data);
    } catch (err) {
      toastError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditOriginal(link.original_link);
    setEditExpiration(link.expiration_date ? new Date(link.expiration_date).toISOString().split('T')[0] : '');
    setEditing(false);
  };

  const isExpired = new Date(link.expiration_date) < new Date();

  const btnClass = (active) =>
    `p-2.5 rounded-xl transition-all duration-200 ${
      active
        ? 'text-indigo-600 dark:text-violet-400 bg-indigo-50 dark:bg-violet-500/15'
        : 'text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-violet-400 hover:bg-indigo-50 dark:hover:bg-violet-500/10'
    }`;

  return (
    <div className="glass-card rounded-2xl p-5 hover:-translate-y-0.5 hover:shadow-md hover:shadow-indigo-500/5 dark:hover:shadow-violet-500/5 transition-all duration-300">
      <div className="flex flex-col sm:flex-row sm:items-start gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            {favicon && (
              <img
                src={favicon}
                alt=""
                loading="lazy"
                className="h-4 w-4 rounded-sm shrink-0"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            )}
            <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500 truncate">
              {domain}
            </span>
          </div>

          <a
            href={link.original_link}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 block text-sm font-semibold text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-violet-400 break-all transition-colors"
            title={link.original_link}
          >
            {truncate(link.original_link)}
          </a>

          <div className="flex flex-wrap items-center gap-2 mt-2">
            <a
              href={fullUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-indigo-600 dark:text-violet-400 hover:underline font-mono font-medium"
            >
              {fullUrl.replace(`${BASE_URL}/`, '')} <span className="opacity-50">↗</span>
            </a>
            <button
              onClick={handleCopy}
              className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all ${
                copied
                  ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                  : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/10'
              }`}
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-semibold px-2 py-0.5 rounded-full">
              {link.link_used_count} clicks
            </span>
            <span>Expires {formatDate(link.expiration_date)}</span>
            {isExpired && (
              <span className="text-red-500 dark:text-red-400 font-semibold bg-red-50 dark:bg-red-500/10 px-2 py-0.5 rounded-full">
                Expired
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button onClick={() => setEditing(true)} title="Edit link" className={btnClass(false)}>
            <PencilIcon />
          </button>
          <button onClick={() => { setShowQR(true); setExpanded(false); }} title="QR Code" className={btnClass(false)}>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 8.625v5.25m5.25 0v-5.25m0 5.25h-5.25m5.25 0h-5.25" />
            </svg>
          </button>

          <button onClick={() => setExpanded(!expanded)} title="Analytics" className={btnClass(expanded)}>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
            </svg>
          </button>

          <button
            onClick={handleDelete}
            disabled={deleting}
            title="Delete"
            className="p-2.5 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all disabled:opacity-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
          </button>
        </div>
      </div>

      {editing && (
        <div className="mt-4 space-y-3 rounded-xl border border-gray-200 dark:border-white/10 p-4 bg-white dark:bg-white/5">
          <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200">Edit link</h4>
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Destination URL</label>
            <input
              type="url"
              value={editOriginal}
              onChange={(e) => setEditOriginal(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-white/10 rounded-lg text-sm bg-white dark:bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Expiration (optional)</label>
            <input
              type="date"
              value={editExpiration}
              onChange={(e) => setEditExpiration(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-white/10 rounded-lg text-sm bg-white dark:bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              title={isPremium ? 'Any date (default: 1 year)' : 'Up to 30 days (default: 1 month)'}
            />
            <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
              {isPremium
                ? 'Premium: any date, default 1 year'
                : 'Free: up to 30 days, default 1 month'}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="text-xs font-semibold px-3 py-1.5 bg-linear-to-r from-indigo-600 to-violet-600 text-white rounded-lg hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button
              onClick={handleCancelEdit}
              type="button"
              className="text-xs font-semibold px-3 py-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {expanded && (
        <AnalyticsPanel shortCode={link.shortened_link} isPremium={isPremium} />
      )}

      {showQR && (
        <QRCodeModal
          shortCode={link.shortened_link}
          fullUrl={fullUrl}
          onClose={() => setShowQR(false)}
        />
      )}
    </div>
  );
}
