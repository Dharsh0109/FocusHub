import useFetch from '../../hooks/useFetch';
import { leaderboardApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function Leaderboard() {
  const { data: users, loading } = useFetch(leaderboardApi.get);
  const { user } = useAuth();

  if (loading) return <div className="card animate-pulse h-64" />;

  return (
    <div className="card">
      <h3 className="font-semibold mb-4">🏆 Leaderboard</h3>
      <div className="space-y-2">
        {(users || []).map((u, i) => (
          <div key={u.id} className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${u.id === user?.id ? 'bg-primary-900/30 border border-primary-800' : 'hover:bg-gray-800'}`}>
            <span className="w-6 text-center text-sm font-bold">
              {i < 3 ? MEDALS[i] : <span className="text-gray-500">#{i + 1}</span>}
            </span>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-600 to-focus-600 flex items-center justify-center text-xs font-bold">
              {(u.displayName || u.username)[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{u.displayName || u.username}</p>
              <p className="text-xs text-gray-500">🔥 {u.currentStreak} day streak</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-primary-400">{u.totalPoints}</p>
              <p className="text-xs text-gray-500">pts</p>
            </div>
          </div>
        ))}
        {!users?.length && <p className="text-gray-600 text-sm text-center py-8">No data yet</p>}
      </div>
    </div>
  );
}
