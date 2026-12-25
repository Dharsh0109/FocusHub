const prisma = require('../utils/prisma');

const updateProfile = async (req, res, next) => {
  try {
    const { displayName, bio, interests, goals, timezone } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        displayName,
        bio,
        goals,
        timezone,
        // Prisma requires explicit `set` for array fields on PostgreSQL
        interests: { set: Array.isArray(interests) ? interests : [] },
      },
      select: {
        id: true, email: true, username: true, displayName: true,
        avatarUrl: true, bio: true, interests: true, goals: true,
        totalPoints: true, currentStreak: true,
      },
    });
    res.json(user);
  } catch (err) { next(err); }
};

const getStats = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const [logs, sessions, focusAggregate, user] = await Promise.all([
      prisma.focusLog.findMany({ where: { userId }, orderBy: { date: 'desc' }, take: 30 }),
      prisma.pomodoroSession.count({ where: { userId, completedAt: { not: null } } }),
      prisma.focusLog.aggregate({ where: { userId }, _sum: { focusMins: true } }),
      prisma.user.findUnique({
        where: { id: userId },
        select: { totalPoints: true, currentStreak: true, longestStreak: true },
      }),
    ]);
    res.json({
      logs,
      totalFocusMins: focusAggregate._sum.focusMins || 0,
      completedSessions: sessions,
      totalPoints: user?.totalPoints || 0,
      currentStreak: user?.currentStreak || 0,
      longestStreak: user?.longestStreak || 0,
    });
  } catch (err) { next(err); }
};

const getPartnerSuggestions = async (req, res, next) => {
  try {
    const me = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { interests: true },
    });

    const hasInterests = me.interests && me.interests.length > 0;

    const users = await prisma.user.findMany({
      where: {
        id: { not: req.user.id },
        // If user has no interests, return everyone; otherwise match by shared interests
        ...(hasInterests && { interests: { hasSome: me.interests } }),
      },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        interests: true,
        totalPoints: true,
        currentStreak: true,
      },
      orderBy: { totalPoints: 'desc' },
      take: 20,
    });
    res.json(users);
  } catch (err) { next(err); }
};

module.exports = { updateProfile, getStats, getPartnerSuggestions };
