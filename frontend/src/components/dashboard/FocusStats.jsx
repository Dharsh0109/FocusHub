import { useEffect } from 'react';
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
    <div className="bg-white border border-[#F2EFE9] rounded-[12px] px-3 py-2 text-xs shadow-bento">
      <p className="text-[#A1A1AA] mb-1">{label}</p>
      <p className="text-[#18181B] font-bold">{payload[0].value} mins</p>
    </div>
  );
};

const SessionTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[#F2EFE9] rounded-[12px] px-3 py-2 text-xs shadow-bento">
      <p className="text-[#A1A1AA] mb-1">{label}</p>
      <p className="text-[#18181B] font-bold">{payload[0].value} sessions</p>
    </div>
  );
};

export default function FocusStats({ onRefetchReady }) {
  const { data, loading, refetch } = useFetch(usersApi.getStats);

  useEffect(() => {
    if (onRefetchReady && refetch) onRefetchReady(refetch);
  }, [onRefetchReady, refetch]);

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => <div key={i} className="bento h-20 animate-pulse bg-[#FAF9F6]" />)}
        </div>
        <div className="bento h-48 animate-pulse bg-[#FAF9F6]" />
        <div className="bento h-36 animate-pulse bg-[#FAF9F6]" />
      </div>
    );
  }

  const logs = data?.logs || [];
  const chartData = logs.slice(0, 14).reverse().map((l) => ({
    date:     formatDate(l.date).slice(0, 6),
    mins:     l.focusMins,
    sessions: l.sessions,
  }));

  const totalFocusMins = data?.totalFocusMins || 0;
  const totalHours = Math.floor(totalFocusMins / 60);
  const totalMins  = totalFocusMins % 60;
  const hasData    = chartData.length > 0 && chartData.some((d) => d.mins > 0);

  const stats = [
    { label: 'Total Focus',    value: `${totalHours}h ${totalMins}m`, icon: '⏱️', tint: '#E0E7FF' },
    { label: 'Sessions Done',  value: data?.completedSessions || 0,   icon: '✅', tint: '#DCFCE7' },
    { label: 'Days Tracked',   value: logs.length,                    icon: '📅', tint: '#FAF089' },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-lg font-extrabold text-[#18181B]">Your Focus Stats</h2>
        <button
          onClick={() => refetch && refetch()}
          className="btn-ghost text-sm"
          title="Refresh stats"
          disabled={loading}
          aria-label="Refresh stats"
        >
          🔄
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bento text-center"
            style={{ background: s.tint }}
          >
            <p className="text-2xl mb-1" aria-hidden="true">{s.icon}</p>
            <p className="text-2xl font-extrabold text-[#18181B]">{s.value}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#71717A] mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bento">
        <h3 className="text-sm font-bold text-[#18181B] mb-4">Focus Minutes — Last 14 Days</h3>
        {!hasData ? (
          <div className="flex flex-col items-center justify-center h-40 text-[#A1A1AA]">
            <p className="text-3xl mb-2" aria-hidden="true">📊</p>
            <p className="text-sm">No sessions yet — start your first Pomodoro!</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="focusGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#18181B" stopOpacity={0.12} />
                  <stop offset="95%" stopColor="#18181B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F2EFE9" vertical={false} />
              <XAxis dataKey="date"    tick={{ fill: '#A1A1AA', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis                   tick={{ fill: '#A1A1AA', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<FocusTooltip />} />
              <Area type="monotone" dataKey="mins" stroke="#18181B" fill="url(#focusGrad)" strokeWidth={2}
                dot={{ fill: '#18181B', r: 3 }} activeDot={{ r: 5 }} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="bento">
        <h3 className="text-sm font-bold text-[#18181B] mb-4">Sessions Per Day</h3>
        {!hasData ? (
          <div className="flex items-center justify-center h-28 text-[#A1A1AA] text-sm">
            Complete a session to see data here.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F2EFE9" vertical={false} />
              <XAxis dataKey="date"    tick={{ fill: '#A1A1AA', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis                   tick={{ fill: '#A1A1AA', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<SessionTooltip />} />
              <Bar dataKey="sessions" fill="#FAF089" radius={[6, 6, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
