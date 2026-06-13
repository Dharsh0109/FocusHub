const router = require('express').Router();
const Joi = require('joi');
const { validate } = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { register, login, me, googleAuth } = require('../controllers/auth');

const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  username: Joi.string().alphanum().min(3).max(20).required(),
  password: Joi.string().min(6).required(),
  displayName: Joi.string().max(50).optional(),
  phone: Joi.string().optional(),
});

const loginSchema = Joi.object({
  email: Joi.string().optional(),
  identifier: Joi.string().optional(),
  password: Joi.string().required(),
});

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email: { type: string }
 *               username: { type: string }
 *               password: { type: string }
 *               displayName: { type: string }
 *     responses:
 *       201: { description: User created }
 */
router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/google', googleAuth);
router.get('/me', authenticate, me);

module.exports = router;
