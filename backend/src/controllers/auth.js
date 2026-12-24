const bcrypt = require('bcryptjs');
const prisma = require('../utils/prisma');
const { signToken } = require('../utils/jwt');
const https = require('https');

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

// Verify Google token and return payload
const verifyGoogleToken = (idToken) =>
  new Promise((resolve, reject) => {
    const url = `https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`;
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const payload = JSON.parse(data);
          if (res.statusCode !== 200 || payload.error_description) {
            return reject(new Error('Invalid Google token'));
          }
          const configuredClientId = process.env.GOOGLE_CLIENT_ID;
          if (configuredClientId && payload.aud !== configuredClientId) {
            return reject(new Error('Google token audience does not match this application'));
          }
          resolve(payload);
        } catch { reject(new Error('Invalid Google token')); }
      });
    }).on('error', reject);
  });

const googleAuth = async (req, res, next) => {
  try {
    const { idToken, accessToken, email, name, picture, username } = req.body;
    if (!idToken && !accessToken) {
      return res.status(400).json({ error: 'Google credentials required' });
    }

    let googleEmail = email;
    let googleName = name;
    let googlePicture = picture;
    if (idToken) {
      const payload = await verifyGoogleToken(idToken);
      googleEmail = payload.email;
      googleName = payload.name;
      googlePicture = payload.picture;
    } else if (accessToken) {
      const response = await new Promise((resolve, reject) => {
        https.get(
          'https://www.googleapis.com/oauth2/v3/userinfo',
          { headers: { Authorization: `Bearer ${accessToken}` } },
          (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
              try { resolve(JSON.parse(data)); }
              catch { reject(new Error('Invalid Google response')); }
            });
          }
        ).on('error', reject);
      });
      googleEmail = response.email;
      googleName = response.name;
      googlePicture = response.picture;
    }

    if (!googleEmail) return res.status(400).json({ error: 'Could not retrieve email from Google' });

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
