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
  const isFull   = memberCount >= room.maxMembers;
  const isMember = (room.members || []).some((m) => m.userId === currentUserId);
  const isOwner  = room.owner?.id === currentUserId;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="bento flex flex-col gap-3 hover:shadow-[0_4px_24px_rgba(24,24,27,.08)] transition-shadow"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-[#18181B] truncate">{room.name}</h3>
            {room.isPrivate && (
              <span className="badge-muted">🔒 PRIVATE</span>
            )}
          </div>
          {room.subject && (
            <span className="badge-indigo mt-1 inline-block">{room.subject}</span>
          )}
        </div>
        <span className={`text-xs font-bold shrink-0 mt-0.5 ${isFull ? 'text-[#DC2626]' : 'text-[#A1A1AA]'}`}>
          {memberCount}/{room.maxMembers}
        </span>
      </div>

      {room.description && (
        <p className="text-sm text-[#71717A] line-clamp-2">{room.description}</p>
      )}

      <div className="flex items-center justify-between mt-auto pt-3 border-t border-[#F2EFE9]">
        <span className="text-xs text-[#A1A1AA]">by {room.owner?.username}</span>
        <div className="flex items-center gap-2">
          {isOwner && room.joinCode && (
            <button
              onClick={() => onShowCode(room)}
              className="text-xs text-[#A1A1AA] hover:text-[#18181B] transition-colors font-mono"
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
            <span className="badge-danger">FULL</span>
          ) : (
            <button
              onClick={() => onJoin(room)}
              className="text-xs px-4 py-1.5 rounded-pill border border-[#F2EFE9] text-[#71717A] hover:border-[#18181B] hover:text-[#18181B] hover:bg-[#F7F5F0] transition-all font-semibold"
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
  const [code, setCode]               = useState('');
  const [loading, setLoading]         = useState(false);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [password, setPassword]       = useState('');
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
    <div className="bento-sm border border-dashed border-[#D4D0C8] mb-4">
      <p className="text-[10px] font-bold uppercase tracking-widest text-[#A1A1AA] mb-2">🔑 Join with a code</p>
      <form onSubmit={handleSubmit} className="flex flex-wrap gap-2">
        <input
          value={code}
          onChange={(e) => { setCode(e.target.value.toUpperCase()); setNeedsPassword(false); setPassword(''); }}
          placeholder="Enter 6-char code (e.g. ABC123)"
          className="input flex-1 min-w-[180px] font-mono tracking-widest uppercase"
          maxLength={6}
          aria-label="Room join code"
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
              className="input flex-1 min-w-[140px]"
              autoFocus
              aria-label="Room password"
            />
          )}
        </AnimatePresence>
        <button type="submit" disabled={loading || code.length < 6} className="btn-primary px-5 disabled:opacity-40">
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
        <p className="text-sm text-[#71717A] text-center">
          Share this code to invite others to <strong className="text-[#18181B]">{room?.name}</strong>
        </p>
        <div className="bg-[#FAF089] rounded-[20px] px-8 py-4 text-4xl font-bold font-mono tracking-[0.3em] text-[#18181B] select-all">
          {room?.joinCode}
        </div>
        {room?.isPrivate && (
          <p className="text-xs text-[#DC2626] text-center">
            ⚠️ Private room — invited users will also need the room password.
          </p>
        )}
        <div className="flex gap-3 w-full">
          <button onClick={copy}    className="btn-butter flex-1">{copied ? '✓ Copied!' : 'Copy Code'}</button>
          <button onClick={onClose} className="btn-ghost  flex-1 border border-[#F2EFE9]">Close</button>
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

  const [tab, setTab]                     = useState('rooms');
  const [rooms, setRooms]                 = useState([]);
  const [roomsLoading, setRoomsLoading]   = useState(true);
  const [createOpen, setCreateOpen]       = useState(false);
  const [joinModal, setJoinModal]         = useState(null);
  const [codeModal, setCodeModal]         = useState(null);
  const [joining, setJoining]             = useState(false);
  const [search, setSearch]               = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [showPrivate, setShowPrivate]     = useState(true);
  const [partners, setPartners]           = useState([]);
  const [partnersLoading, setPartnersLoading] = useState(false);
  const [partnersFetched, setPartnersFetched] = useState(false);
  const [statsRefetch, setStatsRefetch]   = useState(null);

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
    if (tab === 'stats' && typeof statsRefetch === 'function') statsRefetch();
  }, [tab, statsRefetch]);

  const { register: regCreate, handleSubmit: handleCreate, reset: resetCreate, watch: watchCreate } = useForm({ defaultValues: { maxMembers: 10 } });
  const { register: regJoin,   handleSubmit: handleJoin,   reset: resetJoin }   = useForm();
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

  useEffect(() => {
    const checkAndRefresh = () => {
      const flag = localStorage.getItem('fh_session_completed');
      if (flag && typeof statsRefetch === 'function') {
        localStorage.removeItem('fh_session_completed');
        statsRefetch();
      }
    };
    const handleSessionCompleted = () => {
      if (typeof statsRefetch === 'function') statsRefetch();
    };
    checkAndRefresh();
    window.addEventListener('focus', checkAndRefresh);
    window.addEventListener('focushub:session-completed', handleSessionCompleted);
    document.addEventListener('visibilitychange', checkAndRefresh);
    return () => {
      window.removeEventListener('focus', checkAndRefresh);
      window.removeEventListener('focushub:session-completed', handleSessionCompleted);
      document.removeEventListener('visibilitychange', checkAndRefresh);
    };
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
    <div className="min-h-screen bg-[#ECE9E4]">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-6 pb-28">

        {/* ── Header Bento ── */}
        <div className="bento mb-4 flex items-center justify-between gap-4 flex-wrap"
          style={{ background: 'radial-gradient(ellipse 70% 80% at 90% 50%, #E0E7FF 0%, #FFFFFF 70%)' }}
        >
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#A1A1AA] mb-1">WORKSPACE</p>
            <h1 className="text-2xl font-extrabold text-[#18181B] leading-tight">
              Hey, {user?.displayName || user?.username} 👋
            </h1>
            <p className="text-[#71717A] text-sm mt-1 flex items-center gap-3">
              <span>🔥 <strong className="text-[#18181B]">{user?.currentStreak}</strong> day streak</span>
              <span>·</span>
              <span>🏆 <strong className="text-[#18181B]">{user?.totalPoints}</strong> pts</span>
            </p>
          </div>
          <button onClick={() => setCreateOpen(true)} className="btn-primary shrink-0">
            + Create Room
          </button>
        </div>

        {/* ── Tab bar ── */}
        <div className="flex gap-1 mb-4 bg-white border border-[#F2EFE9] p-1 rounded-[20px] w-fit shadow-card" role="tablist">
          {TABS.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={tab === t ? 'tab-active' : 'tab-inactive'}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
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
                placeholder="Search rooms…"
                className="input max-w-xs"
                aria-label="Search rooms"
              />
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="input w-44"
                aria-label="Filter by subject"
              >
                <option value="">All subjects</option>
                {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
              </select>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <div
                  role="switch"
                  aria-checked={showPrivate}
                  onClick={() => setShowPrivate((v) => !v)}
                  className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${showPrivate ? 'bg-[#18181B]' : 'bg-[#D4D0C8]'}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${showPrivate ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </div>
                <span className="text-sm text-[#71717A]">Show private</span>
              </label>

              {(search || subjectFilter) && (
                <button onClick={() => { setSearch(''); setSubjectFilter(''); }} className="btn-ghost text-sm">
                  ✕ Clear
                </button>
              )}
              <button onClick={fetchRooms} className="btn-ghost text-sm ml-auto" title="Refresh" aria-label="Refresh rooms">🔄</button>
            </div>

            {!roomsLoading && (
              <p className="text-xs text-[#A1A1AA] mb-3">
                {filteredRooms.length} room{filteredRooms.length !== 1 ? 's' : ''} shown
              </p>
            )}

            {roomsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bento h-36 animate-pulse bg-[#FAF9F6]" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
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
                  <div className="col-span-3 bento text-center py-16 text-[#A1A1AA]">
                    <p className="text-5xl mb-3">🏠</p>
                    <p>{search || subjectFilter ? 'No rooms match your filters.' : 'No rooms yet — create one!'}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'stats'       && <FocusStats onRefetchReady={setStatsRefetch} />}
        {tab === 'leaderboard' && <Leaderboard />}

        {tab === 'partners' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-[#71717A] text-sm">Study partners matched by shared interests.</p>
              <button onClick={() => setPartnersFetched(false)} className="btn-ghost text-sm" aria-label="Refresh partners">🔄</button>
            </div>

            {partnersLoading && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {[1, 2, 3].map((i) => <div key={i} className="bento h-44 animate-pulse bg-[#FAF9F6]" />)}
              </div>
            )}

            {!partnersLoading && partners.length === 0 && (
              <div className="bento text-center py-16">
                <p className="text-5xl mb-4">🤝</p>
                <p className="text-[#18181B] font-bold mb-2">No partners found yet.</p>
                <p className="text-[#71717A] text-sm mb-6 max-w-sm mx-auto">
                  Update your interests in your Profile to find study partners.
                </p>
                <button onClick={() => navigate('/profile')} className="btn-primary px-6">Update Interests</button>
              </div>
            )}

            {!partnersLoading && partners.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {partners.map((p) => {
                  const shared = (p.interests || []).filter((i) => (user?.interests || []).includes(i));
                  return (
                    <div key={p.id} className="bento flex flex-col gap-3 hover:shadow-[0_4px_24px_rgba(24,24,27,.08)] transition-shadow">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-[#18181B] flex items-center justify-center font-bold text-xl text-white shrink-0">
                          {(p.displayName || p.username)[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-[#18181B] truncate">{p.displayName || p.username}</p>
                          <p className="text-xs text-[#A1A1AA]">@{p.username}</p>
                          <div className="flex gap-2 mt-0.5">
                            <span className="text-xs font-semibold text-[#18181B]">🏆 {p.totalPoints} pts</span>
                            {p.currentStreak > 0 && <span className="text-xs text-orange-500">🔥 {p.currentStreak}d</span>}
                          </div>
                        </div>
                      </div>
                      {p.bio && <p className="text-sm text-[#71717A] line-clamp-2">{p.bio}</p>}
                      {shared.length > 0 && (
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-[#A1A1AA] mb-1">Shared interests</p>
                          <div className="flex flex-wrap gap-1">
                            {shared.map((i) => <span key={i} className="badge-butter">{i}</span>)}
                          </div>
                        </div>
                      )}
                      <div className="flex flex-wrap gap-1">
                        {(p.interests || []).filter(i => !shared.includes(i)).slice(0, 3).map((i) => (
                          <span key={i} className="badge-muted">{i}</span>
                        ))}
                      </div>
                      <button
                        onClick={() => toast.info('Room invite coming soon! 🚀')}
                        className="btn-ghost text-sm border border-[#F2EFE9] w-full mt-auto"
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
              <input {...regCreate('isPrivate')} type="checkbox" id="private" className="w-4 h-4 accent-[#18181B]" />
              <label htmlFor="private" className="text-sm text-[#71717A]">Private Room</label>
            </div>
          </div>
          {isPrivateChecked && (
            <div>
              <label className="label">Room Password</label>
              <input {...regCreate('password')} type="password" className="input" placeholder="Set a password" />
            </div>
          )}
          <p className="text-xs text-[#A1A1AA]">A unique join code will be generated automatically.</p>
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-ghost flex-1 border border-[#F2EFE9]">Cancel</button>
            <button type="submit" className="btn-primary flex-1">Create Room</button>
          </div>
        </form>
      </Modal>

      {/* Join Private Room Modal */}
      <Modal open={!!joinModal} onClose={() => { setJoinModal(null); resetJoin(); }} title={`Join "${joinModal?.name}"`}>
        <form onSubmit={handleJoin(onJoinPrivate)} className="space-y-3">
          <p className="text-sm text-[#71717A]">This is a private room. Enter the password to join.</p>
          <div>
            <label className="label">Room Password</label>
            <input {...regJoin('password', { required: true })} type="password" className="input" placeholder="Enter password" autoFocus />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => { setJoinModal(null); resetJoin(); }} className="btn-ghost flex-1 border border-[#F2EFE9]">Cancel</button>
            <button type="submit" disabled={joining} className="btn-primary flex-1">{joining ? 'Joining…' : 'Join Room'}</button>
          </div>
        </form>
      </Modal>

      <JoinCodeModal
        room={codeModal}
        onClose={() => { setCodeModal(null); if (codeModal) navigate(`/room/${codeModal.id}`); }}
      />
    </div>
  );
}
