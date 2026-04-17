import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getSocket } from '../socket';

const RoomContext = createContext(null);

export const RoomProvider = ({ roomId, children }) => {
  const [participants, setParticipants] = useState([]);
  const [pomodoroState, setPomodoroState] = useState(null);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !roomId) return;

    socket.emit('room:join', roomId);

    socket.on('room:user_joined', (user) => setParticipants((p) => [...p.filter((u) => u.id !== user.id), user]));
    socket.on('room:user_left', ({ userId }) => setParticipants((p) => p.filter((u) => u.id !== userId)));
    socket.on('chat:message', (msg) => setMessages((m) => [...m, msg]));
    socket.on('pomodoro:started', setPomodoroState);
    socket.on('pomodoro:paused', setPomodoroState);
    socket.on('pomodoro:resumed', setPomodoroState);
    socket.on('pomodoro:phase_changed', setPomodoroState);
    socket.on('pomodoro:sync', setPomodoroState);

    return () => {
      socket.emit('room:leave', roomId);
      socket.off('room:user_joined');
      socket.off('room:user_left');
      socket.off('chat:message');
      socket.off('pomodoro:started');
      socket.off('pomodoro:paused');
      socket.off('pomodoro:resumed');
      socket.off('pomodoro:phase_changed');
      socket.off('pomodoro:sync');
    };
  }, [roomId]);

  const sendMessage = useCallback((content) => {
    getSocket()?.emit('chat:message', { roomId, content });
  }, [roomId]);

  const startPomodoro = useCallback((config) => {
    getSocket()?.emit('pomodoro:start', { roomId, ...config });
  }, [roomId]);

  const pausePomodoro = useCallback(() => {
    getSocket()?.emit('pomodoro:pause', { roomId });
  }, [roomId]);

  const resumePomodoro = useCallback(() => {
    getSocket()?.emit('pomodoro:resume', { roomId });
  }, [roomId]);

  const changePhase = useCallback((phase) => {
    getSocket()?.emit('pomodoro:phase_change', { roomId, phase });
  }, [roomId]);

  return (
    <RoomContext.Provider value={{ participants, pomodoroState, messages, setMessages, sendMessage, startPomodoro, pausePomodoro, resumePomodoro, changePhase }}>
      {children}
    </RoomContext.Provider>
  );
};

export const useRoom = () => useContext(RoomContext);
