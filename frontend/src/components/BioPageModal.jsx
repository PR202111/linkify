import { useState, useEffect, useRef } from 'react';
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
  fuchsia: ['#d946ef', '#ec4899'],
  orange: ['#f97316', '#eab308'],
  lime: ['#84cc16', '#16a34a'],
  teal: ['#14b8a6', '#0d9488'],
  cyan: ['#06b6d1', '#0ea5e9'],
  blue: ['#3b82f6', '#06b6d1'],
  yellow: ['#eab308', '#f97316'],
};

export const FONT_STACKS = {
  system: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
  inter: "'Inter', sans-serif",
  serif: 'Georgia, serif',
  mono: "'SF Mono', Monaco, monospace",
  display: "'Poppins', sans-serif",
  handwritten: "'Dancing Script', cursive",
  futuristic: "'Orbitron', sans-serif",
  minimalist: "'Space Grotesk', sans-serif",
};

export const FONTS = [
  { id: 'system', label: 'System' },
  { id: 'inter', label: 'Inter' },
  { id: 'display', label: 'Display' },
  { id: 'serif', label: 'Serif' },
  { id: 'mono', label: 'Mono' },
  { id: 'minimalist', label: 'Minimalist' },
  { id: 'futuristic', label: 'Futuristic' },
  { id: 'handwritten', label: 'Handwritten' },
];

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
  photo_size: 96,
  photo_shape: 'circle',
  photo_border: 3,
  photo_shadow: 20,
  font_family: 'system',
  name_size: 24,
  description_size: 15,
  link_size: 15,
  name_weight: 700,
  description_weight: 400,
  link_spacing: 12,
  title_padding: 18,
  description_padding: 10,
  first_link_padding: 28,
  top_padding: 48,
  theme: 'dark',
  accent_color: 'indigo',
  link_style: 'brand',
  background_type: 'gradient',
  background_color: '',
  background_color_2: '',
  link_color: '',
  content_width: 420,
  content_alignment: 'center',
  custom_alias: '',
  expiration_date: '',
};

const PHOTO_SHAPES = [
  { id: 'circle', label: 'Circle' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'square', label: 'Square' },
];

const LINK_STYLES = [
  { id: 'brand', label: 'Gradient' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'outline', label: 'Outline' },
  { id: 'solid', label: 'Solid' },
];

const BG_TYPES = [
  { id: 'gradient', label: 'Gradient', icon: '🎨' },
  { id: 'solid', label: 'Solid', icon: '◼️' },
  { id: 'wallpaper', label: 'Wallpaper', icon: '🖼️' },
];

const TABS = [
  { id: 'cover', label: 'Cover', icon: '📷' },
  { id: 'style', label: 'Style', icon: '🎨' },
  { id: 'links', label: 'Links', icon: '🔗' },
  { id: 'layout', label: 'Layout', icon: '📐' },
  { id: 'advanced', label: 'Advanced', icon: '⚙️' },
];

function Slider({ label, min, max, value, onChange, unit = '' }) {
  const pct = ((Number(value) - min) / (max - min)) * 100;

  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
          {label}
        </label>
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
          {value}
          {unit}
        </span>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={onChange}
        className="slider w-full"
        style={{ '--slider-pct': `${pct}%` }}
      />
    </div>
  );
}

function ColorPicker({
  label,
  value,
  onChange,
  placeholder = '#000000',
}) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-1">
        {label}
      </label>

      <div className="flex gap-2">
        <input
          type="color"
          value={value || placeholder}
          onChange={onChange}
          className="w-9 h-9 p-0 border border-gray-300 dark:border-white/10 rounded-lg cursor-pointer"
        />

        <input
          type="text"
          value={value || ''}
          onChange={onChange}
          placeholder={placeholder}
          className="flex-1 px-3 py-2 text-xs border border-gray-300 dark:border-white/10 rounded-lg bg-white dark:bg-white/5 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </div>
    </div>
  );
}

function Select({
  label,
  value,
  options,
  onChange,
  className = '',
}) {
  return (
    <div className={className}>
      <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-1">
        {label}
      </label>

      <select
        value={value}
        onChange={onChange}
        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-white/10 rounded-lg bg-white dark:bg-white/5 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function BioPreview({ form, handle }) {
  const [a1, a2] =
    ACCENTS[form.accent_color] || ACCENTS.indigo;

  const dark = form.theme === 'dark';
  const bg = dark ? '#0b0b14' : '#f8fafc';
  const card = dark ? '#181825' : '#ffffff';
  const text = dark ? '#f3f4f6' : '#111827';
  const muted = dark ? '#9ca3af' : '#6b7280';
  const borderColor = dark
    ? 'rgba(255,255,255,0.1)'
    : '#e5e7eb';

  const bgImage = (() => {
    if (
      form.background_type === 'gradient' &&
      form.background_color &&
      form.background_color_2
    ) {
      return `linear-gradient(135deg, ${form.background_color}, ${form.background_color_2})`;
    }

    if (
      form.background_type === 'wallpaper' &&
      form.wallpaper_url
    ) {
      const scrimA = dark
        ? 'rgba(19,19,34,0.74)'
        : 'rgba(248,250,252,0.46)';
      const scrimB = dark
        ? 'rgba(11,11,20,0.48)'
        : 'rgba(248,250,252,0.20)';
      return `linear-gradient(${scrimA}, ${scrimB}), url("${proxyMediaUrl(
        form.wallpaper_url
      )}")`;
    }

    return `radial-gradient(ellipse 80% 60% at 50% -10%, ${a1}33 0%, transparent 70%)`;
  })();

  const bgColor = (() => {
    if (
      form.background_type === 'solid' &&
      form.background_color
    ) {
      return form.background_color;
    }
    return bg;
  })();

  const linkColor = (() => {
    if (
      form.link_color &&
      form.link_style !== 'brand'
    ) {
      return form.link_color;
    }

    if (form.link_style === 'brand') {
      return '#fff';
    }

    if (form.link_style === 'outline') {
      return a1;
    }

    return text;
  })();

  const profileBorderWidth = `${form.photo_border}px`;

  const linkStyleFn = () => {
    const base = {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '14px 16px',
      fontWeight: 600,
      fontSize: `${form.link_size}px`,
      borderRadius:
        form.link_style === 'rounded'
          ? '999px'
          : '14px',
      color: linkColor,
    };

    if (form.link_style === 'brand') {
      return {
        ...base,
        background: `linear-gradient(135deg, ${a1}, ${a2})`,
        color: '#fff',
        border: 'none',
        boxShadow: `0 8px 26px ${a1}59`,
      };
    }

    if (form.link_style === 'outline') {
      return {
        ...base,
        border: `2px solid ${a1}80`,
        color: linkColor || a1,
        background: 'transparent',
      };
    }

    if (form.link_style === 'rounded') {
      return {
        ...base,
        border: `1px solid ${borderColor}`,
        background: card,
        color: text,
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
      };
    }

    return {
      ...base,
      border: `1px solid ${borderColor}`,
      background: card,
      color: text,
    };
  };

  const shadowStr =
    form.photo_shadow > 0
      ? `0 0 ${form.photo_shadow}px rgba(0,0,0,0.25)`
      : '0 10px 30px rgba(99,102,241,0.35)';

  const shapeRadius = {
    circle: '50%',
    rounded: '16px',
    square: '8px',
  }[form.photo_shape];

  const contentAlignment =
    form.content_alignment || 'center';

  return (
    <div
      className="w-full h-full flex flex-col"
      style={{
        minHeight: '100%',
        padding: '0 20px 24px',
        paddingTop: `${form.top_padding}px`,
        color: text,
        fontFamily:
          FONT_STACKS[form.font_family] ||
          FONT_STACKS.system,
        alignItems: contentAlignment,
        justifyContent: 'flex-start',
        backgroundImage: bgImage,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundColor: bgColor,
      }}
    >
      <div
        className="w-full"
        style={{
          maxWidth: `${form.content_width}px`,
          textAlign: contentAlignment,
        }}
      >
        <span
          className="inline-block"
          style={{
            marginBottom: '20px',
            padding: '5px 16px',
            borderRadius: '999px',
            fontSize: '13px',
            fontWeight: 600,
            color: muted,
            border: `1px solid ${borderColor}`,
            background: card,
          }}
        >
          @{handle || 'username'}
        </span>

        <div
          className="flex justify-center"
          style={{ marginBottom: '0' }}
        >
          {form.profile_image_url ? (
            <img
              src={proxyMediaUrl(form.profile_image_url)}
              alt=""
              className="object-cover"
              style={{
                width: `${form.photo_size}px`,
                height: `${form.photo_size}px`,
                borderRadius: shapeRadius,
                border: `${profileBorderWidth} solid ${card}`,
                boxShadow: shadowStr,
              }}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <span
              className="flex items-center justify-center font-bold text-white"
              style={{
                width: `${form.photo_size * 0.85}px`,
                height: `${form.photo_size * 0.85}px`,
                borderRadius: shapeRadius,
                background: `linear-gradient(135deg, ${a1}, ${a2})`,
                border: `${profileBorderWidth} solid ${card}`,
                boxShadow: shadowStr,
                fontSize: `${form.photo_size * 0.36}px`,
              }}
            >
              {(form.title || 'B')[0].toUpperCase()}
            </span>
          )}
        </div>

        <h1
          className="break-words"
          style={{
            marginTop: `${form.title_padding}px`,
            fontSize: `${form.name_size}px`,
            fontWeight: form.name_weight,
            letterSpacing: '-0.02em',
            lineHeight: 1.2,
          }}
        >
          {form.title || 'Your name'}
        </h1>

        <p
          className="break-words"
          style={{
            marginTop: `${form.description_padding}px`,
            fontSize: `${form.description_size}px`,
            lineHeight: 1.6,
            color: muted,
            fontWeight: form.description_weight,
          }}
        >
          {form.description ||
            'A short bio for your visitors.'}
        </p>

        <div
          className="flex flex-col"
          style={{
            marginTop: `${form.first_link_padding}px`,
            gap: `${form.link_spacing}px`,
          }}
        >
          {SAMPLE_LINKS.map((link, idx) => (
            <div key={idx} style={linkStyleFn()}>
              <span className="truncate">
                {link.style} {link.label}
              </span>
              <span aria-hidden>→</span>
            </div>
          ))}
        </div>

        <footer
          style={{
            marginTop: '40px',
            fontSize: '12px',
            color: muted,
          }}
        >
          Powered by{' '}
          <span style={{ color: a1 }}>Linkify</span> · ©{' '}
          {new Date().getFullYear()}
        </footer>
      </div>
    </div>
  );
}

function ScaledPreview({ form, handle }) {
  const containerRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      if (!container) return;

      const cw = container.clientWidth;
      const nw = form.content_width;
      if (cw > 0 && nw > 0) {
        const fit = cw / nw;
        setScale((prev) =>
          Math.abs(fit - prev) > 0.005 ? fit : prev
        );
      }
    };

    measure();

    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);

    return () => ro.disconnect();
  }, [form.content_width]);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden"
    >
      <div className="h-full w-full overflow-hidden flex justify-center">
        <div
          className="flex-none"
          style={{
            width: `${form.content_width}px`,
            height: `calc(100% / ${scale})`,
            transform: `scale(${scale})`,
            transformOrigin: 'top center',
          }}
        >
          <BioPreview form={form} handle={handle} />
        </div>
      </div>
    </div>
  );
}

function ColorPalette({ selected, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(ACCENTS).map(
        ([key, [a1, a2]]) => (
          <button
            key={key}
            type="button"
            title={key}
            aria-label={`Select ${key} accent`}
            onClick={() => onChange(key)}
            className={`h-9 w-9 rounded-full transition-all ${
              selected === key
                ? 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-gray-900 scale-110'
                : 'hover:scale-110'
            }`}
            style={{
              background: `linear-gradient(135deg, ${a1}, ${a2})`,
            }}
          />
        )
      )}
    </div>
  );
}

export default function BioPageModal({
  page,
  isPremium,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('cover');

  const isEdit = !!page;

  useEffect(() => {
    if (page) {
      const num = (v, def) => {
        const n = Number(v);
        return Number.isNaN(n) ? def : n;
      };

      setForm({
        title: page.title || '',
        description: page.description || '',
        profile_image_url:
          page.profile_image_url || '',
        wallpaper_url: page.wallpaper_url || '',
        photo_size: num(page.photo_size, 96),
        photo_shape: page.photo_shape || 'circle',
        photo_border: num(page.photo_border, 3),
        photo_shadow: num(page.photo_shadow, 20),
        font_family: page.font_family || 'system',
        name_size: num(page.name_size, 24),
        description_size: num(
          page.description_size,
          15
        ),
        link_size: num(page.link_size, 15),
        name_weight: num(page.name_weight, 700),
        description_weight: num(
          page.description_weight,
          400
        ),
        link_spacing: num(page.link_spacing, 12),
        title_padding: num(page.title_padding, 18),
        description_padding: num(
          page.description_padding,
          10
        ),
        first_link_padding: num(
          page.first_link_padding,
          28
        ),
        top_padding: num(page.top_padding, 48),
        theme: page.theme || 'dark',
        accent_color: page.accent_color || 'indigo',
        link_style: page.link_style || 'brand',
        background_type:
          page.background_type || 'gradient',
        background_color:
          page.background_color || '',
        background_color_2:
          page.background_color_2 || '',
        link_color: page.link_color || '',
        content_width: num(
          page.content_width,
          420
        ),
        content_alignment:
          page.content_alignment || 'center',
        custom_alias: '',
        expiration_date: page.expiration_date
          ? new Date(page.expiration_date)
              .toISOString()
              .split('T')[0]
          : '',
      });
    } else {
      setForm(emptyForm);
    }
  }, [page]);

  useEffect(() => {
    const prev = document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const update =
    (key) =>
    (e) =>
      setForm((f) => ({
        ...f,
        [key]: e.target.value,
      }));

  const updateNum =
    (key) =>
    (e) =>
      setForm((f) => ({
        ...f,
        [key]: Number(e.target.value),
      }));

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
      description:
        form.description.trim() || null,
      profile_image_url:
        form.profile_image_url.trim() || null,
      wallpaper_url:
        form.wallpaper_url.trim() || null,
      photo_size: form.photo_size,
      photo_shape: form.photo_shape,
      photo_border: form.photo_border,
      photo_shadow: form.photo_shadow,
      font_family: form.font_family,
      name_size: form.name_size,
      description_size: form.description_size,
      link_size: form.link_size,
      name_weight: form.name_weight,
      description_weight:
        form.description_weight,
      link_spacing: form.link_spacing,
      title_padding: form.title_padding,
      description_padding:
        form.description_padding,
      first_link_padding:
        form.first_link_padding,
      top_padding: form.top_padding,
      theme: form.theme,
      accent_color: form.accent_color,
      link_style: form.link_style,
      background_type: form.background_type,
      background_color:
        form.background_color || null,
      background_color_2:
        form.background_color_2 || null,
      link_color: form.link_color || null,
      content_width: form.content_width,
      content_alignment:
        form.content_alignment,
      expiration_date:
        form.expiration_date || null,
    };

    if (!isEdit) {
      payload.custom_alias =
        form.custom_alias.trim() || null;
    }

    try {
      await onSubmit(payload);
    } catch (err) {
      setError(
        err?.message || 'Something went wrong'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'cover':
        return (
          <>
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-1">
                Title *
              </label>

              <input
                type="text"
                required
                value={form.title}
                onChange={update('title')}
                placeholder="e.g. John Doe"
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-white/10 rounded-lg bg-white dark:bg-white/5 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-1">
                Description
              </label>

              <textarea
                value={form.description}
                onChange={update('description')}
                placeholder="A short bio for visitors…"
                rows={2}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-white/10 rounded-lg bg-white dark:bg-white/5 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-1">
                Profile photo URL
              </label>

              <input
                type="url"
                value={form.profile_image_url}
                onChange={update('profile_image_url')}
                placeholder="https://…/photo.jpg"
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-white/10 rounded-lg bg-white dark:bg-white/5 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />

              <p className="mt-1 text-[10px] text-gray-400 dark:text-gray-500">
                Leave blank to show the first letter of your
                name.
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <Slider
                label="Photo size"
                min={40}
                max={160}
                value={form.photo_size}
                onChange={updateNum('photo_size')}
                unit="px"
              />

              <Slider
                label="Photo border"
                min={0}
                max={12}
                value={form.photo_border}
                onChange={updateNum('photo_border')}
                unit="px"
              />

              <Slider
                label="Photo shadow"
                min={0}
                max={40}
                value={form.photo_shadow}
                onChange={updateNum('photo_shadow')}
                unit="px"
              />
            </div>

            <Select
              label="Photo shape"
              value={form.photo_shape}
              options={PHOTO_SHAPES}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  photo_shape: e.target.value,
                }))
              }
            />
          </>
        );

      case 'style':
        return (
          <>
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-1">
                Theme
              </label>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      theme: 'light',
                    }))
                  }
                  className={`flex-1 py-2.5 px-3 text-xs font-medium rounded-lg border transition-all ${
                    form.theme === 'light'
                      ? 'bg-gray-100 dark:bg-white/10 border-indigo-500'
                      : 'border-gray-300 dark:border-white/10 hover:bg-gray-100 dark:hover:bg-white/10'
                  }`}
                >
                  ☀️ Light
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      theme: 'dark',
                    }))
                  }
                  className={`flex-1 py-2.5 px-3 text-xs font-medium rounded-lg border transition-all ${
                    form.theme === 'dark'
                      ? 'bg-gray-100 dark:bg-white/10 border-indigo-500'
                      : 'border-gray-300 dark:border-white/10 hover:bg-gray-100 dark:hover:bg-white/10'
                  }`}
                >
                  🌙 Dark
                </button>
              </div>
            </div>

            <ColorPalette
              selected={form.accent_color}
              onChange={(key) =>
                setForm((f) => ({
                  ...f,
                  accent_color: key,
                }))
              }
            />

            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-1">
                Background
              </label>

              <div className="grid grid-cols-3 gap-2 mb-2">
                {BG_TYPES.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        background_type: o.id,
                      }))
                    }
                    className={`py-2 px-3 text-xs font-medium rounded-lg border transition-all ${
                      form.background_type === o.id
                        ? 'bg-linear-to-r from-indigo-600 to-violet-600 text-white border-indigo-500'
                        : 'bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-white/10 hover:bg-gray-200 dark:hover:bg-white/10'
                    }`}
                  >
                    {o.icon} {o.label}
                  </button>
                ))}
              </div>

              {form.background_type === 'solid' && (
                <ColorPicker
                  label="Background color"
                  value={form.background_color}
                  onChange={update('background_color')}
                />
              )}

              {form.background_type === 'gradient' && (
                <div className="space-y-3">
                  <ColorPicker
                    label="Gradient color 1"
                    value={form.background_color}
                    onChange={update('background_color')}
                  />

                  <ColorPicker
                    label="Gradient color 2"
                    value={form.background_color_2}
                    onChange={update(
                      'background_color_2'
                    )}
                  />
                </div>
              )}

              {form.background_type === 'wallpaper' && (
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-1">
                    Wallpaper URL
                  </label>

                  <input
                    type="url"
                    value={form.wallpaper_url}
                    onChange={update('wallpaper_url')}
                    placeholder="https://…/background.jpg"
                    className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-white/10 rounded-lg bg-white dark:bg-white/5 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              )}
            </div>

            <Select
              label="Font family"
              value={form.font_family}
              options={FONTS}
              onChange={update('font_family')}
            />

            <div className="space-y-3">
              <Slider
                label="Name size"
                min={14}
                max={40}
                value={form.name_size}
                onChange={updateNum('name_size')}
                unit="px"
              />

              <Slider
                label="Title padding"
                min={0}
                max={80}
                value={form.title_padding}
                onChange={updateNum('title_padding')}
                unit="px"
              />

              <Slider
                label="Description size"
                min={11}
                max={24}
                value={form.description_size}
                onChange={updateNum(
                  'description_size'
                )}
                unit="px"
              />

              <Slider
                label="Description padding"
                min={0}
                max={40}
                value={form.description_padding}
                onChange={updateNum(
                  'description_padding'
                )}
                unit="px"
              />

              <Slider
                label="Name weight"
                min={300}
                max={900}
                value={form.name_weight}
                onChange={updateNum('name_weight')}
              />

              <Slider
                label="Description weight"
                min={300}
                max={700}
                value={form.description_weight}
                onChange={updateNum(
                  'description_weight'
                )}
              />
            </div>
          </>
        );

      case 'links':
        return (
          <>
            <Select
              label="Link style"
              value={form.link_style}
              options={LINK_STYLES}
              onChange={update('link_style')}
            />

            {form.link_style !== 'brand' && (
              <ColorPicker
                label="Link color"
                value={form.link_color}
                onChange={update('link_color')}
              />
            )}

            <div className="space-y-3">
              <Slider
                label="Link size"
                min={11}
                max={24}
                value={form.link_size}
                onChange={updateNum('link_size')}
                unit="px"
              />

              <Slider
                label="First link padding"
                min={0}
                max={80}
                value={form.first_link_padding}
                onChange={updateNum(
                  'first_link_padding'
                )}
                unit="px"
              />

              <Slider
                label="Link spacing"
                min={4}
                max={32}
                value={form.link_spacing}
                onChange={updateNum(
                  'link_spacing'
                )}
                unit="px"
              />
            </div>
          </>
        );

      case 'layout':
        return (
          <>
            <div className="space-y-3">
              <Slider
                label="Content width"
                min={240}
                max={720}
                value={form.content_width}
                onChange={updateNum(
                  'content_width'
                )}
                unit="px"
              />

              <Slider
                label="Top spacing"
                min={0}
                max={120}
                value={form.top_padding}
                onChange={updateNum('top_padding')}
                unit="px"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-1">
                Content alignment
              </label>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      content_alignment: 'left',
                    }))
                  }
                  className={`flex-1 py-2 px-3 text-xs font-medium rounded-lg border transition-all ${
                    form.content_alignment === 'left'
                      ? 'bg-indigo-600 text-white border-indigo-500'
                      : 'bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-white/10 hover:bg-gray-200 dark:hover:bg-white/10'
                  }`}
                >
                  Left
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      content_alignment: 'center',
                    }))
                  }
                  className={`flex-1 py-2 px-3 text-xs font-medium rounded-lg border transition-all ${
                    form.content_alignment ===
                    'center'
                      ? 'bg-indigo-600 text-white border-indigo-500'
                      : 'bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-white/10 hover:bg-gray-200 dark:hover:bg-white/10'
                  }`}
                >
                  Center
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      content_alignment: 'right',
                    }))
                  }
                  className={`flex-1 py-2 px-3 text-xs font-medium rounded-lg border transition-all ${
                    form.content_alignment === 'right'
                      ? 'bg-indigo-600 text-white border-indigo-500'
                      : 'bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-white/10 hover:bg-gray-200 dark:hover:bg-white/10'
                  }`}
                >
                  Right
                </button>
              </div>
            </div>
          </>
        );

      case 'advanced':
        return (
          <>
            {!isEdit && (
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-1">
                  Custom alias (optional)
                </label>

                <input
                  type="text"
                  value={form.custom_alias}
                  onChange={update('custom_alias')}
                  placeholder="your-username"
                  pattern="[A-Za-z0-9_-]{3,30}"
                  title="3–30 characters: letters, numbers, hyphens, underscores"
                  className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-white/10 rounded-lg bg-white dark:bg-white/5 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />

                <p className="mt-1 text-[10px] text-gray-400 dark:text-gray-500">
                  Leave blank for a random code.
                </p>
              </div>
            )}

            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-1">
                Expiration date (optional)
              </label>

              <input
                type="date"
                value={form.expiration_date}
                onChange={update('expiration_date')}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-white/10 rounded-lg bg-white dark:bg-white/5 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />

              <p className="mt-1 text-[10px] text-gray-400 dark:text-gray-500">
                Leave blank for default (Premium: 1
                year, Free: 1 month).
              </p>
            </div>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="rounded-2xl shadow-2xl w-full max-w-5xl h-[92vh] flex flex-col bg-white dark:bg-gray-900 border border-gray-200 dark:border-white/10 animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-gray-200 dark:border-white/5">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            {isEdit
              ? 'Edit bio page'
              : 'Create bio page'}
          </h3>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row flex-1 min-h-0">
          <div className="flex flex-col min-h-0 h-1/2 lg:h-auto lg:w-1/2 bg-gray-50 dark:bg-white/[0.02] border-b lg:border-b-0 lg:border-r border-gray-200 dark:border-white/10">
            <div className="px-4 pt-4 border-b border-gray-200 dark:border-white/5">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                Live preview
              </p>
            </div>

            <div className="flex-1 min-h-0 p-4">
              <ScaledPreview
                form={form}
                handle={page?.shortened_link || ''}
              />
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col min-h-0 h-1/2 lg:h-auto lg:w-1/2 overflow-hidden"
          >
            <div className="px-6 pt-4 border-b border-gray-200 dark:border-white/5">
              <nav className="flex gap-1 overflow-x-auto">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() =>
                      setActiveTab(tab.id)
                    }
                    className={`flex items-center gap-1.5 whitespace-nowrap px-4 py-2.5 text-xs font-medium rounded-lg transition-all ${
                      activeTab === tab.id
                        ? 'bg-indigo-600 text-white'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'
                    }`}
                  >
                    <span>{tab.icon}</span>
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>

            <div className="px-6 py-4 space-y-4 overflow-y-auto flex-1">
              {error && (
                <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl px-4 py-3">
                  {error}
                </div>
              )}

              {renderTabContent()}
            </div>

            <div className="px-6 pb-4 border-t border-gray-200 dark:border-white/5">
              {!isEdit && !isPremium && (
                <p className="text-xs text-amber-600 dark:text-amber-400 font-medium mb-3">
                  Free users can create one bio page.
                  Premium users can create up to 5.
                </p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 text-sm font-medium bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 text-sm font-semibold bg-linear-to-r from-indigo-600 to-violet-600 text-white rounded-xl hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 transition-all shadow-md shadow-indigo-500/20"
                >
                  {submitting
                    ? 'Saving…'
                    : isEdit
                      ? 'Save changes'
                      : 'Create page'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}