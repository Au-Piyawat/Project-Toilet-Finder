import mongoose from 'mongoose';

// ให้ทุก model ส่ง `id` ออกไปแทน `_id` (เหมือน Firestore) เพื่อให้ frontend ใช้ต่อได้ไม่ต้องแก้
mongoose.plugin((schema) => {
  schema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret) => {
      ret.id = ret._id.toString();
      delete ret._id;
      return ret;
    },
  });
});

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is not set in .env');
  await mongoose.connect(uri);
  console.log('✅ MongoDB connected');
}

export default mongoose;