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
      className="card flex flex-col gap-3 hover:border-gray-700 transition-colors"
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold truncate">{room.name}</h3>
            {room.isPrivate && (
              <span className="badge bg-gray-800 text-gray-400 text-xs shrink-0">🔒 Private</span>
            )}
          </div>
          {room.subject && (
            <span className="badge bg-primary-900 text-primary-300 mt-1 inline-block text-xs">
              {room.subject}
            </span>
          )}
        </div>
        <span className={`text-xs font-medium shrink-0 mt-0.5 ${isFull ? 'text-red-400' : 'text-gray-500'}`}>
          {memberCount}/{room.maxMembers}
        </span>
      </div>

      {/* Description */}
      {room.description && (
        <p className="text-sm text-gray-500 line-clamp-2">{room.description}</p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto pt-1 border-t border-gray-800">
        <span className="text-xs text-gray-600">by {room.owner?.username}</span>

        <div className="flex items-center gap-2">
          {/* Owner: show join code button */}
          {isOwner && room.joinCode && (
            <button
              onClick={() => onShowCode(room)}
              className="text-xs text-gray-500 hover:text-primary-400 transition-colors font-mono"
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
            <span className="text-xs text-red-400 font-medium">Full</span>
          ) : (
            <button
              onClick={() => onJoin(room)}
              className="btn-ghost text-xs px-4 py-1.5 border border-gray-700 hover:border-primary-500 hover:text-primary-400"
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
    <div className="card mb-5 bg-gray-900/60 border-dashed">
      <p className="text-xs text-gray-500 mb-2 font-medium uppercase tracking-wide">
        🔑 Join with a code
      </p>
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
        <button
          type="submit"
          disabled={loading || code.length < 6}
          className="btn-primary text-sm px-5 disabled:opacity-40"
        >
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
        <p className="text-sm text-gray-400 text-center">
          Share this code with anyone you want to invite to <strong>{room?.name}</strong>
        </p>
        <div className="bg-gray-800 rounded-xl px-8 py-4 text-4xl font-bold font-mono tracking-[0.3em] text-primary-400 select-all">
          {room?.joinCode}
        </div>
        {room?.isPrivate && (
          <p className="text-xs text-yellow-500 text-center">
            ⚠️ This is a private room — invited users will also need the room password.
          </p>
        )}
        <div className="flex gap-3 w-full">
          <button onClick={copy} className="btn-primary flex-1">
            {copied ? '✓ Copied!' : 'Copy Code'}
          </button>
          <button onClick={onClose} className="btn-ghost flex-1">Close</button>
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

  // Partners — fetched on demand when tab is opened
  const [partners, setPartners] = useState([]);
  const [partnersLoading, setPartnersLoading] = useState(false);
  const [partnersFetched, setPartnersFetched] = useState(false);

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
    if (tab === 'partners' && !partnersFetched) {
      fetchPartners();
    }
  }, [tab, partnersFetched, fetchPartners]);

  const { register: regCreate, handleSubmit: handleCreate, reset: resetCreate, watch: watchCreate } = useForm({ defaultValues: { maxMembers: 10 } });
  const { register: regJoin, handleSubmit: handleJoin, reset: resetJoin } = useForm();
  const isPrivateChecked = watchCreate('isPrivate');

  // ── Fetch all rooms ───────────────────────────────────────────────────────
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

  // ── Client-side filter ────────────────────────────────────────────────────
  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      if (!showPrivate && r.isPrivate) return false;
      const matchSearch = !search || r.name.toLowerCase().includes(search.toLowerCase());
      const matchSubject = !subjectFilter || r.subject === subjectFilter;
      return matchSearch && matchSubject;
    });
  }, [rooms, search, subjectFilter, showPrivate]);

  // ── Create room ───────────────────────────────────────────────────────────
  const onCreateRoom = async (data) => {
    try {
      const payload = { ...data, maxMembers: parseInt(data.maxMembers) || 10, isPrivate: !!data.isPrivate };
      const room = await roomsApi.create(payload);
      toast.success('Room created!');
      setCreateOpen(false);
      resetCreate();
      await fetchRooms();
      // Show join code to owner immediately
      setCodeModal(room);
    } catch (err) {
      toast.error(err.message);
    }
  };

  // ── Join handlers ─────────────────────────────────────────────────────────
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

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">
              Welcome back, {user?.displayName || user?.username} 👋
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              🔥 {user?.currentStreak} day streak · {user?.totalPoints} points
            </p>
          </div>
          <button onClick={() => setCreateOpen(true)} className="btn-primary">
            + Create Room
          </button>
        </div>

        {/* Tab bar */}
        <div className="flex gap-1 mb-6 bg-gray-900 p-1 rounded-xl w-fit">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                tab === t ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* ── Rooms tab ── */}
        {tab === 'rooms' && (
          <div>
            {/* Join by code */}
            <JoinByCodeBar onJoined={fetchRooms} />

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3 mb-5">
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

              {/* Private toggle */}
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <div
                  onClick={() => setShowPrivate((v) => !v)}
                  className={`w-9 h-5 rounded-full transition-colors relative ${showPrivate ? 'bg-primary-600' : 'bg-gray-700'}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${showPrivate ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </div>
                <span className="text-sm text-gray-400">Show private</span>
              </label>

              {(search || subjectFilter) && (
                <button onClick={() => { setSearch(''); setSubjectFilter(''); }} className="btn-ghost text-sm text-gray-500">
                  ✕ Clear
                </button>
              )}
              <button onClick={fetchRooms} className="btn-ghost text-sm ml-auto" title="Refresh">
                🔄
              </button>
            </div>

            {/* Room count summary */}
            {!roomsLoading && (
              <p className="text-xs text-gray-600 mb-3">
                {filteredRooms.length} room{filteredRooms.length !== 1 ? 's' : ''} shown
                {rooms.filter(r => r.isPrivate).length > 0 && ` · ${rooms.filter(r => r.isPrivate).length} private`}
              </p>
            )}

            {/* Grid */}
            {roomsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => <div key={i} className="card animate-pulse h-36" />)}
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
                  <div className="col-span-3 text-center py-16 text-gray-600">
                    <p className="text-5xl mb-3">🏠</p>
                    <p>{search || subjectFilter ? 'No rooms match your filters.' : 'No rooms yet — create one!'}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'stats' && <FocusStats />}
        {tab === 'leaderboard' && <Leaderboard />}

        {tab === 'partners' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-gray-500 text-sm">
                Study partners matched by shared interests.
              </p>
              <button
                onClick={() => { setPartnersFetched(false); }}
                className="btn-ghost text-sm"
                title="Refresh"
              >
                🔄
              </button>
            </div>

            {/* Loading */}
            {partnersLoading && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => <div key={i} className="card animate-pulse h-44" />)}
              </div>
            )}

            {/* Empty state */}
            {!partnersLoading && partners.length === 0 && (
              <div className="text-center py-16">
                <p className="text-5xl mb-4">🤝</p>
                <p className="text-gray-400 font-medium mb-2">No partners found yet.</p>
                <p className="text-gray-600 text-sm mb-6 max-w-sm mx-auto">
                  Update your interests in your Profile to find study partners who share your goals.
                </p>
                <button
                  onClick={() => navigate('/profile')}
                  className="btn-primary px-6"
                >
                  Update Interests
                </button>
              </div>
            )}

            {/* Partner cards */}
            {!partnersLoading && partners.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {partners.map((p) => {
                  const sharedInterests = (p.interests || []).filter((i) =>
                    (user?.interests || []).includes(i)
                  );
                  return (
                    <div key={p.id} className="card flex flex-col gap-3 hover:border-gray-700 transition-colors">
                      {/* Avatar + name */}
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-600 to-focus-600 flex items-center justify-center font-bold text-xl shrink-0">
                          {(p.displayName || p.username)[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold truncate">{p.displayName || p.username}</p>
                          <p className="text-xs text-gray-500">@{p.username}</p>
                          <div className="flex gap-2 mt-0.5">
                            <span className="text-xs text-primary-400">🏆 {p.totalPoints} pts</span>
                            {p.currentStreak > 0 && (
                              <span className="text-xs text-orange-400">🔥 {p.currentStreak}d</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Bio */}
                      {p.bio && (
                        <p className="text-sm text-gray-500 line-clamp-2">{p.bio}</p>
                      )}

                      {/* Shared interests */}
                      {sharedInterests.length > 0 && (
                        <div>
                          <p className="text-xs text-gray-600 mb-1">Shared interests</p>
                          <div className="flex flex-wrap gap-1">
                            {sharedInterests.map((i) => (
                              <span key={i} className="badge bg-primary-900/60 text-primary-300 text-xs">{i}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* All interests (non-shared) */}
                      {(p.interests || []).filter(i => !sharedInterests.includes(i)).length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {(p.interests || []).filter(i => !sharedInterests.includes(i)).slice(0, 3).map((i) => (
                            <span key={i} className="badge bg-gray-800 text-gray-500 text-xs">{i}</span>
                          ))}
                        </div>
                      )}

                      {/* Study Together button */}
                      <button
                        onClick={() => toast.info('Room invite feature coming soon! 🚀')}
                        className="btn-ghost text-sm border border-gray-700 hover:border-primary-600 hover:text-primary-400 w-full mt-auto"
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

      {/* ── Create Room Modal ── */}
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
              <input {...regCreate('isPrivate')} type="checkbox" id="private" className="accent-primary-500 w-4 h-4" />
              <label htmlFor="private" className="text-sm text-gray-400">Private Room</label>
            </div>
          </div>
          {isPrivateChecked && (
            <div>
              <label className="label">Room Password</label>
              <input {...regCreate('password')} type="password" className="input" placeholder="Set a password" />
            </div>
          )}
          <p className="text-xs text-gray-600">
            A unique join code will be generated automatically — share it to invite others.
          </p>
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1">Create Room</button>
          </div>
        </form>
      </Modal>

      {/* ── Join Private Room Modal ── */}
      <Modal open={!!joinModal} onClose={() => { setJoinModal(null); resetJoin(); }} title={`Join "${joinModal?.name}"`}>
        <form onSubmit={handleJoin(onJoinPrivate)} className="space-y-3">
          <p className="text-sm text-gray-500">This is a private room. Enter the password to join.</p>
          <div>
            <label className="label">Room Password</label>
            <input {...regJoin('password', { required: true })} type="password" className="input" placeholder="Enter password" autoFocus />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => { setJoinModal(null); resetJoin(); }} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={joining} className="btn-primary flex-1">
              {joining ? 'Joining…' : 'Join Room'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Join Code Display Modal ── */}
      <JoinCodeModal room={codeModal} onClose={() => { setCodeModal(null); if (codeModal) navigate(`/room/${codeModal.id}`); }} />
    </div>
  );
}
