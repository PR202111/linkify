import { useState, useEffect } from 'react';
import {
  getWeekAnalytics,
  getMonthAnalytics,
  getYearAnalytics,
  getStatsAnalytics,
} from '../api/analytics';
import { useToast } from '../context/ToastContext';
import { toCsv, triggerDownload, shareAnalytics } from '../utils/analyticsExport';
import TrafficChart from './TrafficChart';
import PieChartCard from './PieChartCard';

const TABS = [
  { id: 'week', label: 'Last 7 days' },
  { id: 'month', label: 'Month' },
  { id: 'year', label: 'Year' },
];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function AnalyticsPanel({ shortCode, isPremium }) {
  const now = new Date();
  const { success, error: toastError } = useToast();
  const [tab, setTab] = useState('week');
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [traffic, setTraffic] = useState([]);
  const [devices, setDevices] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loadingTraffic, setLoadingTraffic] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!isPremium) return;

    setLoadingStats(true);
    getStatsAnalytics(shortCode)
      .then((data) => {
        setDevices(data.devices || []);
        setCountries(data.countries || []);
      })
      .catch(() => {
        setDevices([]);
        setCountries([]);
      })
      .finally(() => setLoadingStats(false));
  }, [shortCode, isPremium]);

  useEffect(() => {
    if (!isPremium) return;

    setLoadingTraffic(true);
    let promise;

    if (tab === 'week') {
      promise = getWeekAnalytics(shortCode);
    } else if (tab === 'month') {
      promise = getMonthAnalytics(shortCode, month, year);
    } else {
      promise = getYearAnalytics(shortCode, year);
    }

    promise
      .then(setTraffic)
      .catch(() => setTraffic([]))
      .finally(() => setLoadingTraffic(false));
  }, [shortCode, tab, month, year, isPremium]);

  const handleDownloadCsv = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const trafficRows = [['Period', 'Clicks'], ...traffic.map((t) => [t.label, t.clicks])];
      const deviceRows = [['Device', 'Share (%)'], ...devices.map((d) => [d.device, d.percentage])];
      const countryRows = [['Country', 'Share (%)'], ...countries.map((c) => [c.country, c.percentage])];

      const csv = [
        `ShortLink analytics — /${shortCode}`,
        '',
        toCsv(trafficRows),
        '',
        toCsv(deviceRows),
        '',
        toCsv(countryRows),
      ].join('\n');

      triggerDownload(`analytics-${shortCode}.csv`, csv, 'text/csv;charset=utf-8');
      success('Analytics downloaded');
    } catch {
      toastError('Could not download analytics');
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    if (sharing) return;
    setSharing(true);
    try {
      const result = await shareAnalytics(shortCode);
      if (result === 'copied') success('Analytics summary copied to clipboard');
    } catch (err) {
      toastError(err.message || 'Could not share analytics');
    } finally {
      setSharing(false);
    }
  };

  if (!isPremium) {
    return (
      <div className="mt-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 p-4">
        <div className="flex items-start gap-3">
          <span className="text-xl">🔒</span>
          <div>
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
              Premium analytics
            </p>
            <p className="text-xs text-amber-700/80 dark:text-amber-400/80 mt-0.5">
              Upgrade to track clicks over time, devices, and countries.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - i);

  const selectClass =
    'text-sm border border-gray-300 dark:border-white/10 rounded-lg px-2.5 py-1.5 bg-white dark:bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-violet-500 focus:border-transparent';

  const actionBtn =
    'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all disabled:opacity-50';

  return (
    <div className="mt-4 border-t border-gray-100 dark:border-white/[0.06] pt-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-gray-900 dark:text-white">Analytics</span>
        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            disabled={sharing}
            className={`${actionBtn} bg-indigo-50 dark:bg-violet-500/15 text-indigo-600 dark:text-violet-300 border-indigo-100 dark:border-violet-500/20 hover:bg-indigo-100 dark:hover:bg-violet-500/25`}
          >
            {sharing ? (
              <span className="w-3.5 h-3.5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
              </svg>
            )}
            Share
          </button>
          <button
            onClick={handleDownloadCsv}
            disabled={downloading}
            className={`${actionBtn} bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:bg-gray-200 dark:hover:bg-white/10`}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Download
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition-all ${
              tab === t.id
                ? 'bg-linear-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20'
                : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}

        {tab === 'month' && (
          <>
            <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className={selectClass}>
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>{m}</option>
              ))}
            </select>
            <select value={year} onChange={(e) => setYear(Number(e.target.value))} className={selectClass}>
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </>
        )}

        {tab === 'year' && (
          <select value={year} onChange={(e) => setYear(Number(e.target.value))} className={selectClass}>
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        )}
      </div>

      <div className="glass-card rounded-2xl p-4">
        <TrafficChart data={traffic} loading={loadingTraffic} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <PieChartCard
          title="Devices"
          data={devices}
          dataKey="percentage"
          nameKey="device"
          loading={loadingStats}
        />
        <PieChartCard
          title="Countries"
          data={countries}
          dataKey="percentage"
          nameKey="country"
          loading={loadingStats}
        />
      </div>
    </div>
  );
}
