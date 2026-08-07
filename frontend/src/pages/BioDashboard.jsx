import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  getBioPages,
  createBioPage,
  updateBioPage,
  deleteBioPage,
  createBioLink,
  updateBioLink,
  deleteBioLink,
} from '../api/bio';
const BIO_BASE_URL = import.meta.env.VITE_BASE_URL || 'http://127.0.0.1:8000';
import BioPageModal, { ACCENTS } from '../components/BioPageModal';
import { proxyMediaUrl } from '../utils/imageUrl';
import DashboardHeader from '../components/DashboardHeader';
import AnalyticsPanel from '../components/AnalyticsPanel';
import QRCodeModal from '../components/QRCodeModal';

function PencilIcon({ ...props }) {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zM19.5 8.25l.5 4.5-4.5.5M12 12l6.75-6.75" />
    </svg>
  );
}

function CopyButton({ text }) {
  const { success } = useToast();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={copy}
      title="Copy URL"
      className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-all ${
        copied
          ? 'bg-emerald-500 text-white'
          : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10'
      }`}
    >
      {copied ? 'Copied!' : 'Copy'}
    </button>
  );
}

function BioLinkRow({ link, onDeleted, onSaved, dragProps, isDragging }) {
  const { success, error: toastError } = useToast();
  const [editing, setEditing] = useState(false);
  const [destination_url, setDestination] = useState(link.destination_url || '');
  const [display_alias, setAlias] = useState(link.display_alias || '');
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    if (!destination_url.trim()) return;
    setSaving(true);
    try {
      await updateBioLink(link.id, {
        destination_url: destination_url.trim(),
        display_alias: display_alias.trim() || null,
      });
      onSaved();
      setEditing(false);
      success('Link updated');
    } catch (err) {
      toastError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    try {
      await deleteBioLink(link.id);
      onDeleted();
      success('Link removed');
    } catch (err) {
      toastError(err.message);
    }
  };

  if (editing) {
    return (
      <form onSubmit={save} className="space-y-2 p-3 border border-gray-200 dark:border-white/10 rounded-xl bg-white dark:bg-white/5">
        <input
          type="text"
          value={display_alias}
          onChange={(e) => setAlias(e.target.value)}
          placeholder="Label (e.g. My Website)"
          className="w-full px-3 py-2 border border-gray-300 dark:border-white/10 rounded-lg text-sm bg-white dark:bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="text"
          required
          value={destination_url}
          onChange={(e) => setDestination(e.target.value)}
          placeholder="https://…"
          className="w-full px-3 py-2 border border-gray-300 dark:border-white/10 rounded-lg text-sm bg-white dark:bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="text-xs font-semibold px-3 py-1.5 bg-linear-to-r from-indigo-600 to-violet-600 text-white rounded-lg hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5"
          >
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <div
      {...dragProps}
      className={`flex items-center gap-3 p-3 border border-gray-200 dark:border-white/10 rounded-xl bg-white dark:bg-white/5 group transition-all ${
        isDragging ? 'opacity-50 border-indigo-400 dark:border-violet-400' : 'hover:shadow-md'
      }`}
    >
      <span
        {...dragProps}
        title="Drag to reorder"
        className="w-8 h-8 shrink-0 flex items-center justify-center rounded-lg bg-linear-to-br from-indigo-500/10 to-violet-500/10 text-indigo-600 dark:text-violet-400 text-sm cursor-grab active:cursor-grabbing select-none"
      >
        ☰
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
          {link.display_alias || 'Untitled'}
        </p>
        <p className="text-xs text-indigo-600 dark:text-violet-400 font-mono truncate">
          {link.destination_url}
        </p>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => setEditing(true)}
          title="Edit link"
          className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 dark:hover:text-violet-400 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
        >
          <PencilIcon />
        </button>
        <button
          onClick={remove}
          title="Delete link"
          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function AddLink({ pageId, maxLinks, onAdded }) {
  const { success, error: toastError } = useToast();
  const [open, setOpen] = useState(false);
  const [destination, setDestination] = useState('');
  const [display_alias, setAlias] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!destination.trim()) return;
    setSaving(true);
    try {
      await createBioLink(pageId, {
        destination_url: destination.trim(),
        display_alias: display_alias.trim() || null,
      });
      setDestination('');
      setAlias('');
      setOpen(false);
      onAdded();
      success('Link added');
    } catch (err) {
      toastError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full text-sm font-semibold text-indigo-600 dark:text-violet-400 border-2 border-dashed border-gray-300 dark:border-white/10 rounded-xl py-3 hover:border-indigo-500 dark:hover:border-violet-500 hover:text-indigo-500 transition-colors"
      >
        + Add link
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-2 border-2 border-dashed border-gray-300 dark:border-white/10 rounded-xl p-3">
      <input
        type="text"
        value={display_alias}
        onChange={(e) => setAlias(e.target.value)}
        placeholder="Label (e.g. My Website)"
        className="w-full px-3 py-2 border border-gray-300 dark:border-white/10 rounded-lg text-sm bg-white dark:bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
      <input
        type="text"
        required
        value={destination}
        onChange={(e) => setDestination(e.target.value)}
        placeholder="https://…"
        className="w-full px-3 py-2 border border-gray-300 dark:border-white/10 rounded-lg text-sm bg-white dark:bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="text-xs font-semibold px-3 py-1.5 bg-linear-to-r from-indigo-600 to-violet-600 text-white rounded-lg hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50"
        >
          {saving ? 'Adding…' : 'Add link'}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function BioPageCard({ page, isPremium, onDeleted, onEdit, onReload }) {
  const { success, error: toastError } = useToast();
  const [links, setLinks] = useState(page.links || []);
  const [dragFrom, setDragFrom] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    setLinks(page.links || []);
  }, [page]);

  const remove = async () => {
    if (!window.confirm(`Delete "${page.title}" and its root link?`)) return;
    try {
      await deleteBioPage(page.id);
      onDeleted();
      success('Bio page deleted');
    } catch (err) {
      toastError(err.message);
    }
  };

  const maxLinks = isPremium ? 20 : 5;

  const handleDrop = async (targetIndex) => {
    if (dragFrom === null || dragFrom === targetIndex) {
      setDragFrom(null);
      setDragOver(null);
      return;
    }
    const next = [...links];
    const [moved] = next.splice(dragFrom, 1);
    next.splice(targetIndex, 0, moved);
    setLinks(next);
    setDragFrom(null);
    setDragOver(null);

    const updates = next.map((link, idx) =>
      updateBioLink(link.id, { position: idx + 1 }).catch(() => null),
    );
    await Promise.all(updates);
    onReload();
  };

  const dragPropsFor = (index) => ({
    draggable: true,
    onDragStart: () => {
      setDragFrom(index);
      setDragOver(index);
    },
    onDragOver: (e) => e.preventDefault(),
    onDragEnter: (e) => {
      e.preventDefault();
      setDragOver(index);
    },
    onDrop: () => handleDrop(dragOver !== null ? dragOver : index),
    onDragEnd: () => {
      setDragFrom(null);
      setDragOver(null);
    },
  });

  const formatExpiration = (dateStr) => {
    if (!dateStr) return 'Never';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="glass-card rounded-2xl p-5 space-y-4 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-28 h-28 bg-linear-to-br from-indigo-500/10 to-violet-500/10 rounded-full blur-2xl pointer-events-none" />
      <div className="relative flex items-start gap-4">
        {page.profile_image_url ? (
          <img
            src={proxyMediaUrl(page.profile_image_url)}
            alt={page.title}
            className="w-14 h-14 shrink-0 rounded-xl object-cover border border-gray-200 dark:border-white/10"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <span className="flex w-14 h-14 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-600 to-violet-600 text-white text-xl font-bold shadow-md shadow-indigo-500/20">
            {(page.title || 'B')[0].toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-gray-900 dark:text-white truncate">{page.title}</h3>
            <span
              className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
              style={{
                background: `linear-gradient(135deg, ${ACCENTS[page.accent_color]?.[0] || '#6366f1'}, ${ACCENTS[page.accent_color]?.[1] || '#8b5cf6'})`,
              }}
              title={page.accent_color || 'indigo'}
            />
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ${
                page.theme === 'dark'
                  ? 'bg-gray-800 text-white'
                  : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-transparent'
              }`}
            >
              {page.theme === 'dark' ? '🌙 dark' : '☀️ light'}
            </span>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
            {page.description || 'No description'}
          </p>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <a
              href={publicUrl(page)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono text-indigo-600 dark:text-violet-400 hover:underline truncate"
              title={publicUrl(page)}
            >
              {shortDisplay(page.shortened_link)}
            </a>
            <CopyButton text={publicUrl(page)} />
            {page.expiration_date && (
              <span className="text-xs text-gray-500 dark:text-gray-400 px-2 py-0.5 bg-gray-100 dark:bg-white/5 rounded-full">
                Expires: {formatExpiration(page.expiration_date)}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onEdit(page)}
            title="Edit page"
            className="p-2 rounded-lg text-gray-400 hover:text-indigo-500 dark:hover:text-violet-400 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
          >
            <PencilIcon />
          </button>
          <button
            onClick={() => setShowAnalytics(!showAnalytics)}
            title={showAnalytics ? 'Hide analytics' : 'Show analytics'}
            className={`p-2 rounded-lg text-gray-400 hover:text-indigo-500 dark:hover:text-violet-400 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors ${showAnalytics ? 'text-indigo-500' : ''}`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </button>
          {page.shortened_link && (
            <button
              onClick={() => setShowQR(true)}
              title="QR Code"
              className="p-2 rounded-lg text-gray-400 hover:text-indigo-500 dark:hover:text-violet-400 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 8.625v5.25m5.25 0v-5.25m0 5.25h-5.25m5.25 0h-5.25" />
              </svg>
            </button>
          )}
          <button
            onClick={remove}
            title="Delete page"
            className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
          </button>
        </div>
      </div>

      {showAnalytics && page.shortened_link && (
        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-white/10">
          <AnalyticsPanel shortCode={page.shortened_link} isPremium={isPremium} />
        </div>
      )}

      <div className="space-y-2 relative">
        {links.map((link, index) => (
          <BioLinkRow
            key={link.id}
            link={link}
            dragProps={dragPropsFor(index)}
             isDragging={dragFrom === index}
            onSaved={onReload}
            onDeleted={onReload}
          />
        ))}
        {links.length >= maxLinks ? (
          <p className="text-xs text-amber-600 dark:text-amber-400 font-medium text-center">
            Link limit reached ({maxLinks})
          </p>
        ) : (
          <AddLink pageId={page.id} maxLinks={maxLinks} onAdded={onReload} />
        )}
      </div>

      {showQR && page.shortened_link && (
        <QRCodeModal
          shortCode={page.shortened_link}
          fullUrl={publicUrl(page)}
          onClose={() => setShowQR(false)}
        />
      )}
    </div>
  );
}

function publicUrl(page) {
  return `${BIO_BASE_URL}/${page.shortened_link || ''}`;
}

function shortDisplay(alias) {
  if (!alias) return '/';
  return `/${alias}`;
}

export default function BioDashboard() {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const maxBioPages = user?.is_premium_user ? 5 : 1;

  const fetchPages = useCallback(async () => {
    try {
      const data = await getBioPages();
      setPages(data);
    } catch {
      setPages([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  const handleCreate = async (data) => {
    try {
      await createBioPage(data);
      success('Bio page created 🎉');
      setModal(null);
      await fetchPages();
    } catch (err) {
      toastError(err.message);
      throw err;
    }
  };

  const handleEdit = async (data) => {
    try {
      await updateBioPage(modal.page.id, data);
      success('Bio page updated');
      setModal(null);
      await fetchPages();
    } catch (err) {
      toastError(err.message);
      throw err;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0b0b14] relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-linear-to-b from-violet-500/[0.06] to-transparent dark:from-violet-500/10" />
      <div className="glow-orb w-72 h-72 bg-violet-400/20 dark:bg-violet-600/15 -top-32 -right-24" />
      <div className="glow-orb w-64 h-64 bg-fuchsia-400/20 dark:bg-fuchsia-600/15 top-24 -left-28" style={{ animationDelay: '3s' }} />

      <DashboardHeader isPremium={user?.is_premium_user} />

      <main className="relative max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              to="/dashboard"
              className="text-sm text-indigo-600 dark:text-violet-400 hover:underline font-medium"
            >
              ← Back to dashboard
            </Link>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight mt-2">
              Bio pages
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Create a link-in-bio page that opens at your short URL.
            </p>
          </div>
          <button
            onClick={() => setModal({ mode: 'create' })}
            disabled={!loading && pages.length >= maxBioPages}
            className="px-5 py-3 bg-linear-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold rounded-xl hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 transition-all shadow-md shadow-indigo-500/20 active:scale-[0.98]"
          >
            + New bio page
          </button>
        </div>

        {!loading && (
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 rounded-xl bg-white/60 dark:bg-white/5 border border-gray-200 dark:border-white/10 px-4 py-3">
            <span>Usage:</span>
            <span className="font-semibold text-gray-800 dark:text-gray-200">
              {pages.length} / {maxBioPages}
            </span>
            <span>pages</span>
            <span className="mx-1 text-gray-300 dark:text-gray-600">•</span>
            <span>{user?.is_premium_user ? '20' : '5'}</span>
            <span>links per page {!user?.is_premium_user && '(upgrade for more)'}</span>
          </div>
        )}

        {loading ? (
          <div className="grid gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="glass-card rounded-2xl p-5 h-40 animate-pulse" />
            ))}
          </div>
        ) : pages.length === 0 ? (
          <div className="text-center py-16 glass-card rounded-2xl">
            <span className="text-4xl">📇</span>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-3">
              No bio pages yet. Create one to get your link-in-bio started.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {pages.map((page) => (
              <BioPageCard
                key={page.id}
                page={page}
                isPremium={user?.is_premium_user}
                onEdit={(p) => setModal({ mode: 'edit', page: p })}
                onReload={fetchPages}
                onDeleted={fetchPages}
              />
            ))}
          </div>
        )}
      </main>

      {modal && (
        <BioPageModal
          page={modal.mode === 'edit' ? modal.page : null}
          isPremium={user?.is_premium_user}
          onClose={() => setModal(null)}
          onSubmit={modal.mode === 'edit' ? handleEdit : handleCreate}
        />
      )}
    </div>
  );
}