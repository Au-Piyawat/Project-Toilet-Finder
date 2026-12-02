import mongoose from 'mongoose';

const buildingSchema = new mongoose.Schema(
  {
    building_name: { type: String, required: true, trim: true },
    floor: { type: Number, default: 0 },
    faculty_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true, index: true },
    createdBy: String,
    updatedBy: String,
  },
  { timestamps: true }
);

export default mongoose.model('Building', buildingSchema);