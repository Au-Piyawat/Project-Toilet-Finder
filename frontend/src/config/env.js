import Constants from 'expo-constants';
import { Platform } from 'react-native';

const BACKEND_PORT = 5000;

function getApiBase() {
  // 1) กำหนดเองผ่านไฟล์ .env ของ frontend (Expo อ่านได้เฉพาะตัวแปรที่ขึ้นต้นด้วย EXPO_PUBLIC_)
  if (process.env.EXPO_PUBLIC_API_BASE) {
    return process.env.EXPO_PUBLIC_API_BASE;
  }

  // 2) ใช้ IP เดียวกับคอมที่รัน Expo (มือถือจริง + Expo Go)
  const hostUri =
    Constants.expoConfig?.hostUri || Constants.manifest2?.extra?.expoGo?.debuggerHost;
  const host = hostUri?.split(':')[0];
  if (host) {
    return `http://${host}:${BACKEND_PORT}`;
  }

  // 3) Emulator / Simulator
  return Platform.OS === 'android'
    ? `http://10.0.2.2:${BACKEND_PORT}`
    : `http://localhost:${BACKEND_PORT}`;
}

export const API_BASE = getApiBase();
