import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useTheme } from '../context/ThemeContext';

export default function TrafficChart({ data, loading }) {
  const { isDark } = useTheme();

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-gray-400">Loading chart…</span>
        </div>
      </div>
    );
  }

  if (!data?.length) {
    return (
      <div className="h-64 flex flex-col items-center justify-center gap-2">
        <span className="text-3xl">📊</span>
        <p className="text-sm text-gray-400">No traffic data yet</p>
      </div>
    );
  }

  const chartData = data.map((d) => ({
    name: d.label,
    clicks: d.clicks,
  }));

  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : '#f0f0f0';
  const tickColor = isDark ? '#9ca3af' : '#6b7280';
  const tooltipStyle = isDark
    ? { backgroundColor: '#1c1c26', border: '1px solid rgba(255,255,255,0.1)', color: '#f3f4f6', fontSize: 13, borderRadius: 12 }
    : { backgroundColor: '#ffffff', border: '1px solid #e5e7eb', color: '#111827', fontSize: 13, borderRadius: 12 };

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 11, fill: tickColor }}
          interval="preserveStartEnd"
          angle={-35}
          textAnchor="end"
          height={60}
          stroke={gridColor}
        />
        <YAxis tick={{ fontSize: 11, fill: tickColor }} allowDecimals={false} stroke={gridColor} />
        <Tooltip
          cursor={{ fill: isDark ? 'rgba(99,102,241,0.08)' : 'rgba(99,102,241,0.06)' }}
          contentStyle={tooltipStyle}
          formatter={(value) => [value, 'Clicks']}
        />
        <Bar dataKey="clicks" fill="#6366f1" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
