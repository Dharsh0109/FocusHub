const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { updateProfile, getStats, getPartnerSuggestions } = require('../controllers/users');

router.put('/profile', authenticate, updateProfile);
router.get('/stats', authenticate, getStats);
router.get('/partners', authenticate, getPartnerSuggestions);

module.exports = router;
