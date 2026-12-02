import { useEffect, useState } from 'react';
import { getSession, ROLES } from '../utils/session';

// อ่านข้อมูลผู้ใช้ที่ล็อกอินอยู่ (ชื่อ, role) ไว้ใช้ในหน้าจอ
export function useSession() {
  const [session, setSession] = useState({ loading: true });

  useEffect(() => {
    let active = true;
    getSession().then((data) => {
      if (active) setSession({ ...data, loading: false });
    });
    return () => {
      active = false;
    };
  }, []);

  return {
    ...session,
    isAdmin: session.role === ROLES.ADMIN,
    isGuest: session.role === ROLES.GUEST,
  };
}
