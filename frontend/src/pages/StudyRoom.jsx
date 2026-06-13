import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { RoomProvider, useRoom } from '../context/RoomContext';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/common/Navbar';
import PomodoroTimer from '../components/studyroom/PomodoroTimer';
import ChatBox from '../components/studyroom/ChatBox';
import Whiteboard from '../components/studyroom/Whiteboard';
import TaskPanel from '../components/studyroom/TaskPanel';
import useFetch from '../hooks/useFetch';
import { roomsApi } from '../services/api';
import { toast } from 'react-toastify';

function ParticipantList({ roomMembers }) {
  const { participants } = useRoom();
  const { user } = useAuth();

  const memberMap = new Map();
  (roomMembers || []).forEach((m) => { memberMap.set(m.user.id, { ...m.user, online: false }); });
  participants.forEach((p) => { memberMap.set(p.id, { ...p, online: true }); });
  if (user) memberMap.set(user.id, { ...user, online: true });
  const list = Array.from(memberMap.values());

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm shrink-0">
      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
        Participants ({list.length})
      </h3>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {list.map((p) => (
          <div key={p.id} className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
              {(p.displayName || p.username || '?')[0].toUpperCase()}
            </div>
            <span className="text-sm text-slate-700 truncate flex-1">
              {p.displayName || p.username}
              {p.id === user?.id && <span className="text-xs text-slate-400 ml-1">(you)</span>}
            </span>
            <span className={`w-2 h-2 rounded-full shrink-0 ${p.online ? 'bg-emerald-500' : 'bg-slate-300'}`} />
          </div>
        ))}
        {list.length === 0 && <p className="text-slate-400 text-xs">Loading…</p>}
      </div>
    </div>
  );
}

const TABS = [
  { id: 'timer', label: '⏱️ Timer' },
  { id: 'whiteboard', label: '🎨 Board' },
  { id: 'tasks', label: '✅ Tasks' },
];

function RoomContent({ room }) {
  const [activeTab, setActiveTab] = useState('timer');
  const navigate = useNavigate();

  const handleLeave = async () => {
    try { await roomsApi.leave(room.id); } catch {}
    navigate('/dashboard');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col h-[calc(100vh-64px)]">
      {/* Room header */}
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/dashboard')} className="btn-ghost text-slate-400 hover:text-slate-700 px-2" title="Back">
            ←
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{room.name}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              {room.subject && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-600">
                  {room.subject}
                </span>
              )}
              {room.description && <span className="text-xs text-slate-400 truncate max-w-xs">{room.description}</span>}
            </div>
          </div>
        </div>
        <button onClick={handleLeave} className="btn-danger text-sm">Leave Room</button>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 flex-1 min-h-0">
        <div className="lg:col-span-3 flex flex-col gap-3 min-h-0">
          <div className="flex gap-1 bg-white border border-slate-200 p-1 rounded-xl w-fit shadow-sm shrink-0">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === t.id ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex-1 min-h-0 overflow-auto">
            {activeTab === 'timer' && (
              <div className="flex flex-col items-center justify-center h-full py-8">
                <PomodoroTimer roomId={room.id} />
              </div>
            )}
            {activeTab === 'whiteboard' && <Whiteboard roomId={room.id} />}
            {activeTab === 'tasks' && <TaskPanel roomId={room.id} />}
          </div>
        </div>

        <div className="flex flex-col gap-3 min-h-0">
          <ParticipantList roomMembers={room.members} />
          <div className="flex-1 min-h-0">
            <ChatBox roomId={room.id} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StudyRoom() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fetchRoom = useCallback(() => roomsApi.get(id), [id]);
  const { data: room, loading, error } = useFetch(fetchRoom, [id]);

  useEffect(() => {
    if (error) { toast.error('Room not found or access denied'); navigate('/dashboard'); }
  }, [error, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full" />
          <p className="text-slate-400 text-sm">Loading room…</p>
        </div>
      </div>
    );
  }

  if (!room) return null;

  return (
    <div className="min-h-screen bg-slate-50 overflow-hidden">
      <Navbar />
      <RoomProvider roomId={id}>
        <RoomContent room={room} />
      </RoomProvider>
    </div>
  );
}
