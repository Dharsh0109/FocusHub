const prisma = require('../utils/prisma');

const startSession = async (req, res, next) => {
  try {
    const { roomId, focusMins, breakMins } = req.body;
    const session = await prisma.pomodoroSession.create({
      data: { userId: req.user.id, roomId: roomId || null, focusMins: focusMins || 25, breakMins: breakMins || 5 },
    });
    res.status(201).json(session);
  } catch (err) { next(err); }
};

const completeSession = async (req, res, next) => {
  try {
    const session = await prisma.pomodoroSession.findFirst({ where: { id: req.params.id, userId: req.user.id } });
    if (!session) return res.status(404).json({ error: 'Session not found' });
    // Prevent double-completing the same session
    if (session.completedAt) return res.json(session);

    const points = session.focusMins;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

    const existingLog = await prisma.focusLog.findFirst({
      where: { userId: req.user.id, date: { gte: today, lt: tomorrow } },
    });

    // Run all DB writes in a transaction
    await prisma.$transaction(async (tx) => {
      await tx.pomodoroSession.update({
        where: { id: session.id },
        data: { completedAt: new Date(), cycles: { increment: 1 } },
      });

      if (existingLog) {
        await tx.focusLog.update({
          where: { id: existingLog.id },
          data: {
            focusMins: { increment: session.focusMins },
            sessions: { increment: 1 },
            pointsEarned: { increment: points },
          },
        });
      } else {
        await tx.focusLog.create({
          data: {
            userId: req.user.id,
            date: today,
            focusMins: session.focusMins,
            sessions: 1,
            pointsEarned: points,
          },
        });
      }

      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStart = new Date(yesterday);
      const yesterdayLog = await tx.focusLog.findFirst({
        where: { userId: req.user.id, date: { gte: yesterdayStart, lt: today } },
      });
      const user = await tx.user.findUnique({
        where: { id: req.user.id },
        select: { currentStreak: true, longestStreak: true },
      });

      let currentStreak = user?.currentStreak || 0;
      if (!existingLog) {
        currentStreak = yesterdayLog ? currentStreak + 1 : 1;
      }
      const longestStreak = Math.max(user?.longestStreak || 0, currentStreak);

      await tx.user.update({
        where: { id: req.user.id },
        data: {
          totalPoints: { increment: points },
          currentStreak,
          longestStreak,
        },
      });
    });

    res.json({ id: session.id, completedAt: new Date(), focusMins: session.focusMins, pointsEarned: points });
  } catch (err) { next(err); }
};

module.exports = { startSession, completeSession };
