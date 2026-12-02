import { Router } from 'express';
import asyncHandler from '../utils/asyncHandler.js';
import { facultySchema, idSchema } from '../utils/validators.js';
import { requireAuth, requireAdmin } from '../middlewares/auth.js';
import Faculty from '../models/Faculty.js';
import Building from '../models/Building.js';

const router = Router();

// GET /api/faculties
router.get('/faculties', asyncHandler(async (_req, res) => {
  const faculties = await Faculty.find().sort({ name: 1 });
  res.json({ items: faculties });
}));

// POST /api/faculties
router.post('/faculties', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
  const { value, error } = facultySchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const name = value.name.trim();
  const normalizedName = name.toLowerCase();

  if (await Faculty.exists({ normalizedName })) {
    return res.status(409).json({ error: 'Faculty already exists' });
  }

  const faculty = await Faculty.create({ name, normalizedName, createdBy: req.user.uid });
  res.status(201).json({ id: faculty.id, name });
}));

// PATCH /api/faculties/:id (แก้ไขชื่อคณะ)
router.patch('/faculties/:id', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (idSchema.validate(id).error) return res.status(400).json({ error: 'Invalid id' });

  const { value, error } = facultySchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const name = value.name.trim();
  const normalizedName = name.toLowerCase();

  const faculty = await Faculty.findById(id);
  if (!faculty) return res.status(404).json({ error: 'Faculty not found' });

  // ตรวจชื่อซ้ำ (ยกเว้นตัวเอง)
  if (await Faculty.exists({ normalizedName, _id: { $ne: id } })) {
    return res.status(409).json({ error: 'Faculty name already exists' });
  }

  faculty.set({ name, normalizedName, updatedBy: req.user.uid });
  await faculty.save();
  res.json({ ok: true });
}));

// DELETE /api/faculties/:id (ลบคณะ)
router.delete('/faculties/:id', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (idSchema.validate(id).error) return res.status(400).json({ error: 'Invalid id' });

  if (!(await Faculty.exists({ _id: id }))) {
    return res.status(404).json({ error: 'Faculty not found' });
  }

  // ป้องกันการลบคณะที่มีอาคารอยู่
  if (await Building.exists({ faculty_id: id })) {
    return res.status(400).json({ error: 'ไม่สามารถลบคณะที่ยังมีอาคารอยู่ได้ กรุณาลบอาคารทั้งหมดก่อน' });
  }

  await Faculty.findByIdAndDelete(id);
  res.json({ ok: true });
}));

export default router;