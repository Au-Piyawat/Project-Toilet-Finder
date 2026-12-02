import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true },
    normalizedUsername: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: true } // สร้าง createdAt / updatedAt ให้อัตโนมัติ
);

export default mongoose.model('User', userSchema);