import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/common/Navbar';
import FocusStats from '../components/dashboard/FocusStats';
import Leaderboard from '../components/dashboard/Leaderboard';
import Modal from '../components/common/Modal';
import { roomsApi, usersApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { SUBJECTS } from '../utils/helpers';
import { toast } from 'react-toastify';

// ─── Room Card ────────────────────────────────────────────────────────────────
function RoomCard({ room, currentUserId, onJoin, onEnter, onShowCode }) {
  const memberCount = room._count?.members || 0;
  const isFull = memberCount >= room.maxMembers;
  const isMember = (room.members || []).some((m) => m.userId === currentUserId);
  const isOwner = room.owner?.id === currentUserId;

  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-3 hover:border-indigo-200 hover:shadow-md transition-all"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-slate-900 truncate">{room.name}</h3>
            {room.isPrivate && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-500 shrink-0">
                🔒 Private
              </span>
            )}
          </div>
          {room.subject && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-600 mt-1">
              {room.subject}
            </span>
          )}
        </div>
        <span className={`text-xs font-medium shrink-0 mt-0.5 ${isFull ? 'text-red-500' : 'text-slate-400'}`}>
          {memberCount}/{room.maxMembers}
        </span>
      </div>

      {room.description && (
        <p className="text-sm text-slate-500 line-clamp-2">{room.description}</p>
      )}

      <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-100">
        <span className="text-xs text-slate-400">by {room.owner?.username}</span>
        <div className="flex items-center gap-2">
          {isOwner && room.joinCode && (
            <button
              onClick={() => onShowCode(room)}
              className="text-xs text-slate-400 hover:text-indigo-600 transition-colors font-mono"
              title="Show join code"
            >
              #{room.joinCode}
            </button>
          )}
          {isMember ? (
            <button onClick={() => onEnter(room)} className="btn-primary text-xs px-4 py-1.5">
              Enter →
            </button>
          ) : isFull ? (
            <span className="text-xs text-red-500 font-medium">Full</span>
          ) : (
            <button
              onClick={() => onJoin(room)}
              className="text-xs px-4 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all font-medium"
            >
              {room.isPrivate ? '🔒 Join' : 'Join'}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Join By Code Bar ─────────────────────────────────────────────────────────
function JoinByCodeBar({ onJoined }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    try {
      const result = await roomsApi.joinByCode({ code: code.trim(), password: password || undefined });
      toast.success('Joined room!');
      onJoined();
      navigate(`/room/${result.roomId}`);
    } catch (err) {
      if (err.message === 'Invalid room password') {
        setNeedsPassword(true);
        toast.error('This room requires a password');
      } else {
        toast.error(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-dashed border-slate-300 rounded-xl p-4 mb-5">
      <p className="text-xs text-slate-500 mb-2 font-medium uppercase tracking-wide">🔑 Join with a code</p>
      <form onSubmit={handleSubmit} className="flex flex-wrap gap-2">
        <input
          value={code}
          onChange={(e) => { setCode(e.target.value.toUpperCase()); setNeedsPassword(false); setPassword(''); }}
          placeholder="Enter 6-char code (e.g. ABC123)"
          className="input flex-1 min-w-[180px] font-mono tracking-widest uppercase text-sm"
          maxLength={6}
        />
        <AnimatePresence>
          {needsPassword && (
            <motion.input
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="Room password"
              className="input flex-1 min-w-[140px] text-sm"
              autoFocus
            />
          )}
        </AnimatePresence>
        <button type="submit" disabled={loading || code.length < 6} className="btn-primary text-sm px-5 disabled:opacity-40">
          {loading ? 'Joining…' : 'Join'}
        </button>
      </form>
    </div>
  );
}

// ─── Join Code Display Modal ──────────────────────────────────────────────────
function JoinCodeModal({ room, onClose }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(room.joinCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <Modal open={!!room} onClose={onClose} title="Room Join Code">
      <div className="flex flex-col items-center gap-4 py-2">
        <p className="text-sm text-slate-500 text-center">
          Share this code to invite others to <strong className="text-slate-800">{room?.name}</strong>
        </p>
        <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-8 py-4 text-4xl font-bold font-mono tracking-[0.3em] text-indigo-600 select-all">
          {room?.joinCode}
        </div>
        {room?.isPrivate && (
          <p className="text-xs text-amber-600 text-center">
            ⚠️ Private room — invited users will also need the room password.
          </p>
        )}
        <div className="flex gap-3 w-full">
          <button onClick={copy} className="btn-primary flex-1">{copied ? '✓ Copied!' : 'Copy Code'}</button>
          <button onClick={onClose} className="btn-ghost flex-1 border border-slate-200">Close</button>
        </div>
      </div>
    </Modal>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
const TABS = ['rooms', 'stats', 'leaderboard', 'partners'];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState('rooms');
  const [rooms, setRooms] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [joinModal, setJoinModal] = useState(null);
  const [codeModal, setCodeModal] = useState(null);
  const [joining, setJoining] = useState(false);
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [showPrivate, setShowPrivate] = useState(true);
  const [partners, setPartners] = useState([]);
  const [partnersLoading, setPartnersLoading] = useState(false);
  const [partnersFetched, setPartnersFetched] = useState(false);
  const [statsRefetch, setStatsRefetch] = useState(null);

  const fetchPartners = useCallback(async () => {
    setPartnersLoading(true);
    try {
      const data = await usersApi.getPartnerSuggestions();
      setPartners(data);
    } catch (err) {
      toast.error('Failed to load partners: ' + err.message);
    } finally {
      setPartnersLoading(false);
      setPartnersFetched(true);
    }
  }, []);

  useEffect(() => {
    if (tab === 'partners' && !partnersFetched) fetchPartners();
  }, [tab, partnersFetched, fetchPartners]);

  useEffect(() => {
    if (tab === 'stats' && typeof statsRefetch === 'function') {
      statsRefetch();
    }
  }, [tab, statsRefetch]);

  const { register: regCreate, handleSubmit: handleCreate, reset: resetCreate, watch: watchCreate } = useForm({ defaultValues: { maxMembers: 10 } });
  const { register: regJoin, handleSubmit: handleJoin, reset: resetJoin } = useForm();
  const isPrivateChecked = watchCreate('isPrivate');

  const fetchRooms = useCallback(async () => {
    setRoomsLoading(true);
    try {
      const data = await roomsApi.list();
      setRooms(data);
    } catch (err) {
      toast.error('Failed to load rooms: ' + err.message);
    } finally {
      setRoomsLoading(false);
    }
  }, []);

  useEffect(() => { fetchRooms(); }, [fetchRooms]);

  // Auto-refresh stats when returning from study room with completed sessions
  useEffect(() => {
    const checkAndRefresh = () => {
      const completedFlag = localStorage.getItem('fh_session_completed');
      if (completedFlag && typeof statsRefetch === 'function') {
        localStorage.removeItem('fh_session_completed');
        statsRefetch();
      }
    };
    checkAndRefresh();
    window.addEventListener('focus', checkAndRefresh);
    return () => window.removeEventListener('focus', checkAndRefresh);
  }, [statsRefetch]);

  const filteredRooms = useMemo(() => rooms.filter((r) => {
    if (!showPrivate && r.isPrivate) return false;
    return (!search || r.name.toLowerCase().includes(search.toLowerCase())) &&
           (!subjectFilter || r.subject === subjectFilter);
  }), [rooms, search, subjectFilter, showPrivate]);

  const onCreateRoom = async (data) => {
    try {
      const payload = { ...data, maxMembers: parseInt(data.maxMembers) || 10, isPrivate: !!data.isPrivate };
      const room = await roomsApi.create(payload);
      toast.success('Room created!');
      setCreateOpen(false);
      resetCreate();
      await fetchRooms();
      setCodeModal(room);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleJoinClick = async (room) => {
    if (room.isPrivate && room.hasPassword) {
      setJoinModal(room);
    } else {
      try {
        await roomsApi.join(room.id, {});
        navigate(`/room/${room.id}`);
      } catch (err) {
        toast.error(err.message);
      }
    }
  };

  const onJoinPrivate = async (data) => {
    if (!joinModal) return;
    setJoining(true);
    try {
      await roomsApi.join(joinModal.id, { password: data.password });
      setJoinModal(null);
      resetJoin();
      navigate(`/room/${joinModal.id}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setJoining(false);
    }
  };

  const handleEnter = (room) => navigate(`/room/${room.id}`);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Welcome back, {user?.displayName || user?.username} 👋
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              🔥 {user?.currentStreak} day streak · <span className="text-indigo-600 font-medium">{user?.totalPoints} points</span>
            </p>
          </div>
          <button onClick={() => setCreateOpen(true)} className="btn-primary">
            + Create Room
          </button>
        </div>

        {/* Tab bar */}
        <div className="flex gap-1 mb-6 bg-white border border-slate-200 p-1 rounded-xl w-fit shadow-sm">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                tab === t
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* ── Rooms tab ── */}
        {tab === 'rooms' && (
          <div>
            <JoinByCodeBar onJoined={fetchRooms} />

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search rooms..."
                className="input max-w-xs"
              />
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="input w-44"
              >
                <option value="">All subjects</option>
                {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
              </select>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <div
                  onClick={() => setShowPrivate((v) => !v)}
                  className={`w-9 h-5 rounded-full transition-colors relative ${showPrivate ? 'bg-indigo-500' : 'bg-slate-300'}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${showPrivate ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </div>
                <span className="text-sm text-slate-500">Show private</span>
              </label>

              {(search || subjectFilter) && (
                <button onClick={() => { setSearch(''); setSubjectFilter(''); }} className="btn-ghost text-sm text-slate-400">
                  ✕ Clear
                </button>
              )}
              <button onClick={fetchRooms} className="btn-ghost text-sm ml-auto" title="Refresh">🔄</button>
            </div>

            {!roomsLoading && (
              <p className="text-xs text-slate-400 mb-3">
                {filteredRooms.length} room{filteredRooms.length !== 1 ? 's' : ''} shown
              </p>
            )}

            {roomsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => <div key={i} className="bg-white border border-slate-200 rounded-xl h-36 animate-pulse" />)}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredRooms.map((room) => (
                  <RoomCard
                    key={room.id}
                    room={room}
                    currentUserId={user?.id}
                    onJoin={handleJoinClick}
                    onEnter={handleEnter}
                    onShowCode={setCodeModal}
                  />
                ))}
                {filteredRooms.length === 0 && (
                  <div className="col-span-3 text-center py-16 text-slate-400">
                    <p className="text-5xl mb-3">🏠</p>
                    <p>{search || subjectFilter ? 'No rooms match your filters.' : 'No rooms yet — create one!'}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'stats' && <FocusStats onRefetchReady={setStatsRefetch} />}
        {tab === 'leaderboard' && <Leaderboard />}

        {tab === 'partners' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-slate-500 text-sm">Study partners matched by shared interests.</p>
              <button onClick={() => setPartnersFetched(false)} className="btn-ghost text-sm" title="Refresh">🔄</button>
            </div>

            {partnersLoading && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => <div key={i} className="bg-white border border-slate-200 rounded-xl h-44 animate-pulse" />)}
              </div>
            )}

            {!partnersLoading && partners.length === 0 && (
              <div className="text-center py-16">
                <p className="text-5xl mb-4">🤝</p>
                <p className="text-slate-600 font-medium mb-2">No partners found yet.</p>
                <p className="text-slate-400 text-sm mb-6 max-w-sm mx-auto">
                  Update your interests in your Profile to find study partners.
                </p>
                <button onClick={() => navigate('/profile')} className="btn-primary px-6">Update Interests</button>
              </div>
            )}

            {!partnersLoading && partners.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {partners.map((p) => {
                  const sharedInterests = (p.interests || []).filter((i) => (user?.interests || []).includes(i));
                  return (
                    <div key={p.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-3 hover:border-indigo-200 hover:shadow-md transition-all">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center font-bold text-xl text-white shrink-0">
                          {(p.displayName || p.username)[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">{p.displayName || p.username}</p>
                          <p className="text-xs text-slate-400">@{p.username}</p>
                          <div className="flex gap-2 mt-0.5">
                            <span className="text-xs text-indigo-600 font-medium">🏆 {p.totalPoints} pts</span>
                            {p.currentStreak > 0 && <span className="text-xs text-orange-500">🔥 {p.currentStreak}d</span>}
                          </div>
                        </div>
                      </div>
                      {p.bio && <p className="text-sm text-slate-500 line-clamp-2">{p.bio}</p>}
                      {sharedInterests.length > 0 && (
                        <div>
                          <p className="text-xs text-slate-400 mb-1">Shared interests</p>
                          <div className="flex flex-wrap gap-1">
                            {sharedInterests.map((i) => (
                              <span key={i} className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-600">{i}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      {(p.interests || []).filter(i => !sharedInterests.includes(i)).slice(0, 3).map((i) => (
                        <span key={i} className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-500 mr-1">{i}</span>
                      ))}
                      <button
                        onClick={() => toast.info('Room invite coming soon! 🚀')}
                        className="text-sm font-medium text-slate-600 border border-slate-200 rounded-lg py-2 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all mt-auto"
                      >
                        🤝 Study Together
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create Room Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Study Room">
        <form onSubmit={handleCreate(onCreateRoom)} className="space-y-3">
          <div>
            <label className="label">Room Name *</label>
            <input {...regCreate('name', { required: true })} className="input" placeholder="My Study Room" />
          </div>
          <div>
            <label className="label">Subject</label>
            <select {...regCreate('subject')} className="input">
              <option value="">Select subject</option>
              {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea {...regCreate('description')} className="input resize-none" rows={2} placeholder="What are you studying?" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Max Members</label>
              <input {...regCreate('maxMembers')} type="number" min={2} max={50} className="input" />
            </div>
            <div className="flex items-center gap-2 mt-5">
              <input {...regCreate('isPrivate')} type="checkbox" id="private" className="accent-indigo-600 w-4 h-4" />
              <label htmlFor="private" className="text-sm text-slate-600">Private Room</label>
            </div>
          </div>
          {isPrivateChecked && (
            <div>
              <label className="label">Room Password</label>
              <input {...regCreate('password')} type="password" className="input" placeholder="Set a password" />
            </div>
          )}
          <p className="text-xs text-slate-400">A unique join code will be generated automatically.</p>
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-ghost flex-1 border border-slate-200">Cancel</button>
            <button type="submit" className="btn-primary flex-1">Create Room</button>
          </div>
        </form>
      </Modal>

      {/* Join Private Room Modal */}
      <Modal open={!!joinModal} onClose={() => { setJoinModal(null); resetJoin(); }} title={`Join "${joinModal?.name}"`}>
        <form onSubmit={handleJoin(onJoinPrivate)} className="space-y-3">
          <p className="text-sm text-slate-500">This is a private room. Enter the password to join.</p>
          <div>
            <label className="label">Room Password</label>
            <input {...regJoin('password', { required: true })} type="password" className="input" placeholder="Enter password" autoFocus />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => { setJoinModal(null); resetJoin(); }} className="btn-ghost flex-1 border border-slate-200">Cancel</button>
            <button type="submit" disabled={joining} className="btn-primary flex-1">{joining ? 'Joining…' : 'Join Room'}</button>
          </div>
        </form>
      </Modal>

      <JoinCodeModal room={codeModal} onClose={() => { setCodeModal(null); if (codeModal) navigate(`/room/${codeModal.id}`); }} />
    </div>
  );
}
