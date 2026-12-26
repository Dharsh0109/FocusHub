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
    <div className="bento shrink-0">
      <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#A1A1AA] mb-3">
        Participants ({list.length})
      </h3>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {list.map((p) => (
          <div key={p.id} className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#18181B] flex items-center justify-center text-xs font-bold text-white shrink-0">
              {(p.displayName || p.username || '?')[0].toUpperCase()}
            </div>
            <span className="text-sm text-[#18181B] truncate flex-1">
              {p.displayName || p.username}
              {p.id === user?.id && <span className="text-xs text-[#A1A1AA] ml-1">(you)</span>}
            </span>
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${p.online ? 'bg-[#15803D]' : 'bg-[#D4D0C8]'}`}
              aria-label={p.online ? 'online' : 'offline'}
            />
          </div>
        ))}
        {list.length === 0 && <p className="text-[#A1A1AA] text-xs">Loading…</p>}
      </div>
    </div>
  );
}

const TABS = [
  { id: 'timer',      label: '⏱️ Timer' },
  { id: 'whiteboard', label: '🎨 Board' },
  { id: 'tasks',      label: '✅ Tasks' },
];

function RoomContent({ room }) {
  const [activeTab, setActiveTab] = useState('timer');
  const navigate = useNavigate();

  const handleLeave = async () => {
    try { await roomsApi.leave(room.id); } catch {}
    navigate('/dashboard');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 pb-28 flex flex-col h-[calc(100vh-64px)]">
      {/* Room header */}
      <div className="bento mb-4 flex items-center justify-between gap-4 shrink-0 flex-wrap">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-ghost px-2"
            aria-label="Back to dashboard"
          >
            ←
          </button>
          <div>
            <h1 className="text-xl font-extrabold text-[#18181B]">{room.name}</h1>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              {room.subject && <span className="badge-indigo">{room.subject}</span>}
              {room.description && <span className="text-xs text-[#A1A1AA] truncate max-w-xs">{room.description}</span>}
            </div>
          </div>
        </div>
        <button onClick={handleLeave} className="btn-danger shrink-0">Leave Room</button>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 flex-1 min-h-0">
        <div className="lg:col-span-3 flex flex-col gap-3 min-h-0">
          {/* Tab bar */}
          <div className="flex gap-1 bg-white border border-[#F2EFE9] p-1 rounded-[20px] w-fit shadow-card shrink-0" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={activeTab === t.id}
                onClick={() => setActiveTab(t.id)}
                className={activeTab === t.id ? 'tab-active' : 'tab-inactive'}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 min-h-0 overflow-auto">
            {activeTab === 'timer' && (
              <div className="bento flex flex-col items-center justify-center h-full py-8">
                <PomodoroTimer roomId={room.id} />
              </div>
            )}
            {activeTab === 'whiteboard' && <Whiteboard roomId={room.id} />}
            {activeTab === 'tasks'      && <TaskPanel  roomId={room.id} />}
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
      <div className="min-h-screen bg-[#ECE9E4] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin w-10 h-10 border-2 border-[#18181B] border-t-transparent rounded-full" />
          <p className="text-[#71717A] text-sm">Loading room…</p>
        </div>
      </div>
    );
  }

  if (!room) return null;

  return (
    <div className="min-h-screen bg-[#ECE9E4] overflow-hidden">
      <Navbar />
      <RoomProvider roomId={id}>
        <RoomContent room={room} />
      </RoomProvider>
    </div>
  );
}
