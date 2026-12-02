import 'dotenv/config';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const toMB = (bytes) => (bytes / 1024 / 1024).toFixed(2) + ' MB';
const u = await cloudinary.api.usage();

console.log('📦 Plan:', u.plan);
console.log('🗂️  Storage:', toMB(u.storage.usage));
console.log('📤 Bandwidth:', toMB(u.bandwidth.usage));
console.log('🔄 Transformations:', u.transformations.usage);
console.log('🖼️  Files:', u.resources);
console.log('💳 Credits:', u.credits.usage, '/', u.credits.limit);