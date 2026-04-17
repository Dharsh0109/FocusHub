import { useState, useEffect } from 'react';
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

  // Merge socket participants with room members for initial display
  const onlineIds = new Set(participants.map((p) => p.id));

  // Build display list: socket participants (online) + room members (may be offline)
  const memberMap = new Map();
  (roomMembers || []).forEach((m) => {
    memberMap.set(m.user.id, { ...m.user, online: false });
  });
  participants.forEach((p) => {
    memberMap.set(p.id, { ...p, online: true });
  });
  // Always show current user as online
  if (user) memberMap.set(user.id, { ...user, online: true });

  const list = Array.from(memberMap.values());

  return (
    <div className="card shrink-0">
      <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-3">
        Participants ({list.length})
      </h3>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {list.map((p) => (
          <div key={p.id} className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-600 to-focus-600 flex items-center justify-center text-xs font-bold shrink-0">
              {(p.displayName || p.username || '?')[0].toUpperCase()}
            </div>
            <span className="text-sm truncate flex-1">
              {p.displayName || p.username}
              {p.id === user?.id && (
                <span className="text-xs text-gray-600 ml-1">(you)</span>
              )}
            </span>
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                p.online ? 'bg-green-500' : 'bg-gray-600'
              }`}
              title={p.online ? 'Online' : 'Offline'}
            />
          </div>
        ))}
        {list.length === 0 && (
          <p className="text-gray-600 text-xs">Loading participants…</p>
        )}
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
    try {
      await roomsApi.leave(room.id);
    } catch {
      // ignore — navigate regardless
    }
    navigate('/dashboard');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col h-[calc(100vh-64px)]">
      {/* Room header */}
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-ghost text-gray-500 hover:text-white px-2"
            title="Back to dashboard"
          >
            ←
          </button>
          <div>
            <h1 className="text-xl font-bold">{room.name}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              {room.subject && (
                <span className="badge bg-primary-900 text-primary-300">{room.subject}</span>
              )}
              {room.description && (
                <span className="text-xs text-gray-500 truncate max-w-xs">{room.description}</span>
              )}
            </div>
          </div>
        </div>
        <button onClick={handleLeave} className="btn-danger text-sm">
          Leave Room
        </button>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 flex-1 min-h-0">

        {/* Left: tabs + content */}
        <div className="lg:col-span-3 flex flex-col gap-3 min-h-0">
          <div className="flex gap-1 bg-gray-900 p-1 rounded-xl w-fit shrink-0">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === t.id
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-400 hover:text-white'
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

        {/* Right: participants + chat */}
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
  const { data: room, loading, error } = useFetch(() => roomsApi.get(id), [id]);

  useEffect(() => {
    if (error) {
      toast.error('Room not found or access denied');
      navigate('/dashboard');
    }
  }, [error, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full" />
          <p className="text-gray-500 text-sm">Loading room…</p>
        </div>
      </div>
    );
  }

  if (!room) return null;

  return (
    <div className="min-h-screen overflow-hidden">
      <Navbar />
      <RoomProvider roomId={id}>
        <RoomContent room={room} />
      </RoomProvider>
    </div>
  );
}
