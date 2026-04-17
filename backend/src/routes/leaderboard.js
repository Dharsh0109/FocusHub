const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const prisma = require('../utils/prisma');

router.get('/', authenticate, async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, username: true, displayName: true, avatarUrl: true, totalPoints: true, currentStreak: true, longestStreak: true },
      orderBy: { totalPoints: 'desc' },
      take: 50,
    });
    res.json(users);
  } catch (err) { next(err); }
});

module.exports = router;
