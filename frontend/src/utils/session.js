import AsyncStorage from '@react-native-async-storage/async-storage';

const SESSION_KEYS = ['token', 'uid', 'username', 'role'];

export const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
  GUEST: 'guest',
};

export async function saveSession({ token, uid, username, role }) {
  await AsyncStorage.multiSet([
    ['token', token],
    ['uid', uid],
    ['username', username],
    ['role', role || ROLES.USER],
  ]);
}

// เข้าแบบ Guest: ล้าง token ของคนก่อนหน้าออกก่อนเสมอ
export async function startGuestSession() {
  await clearSession();
  await AsyncStorage.multiSet([
    ['username', 'Guest'],
    ['role', ROLES.GUEST],
  ]);
}

export async function clearSession() {
  await AsyncStorage.multiRemove(SESSION_KEYS);
}

export async function getSession() {
  const pairs = await AsyncStorage.multiGet(SESSION_KEYS);
  return Object.fromEntries(pairs);
}

export function getToken() {
  return AsyncStorage.getItem('token');
}
