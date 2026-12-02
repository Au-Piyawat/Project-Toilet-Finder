import mongoose from 'mongoose';

const toiletSchema = new mongoose.Schema(
  {
    building_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Building', required: true, index: true },
    toilet_name: { type: String, required: true, trim: true },
    toilet_type: { type: String, default: 'unisex' },

    status: { type: String, enum: ['open', 'closed', 'maintenance'], default: 'open' },
    manualStatus: { type: String, enum: ['auto', 'open', 'closed'], default: 'auto' },
    statusUpdatedAt: Date,

    restrooms: { type: Number, default: 0 },
    male_rooms: { type: Number, default: 0 },
    female_rooms: { type: Number, default: 0 },
    disabled_rooms: { type: Number, default: 0 },
    sinks: { type: Number, default: 0 },
    urinals: { type: Number, default: 0 },
    prayer_room: { type: Boolean, default: false },

    open_time: { type: String, default: '00:00' },
    close_time: { type: String, default: '24:00' },
    days: { type: Array, default: [] },
    description: { type: String, default: '' },
    amenities: { type: Array, default: [] },

    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    image_url: { type: String, default: '' },

    createdBy: String,
    updatedBy: String,
  },
  // strict: false = เก็บ field อื่นที่ frontend ส่งมาด้วย (เหมือน Firestore) กันข้อมูลหาย
  { timestamps: true, strict: false }
);

export default mongoose.model('Toilet', toiletSchema);