import { useState, useEffect, useRef, useCallback } from 'react';
import { useRoom } from '../../context/RoomContext';
import { sessionsApi } from '../../services/api';
import { formatTime, POMODORO_PRESETS } from '../../utils/helpers';
import { toast } from 'react-toastify';

export default function PomodoroTimer({ roomId }) {
  const { pomodoroState, startPomodoro, pausePomodoro, resumePomodoro, changePhase } = useRoom();
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [cycles, setCycles] = useState(0);
  const [preset, setPreset] = useState(POMODORO_PRESETS[0]);
  const sessionRef = useRef(null);
  const intervalRef = useRef(null);
  const handledZeroRef = useRef(false);
  const presetRef = useRef(POMODORO_PRESETS[0]);

  const clearTick = () => { clearInterval(intervalRef.current); intervalRef.current = null; };

  const computeRemaining = useCallback((state) => {
    const { phase, focusMins, breakMins, startedAt } = state;
    const total = (phase === 'focus' ? focusMins : breakMins) * 60;
    const elapsed = Math.floor((Date.now() - startedAt) / 1000);
    return Math.max(0, total - elapsed);
  }, []);

  const createSession = useCallback(async (focusMins, breakMins) => {
    try {
      const session = await sessionsApi.start({ roomId, focusMins, breakMins });
      sessionRef.current = session.id;
    } catch (err) {
      toast.error('Failed to start session: ' + err.message);
    }
  }, [roomId]);

  const markSessionCompleted = useCallback(() => {
    localStorage.setItem('fh_session_completed', Date.now().toString());
    window.dispatchEvent(new CustomEvent('focushub:session-completed'));
  }, []);

  useEffect(() => {
    clearTick();
    handledZeroRef.current = false;
    if (!pomodoroState) return;
    const { running } = pomodoroState;
    setTimeLeft(computeRemaining(pomodoroState));
    if (!running) return;

    intervalRef.current = setInterval(() => {
      const remaining = computeRemaining(pomodoroState);
      setTimeLeft(remaining);
      if (remaining === 0 && !handledZeroRef.current) {
        handledZeroRef.current = true;
        clearTick();
        if (pomodoroState.phase === 'focus') {
          if (sessionRef.current) { 
            const completedSessionId = sessionRef.current;
            sessionRef.current = null;
            sessionsApi.complete(completedSessionId)
              .then(() => markSessionCompleted())
              .catch((err) => {
                toast.error('Could not save focus session: ' + err.message);
                sessionRef.current = completedSessionId;
              });
          }
          setCycles((c) => c + 1);
          toast.success('Focus session complete! Take a break 🎉');
          changePhase('break');
        } else {
          toast.info('Break over! Back to focus 💪');
          createSession(presetRef.current.focusMins, presetRef.current.breakMins);
          changePhase('focus');
        }
      }
    }, 500);
    return clearTick;
  }, [pomodoroState, computeRemaining, changePhase, createSession, markSessionCompleted]);

  const handleStart = async () => {
    try {
      const session = await sessionsApi.start({ roomId, focusMins: preset.focusMins, breakMins: preset.breakMins });
      sessionRef.current = session.id;
      presetRef.current = preset;
      setCycles(0);
      startPomodoro(preset);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const phase = pomodoroState?.phase || 'focus';
  const isRunning = pomodoroState?.running;
  const totalSecs = pomodoroState
    ? (phase === 'focus' ? pomodoroState.focusMins : pomodoroState.breakMins) * 60
    : preset.focusMins * 60;
  const progress = totalSecs > 0 ? (timeLeft / totalSecs) * 100 : 100;
  const circumference = 2 * Math.PI * 45;
  const ringColor = phase === 'focus' ? '#6366f1' : '#10b981';
  const phaseColor = phase === 'focus' ? 'text-indigo-600' : 'text-emerald-600';

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col items-center gap-5 w-full max-w-sm mx-auto">
      {/* Preset selector */}
      <div className="flex gap-2">
        {POMODORO_PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => { if (!pomodoroState) setPreset(p); }}
            disabled={!!pomodoroState}
            className={`px-3 py-1 rounded-lg text-sm font-medium transition-all border disabled:opacity-40 ${
              preset.label === p.label
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* SVG ring */}
      <div className="relative w-48 h-48">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="none" stroke="#F1F5F9" strokeWidth="7" />
          <circle
            cx="50" cy="50" r="45" fill="none"
            stroke={ringColor} strokeWidth="7"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress / 100)}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.5s linear, stroke 0.4s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
          <span className={`text-4xl font-bold font-mono ${phaseColor}`}>{formatTime(timeLeft)}</span>
          <span className="text-xs text-slate-400 capitalize tracking-widest">{phase}</span>
          {cycles > 0 && <span className="text-xs text-slate-300">cycle {cycles}</span>}
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        {!pomodoroState ? (
          <button onClick={handleStart} className="btn-primary px-8 py-2">▶ Start</button>
        ) : isRunning ? (
          <button onClick={pausePomodoro} className="btn-ghost px-8 py-2 border border-slate-200">⏸ Pause</button>
        ) : (
          <button onClick={resumePomodoro} className="btn-primary px-8 py-2">▶ Resume</button>
        )}
      </div>

      <p className="text-xs text-slate-400">
        {pomodoroState
          ? `${pomodoroState.focusMins}min focus · ${pomodoroState.breakMins}min break`
          : `${preset.focusMins}min focus · ${preset.breakMins}min break`}
      </p>
    </div>
  );
}
