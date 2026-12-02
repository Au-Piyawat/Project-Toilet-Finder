import { Router } from 'express';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import asyncHandler from '../utils/asyncHandler.js';
import { toiletSchema, toiletUpdateSchema, idSchema } from '../utils/validators.js';
import { requireAuth, requireAdmin } from '../middlewares/auth.js';
import { uploadImageBuffer } from '../config/cloudinary.js';
import { computeStatus } from '../utils/toiletStatus.js';
import Toilet from '../models/Toilet.js';
import Building from '../models/Building.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // จำกัดรูปไม่เกิน 5MB
});

const isValidId = (id) => !idSchema.validate(id).error;

// แปลงเป็น JSON พร้อมคำนวณสถานะล่าสุด (ไม่ต้องเขียน DB ทุกครั้ง เพราะ server.js อัปเดตให้ทุกนาที)
function withStatus(toilet) {
  const json = toilet.toJSON();
  return { ...json, status: computeStatus(json) };
}

// ตรวจ token จริงว่าเป็น admin (ไม่บังคับ login)
function isAdminRequest(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return false;
  try {
    return jwt.verify(auth.slice(7), process.env.JWT_SECRET).role === 'admin';
  } catch {
    return false;
  }
}

// FormData ส่งทุกค่ามาเป็นข้อความ: แปลง array ที่ส่งเป็น JSON string และค่าว่าง/"null" ให้ถูกชนิดก่อนตรวจ
function normalizeToiletBody(body) {
  const data = { ...body };
  for (const key of ['days', 'amenities']) {
    if (typeof data[key] === 'string') {
      try {
        data[key] = JSON.parse(data[key]);
      } catch {
        data[key] = data[key].split(',').map((s) => s.trim()).filter(Boolean);
      }
    }
  }
  for (const key of ['latitude', 'longitude']) {
    if (data[key] === '' || data[key] === 'null') data[key] = null;
  }
  return data;
}

/**
 * ✅ GET toilets by building_id
 */
router.get('/toilets', asyncHandler(async (req, res) => {
  const buildingId = String(req.query.building_id || '').trim();
  if (!isValidId(buildingId)) {
    return res.status(400).json({ error: 'building_id required or invalid format' });
  }

  const toilets = await Toilet.find({ building_id: buildingId });
  const items = toilets.map(withStatus);
  const visibleItems = isAdminRequest(req) ? items : items.filter((t) => t.status === 'open');

  res.json({ items: visibleItems });
}));

/**
 * ✅ GET single toilet by ID
 */
router.get('/toilets/:id', asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: 'Invalid id' });

  const toilet = await Toilet.findById(req.params.id);
  if (!toilet) return res.status(404).json({ error: 'Not found' });

  res.json(withStatus(toilet));
}));

/**
 * ✅ POST create toilet (admin)
 */
router.post('/toilets', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
  const { value, error } = toiletSchema.validate(req.body, { stripUnknown: true });
  if (error) return res.status(400).json({ error: error.message });

  if (!isValidId(value.building_id) || !(await Building.exists({ _id: value.building_id }))) {
    return res.status(400).json({ error: 'Invalid building_id' });
  }

  const toilet = await Toilet.create({
    ...value,
    status: computeStatus(value),
    createdBy: req.user.uid,
  });

  res.status(201).json({ id: toilet.id });
}));

/**
 * ✅ PATCH update toilet (admin)
 *    รับได้ทั้ง JSON และ FormData (แนบรูปใหม่ในช่อง image)
 */
router.patch('/toilets/:id', requireAuth, requireAdmin, upload.single('image'), asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: 'Invalid id' });

  const { value, error } = toiletUpdateSchema.validate(normalizeToiletBody(req.body), {
    stripUnknown: true,
  });
  if (error) return res.status(400).json({ error: error.message });

  const toilet = await Toilet.findById(req.params.id);
  if (!toilet) return res.status(404).json({ error: 'Not found' });

  if (req.file) {
    value.image_url = await uploadImageBuffer(req.file.buffer);
  }

  toilet.set({ ...value, updatedBy: req.user.uid });
  toilet.status = computeStatus(toilet); // อัปเดตสถานะทันที ไม่ต้องรอรอบถัดไป
  await toilet.save();

  res.json({ ok: true, image_url: toilet.image_url, status: toilet.status });
}));

/**
 * ✅ DELETE toilet (admin)
 */
router.delete('/toilets/:id', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: 'Invalid id' });

  const deleted = await Toilet.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Not found' });

  res.json({ ok: true, message: 'Deleted permanently' });
}));

/**
 * ✅ GET all toilets (for user nearby search)
 */
router.get('/all-toilets', asyncHandler(async (_req, res) => {
  const toilets = await Toilet.find();
  res.json({ items: toilets.map(withStatus) });
}));

/**
 * ✅ POST /toilets/upload (อัปโหลดรูปอย่างเดียว)
 */
router.post('/toilets/upload', requireAuth, requireAdmin, upload.single('image'), asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image file uploaded' });

  const imageUrl = await uploadImageBuffer(req.file.buffer);
  res.status(200).json({ message: '✅ Image uploaded successfully', imageUrl });
}));

export default router;
