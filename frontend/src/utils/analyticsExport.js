import { getWeekAnalytics, getStatsAnalytics, getSummaryAnalytics } from '../api/analytics';

const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:8000';

export function toCsv(rows) {
  return rows
    .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
}

export function triggerDownload(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function downloadAnalyticsCsv(shortCode) {
  const [traffic, stats] = await Promise.all([
    getWeekAnalytics(shortCode),
    getStatsAnalytics(shortCode),
  ]);

  const devices = stats.devices || [];
  const countries = stats.countries || [];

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
}

export async function shareAnalytics(shortCode) {
  const summary = await getSummaryAnalytics(shortCode);
  const fullUrl = `${BASE_URL}/${shortCode}`;

  const lines = [`📊 ShortLink analytics — /${summary.short_code}`, ''];
  lines.push(`Total clicks: ${summary.total_clicks}`);
  if (summary.top_device) {
    lines.push(`Top device: ${summary.top_device.device} (${summary.top_device.percentage}%)`);
  }
  if (summary.top_country) {
    lines.push(`Top country: ${summary.top_country.country} (${summary.top_country.percentage}%)`);
  }
  if (summary.busiest_day) {
    lines.push(`Busiest day: ${summary.busiest_day}`);
  }
  lines.push('', fullUrl);
  const text = lines.join('\n');

  if (navigator.share) {
    try {
      await navigator.share({ title: 'ShortLink Analytics', text });
      return 'shared';
    } catch (err) {
      if (err.name === 'AbortError') return 'aborted';
    }
  }

  await navigator.clipboard.writeText(text);
  return 'copied';
}
