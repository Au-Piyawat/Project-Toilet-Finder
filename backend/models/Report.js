import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    toilet_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Toilet', required: true, index: true },
    toilet_name: { type: String, default: null },
    message: { type: String, default: '' },
    status: { type: String, enum: ['open', 'in_progress', 'closed'], default: 'open' },
  },
  { timestamps: true }
);

export default mongoose.model('Report', reportSchema);