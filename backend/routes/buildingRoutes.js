import { Router } from 'express';
import asyncHandler from '../utils/asyncHandler.js';
import { buildingSchema, idSchema } from '../utils/validators.js';
import { requireAuth, requireAdmin } from '../middlewares/auth.js';
import Building from '../models/Building.js';
import Faculty from '../models/Faculty.js';
import Toilet from '../models/Toilet.js';

const router = Router();

/**
 * ดึงรายการอาคาร (ส่ง ?faculty_id= มาเพื่อกรองตามคณะ)
 */
router.get('/buildings', asyncHandler(async (req, res) => {
  const facultyId = String(req.query.faculty_id || '').trim();

  let filter = {};
  if (facultyId) {
    if (idSchema.validate(facultyId).error) return res.status(400).json({ error: 'Invalid faculty_id' });
    filter = { faculty_id: facultyId };
  }

  const buildings = await Building.find(filter).sort({ building_name: 1 });
  res.json({ items: buildings });
}));

/**
 * ดึงข้อมูลอาคารตาม ID
 */
router.get('/buildings/:id', asyncHandler(async (req, res) => {
  if (idSchema.validate(req.params.id).error) return res.status(400).json({ error: 'Invalid building id' });

  const building = await Building.findById(req.params.id);
  if (!building) return res.status(404).json({ error: 'Building not found' });

  res.json(building);
}));

/**
 * เพิ่มอาคารใหม่ (Admin เท่านั้น)
 */
router.post('/buildings', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
  const { error, value } = buildingSchema.validate(req.body, { abortEarly: false });
  if (error) return res.status(400).json({ error: error.details.map((e) => e.message).join(', ') });

  if (idSchema.validate(value.faculty_id).error || !(await Faculty.exists({ _id: value.faculty_id }))) {
    return res.status(400).json({ error: 'Invalid faculty_id' });
  }

  const building = await Building.create({ ...value, createdBy: req.user.uid });
  res.status(201).json(building);
}));

/**
 * แก้ไขข้อมูลอาคาร (Admin เท่านั้น)
 */
router.patch('/buildings/:id', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
  if (idSchema.validate(req.params.id).error) return res.status(400).json({ error: 'Invalid building id' });

  const updates = {};
  if (typeof req.body.building_name === 'string') updates.building_name = req.body.building_name.trim();
  if (typeof req.body.floor === 'number') updates.floor = req.body.floor;
  if (typeof req.body.faculty_id === 'string') updates.faculty_id = req.body.faculty_id.trim();

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: 'No updatable fields' });
  }

  if (updates.faculty_id &&
      (idSchema.validate(updates.faculty_id).error || !(await Faculty.exists({ _id: updates.faculty_id })))) {
    return res.status(400).json({ error: 'Invalid faculty_id' });
  }

  const building = await Building.findById(req.params.id);
  if (!building) return res.status(404).json({ error: 'Building not found' });

  building.set({ ...updates, updatedBy: req.user.uid });
  await building.save();

  res.json({ ok: true, updates });
}));

/**
 * ลบอาคาร (Admin เท่านั้น)
 */
router.delete('/buildings/:id', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (idSchema.validate(id).error) return res.status(400).json({ error: 'Invalid building id' });

  if (!(await Building.exists({ _id: id }))) {
    return res.status(404).json({ error: 'Building not found' });
  }

  // ป้องกันการลบอาคารที่ยังมีห้องน้ำอยู่
  if (await Toilet.exists({ building_id: id })) {
    return res.status(400).json({ error: 'ไม่สามารถลบอาคารที่ยังมีห้องน้ำอยู่ได้ กรุณาลบห้องน้ำทั้งหมดก่อน' });
  }

  await Building.findByIdAndDelete(id);
  res.json({ ok: true });
}));

export default router;