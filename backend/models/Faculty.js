import mongoose from 'mongoose';

const facultySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    normalizedName: { type: String, required: true, unique: true },
    createdBy: String,
    updatedBy: String,
  },
  { timestamps: true }
);

export default mongoose.model('Faculty', facultySchema);