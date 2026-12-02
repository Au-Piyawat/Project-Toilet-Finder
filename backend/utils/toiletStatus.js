const TIME_ZONE = 'Asia/Bangkok';

// เวลาและวันปัจจุบันของไทย เช่น { hhmm: '13:05', day: 'Mon' }
export function nowInBangkok(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type) => parts.find((p) => p.type === type)?.value;
  return { hhmm: `${get('hour')}:${get('minute')}`, day: get('weekday') };
}

export function isToiletOpen(openTime, closeTime, hhmm) {
  if (!openTime || !closeTime) return true;
  if (openTime <= closeTime) return hhmm >= openTime && hhmm <= closeTime;
  return hhmm >= openTime || hhmm <= closeTime; // เปิดข้ามเที่ยงคืน เช่น 22:00-06:00
}

// ไม่ได้กำหนดวัน = เปิดทุกวัน
export function isOpenOnDay(days, day) {
  if (!Array.isArray(days) || days.length === 0) return true;
  return days.includes(day);
}

// ดู manualStatus ก่อน ถ้าเป็น auto ค่อยดูตามวันและเวลาทำการ
export function computeStatus(toilet, now = nowInBangkok()) {
  if (toilet.manualStatus === 'closed') return 'closed';
  if (toilet.manualStatus === 'open') return 'open';
  const open =
    isOpenOnDay(toilet.days, now.day) &&
    isToiletOpen(toilet.open_time, toilet.close_time, now.hhmm);
  return open ? 'open' : 'closed';
}
