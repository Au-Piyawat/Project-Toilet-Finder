// ระยะทางระหว่าง 2 พิกัด (กม.) ด้วยสูตร Haversine
export function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistance(km) {
  if (km == null || Number.isNaN(km)) return '-';
  const meters = km * 1000;
  if (meters < 10) return 'น้อยกว่า 10 ม.'; // GPS มือถือคลาดเคลื่อนได้ราว 5-10 เมตร
  return meters < 1000 ? `${Math.round(meters)} เมตร` : `${km.toFixed(2)} กม.`;
}

// แปลงพิกัดของห้องน้ำเป็น { latitude, longitude } ถ้าไม่มีพิกัดคืนค่า null
export function toCoordinate(item) {
  const latitude = parseFloat(item?.latitude);
  const longitude = parseFloat(item?.longitude);
  if (Number.isNaN(latitude) || Number.isNaN(longitude)) return null;
  return { latitude, longitude };
}
