const bcrypt = require('bcryptjs');
const prisma = require('../utils/prisma');
const { signToken } = require('../utils/jwt');
const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client();

const register = async (req, res, next) => {
  try {
    const { email, username, password, displayName, phone } = req.body;
    const exists = await prisma.user.findFirst({ where: { OR: [{ email }, { username }] } });
    if (exists) return res.status(409).json({ error: 'Email or username already taken' });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { email, username, passwordHash, displayName: displayName || username, phone: phone || null },
      select: { id: true, email: true, username: true, displayName: true, totalPoints: true },
    });

    res.status(201).json({ token: signToken({ id: user.id, email: user.email }), user });
  } catch (err) { next(err); }
};

const login = async (req, res, next) => {
  try {
    const { email, identifier, password } = req.body;
    const lookup = identifier || email;
    const isEmail = lookup && lookup.includes('@');
    const user = await prisma.user.findFirst({
      where: isEmail ? { email: lookup } : { username: lookup },
    });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    if (!user.passwordHash) return res.status(401).json({ error: 'This account uses Google Sign-In. Please use Continue with Google.' });
    if (!(await bcrypt.compare(password, user.passwordHash)))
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

const verifyGoogleToken = async (idToken) => {
  const configuredClientId = process.env.GOOGLE_CLIENT_ID;
  if (!configuredClientId) throw new Error('Google OAuth is not configured');

  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: configuredClientId,
  });
  const payload = ticket.getPayload();

  const validIssuers = ['accounts.google.com', 'https://accounts.google.com'];
  if (!payload || !validIssuers.includes(payload.iss)) {
    throw new Error('Invalid Google token issuer');
  }
  if (payload.email_verified !== true || !payload.email) {
    throw new Error('Google account email is not verified');
  }

  return payload;
};

const googleAuth = async (req, res, next) => {
  try {
    const { idToken, username } = req.body;
    if (!idToken) {
      return res.status(400).json({ error: 'Google credentials required' });
    }

    let payload;
    try {
      payload = await verifyGoogleToken(idToken);
    } catch (err) {
      err.status = 401;
      throw err;
    }
    const googleEmail = payload.email;
    const googleName = payload.name;
    const googlePicture = payload.picture;

    let user = await prisma.user.findUnique({ where: { email: googleEmail } });

    if (!user) {
      // New Google user — needs onboarding if no username provided
      if (!username) {
        return res.status(206).json({
          needsOnboarding: true,
          googleData: { email: googleEmail, name: googleName, picture: googlePicture },
        });
      }
      const taken = await prisma.user.findUnique({ where: { username } });
      if (taken) return res.status(409).json({ error: 'Username already taken' });

      user = await prisma.user.create({
        data: {
          email: googleEmail,
          username,
          displayName: googleName || username,
          avatarUrl: googlePicture || null,
        },
        select: { id: true, email: true, username: true, displayName: true, avatarUrl: true, totalPoints: true },
      });
    } else {
      // Existing user — update avatar if changed
      const updatedData = {};
      if (googlePicture && user.avatarUrl !== googlePicture) updatedData.avatarUrl = googlePicture;
      if (Object.keys(updatedData).length) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: updatedData,
          select: { id: true, email: true, username: true, displayName: true, avatarUrl: true, totalPoints: true },
        });
      } else {
        const { passwordHash, ...safe } = user;
        user = safe;
      }
    }

    res.json({ token: signToken({ id: user.id, email: user.email }), user });
  } catch (err) { next(err); }
};

module.exports = { register, login, me, googleAuth };
