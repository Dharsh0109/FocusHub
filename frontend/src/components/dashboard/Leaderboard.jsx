import useFetch from '../../hooks/useFetch';
import { leaderboardApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function Leaderboard() {
  const { data: users, loading } = useFetch(leaderboardApi.get);
  const { user } = useAuth();

  if (loading) return <div className="bg-white border border-slate-200 rounded-xl h-64 animate-pulse shadow-sm" />;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <h3 className="font-semibold text-slate-900 mb-4">🏆 Leaderboard</h3>
      <div className="space-y-1">
        {(users || []).map((u, i) => (
          <div
            key={u.id}
            className={`flex items-center gap-3 p-2.5 rounded-xl transition-colors ${
              u.id === user?.id
                ? 'bg-indigo-50 border border-indigo-100'
                : 'hover:bg-slate-50'
            }`}
          >
            <span className="w-6 text-center text-sm font-bold">
              {i < 3 ? MEDALS[i] : <span className="text-slate-400">#{i + 1}</span>}
            </span>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-xs font-bold text-white">
              {(u.displayName || u.username)[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">{u.displayName || u.username}</p>
              <p className="text-xs text-slate-400">🔥 {u.currentStreak} day streak</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-indigo-600">{u.totalPoints}</p>
              <p className="text-xs text-slate-400">pts</p>
            </div>
          </div>
        ))}
        {!users?.length && <p className="text-slate-400 text-sm text-center py-8">No data yet</p>}
      </div>
    </div>
  );
}
