import { useState, useEffect } from 'react';
import { proxyMediaUrl } from '../utils/imageUrl';

export const ACCENTS = {
  indigo: ['#6366f1', '#8b5cf6'],
  violet: ['#8b5cf6', '#d946ef'],
  pink: ['#ec4899', '#f472b6'],
  rose: ['#f43f5e', '#fb7185'],
  emerald: ['#10b981', '#14b8a6'],
  amber: ['#f59e0b', '#ef4444'],
  sky: ['#0ea5e9', '#6366f1'],
  slate: ['#475569', '#64748b'],
};

const LINK_STYLES = [
  { id: 'brand', label: 'Brand', desc: 'Gradient button' },
  { id: 'rounded', label: 'Rounded', desc: 'Soft pill card' },
  { id: 'outline', label: 'Outline', desc: 'Hollow border' },
];

const PHOTO_POSITIONS = [
  { id: 'top', label: 'Top center' },
  { id: 'center', label: 'Middle' },
];
const PHOTO_SHAPES = [
  { id: 'circle', label: 'Circle' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'square', label: 'Square' },
];
const PHOTO_SIZES = [
  { id: 'small', label: 'Small' },
  { id: 'medium', label: 'Medium' },
  { id: 'large', label: 'Large' },
];
const FONTS = [
  { id: 'system', label: 'System' },
  { id: 'sans', label: 'Sans Serif' },
  { id: 'serif', label: 'Serif' },
  { id: 'mono', label: 'Mono' },
];
const TEXT_SIZES = [
  { id: 'small', label: 'Small' },
  { id: 'medium', label: 'Medium' },
  { id: 'large', label: 'Large' },
];
const LINK_SPACINGS = [
  { id: 'compact', label: 'Compact' },
  { id: 'normal', label: 'Normal' },
  { id: 'roomy', label: 'Roomy' },
];

const PHOTO_SIZE_PX = { small: 76, medium: 96, large: 120 };
const PHOTO_SHAPE_RADIUS = { circle: '50%', rounded: '16px', square: '6px' };
const FONT_STACKS = {
  system: 'system-ui, sans-serif',
  sans: "'Inter', sans-serif",
  serif: 'Georgia, serif',
  mono: "'SF Mono', monospace",
};
const TEXT_SCALE_PX = { small: '13px', medium: '15px', large: '17px' };
const TITLE_SCALE_PX = { small: '20px', medium: '24px', large: '28px' };
const LINK_GAP_PX = { compact: 6, normal: 10, roomy: 16 };

const SAMPLE_LINKS = [
  { label: 'My Website', style: '🚀' },
  { label: 'Shop the store', style: '🛍️' },
  { label: 'Follow me', style: '📬' },
];

const emptyForm = {
  title: '',
  description: '',
  profile_image_url: '',
  wallpaper_url: '',
  photo_position: 'top',
  photo_shape: 'circle',
  photo_size: 'medium',
  font_family: 'system',
  text_size: 'medium',
  link_spacing: 'normal',
  theme: 'light',
  accent_color: 'indigo',
  link_style: 'brand',
  custom_alias: '',
  expiration_date: '',
};

function BioPreview({ form }) {
  const [a1, a2] = ACCENTS[form.accent_color] || ACCENTS.indigo;
  const dark = form.theme === 'dark';
  const bg = dark ? '#0b0b14' : '#f8fafc';
  const card = dark ? '#181825' : '#ffffff';
  const text = dark ? '#f3f4f6' : '#111827';
  const border = dark ? 'rgba(255,255,255,0.1)' : '#e5e7eb';

  const linkStyle = (link) => {
    const base = {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '14px 16px',
      fontWeight: 600,
      fontSize: '14px',
      borderRadius: form.link_style === 'rounded' ? '999px' : '14px',
    };
    if (form.link_style === 'brand') {
      return {
        ...base,
        background: `linear-gradient(135deg, ${a1}, ${a2})`,
        color: '#fff',
        boxShadow: `0 6px 18px ${a1}55`,
      };
    }
    if (form.link_style === 'outline') {
      return {
        ...base,
        border: `2px solid ${a1}88`,
        color: a1,
        background: 'transparent',
      };
    }
    return {
      ...base,
      background: card,
      color: text,
      border: `1px solid ${border}`,
    };
  };

  return (
    <div
      className="rounded-2xl border border-gray-200 dark:border-white/10 overflow-hidden"
      style={{ background: bg, color: text, fontFamily: FONT_STACKS[form.font_family] || FONT_STACKS.system }}
    >
      <div
        className="px-4 py-5 text-center flex flex-col items-center"
        style={{
          background: form.wallpaper_url
            ? `linear-gradient(${dark ? 'rgba(19,19,34,0.74)' : 'rgba(248,250,252,0.5)'}, ${
                dark ? 'rgba(11,11,20,0.48)' : 'rgba(248,250,252,0.2)'
              }), url("${proxyMediaUrl(form.wallpaper_url)}") center/cover`
            : `radial-gradient(ellipse 80% 50% at 50% -20%, ${a1}26 0%, transparent 70%)`,
        }}
      >
        {form.profile_image_url ? (
          <img
            src={proxyMediaUrl(form.profile_image_url)}
            alt=""
            className="object-cover mx-auto border-4 mb-3"
            style={{
              width: PHOTO_SIZE_PX[form.photo_size] || 96,
              height: PHOTO_SIZE_PX[form.photo_size] || 96,
              borderRadius: PHOTO_SHAPE_RADIUS[form.photo_shape] || '50%',
              borderColor: card,
            }}
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
        ) : (
          <span
            className="mx-auto mb-3 flex items-center justify-center text-3xl font-bold text-white"
            style={{
              width: (PHOTO_SIZE_PX[form.photo_size] || 96) * 0.85,
              height: (PHOTO_SIZE_PX[form.photo_size] || 96) * 0.85,
              borderRadius: PHOTO_SHAPE_RADIUS[form.photo_shape] || '50%',
              background: `linear-gradient(135deg, ${a1}, ${a2})`,
            }}
          >
            {(form.title || 'B')[0].toUpperCase()}
          </span>
        )}
        <p className="font-bold truncate" style={{ fontSize: TITLE_SCALE_PX[form.text_size] || '24px' }}>{form.title || 'Your name'}</p>
        <p className="mt-1 opacity-60 line-clamp-2" style={{ fontSize: TEXT_SCALE_PX[form.text_size] || '15px' }}>
          {form.description || 'A short bio for your visitors.'}
        </p>
      </div>
      <div className="px-4 pb-5" style={{ display: 'flex', flexDirection: 'column', gap: LINK_GAP_PX[form.link_spacing] ?? 10 }}>
        {SAMPLE_LINKS.map((link, idx) => (
          <div key={idx} style={linkStyle(link)}>
            <span className="truncate">{link.style} {link.label}</span>
            <span aria-hidden>→</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BioPageModal({ page, isPremium, onClose, onSubmit }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const isEdit = !!page;

  useEffect(() => {
    if (page) {
      setForm({
        title: page.title || '',
        description: page.description || '',
        profile_image_url: page.profile_image_url || '',
        wallpaper_url: page.wallpaper_url || '',
        photo_position: page.photo_position || 'top',
        photo_shape: page.photo_shape || 'circle',
        photo_size: page.photo_size || 'medium',
        font_family: page.font_family || 'system',
        text_size: page.text_size || 'medium',
        link_spacing: page.link_spacing || 'normal',
        theme: page.theme || 'dark',
        accent_color: page.accent_color || 'indigo',
        link_style: page.link_style || 'brand',
        custom_alias: '',
        expiration_date: page.expiration_date ? new Date(page.expiration_date).toISOString().split('T')[0] : '',
      });
    } else {
      setForm(emptyForm);
    }
  }, [page]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required');
      return;
    }
    setError('');
    setSubmitting(true);

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      profile_image_url: form.profile_image_url.trim() || null,
      wallpaper_url: form.wallpaper_url.trim() || null,
      photo_position: form.photo_position,
      photo_shape: form.photo_shape,
      photo_size: form.photo_size,
      font_family: form.font_family,
      text_size: form.text_size,
      link_spacing: form.link_spacing,
      theme: form.theme,
      accent_color: form.accent_color,
      link_style: form.link_style,
      expiration_date: form.expiration_date || null,
    };
    if (!isEdit) {
      payload.custom_alias = form.custom_alias.trim() || null;
    }

    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-4 py-3 border border-gray-300 dark:border-white/10 rounded-xl text-sm bg-white dark:bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-violet-500 focus:border-transparent';
  const labelClass = 'block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5';

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="animate-modal-in glass-card rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 pt-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            {isEdit ? 'Edit bio page' : 'Create bio page'}
          </h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 px-6 pb-4 pt-3 flex-1 min-h-0">
          {/* Preview */}
          <div className="hidden lg:block overflow-y-auto pr-1">
            <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
              Live preview
            </p>
            <BioPreview form={form} />
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
              Tips: use a real image URL for your avatar and keep titles short.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="overflow-y-auto space-y-4 pr-1 lg:pr-0">
            {error && (
              <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl px-4 py-3">
                {error}
              </div>
            )}

            {!isEdit && (
              <div>
                <label className={labelClass}>Custom alias (optional)</label>
                <input
                  type="text"
                  value={form.custom_alias}
                  onChange={update('custom_alias')}
                  placeholder="your-username"
                  pattern="[A-Za-z0-9_-]{3,30}"
                  title="3–30 characters: letters, numbers, hyphens, underscores"
                  className={inputClass}
                />
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1.5">
                  Leave blank for a random code. Shown as /your-username
                </p>
              </div>
            )}

            <div>
              <label className={labelClass}>Expiration date (optional)</label>
              <input
                type="date"
                value={form.expiration_date}
                onChange={update('expiration_date')}
                className={inputClass}
              />
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1.5">
                Leave blank for default (Premium: 1 year, Free: 1 month). Premium users can set any date.
              </p>
            </div>

            <div>
              <label className={labelClass}>Title</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={update('title')}
                placeholder="e.g. John Doe"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Description</label>
              <textarea
                value={form.description}
                onChange={update('description')}
                placeholder="A short bio for visitors…"
                rows={2}
                className={`${inputClass} resize-none`}
              />
            </div>

            <div>
              <label className={labelClass}>Profile image URL</label>
              <input
                type="url"
                value={form.profile_image_url}
                onChange={update('profile_image_url')}
                placeholder="https://…/photo.png"
                className={inputClass}
              />
              <details className="mt-1.5 text-xs text-gray-400 dark:text-gray-500">
                <summary className="cursor-pointer font-medium text-indigo-600 dark:text-violet-400 hover:underline">
                  What links work for an image?
                </summary>
                <ul className="mt-2 space-y-1 pl-1 list-none">
                  <li className="flex gap-2">
                    <span className="text-emerald-500">✓</span>
                    <span>Direct links ending in <code className="text-[11px]">.png</code>, <code className="text-[11px]">.jpg</code>, <code className="text-[11px]">.webp</code> or <code className="text-[11px]">.gif</code></span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-emerald-500">✓</span>
                    <span>Most CDN / upload hosts (Imgur, Unsplash images…). Google Drive works if shared to &quot;anyone with link&quot;.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-red-500">✕</span>
                    <span>Page links that open a site instead of an image (Google Photos, OneDrive/Dropbox view pages, <code className="text-[11px]">?usp=sharing</code>).</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-red-500">✕</span>
                    <span>Files behind a login.</span>
                  </li>
                </ul>
              </details>
            </div>

            <div>
              <label className={labelClass}>Background wallpaper (optional)</label>
              <input
                type="url"
                value={form.wallpaper_url}
                onChange={update('wallpaper_url')}
                placeholder="https://…/background.jpg"
                className={inputClass}
              />
              <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                Full-screen image behind your bio. Same rules as the profile image — use a direct <code className="text-[11px]">.png/.jpg/.webp</code> URL. Leave blank for a plain accent background.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Theme</label>
                <select
                  value={form.theme}
                  onChange={(e) => setForm((f) => ({ ...f, theme: e.target.value }))}
                  className={inputClass}
                >
                  <option value="light">☀️ Light</option>
                  <option value="dark">🌙 Dark</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Link style</label>
                <select
                  value={form.link_style}
                  onChange={(e) => setForm((f) => ({ ...f, link_style: e.target.value }))}
                  className={inputClass}
                >
                  {LINK_STYLES.map((s) => (
                    <option key={s.id} value={s.id}>{s.label} — {s.desc}</option>
                  ))}
                </select>
              </div>
            </div>

            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 pt-1 border-t border-gray-100 dark:border-white/5 mt-1">Photo</p>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Position</label>
                <select value={form.photo_position} onChange={(e) => setForm((f) => ({ ...f, photo_position: e.target.value }))} className={inputClass}>
                  {PHOTO_POSITIONS.map((o) => (<option key={o.id} value={o.id}>{o.label}</option>))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Shape</label>
                <select value={form.photo_shape} onChange={(e) => setForm((f) => ({ ...f, photo_shape: e.target.value }))} className={inputClass}>
                  {PHOTO_SHAPES.map((o) => (<option key={o.id} value={o.id}>{o.label}</option>))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Size</label>
                <select value={form.photo_size} onChange={(e) => setForm((f) => ({ ...f, photo_size: e.target.value }))} className={inputClass}>
                  {PHOTO_SIZES.map((o) => (<option key={o.id} value={o.id}>{o.label}</option>))}
                </select>
              </div>
            </div>

            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 pt-1 border-t border-gray-100 dark:border-white/5 mt-1">Text</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Font</label>
                <select value={form.font_family} onChange={(e) => setForm((f) => ({ ...f, font_family: e.target.value }))} className={inputClass}>
                  {FONTS.map((o) => (<option key={o.id} value={o.id}>{o.label}</option>))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Text size</label>
                <select value={form.text_size} onChange={(e) => setForm((f) => ({ ...f, text_size: e.target.value }))} className={inputClass}>
                  {TEXT_SIZES.map((o) => (<option key={o.id} value={o.id}>{o.label}</option>))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Link spacing</label>
                <select value={form.link_spacing} onChange={(e) => setForm((f) => ({ ...f, link_spacing: e.target.value }))} className={inputClass}>
                  {LINK_SPACINGS.map((o) => (<option key={o.id} value={o.id}>{o.label}</option>))}
                </select>
              </div>
            </div>

            <div>
              <label className={labelClass}>Accent color</label>
              <div className="flex flex-wrap gap-2">
                {Object.entries(ACCENTS).map(([key, [a1, a2]]) => (
                  <button
                    key={key}
                    type="button"
                    title={key}
                    onClick={() => setForm((f) => ({ ...f, accent_color: key }))}
                    className={`h-9 w-9 rounded-full transition-all ${
                      form.accent_color === key
                        ? 'ring-2 ring-offset-2 ring-offset-transparent scale-110'
                        : 'hover:scale-110'
                    }`}
                    style={{
                      background: `linear-gradient(135deg, ${a1}, ${a2})`,
                      ...(form.accent_color === key ? { boxShadow: `0 0 0 2px ${a1}` } : {}),
                    }}
                  />
                ))}
              </div>
            </div>

            {isEdit && !isPremium && (
              <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                Premium users can create up to 5 bio pages.
              </p>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 text-sm font-medium bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-3 text-sm font-semibold bg-linear-to-r from-indigo-600 to-violet-600 text-white rounded-xl hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 transition-all shadow-md shadow-indigo-500/20"
              >
                {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create page'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}