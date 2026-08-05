import { Link } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-[#0a0a0f]">
      {/* Left panel — hidden on mobile */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-[42%] relative overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-br from-indigo-600 via-violet-600 to-purple-800 dark:from-indigo-900 dark:via-violet-950 dark:to-purple-950" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wOCI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-60" />
        <div className="glow-orb w-64 h-64 bg-white/10 top-20 -left-20" />
        <div className="glow-orb w-48 h-48 bg-violet-300/20 bottom-32 right-10" style={{ animationDelay: '3s' }} />

        <div className="relative flex flex-col justify-between p-12 xl:p-16 w-full">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur text-white text-sm font-bold border border-white/20">
              S
            </span>
            <span className="text-xl font-bold text-white">ShortLink</span>
          </Link>

          <div>
            <blockquote className="text-2xl xl:text-3xl font-bold text-white leading-snug tracking-tight">
              &ldquo;The simplest way to share links and track what matters.&rdquo;
            </blockquote>
            <p className="mt-6 text-indigo-100/80 text-sm leading-relaxed max-w-sm">
              Shorten URLs, generate QR codes, and unlock analytics — all from one dashboard.
            </p>

            <div className="mt-10 flex gap-6">
              {[
                { n: '10M+', l: 'Links created' },
                { n: '99.9%', l: 'Uptime' },
              ].map((s) => (
                <div key={s.l}>
                  <p className="text-2xl font-extrabold text-white">{s.n}</p>
                  <p className="text-xs text-indigo-200/70 mt-0.5">{s.l}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-indigo-200/50 text-xs">© {new Date().getFullYear()} ShortLink</p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col min-h-screen">
        <div className="flex items-center justify-between p-4 sm:p-6">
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
