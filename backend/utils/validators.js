import Joi from 'joi';

export const signupSchema = Joi.object({
  username: Joi.string().min(3).max(30).required().trim(),
  password: Joi.string().min(4).max(100).required(),
});

export const loginSchema = Joi.object({
  username: Joi.string().required().trim(),
  password: Joi.string().required(),
});

export const facultySchema = Joi.object({
  name: Joi.string().min(1).max(200).required().trim(),
});

export const buildingSchema = Joi.object({
  building_name: Joi.string().min(1).max(200).required().trim(),
  floor: Joi.number().integer().min(0).default(0),
  faculty_id: Joi.string().required(),
});

const TOILET_TYPES = ['male', 'female', 'unisex', 'accessible'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MANUAL_STATUSES = ['auto', 'open', 'closed'];
const TIME = /^([0-1]\d|2[0-3]):[0-5]\d$/;
const CLOSE_TIME = /^([0-1]\d|2[0-3]):[0-5]\d$|^24:00$/;

// ✅ Toilet schema (ตอนสร้าง)
export const toiletSchema = Joi.object({
  toilet_name: Joi.string().trim().required(),
  toilet_type: Joi.string().valid(...TOILET_TYPES).required(),
  manualStatus: Joi.string().valid(...MANUAL_STATUSES).default('auto'),

  // ใช้ restroom แทน male_rooms, female_rooms, disabled_rooms
  restrooms: Joi.number().integer().min(0).default(0),

  urinals: Joi.number().integer().min(0).default(0),
  sinks: Joi.number().integer().min(0).default(0),
  description: Joi.string().allow('').default(''),
  prayer_room: Joi.boolean().default(false),

  open_time: Joi.string().pattern(TIME).default('00:00'),
  close_time: Joi.string().pattern(CLOSE_TIME).default('23:59'),

  days: Joi.array().items(Joi.string().valid(...DAYS)).default([]),
  amenities: Joi.array().items(Joi.string()).default([]),

  building_id: Joi.string().required(),
  latitude: Joi.number().allow(null),
  longitude: Joi.number().allow(null),
  image_url: Joi.string().uri().allow(null, ''),
});

// ✅ Toilet schema (ตอนแก้ไข) ทุก field ไม่บังคับ ส่งมาเฉพาะที่จะแก้
export const toiletUpdateSchema = Joi.object({
  toilet_name: Joi.string().trim(),
  toilet_type: Joi.string().valid(...TOILET_TYPES),
  manualStatus: Joi.string().valid(...MANUAL_STATUSES),
  restrooms: Joi.number().integer().min(0),
  urinals: Joi.number().integer().min(0),
  sinks: Joi.number().integer().min(0),
  description: Joi.string().allow(''),
  prayer_room: Joi.boolean(),
  open_time: Joi.string().pattern(TIME),
  close_time: Joi.string().pattern(CLOSE_TIME),
  days: Joi.array().items(Joi.string().valid(...DAYS)),
  amenities: Joi.array().items(Joi.string()),
  latitude: Joi.number().allow(null),
  longitude: Joi.number().allow(null),
  image_url: Joi.string().uri().allow(null, ''),
});

// MongoDB ObjectId = ตัวอักษร 0-9a-f จำนวน 24 ตัว
export const idSchema = Joi.string()
  .pattern(/^[0-9a-fA-F]{24}$/)
  .required();

export const reportSchema = Joi.object({
  toilet_id: Joi.string().required(),
  toilet_name: Joi.string().allow('', null),
  message: Joi.string().min(3).max(2000).allow('', null),
});
