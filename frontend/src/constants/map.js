// ตำแหน่งเริ่มต้นของแผนที่ (มหาวิทยาลัย)
export const DEFAULT_REGION = {
  latitude: 7.0085,
  longitude: 100.4982,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

export const CLOSE_ZOOM = { latitudeDelta: 0.0025, longitudeDelta: 0.0025 };

// ตัวเลือกรัศมีค้นหาห้องน้ำใกล้ฉัน (km) null = แสดงทั้งหมด
export const RADIUS_OPTIONS = [
  { value: 0.5, label: '500 ม.' },
  { value: 1, label: '1 กม.' },
  { value: 5, label: '5 กม.' },
  { value: null, label: 'ทั้งหมด' },
];

export const DEFAULT_RADIUS_KM = 0.5;

// ระยะที่ถือว่าเดินถึงห้องน้ำแล้ว
export const ARRIVAL_DISTANCE_METERS = 10;
