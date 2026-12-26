import useFetch from '../../hooks/useFetch';
import { leaderboardApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function Leaderboard() {
  const { data: users, loading } = useFetch(leaderboardApi.get);
  const { user } = useAuth();

  if (loading) return <div className="bento h-64 animate-pulse bg-[#FAF9F6]" />;

  return (
    <div className="bento">
      <h3 className="font-extrabold text-[#18181B] mb-4">🏆 Leaderboard</h3>
      <div className="space-y-1">
        {(users || []).map((u, i) => (
          <div
            key={u.id}
            className={`flex items-center gap-3 p-2.5 rounded-[14px] transition-colors ${
              u.id === user?.id
                ? 'bg-[#FAF089]'
                : 'hover:bg-[#FAF9F6]'
            }`}
          >
            <span className="w-6 text-center text-sm font-bold" aria-label={`Rank ${i + 1}`}>
              {i < 3 ? MEDALS[i] : <span className="text-[#A1A1AA]">#{i + 1}</span>}
            </span>
            <div className="w-8 h-8 rounded-full bg-[#18181B] flex items-center justify-center text-xs font-bold text-white">
              {(u.displayName || u.username)[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-[#18181B] truncate">{u.displayName || u.username}</p>
              <p className="text-xs text-[#A1A1AA]">🔥 {u.currentStreak} day streak</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-extrabold text-[#18181B]">{u.totalPoints}</p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#A1A1AA]">pts</p>
            </div>
          </div>
        ))}
        {!users?.length && <p className="text-[#A1A1AA] text-sm text-center py-8">No data yet</p>}
      </div>
    </div>
  );
}
