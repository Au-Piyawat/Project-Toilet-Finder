// ข้อมูลห้องน้ำที่ใช้ร่วมกันทุกหน้า แก้ที่นี่ที่เดียว (กันพิมพ์ไม่ตรงกันระหว่างหน้า)

export const TOILET_TYPES = [
  { value: 'male', label: 'ชาย', fullLabel: 'ห้องน้ำชาย', icon: 'man' },
  { value: 'female', label: 'หญิง', fullLabel: 'ห้องน้ำหญิง', icon: 'woman' },
  { value: 'unisex', label: 'รวม', fullLabel: 'ห้องน้ำรวม (ชาย/หญิง)', icon: 'people' },
  { value: 'accessible', label: 'ผู้พิการ', fullLabel: 'ห้องน้ำผู้พิการ', icon: 'accessibility' },
];

export function getToiletTypeIcon(type) {
  return TOILET_TYPES.find((t) => t.value === type)?.icon || 'help-circle';
}

// ประเภทที่มีโถปัสสาวะ
export const TYPES_WITH_URINALS = ['male', 'unisex'];

export const AMENITIES = [
  'กระดาษชำระ',
  'สายชำระ',
  'ที่แขวนของ',
  'สบู่ล้างมือ',
  'ถังขยะ',
  'กระจก',
  'ฝักบัว',
];

// value ต้องตรงกับ backend (Mon-Sun)
export const DAYS = [
  { value: 'Mon', label: 'จ.' },
  { value: 'Tue', label: 'อ.' },
  { value: 'Wed', label: 'พ.' },
  { value: 'Thu', label: 'พฤ.' },
  { value: 'Fri', label: 'ศ.' },
  { value: 'Sat', label: 'ส.' },
  { value: 'Sun', label: 'อา.' },
];

export const MANUAL_STATUS_OPTIONS = [
  { value: 'auto', label: 'ตามเวลาทำการ' },
  { value: 'open', label: 'เปิดตลอด' },
  { value: 'closed', label: 'ปิดชั่วคราว' },
];

export function getToiletTypeLabel(type, { full = true } = {}) {
  const found = TOILET_TYPES.find((t) => t.value === type);
  if (!found) return 'ไม่ระบุประเภท';
  return full ? found.fullLabel : found.label;
}

export function formatDays(days) {
  if (!Array.isArray(days) || days.length === 0 || days.length === DAYS.length) {
    return 'ทุกวัน';
  }
  return DAYS.filter((d) => days.includes(d.value))
    .map((d) => d.label)
    .join(' ');
}

export function isOpen24Hours(openTime, closeTime) {
  return openTime === '00:00' && (closeTime === '24:00' || closeTime === '23:59');
}

export function formatOpeningHours(openTime, closeTime) {
  if (isOpen24Hours(openTime, closeTime)) return 'เปิด 24 ชั่วโมง';
  return `${openTime || '-'} - ${closeTime || '-'}`;
}
