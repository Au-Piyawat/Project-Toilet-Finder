import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import { signupSchema, loginSchema } from '../utils/validators.js';
import { requireAuth, requireAdmin } from '../middlewares/auth.js';

const router = Router();

// POST /api/signup
router.post('/signup', asyncHandler(async (req, res) => {
  const { value, error } = signupSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const { username, password } = value;
  const normalizedUsername = username.toLowerCase();

  if (await User.exists({ normalizedUsername })) {
    return res.status(409).json({ error: 'Username is already taken' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ username, normalizedUsername, passwordHash });

  res.status(201).json({ id: user.id, username, role: user.role });
}));

// POST /api/login
router.post('/login', asyncHandler(async (req, res) => {
  const { value, error } = loginSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const { username, password } = value;
  const user = await User.findOne({ normalizedUsername: username.toLowerCase() });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.passwordHash || '');
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign(
    { uid: user.id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({ token, uid: user.id, username: user.username, role: user.role });
}));

// GET /api/users (admin เท่านั้น)
router.get('/users', requireAuth, requireAdmin, asyncHandler(async (_req, res) => {
  const users = await User.find({}, 'username role createdAt').sort({ createdAt: -1 });
  const items = users.map((u) => ({
    id: u.id,
    username: u.username,
    role: u.role,
    createdAt: u.createdAt,
  }));
  res.json({ items });
}));

export default router;