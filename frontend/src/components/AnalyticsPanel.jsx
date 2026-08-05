import { useState, useEffect } from 'react';
import {
  getWeekAnalytics,
  getMonthAnalytics,
  getYearAnalytics,
  getStatsAnalytics,
} from '../api/analytics';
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
  const [tab, setTab] = useState('week');
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [traffic, setTraffic] = useState([]);
  const [devices, setDevices] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loadingTraffic, setLoadingTraffic] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);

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

  if (!isPremium) {
    return (
      <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
        Analytics are available for premium users. Upgrade to track clicks, devices, and countries.
      </div>
    );
  }

  const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - i);

  return (
    <div className="mt-4 border-t border-gray-100 pt-4 space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
              tab === t.id
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {t.label}
          </button>
        ))}

        {tab === 'month' && (
          <>
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="text-sm border border-gray-300 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>{m}</option>
              ))}
            </select>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="text-sm border border-gray-300 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </>
        )}

        {tab === 'year' && (
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="text-sm border border-gray-300 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        )}
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-4">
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
