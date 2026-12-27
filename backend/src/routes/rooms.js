const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const {
  createRoom, getRooms, getRoom,
  joinRoom, joinByCode, leaveRoom, deleteRoom, getMessages,
} = require('../controllers/rooms');

router.get('/', authenticate, getRooms);
router.post('/', authenticate, createRoom);
router.post('/join-by-code', authenticate, joinByCode);   // ← must be before /:id
router.get('/:id', authenticate, getRoom);
router.post('/:id/join', authenticate, joinRoom);
router.delete('/:id/leave', authenticate, leaveRoom);
router.delete('/:id', authenticate, deleteRoom);
router.get('/:id/messages', authenticate, getMessages);

module.exports = router;
