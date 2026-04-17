import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, CartesianGrid,
} from 'recharts';
import useFetch from '../../hooks/useFetch';
import { usersApi } from '../../services/api';
import { formatDate } from '../../utils/helpers';

const FocusTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-xs shadow-lg">
      <p className="text-gray-400 mb-1">{label}</p>
      <p className="text-violet-400 font-medium">{payload[0].value} mins</p>
    </div>
  );
};

const SessionTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-xs shadow-lg">
      <p className="text-gray-400 mb-1">{label}</p>
      <p className="text-blue-400 font-medium">{payload[0].value} sessions</p>
    </div>
  );
};

export default function FocusStats() {
  const { data, loading } = useFetch(usersApi.getStats);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => <div key={i} className="card animate-pulse h-20" />)}
        </div>
        <div className="card animate-pulse h-48" />
        <div className="card animate-pulse h-36" />
      </div>
    );
  }

  const logs = data?.logs || [];
  const chartData = logs.slice(0, 14).reverse().map((l) => ({
    date: formatDate(l.date).slice(0, 6),
    mins: l.focusMins,
    sessions: l.sessions,
  }));

  const totalFocusMins = data?.totalFocusMins || 0;
  const totalHours = Math.floor(totalFocusMins / 60);
  const totalMins = totalFocusMins % 60;
  const hasData = chartData.length > 0 && chartData.some((d) => d.mins > 0);

  const stats = [
    { label: 'Total Focus', value: `${totalHours}h ${totalMins}m`, icon: '⏱️' },
    { label: 'Sessions Done', value: data?.completedSessions || 0, icon: '✅' },
    { label: 'Days Tracked', value: logs.length, icon: '📅' },
  ];

  return (
    <div className="space-y-4">
      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="card text-center">
            <p className="text-2xl mb-1">{s.icon}</p>
            <p className="text-2xl font-bold text-primary-400">{s.value}</p>
            <p className="text-xs text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Area chart */}
      <div className="card">
        <h3 className="text-sm font-medium text-gray-400 mb-4">Focus Minutes — Last 14 Days</h3>
        {!hasData ? (
          <div className="flex flex-col items-center justify-center h-40 text-gray-600">
            <p className="text-3xl mb-2">📊</p>
            <p className="text-sm">No sessions yet — start your first Pomodoro!</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="focusGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fill: '#6b7280', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#6b7280', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<FocusTooltip />} />
              <Area
                type="monotone"
                dataKey="mins"
                stroke="#8b5cf6"
                fill="url(#focusGrad)"
                strokeWidth={2}
                dot={{ fill: '#8b5cf6', r: 3 }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Bar chart */}
      <div className="card">
        <h3 className="text-sm font-medium text-gray-400 mb-4">Sessions Per Day</h3>
        {!hasData ? (
          <div className="flex items-center justify-center h-28 text-gray-600 text-sm">
            Complete a session to see data here.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fill: '#6b7280', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#6b7280', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<SessionTooltip />} />
              <Bar dataKey="sessions" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
