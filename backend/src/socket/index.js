const { Server } = require('socket.io');
const { verifyToken } = require('../utils/jwt');
const prisma = require('../utils/prisma');

const roomTimers = new Map();

const initSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: [
        process.env.CLIENT_URL,
        'http://localhost:3000',
        'http://localhost:3010',
      ].filter(Boolean),
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Unauthorized'));
    try {
      socket.user = verifyToken(token);
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user.id;

    socket.on('room:join', async (roomId) => {
      socket.join(roomId);
      socket.currentRoom = roomId;
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, username: true, displayName: true, avatarUrl: true },
      });
      socket.to(roomId).emit('room:user_joined', user);

      if (roomTimers.has(roomId)) {
        socket.emit('pomodoro:sync', roomTimers.get(roomId));
      }
    });

    socket.on('room:leave', (roomId) => {
      socket.leave(roomId);
      socket.to(roomId).emit('room:user_left', { userId });
    });

    socket.on('chat:message', async ({ roomId, content }) => {
      try {
        const message = await prisma.message.create({
          data: { userId, roomId, content },
          include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true } } },
        });
        io.to(roomId).emit('chat:message', message);
      } catch (err) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('pomodoro:start', ({ roomId, focusMins, breakMins }) => {
      const state = { phase: 'focus', focusMins, breakMins, startedAt: Date.now(), running: true };
      roomTimers.set(roomId, state);
      io.to(roomId).emit('pomodoro:started', state);
    });

    socket.on('pomodoro:pause', ({ roomId }) => {
      const state = roomTimers.get(roomId);
      if (state) {
        state.running = false;
        state.pausedAt = Date.now();
        roomTimers.set(roomId, state);
        io.to(roomId).emit('pomodoro:paused', state);
      }
    });

    socket.on('pomodoro:resume', ({ roomId }) => {
      const state = roomTimers.get(roomId);
      if (state) {
        state.running = true;
        state.startedAt = Date.now() - (state.pausedAt - state.startedAt);
        delete state.pausedAt;
        roomTimers.set(roomId, state);
        io.to(roomId).emit('pomodoro:resumed', state);
      }
    });

    socket.on('pomodoro:phase_change', ({ roomId, phase }) => {
      const state = roomTimers.get(roomId);
      if (state) {
        state.phase = phase;
        state.startedAt = Date.now();
        roomTimers.set(roomId, state);
        io.to(roomId).emit('pomodoro:phase_changed', state);
      }
    });

    socket.on('whiteboard:draw', ({ roomId, data }) => {
      socket.to(roomId).emit('whiteboard:draw', data);
    });

    socket.on('whiteboard:clear', ({ roomId }) => {
      io.to(roomId).emit('whiteboard:cleared');
    });

    socket.on('disconnect', () => {
      if (socket.currentRoom) {
        socket.to(socket.currentRoom).emit('room:user_left', { userId });
      }
    });
  });

  return io;
};

module.exports = { initSocket };
