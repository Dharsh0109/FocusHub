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
  // Keep latest preset accessible inside interval without re-creating it
  const presetRef = useRef(POMODORO_PRESETS[0]);

  const clearTick = () => { clearInterval(intervalRef.current); intervalRef.current = null; };

  const computeRemaining = useCallback((state) => {
    const { phase, focusMins, breakMins, startedAt } = state;
    const total = (phase === 'focus' ? focusMins : breakMins) * 60;
    const elapsed = Math.floor((Date.now() - startedAt) / 1000);
    return Math.max(0, total - elapsed);
  }, []);

  // Start a new DB session record and store its id in sessionRef
  const createSession = useCallback(async (focusMins, breakMins) => {
    try {
      const session = await sessionsApi.start({ roomId, focusMins, breakMins });
      sessionRef.current = session.id;
    } catch (err) {
      toast.error('Failed to start session: ' + err.message);
    }
  }, [roomId]);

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
          // Complete the current session in DB
          if (sessionRef.current) {
            sessionsApi.complete(sessionRef.current).catch(() => {});
            sessionRef.current = null;
          }
          setCycles((c) => c + 1);
          toast.success('Focus session complete! Take a break 🎉');
          changePhase('break');
        } else {
          toast.info('Break over! Back to focus 💪');
          // Auto-create a new DB session for the next focus cycle
          const p = presetRef.current;
          createSession(p.focusMins, p.breakMins);
          changePhase('focus');
        }
      }
    }, 500);

    return clearTick;
  }, [pomodoroState, computeRemaining, changePhase, createSession]);

  const handleStart = async () => {
    try {
      const session = await sessionsApi.start({
        roomId,
        focusMins: preset.focusMins,
        breakMins: preset.breakMins,
      });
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
  const ringColor = phase === 'focus' ? '#8b5cf6' : '#10b981';
  const phaseTextColor = phase === 'focus' ? 'text-violet-400' : 'text-emerald-400';

  return (
    <div className="card flex flex-col items-center gap-5 w-full max-w-sm mx-auto">
      {/* Preset selector */}
      <div className="flex gap-2">
        {POMODORO_PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => { if (!pomodoroState) setPreset(p); }}
            disabled={!!pomodoroState}
            className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors disabled:opacity-40 ${
              preset.label === p.label
                ? 'bg-primary-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* SVG ring */}
      <div className="relative w-48 h-48">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="none" stroke="#1f2937" strokeWidth="7" />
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
          <span className={`text-4xl font-bold font-mono ${phaseTextColor}`}>
            {formatTime(timeLeft)}
          </span>
          <span className="text-xs text-gray-400 capitalize tracking-widest">{phase}</span>
          {cycles > 0 && (
            <span className="text-xs text-gray-600">cycle {cycles}</span>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        {!pomodoroState ? (
          <button onClick={handleStart} className="btn-primary px-8 py-2">
            ▶ Start
          </button>
        ) : isRunning ? (
          <button onClick={pausePomodoro} className="btn-ghost px-8 py-2 border border-gray-700">
            ⏸ Pause
          </button>
        ) : (
          <button onClick={resumePomodoro} className="btn-primary px-8 py-2">
            ▶ Resume
          </button>
        )}
      </div>

      {/* Phase info */}
      <p className="text-xs text-gray-600">
        {pomodoroState
          ? `${pomodoroState.focusMins}min focus · ${pomodoroState.breakMins}min break`
          : `${preset.focusMins}min focus · ${preset.breakMins}min break`}
      </p>
    </div>
  );
}
