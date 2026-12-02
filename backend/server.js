import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import api from './routes/index.js';
import Toilet from './models/Toilet.js';
import { computeStatus, nowInBangkok } from './utils/toiletStatus.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use((req, _res, next) => { req.body ??= {}; next(); }); // กัน body ว่าง ให้ Joi ฟ้องว่าข้อมูลไม่ครบแทนการพัง
app.set('json spaces', 2);

// health
app.get('/', (_req, res) => res.json({ ok: true }));

// API routes
app.use('/api', api);

// 404 JSON
app.use((req, res) => res.status(404).json({ error: 'Not found', path: req.path }));

// error handler
app.use((err, _req, res, _next) => {
  if (err.code === 11000) return res.status(409).json({ error: 'Duplicate value' });
  if (['ValidationError', 'CastError', 'MulterError'].includes(err.name)) {
    return res.status(400).json({ error: err.message });
  }
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal error' });
});

// ✅================= AUTO UPDATE STATUS ===================
async function updateToiletStatus() {
  try {
    const now = nowInBangkok();
    const toilets = await Toilet.find(
      {},
      'toilet_name open_time close_time days status manualStatus'
    ).lean();

    const ops = [];
    for (const t of toilets) {
      const newStatus = computeStatus(t, now);
      if (t.status !== newStatus) {
        ops.push({
          updateOne: {
            filter: { _id: t._id },
            update: { status: newStatus, statusUpdatedAt: new Date() },
          },
        });
        console.log(`🕒 ${t.toilet_name} → ${newStatus}`);
      }
    }
    if (ops.length) await Toilet.bulkWrite(ops);
  } catch (err) {
    console.error('⚠️ Auto-update error:', err.message);
  }
}
// ✅=========================================================

const port = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
    updateToiletStatus();
    setInterval(updateToiletStatus, 60000); // ตรวจทุก 1 นาที
  })
  .catch((err) => {
    console.error('❌ Cannot connect to MongoDB:', err.message);
    process.exit(1);
  });