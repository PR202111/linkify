import { Link } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';

const FEATURES = [
  { icon: '⚡', text: 'Instant short links' },
  { icon: '📊', text: 'Real-time click analytics' },
  { icon: '📱', text: 'QR codes on every link' },
  { icon: '🔒', text: 'Private & secure dashboard' },
];

const STATS = [
  { n: '10M+', l: 'Links created' },
  { n: '99.9%', l: 'Uptime' },
  { n: '<50ms', l: 'Redirect speed' },
];

const BARS = [28, 42, 35, 55, 48, 70, 62, 85, 74, 96, 88, 100];

function MockLinkCard() {
  return (
    <div className="animate-float mt-10 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4 shadow-xl shadow-black/10">
      <div className="flex items-center gap-1.5 mb-3">
        <span className="h-2 w-2 rounded-full bg-red-400/80" />
        <span className="h-2 w-2 rounded-full bg-amber-400/80" />
        <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
        <span className="ml-auto text-[10px] font-medium text-indigo-100/70">short.link</span>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex-1 px-3 py-2 rounded-lg bg-white/5 text-xs text-indigo-100/70 truncate">
          https://your-very-long-website-url.com/campaign/2026
        </div>
        <span className="px-3 py-2 rounded-lg bg-white/20 text-white text-xs font-semibold">
          Shorten →
        </span>
      </div>

      <div className="mt-3 flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-400/15 border border-emerald-300/20">
        <span className="text-emerald-200 text-xs font-mono font-medium">short.link/abc12</span>
        <span className="ml-auto text-[11px] text-emerald-300 font-semibold">✓ Copied</span>
      </div>

      <div className="mt-4 flex items-end gap-1.5 h-10">
        {BARS.map((h, i) => (
          <span
            key={i}
            className="flex-1 rounded-t-sm bg-white/25 transition-all duration-500 hover:bg-white/50"
            style={{ height: `${h}%`, animationDelay: `${i * 120}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-[#0b0b14]">
      {/* Left panel — hidden on mobile */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-[42%] relative overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-br from-indigo-600 via-violet-600 to-purple-800 dark:from-indigo-900 dark:via-violet-950 dark:to-purple-950" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wOCI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-60" />
        <div className="glow-orb w-64 h-64 bg-white/10 top-20 -left-20" />
        <div className="glow-orb w-48 h-48 bg-violet-300/20 bottom-32 right-10" style={{ animationDelay: '3s' }} />

        <div className="relative flex flex-col justify-between p-10 xl:p-14 w-full">
          <Link to="/" className="flex items-center gap-2.5 animate-fade-in-up">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur text-white text-sm font-bold border border-white/20">
              S
            </span>
            <span className="text-xl font-bold text-white">ShortLink</span>
          </Link>

          <div>
            <span className="animate-fade-in-up inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-white text-xs font-semibold backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              Free forever · No credit card
            </span>

            <h2 className="animate-fade-in-up-delay-1 mt-6 text-3xl xl:text-4xl font-extrabold text-white leading-tight tracking-tight">
              Shorten. Share.{' '}
              <span className="text-transparent bg-clip-text bg-linear-to-r from-white via-indigo-100 to-violet-200">
                Track.
              </span>
            </h2>

            <p className="animate-fade-in-up-delay-2 mt-4 text-indigo-100/80 text-sm leading-relaxed max-w-md">
              Turn long URLs into clean, trackable short links in seconds — and
              watch every click come to life with rich analytics and QR codes.
            </p>

            <ul className="mt-7 space-y-3">
              {FEATURES.map((f, i) => (
                <li
                  key={f.text}
                  className="animate-fade-in-up flex items-center gap-3 text-sm text-indigo-50/90"
                  style={{ opacity: 0, animationDelay: `${0.45 + i * 0.1}s` }}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 border border-white/15 text-sm">
                    {f.icon}
                  </span>
                  {f.text}
                </li>
              ))}
            </ul>

            <MockLinkCard />
          </div>

          <div className="flex items-center gap-6">
            {STATS.map((s, i) => (
              <div key={s.l} className={`${i > 0 ? 'border-l border-white/15 pl-6' : ''}`}>
                <p className="text-xl font-extrabold text-white">{s.n}</p>
                <p className="text-[11px] text-indigo-200/70 mt-0.5">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col min-h-screen relative overflow-hidden">
        <div className="glow-orb w-72 h-72 bg-indigo-400/15 dark:bg-violet-600/10 top-1/4 -right-32" />
        <div className="glow-orb w-64 h-64 bg-violet-400/15 dark:bg-indigo-600/10 -bottom-24 -left-24" style={{ animationDelay: '4s' }} />

        <div className="relative flex items-center justify-between p-4 sm:p-6">
          <Link to="/" className="lg:hidden flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-br from-indigo-600 to-violet-600 text-white text-xs font-bold">S</span>
            <span className="font-bold text-gray-900 dark:text-white">ShortLink</span>
          </Link>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center px-4 sm:px-8 pb-12">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">{title}</h1>
              <p className="text-gray-500 dark:text-gray-400 mt-2">{subtitle}</p>
            </div>

            <div className="glass-card rounded-2xl p-8 shadow-xl shadow-gray-200/50 dark:shadow-none">
              {children}
            </div>

            {footer && <div className="mt-6">{footer}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
