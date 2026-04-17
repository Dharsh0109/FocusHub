const bcrypt = require('bcryptjs');
const prisma = require('../utils/prisma');

// Generate a random 6-character alphanumeric join code
const generateJoinCode = () =>
  Math.random().toString(36).substring(2, 8).toUpperCase();

const createRoom = async (req, res, next) => {
  try {
    const { name, description, subject, isPrivate, password, maxMembers } = req.body;

    // Generate a unique join code
    let joinCode;
    let attempts = 0;
    do {
      joinCode = generateJoinCode();
      const exists = await prisma.studyRoom.findUnique({ where: { joinCode } });
      if (!exists) break;
      attempts++;
    } while (attempts < 10);

    const data = {
      name,
      description,
      subject,
      isPrivate: !!isPrivate,
      maxMembers: parseInt(maxMembers) || 10,
      ownerId: req.user.id,
      joinCode,
    };
    if (isPrivate && password) data.password = await bcrypt.hash(password, 10);

    const room = await prisma.studyRoom.create({
      data: {
        ...data,
        members: { create: { userId: req.user.id, role: 'owner' } },
      },
      include: {
        owner: { select: { id: true, username: true, displayName: true } },
        members: { select: { userId: true } },
        _count: { select: { members: true } },
      },
    });
    res.status(201).json(room);
  } catch (err) { next(err); }
};

const getRooms = async (req, res, next) => {
  try {
    const { search, subject } = req.query;
    const rooms = await prisma.studyRoom.findMany({
      where: {
        // Return ALL rooms (public + private) — frontend shows lock icon on private
        ...(search && { name: { contains: search, mode: 'insensitive' } }),
        ...(subject && { subject }),
      },
      include: {
        owner: { select: { id: true, username: true } },
        members: { select: { userId: true } },
        _count: { select: { members: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Strip password hash, expose only hasPassword boolean
    const safe = rooms.map(({ password, ...r }) => ({
      ...r,
      hasPassword: !!password,
    }));

    res.json(safe);
  } catch (err) { next(err); }
};

const getRoom = async (req, res, next) => {
  try {
    const room = await prisma.studyRoom.findUnique({
      where: { id: req.params.id },
      include: {
        owner: { select: { id: true, username: true, displayName: true } },
        members: { include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true } } } },
        _count: { select: { members: true } },
      },
    });
    if (!room) return res.status(404).json({ error: 'Room not found' });
    const { password, ...safeRoom } = room;
    res.json({ ...safeRoom, hasPassword: !!password });
  } catch (err) { next(err); }
};

const joinRoom = async (req, res, next) => {
  try {
    const room = await prisma.studyRoom.findUnique({ where: { id: req.params.id } });
    if (!room) return res.status(404).json({ error: 'Room not found' });

    // Idempotent — already a member, just return success
    const existing = await prisma.roomMember.findUnique({
      where: { userId_roomId: { userId: req.user.id, roomId: room.id } },
    });
    if (existing) return res.json(existing);

    // Capacity check for new members only
    const memberCount = await prisma.roomMember.count({ where: { roomId: room.id } });
    if (memberCount >= room.maxMembers) return res.status(400).json({ error: 'Room is full' });

    // Password check for private rooms
    if (room.isPrivate && room.password) {
      const valid = await bcrypt.compare(req.body.password || '', room.password);
      if (!valid) return res.status(403).json({ error: 'Invalid room password' });
    }

    const member = await prisma.roomMember.create({
      data: { userId: req.user.id, roomId: room.id },
    });
    res.json(member);
  } catch (err) { next(err); }
};

// Join by 6-char code — works for both public and private rooms
const joinByCode = async (req, res, next) => {
  try {
    const { code, password } = req.body;
    if (!code) return res.status(400).json({ error: 'Join code is required' });

    const room = await prisma.studyRoom.findUnique({
      where: { joinCode: code.trim().toUpperCase() },
    });
    if (!room) return res.status(404).json({ error: 'No room found with that code' });

    // Idempotent
    const existing = await prisma.roomMember.findUnique({
      where: { userId_roomId: { userId: req.user.id, roomId: room.id } },
    });
    if (existing) return res.json({ roomId: room.id, alreadyMember: true });

    // Capacity
    const memberCount = await prisma.roomMember.count({ where: { roomId: room.id } });
    if (memberCount >= room.maxMembers) return res.status(400).json({ error: 'Room is full' });

    // Password check for private rooms
    if (room.isPrivate && room.password) {
      const valid = await bcrypt.compare(password || '', room.password);
      if (!valid) return res.status(403).json({ error: 'Invalid room password' });
    }

    await prisma.roomMember.create({ data: { userId: req.user.id, roomId: room.id } });
    res.json({ roomId: room.id, alreadyMember: false });
  } catch (err) { next(err); }
};

const leaveRoom = async (req, res, next) => {
  try {
    await prisma.roomMember.delete({
      where: { userId_roomId: { userId: req.user.id, roomId: req.params.id } },
    });
    res.json({ message: 'Left room' });
  } catch (err) { next(err); }
};

const getMessages = async (req, res, next) => {
  try {
    const messages = await prisma.message.findMany({
      where: { roomId: req.params.id },
      include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true } } },
      orderBy: { createdAt: 'asc' },
      take: 100,
    });
    res.json(messages);
  } catch (err) { next(err); }
};

module.exports = { createRoom, getRooms, getRoom, joinRoom, joinByCode, leaveRoom, getMessages };
