import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useTheme } from '../context/ThemeContext';

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];

export default function PieChartCard({ title, data, dataKey, nameKey, loading }) {
  const { isDark } = useTheme();
  const cardClass = 'glass-card rounded-2xl p-5';
  const titleClass = 'text-sm font-bold text-gray-800 dark:text-gray-100 mb-3';

  if (loading) {
    return (
      <div className={cardClass}>
        <h4 className={titleClass}>{title}</h4>
        <div className="h-52 flex flex-col items-center justify-center gap-3">
          <div className="w-7 h-7 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-gray-400">Loading…</span>
        </div>
      </div>
    );
  }

  if (!data?.length) {
    return (
      <div className={cardClass}>
        <h4 className={titleClass}>{title}</h4>
        <div className="h-52 flex flex-col items-center justify-center gap-2">
          <span className="text-3xl">📭</span>
          <span className="text-sm text-gray-400">No data yet</span>
        </div>
      </div>
    );
  }

  const chartData = data.map((item) => ({
    name: item[nameKey],
    value: item[dataKey],
  }));

  const tooltipStyle = isDark
    ? { backgroundColor: '#1c1c26', border: '1px solid rgba(255,255,255,0.1)', color: '#f3f4f6', fontSize: 13, borderRadius: 12 }
    : { backgroundColor: '#ffffff', border: '1px solid #e5e7eb', color: '#111827', fontSize: 13, borderRadius: 12 };

  return (
    <div className={cardClass}>
      <h4 className={titleClass}>{title}</h4>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
            nameKey="name"
          >
            {chartData.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => [`${value}%`, 'Share']}
            contentStyle={tooltipStyle}
          />
          <Legend
            wrapperStyle={{ fontSize: 12, color: isDark ? '#9ca3af' : '#6b7280' }}
            formatter={(value) => <span className={isDark ? 'text-gray-300' : 'text-gray-600'}>{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
