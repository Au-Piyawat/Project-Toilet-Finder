import { colors } from '../theme';

export const OTHER_ISSUE = 'อื่น ๆ';

export const REPORT_ISSUES = [
  { label: 'กระดาษชำระหมด', icon: 'document-text-outline' },
  { label: 'สายชำระเสีย', icon: 'water-outline' },
  { label: 'ที่แขวนของชำรุด', icon: 'hammer-outline' },
  { label: 'สบู่ล้างมือหมด', icon: 'flask-outline' },
  { label: 'ถังขยะเต็ม', icon: 'trash-outline' },
  { label: 'กระจกแตก / สกปรก', icon: 'eye-outline' },
  { label: 'น้ำไม่ไหล', icon: 'rainy-outline' },
  { label: 'พื้นเปียก', icon: 'warning-outline' },
  { label: 'กลิ่นไม่พึงประสงค์', icon: 'leaf-outline' },
  { label: 'ไฟไม่ติด', icon: 'bulb-outline' },
  { label: 'พัดลมระบายอากาศไม่ทำงาน', icon: 'cloud-outline' },
  { label: 'ประตูห้องน้ำชำรุด', icon: 'lock-closed-outline' },
  { label: 'น้ำรั่ว', icon: 'water-outline' },
  { label: 'มีแมลง / ยุง / แมลงสาบ', icon: 'bug-outline' },
  { label: OTHER_ISSUE, icon: 'help-circle-outline' },
];

// ตรงกับสถานะใน backend: open | in_progress | closed
export const REPORT_STATUS = {
  open: { label: 'ใหม่', color: colors.primary, icon: 'alert-outline' },
  in_progress: { label: 'กำลังดำเนินการ', color: colors.pending, icon: 'time-outline' },
  closed: { label: 'เสร็จสิ้น', color: colors.success, icon: 'checkmark-circle-outline' },
};

export const VIEWED_REPORT_STATUS = {
  label: 'ดูแล้ว',
  color: colors.success,
  icon: 'checkmark-circle-outline',
};
