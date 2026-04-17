const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { startSession, completeSession } = require('../controllers/sessions');

router.post('/', authenticate, startSession);
router.patch('/:id/complete', authenticate, completeSession);

module.exports = router;
