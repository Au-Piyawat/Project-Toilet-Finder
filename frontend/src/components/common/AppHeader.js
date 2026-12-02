import React, { useRef, useState } from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppMenu from './AppMenu';
import CircleButton from './CircleButton';
import { useSession } from '../../hooks/useSession';
import { colors, fontSize, spacing } from '../../theme';

// แถบหัวของทุกหน้า (หลังล็อกอิน)
// - ส่ง onBack เมื่อเป็นหน้าย่อย จะมีปุ่มย้อนกลับด้านซ้าย
// - วงกลมตัวอักษรด้านขวา = ปุ่มเปิดเมนู
export default function AppHeader({ title, subtitle, onBack }) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const session = useSession();
  const avatarRef = useRef(null);
  const [menuAnchor, setMenuAnchor] = useState(null);

  const initial = (session.username || '?').charAt(0).toUpperCase();
  const isRoot = !onBack;

  // วัดตำแหน่งจริงของวงกลมบนจอ แล้วเปิดเมนูไว้ใต้วงกลมพอดี (ไม่ต้องเดาความสูงแถบสถานะ)
  const openMenu = () => {
    avatarRef.current?.measureInWindow((x, y, width, height) => {
      setMenuAnchor({ top: y + height + spacing.sm, right: screenWidth - (x + width) });
    });
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        {onBack ? (
          <CircleButton
            icon="chevron-back"
            onPress={onBack}
            accessibilityLabel="ย้อนกลับ"
            style={styles.back}
          />
        ) : null}

        <View style={styles.titleBox}>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
          <Text style={[styles.title, isRoot && styles.titleLarge]} numberOfLines={1}>
            {title}
          </Text>
        </View>

        <TouchableOpacity
          ref={avatarRef}
          style={styles.avatar}
          onPress={openMenu}
          accessibilityLabel="เปิดเมนู"
        >
          <Text style={styles.avatarText}>{initial}</Text>
        </TouchableOpacity>
      </View>

      <AppMenu
        visible={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchor={menuAnchor}
        username={session.username}
        isAdmin={session.isAdmin}
        isGuest={session.isGuest}
      />
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
  },
  back: {
    marginRight: spacing.md,
  },
  titleBox: {
    flex: 1,
    marginRight: spacing.md,
  },
  subtitle: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    fontWeight: '500',
  },
  title: {
    fontSize: fontSize.lg + 1,
    fontWeight: '700',
    color: colors.text,
  },
  titleLarge: {
    fontSize: fontSize.xxl,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
  },
  avatarText: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.primary,
  },
});
