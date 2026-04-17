const bcrypt = require('bcryptjs');
const prisma = require('../utils/prisma');
const { signToken } = require('../utils/jwt');

const register = async (req, res, next) => {
  try {
    const { email, username, password, displayName } = req.body;
    const exists = await prisma.user.findFirst({ where: { OR: [{ email }, { username }] } });
    if (exists) return res.status(409).json({ error: 'Email or username already taken' });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { email, username, passwordHash, displayName: displayName || username },
      select: { id: true, email: true, username: true, displayName: true, totalPoints: true },
    });

    res.status(201).json({ token: signToken({ id: user.id, email: user.email }), user });
  } catch (err) { next(err); }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash)))
      return res.status(401).json({ error: 'Invalid credentials' });

    const { passwordHash, ...safeUser } = user;
    res.json({ token: signToken({ id: user.id, email: user.email }), user: safeUser });
  } catch (err) { next(err); }
};

const me = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, email: true, username: true, displayName: true, avatarUrl: true, bio: true, interests: true, goals: true, totalPoints: true, currentStreak: true, longestStreak: true },
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) { next(err); }
};

module.exports = { register, login, me };
