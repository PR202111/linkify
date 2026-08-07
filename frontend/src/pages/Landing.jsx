import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import useReveal from '../hooks/useReveal';
import heroImage from '../assets/hero.png';

const STEPS = [
  {
    icon: '📋',
    title: 'Paste your URL',
    description: 'Drop in any long link — articles, campaigns, products, you name it.',
  },
  {
    icon: '✨',
    title: 'Get a short link',
    description: 'We generate a clean, memorable short URL in milliseconds.',
  },
  {
    icon: '📈',
    title: 'Track everything',
    description: 'Monitor clicks, devices, and countries from your dashboard.',
  },
];

const STATS = [
  { value: '10M+', label: 'Links shortened' },
  { value: '99.9%', label: 'Uptime' },
  { value: '<50ms', label: 'Redirect speed' },
];

const FEATURES = [
  {
    icon: '🔗',
    title: 'Instant shortening',
    description: 'Paste any URL and get a clean short link in milliseconds. No friction, no limits on speed.',
    span: 'col-span-1',
    accent: 'from-indigo-500/10 to-violet-500/10 dark:from-indigo-500/20 dark:to-violet-500/20',
  },
  {
    icon: '📊',
    title: 'Deep analytics',
    description: 'Track clicks over time, see traffic patterns, and understand your audience at a glance.',
    span: 'col-span-1',
    accent: 'from-violet-500/10 to-purple-500/10 dark:from-violet-500/20 dark:to-purple-500/20',
  },
  {
    icon: '📱',
    title: 'QR codes built-in',
    description: 'Every link gets a downloadable QR code — perfect for events, packaging, and offline campaigns.',
    span: 'col-span-1',
    accent: 'from-purple-500/10 to-pink-500/10 dark:from-purple-500/20 dark:to-pink-500/20',
  },
  {
    icon: '✨',
    title: 'Custom aliases',
    description: 'Premium users pick memorable slugs like /launch instead of random codes. Brand every link.',
    span: 'col-span-1 sm:col-span-2 lg:col-span-1',
    accent: 'from-amber-500/10 to-orange-500/10 dark:from-amber-500/20 dark:to-orange-500/20',
  },
  {
    icon: '🌍',
    title: 'Geo & device insights',
    description: 'See which countries and devices drive traffic. Optimize campaigns with real data.',
    span: 'col-span-1',
    accent: 'from-emerald-500/10 to-teal-500/10 dark:from-emerald-500/20 dark:to-teal-500/20',
  },
  {
    icon: '🔒',
    title: 'Secure by default',
    description: 'Account-protected dashboard. Manage, monitor, and delete links anytime from one place.',
    span: 'col-span-1',
    accent: 'from-blue-500/10 to-cyan-500/10 dark:from-blue-500/20 dark:to-cyan-500/20',
  },
];

const FREE_FEATURES = [
  'Up to 10 active links',
  '30-day link expiration',
  'QR code for every link',
  'Basic click counter',
];

const PREMIUM_FEATURES = [
  'Up to 50 active links',
  '1-year link expiration',
  'Custom URL aliases',
  'Full analytics dashboard',
  'Geo & device breakdowns',
  'Traffic charts over time',
];

function MockUrlBar() {
  return (
    <div className="glass-card rounded-2xl p-4 shadow-xl shadow-indigo-500/5 dark:shadow-violet-500/5 animate-float-slow">
      <div className="flex items-center gap-2 mb-3">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
      </div>
      <div className="flex gap-2">
        <div className="flex-1 px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 text-sm text-gray-500 dark:text-gray-400 truncate">
          https://your-very-long-website-url.com/campaign/2026
        </div>
        <div className="px-4 py-2.5 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shrink-0">
          Shorten →
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2 px-3 py-2 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20">
        <span className="text-indigo-600 dark:text-indigo-400 text-sm font-mono font-medium">short.link/abc12</span>
        <span className="ml-auto text-xs text-emerald-600 dark:text-emerald-400 font-medium">✓ Copied</span>
      </div>
    </div>
  );
}

export default function Landing() {
  const { user, loading } = useAuth();
  useReveal();

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0b0b14] overflow-x-hidden">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-br from-indigo-50 via-white to-violet-50 dark:from-indigo-950/40 dark:via-[#0b0b14] dark:to-violet-950/30 animate-gradient" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIHN0cm9rZT0iIzYzNjZmMSIgc3Ryb2tlLW9wYWNpdHk9IjAuMDUiPjxwYXRoIGQ9Ik0wIDYwVjBoNjB2NjBIeiIvPjxwYXRoIGQ9Ik02MCA2MEgwVjBoNjB2NjB6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-60 dark:opacity-40" />
        <div className="glow-orb w-96 h-96 bg-indigo-400/30 dark:bg-indigo-600/20 -top-48 -left-48" />
        <div className="glow-orb w-80 h-80 bg-violet-400/30 dark:bg-violet-600/20 top-1/3 -right-32 animation-delay-2000" style={{ animationDelay: '2s' }} />
        <div className="glow-orb w-64 h-64 bg-purple-400/20 dark:bg-purple-600/15 bottom-0 left-1/3" style={{ animationDelay: '4s' }} />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <div data-reveal>
              <span className="animate-fade-in-up inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-100 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-sm font-semibold border border-indigo-200/60 dark:border-indigo-500/20 mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
                </span>
                Premium is free for a limited time
              </span>

              <h1 className="animate-fade-in-up-delay-1 text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 dark:text-white leading-[1.1] tracking-tight">
                Links that work as hard{' '}
                <span className="text-gradient">as you do</span>
              </h1>

              <p className="animate-fade-in-up-delay-2 mt-6 text-lg text-gray-600 dark:text-gray-400 max-w-lg leading-relaxed">
                ShortLink turns long URLs into powerful, trackable short links. Share anywhere,
                measure everything, and grow with confidence.
              </p>

              <div className="animate-fade-in-up-delay-3 mt-8 flex flex-wrap gap-3">
                <Link
                  to="/signup"
                  className="group inline-flex items-center gap-2 px-7 py-3.5 bg-linear-to-r from-indigo-600 to-violet-600 text-white font-semibold rounded-xl hover:from-indigo-500 hover:to-violet-500 transition-all shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
                >
                  Start for free
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center px-7 py-3.5 glass-card text-gray-700 dark:text-gray-200 font-semibold rounded-xl hover:border-indigo-300 dark:hover:border-violet-500/30 transition-all hover:-translate-y-0.5"
                >
                  Sign in
                </Link>
              </div>

              <p className="mt-5 text-sm text-gray-500 dark:text-gray-500">
                No credit card · Free forever plan · Setup in 30 seconds
              </p>
            </div>

            <div className="relative lg:pl-4" data-reveal style={{ transitionDelay: '150ms' }}>
              <div className="absolute -inset-6 bg-linear-to-r from-indigo-500/20 to-violet-500/20 dark:from-indigo-500/10 dark:to-violet-500/10 rounded-3xl blur-2xl" />
              <div className="relative space-y-4">
                <MockUrlBar />
                <img
                  src={heroImage}
                  alt="ShortLink dashboard preview"
                  className="relative rounded-2xl shadow-2xl border border-gray-200/80 dark:border-white/10 w-full animate-float"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="relative border-y border-gray-200/80 dark:border-white/[0.06] bg-white/50 dark:bg-white/[0.02] backdrop-blur-sm" data-reveal>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-3 gap-6 sm:gap-12">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl sm:text-3xl font-extrabold text-gradient">{stat.value}</p>
                <p className="mt-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 relative overflow-hidden" data-reveal>
        <div className="glow-orb w-72 h-72 bg-violet-400/20 dark:bg-violet-600/10 top-10 -left-32" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 relative">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-indigo-600 dark:text-violet-400 uppercase tracking-wider mb-3">How it works</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Shorten in three simple steps
            </h2>
            <p className="mt-4 text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              No setup, no learning curve. Just paste, share, and watch the clicks roll in.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {STEPS.map((step, i) => (
              <div
                key={step.title}
                className="glass-card rounded-2xl p-8 text-center relative hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/5 dark:hover:shadow-violet-500/5 transition-all duration-300"
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <span className="absolute top-5 right-6 text-4xl font-extrabold text-gray-100 dark:text-white/5">
                  {i + 1}
                </span>
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-500/10 to-violet-500/10 dark:from-indigo-500/20 dark:to-violet-500/20 text-2xl">
                  {step.icon}
                </span>
                <h3 className="mt-5 text-lg font-bold text-gray-900 dark:text-white">{step.title}</h3>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{step.description}</p>
                {i < STEPS.length - 1 && (
                  <span className="hidden md:flex absolute top-1/2 -right-4 w-8 h-8 -translate-y-1/2 items-center justify-center text-gray-300 dark:text-gray-600">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features bento grid */}
      <section className="py-24 relative" data-reveal>
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-indigo-600 dark:text-violet-400 uppercase tracking-wider mb-3">Features</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Built for modern sharing
            </h2>
            <p className="mt-4 text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              Everything creators, marketers, and teams need — in one beautiful dashboard.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((feature, i) => (
              <div
                key={feature.title}
                className={`group ${feature.span} glass-card rounded-2xl p-6 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/5 dark:hover:shadow-violet-500/5 transition-all duration-300`}
                style={{ transitionDelay: `${i * 60}ms` }}
              >
                <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl bg-linear-to-br ${feature.accent} text-2xl mb-4 group-hover:scale-110 transition-transform`}>
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">{feature.title}</h3>
                <p className="mt-2 text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 bg-gray-100/50 dark:bg-white/[0.02] relative overflow-hidden" data-reveal>
        <div className="glow-orb w-72 h-72 bg-violet-400/20 dark:bg-violet-600/10 top-0 right-0" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 relative">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-indigo-600 dark:text-violet-400 uppercase tracking-wider mb-3">Pricing</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Start free, scale when ready
            </h2>
            <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">No hidden fees. Premium is on us for now.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <div className="glass-card rounded-2xl p-8 hover:-translate-y-1 transition-transform duration-300">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Free</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-5xl font-extrabold text-gray-900 dark:text-white">$0</span>
                <span className="text-gray-500 dark:text-gray-400">/forever</span>
              </div>
              <p className="mt-3 text-gray-500 dark:text-gray-400 text-sm">Perfect for personal projects and getting started.</p>
              <ul className="mt-8 space-y-3">
                {FREE_FEATURES.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                to="/signup"
                className="mt-8 block w-full text-center py-3.5 px-4 border border-gray-300 dark:border-white/10 text-gray-700 dark:text-gray-200 font-semibold rounded-xl hover:border-indigo-400 dark:hover:border-violet-500/40 hover:text-indigo-600 dark:hover:text-violet-400 transition-colors"
              >
                Get started
              </Link>
            </div>

            <div className="relative glass-card rounded-2xl p-8 border-2 border-indigo-500/50 dark:border-violet-500/40 shadow-xl shadow-indigo-500/10 dark:shadow-violet-500/10 hover:-translate-y-1 transition-transform duration-300">
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-linear-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold rounded-full uppercase tracking-wide shadow-lg">
                Currently free
              </span>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Premium</h3>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-5xl font-extrabold text-gradient">$0</span>
                <span className="text-gray-400 line-through text-lg">$9/mo</span>
              </div>
              <p className="mt-3 text-gray-500 dark:text-gray-400 text-sm">
                All premium features — upgrade from your dashboard at no cost for now.
              </p>
              <ul className="mt-8 space-y-3">
                {PREMIUM_FEATURES.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 dark:bg-violet-500/20 text-indigo-600 dark:text-violet-400 text-xs">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                to="/signup"
                className="mt-8 block w-full text-center py-3.5 px-4 bg-linear-to-r from-indigo-600 to-violet-600 text-white font-semibold rounded-xl hover:from-indigo-500 hover:to-violet-500 transition-all shadow-lg shadow-indigo-500/20 active:scale-[0.98]"
              >
                Claim Premium free
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 relative overflow-hidden" data-reveal>
        <div className="absolute inset-0 bg-linear-to-br from-indigo-600 via-violet-600 to-purple-700 dark:from-indigo-900 dark:via-violet-900 dark:to-purple-950" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Your next link is one click away
          </h2>
          <p className="mt-5 text-indigo-100 text-lg max-w-xl mx-auto">
            Join thousands of creators and marketers who trust ShortLink to power their links.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              to="/signup"
              className="inline-flex items-center px-8 py-4 bg-white text-indigo-600 font-bold rounded-xl hover:bg-indigo-50 transition-all shadow-xl hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
            >
              Create free account
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center px-8 py-4 text-white font-semibold rounded-xl border-2 border-white/30 hover:bg-white/10 transition-all"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 border-t border-gray-200 dark:border-white/[0.06] bg-white dark:bg-[#0b0b14]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-linear-to-br from-indigo-600 to-violet-600 text-white text-xs font-bold">S</span>
            <p className="text-sm text-gray-500 dark:text-gray-400">© {new Date().getFullYear()} ShortLink</p>
          </div>
          <div className="flex gap-6 text-sm text-gray-500 dark:text-gray-400">
            <Link to="/login" className="hover:text-indigo-600 dark:hover:text-violet-400 transition-colors">Sign in</Link>
            <Link to="/signup" className="hover:text-indigo-600 dark:hover:text-violet-400 transition-colors">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
