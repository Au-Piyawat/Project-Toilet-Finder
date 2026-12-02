import { Router } from 'express';
import asyncHandler from '../utils/asyncHandler.js';
import { reportSchema, idSchema } from '../utils/validators.js';
import { requireAuth, requireAdmin } from '../middlewares/auth.js';
import Report from '../models/Report.js';
import Toilet from '../models/Toilet.js';

const router = Router();

// POST /api/reports (public: ผู้ใช้แจ้งปัญหา)
router.post('/reports', asyncHandler(async (req, res) => {
  const { value, error } = reportSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const { toilet_id, toilet_name, message } = value;
  if (idSchema.validate(toilet_id).error) return res.status(400).json({ error: 'Invalid toilet_id' });

  const toilet = await Toilet.findById(toilet_id, 'toilet_name');
  if (!toilet) return res.status(404).json({ error: 'Toilet not found' });

  const report = await Report.create({
    toilet_id,
    toilet_name: toilet_name || toilet.toilet_name || null,
    message,
    status: 'open', // open | in_progress | closed
  });

  res.status(201).json({ id: report.id });
}));

// GET /api/reports?toilet_id=... (admin dashboard)
router.get('/reports', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
  const toiletId = String(req.query.toilet_id || '').trim();

  let filter = {};
  if (toiletId) {
    if (idSchema.validate(toiletId).error) return res.status(400).json({ error: 'Invalid toilet_id' });
    filter = { toilet_id: toiletId };
  }

  const reports = await Report.find(filter).sort({ createdAt: -1 });
  res.json({ items: reports });
}));

export default router;