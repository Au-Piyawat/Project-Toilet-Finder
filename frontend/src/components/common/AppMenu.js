import React from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { ROUTES } from '../../navigation/routes';
import { clearSession } from '../../utils/session';
import { colors, fontSize, radius, shadow, spacing } from '../../theme';

// เมนูที่เปิดจากวงกลมชื่อผู้ใช้ใน AppHeader
// รายการเมนูเปลี่ยนตาม role และการออกจากระบบจะลบ token ออกจากเครื่องเสมอ
// anchor = { top, right } ตำแหน่งบนจอที่จะวางเมนู (AppHeader วัดจากวงกลมชื่อผู้ใช้ให้)
export default function AppMenu({ visible, onClose, anchor, username, isAdmin, isGuest }) {
  const navigation = useNavigation();

  const goTo = (route) => {
    onClose();
    navigation.navigate(route);
  };

  const logout = async () => {
    onClose();
    await clearSession();
    navigation.reset({ index: 0, routes: [{ name: ROUTES.HOME }] });
  };

  const items = isAdmin
    ? [
        { label: 'จัดการคณะ / อาคาร', icon: 'school-outline', onPress: () => goTo(ROUTES.FACULTY_LIST) },
        { label: 'แดชบอร์ด', icon: 'stats-chart-outline', onPress: () => goTo(ROUTES.DASHBOARD) },
        { label: 'รายการแจ้งปัญหา', icon: 'alert-circle-outline', onPress: () => goTo(ROUTES.REPORT_LIST) },
      ]
    : [];

  const roleLabel = isAdmin ? 'ผู้ดูแลระบบ' : isGuest ? 'ผู้เยี่ยมชม' : 'ผู้ใช้งาน';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={[styles.menu, { top: anchor?.top ?? 0, right: anchor?.right ?? spacing.xl }]}>
          <View style={styles.profile}>
            <Text style={styles.name} numberOfLines={1}>
              {username || '-'}
            </Text>
            <Text style={styles.role}>{roleLabel}</Text>
          </View>

          {items.map((item) => (
            <TouchableOpacity key={item.label} style={styles.item} onPress={item.onPress}>
              <Ionicons name={item.icon} size={20} color={colors.textSecondary} />
              <Text style={styles.itemText}>{item.label}</Text>
            </TouchableOpacity>
          ))}

                    {items.length > 0 ? <View style={styles.divider} /> : null}

          <TouchableOpacity style={styles.item} onPress={logout}>
            <Ionicons name="log-out-outline" size={20} color={colors.danger} />
            <Text style={[styles.itemText, { color: colors.danger }]}>
              {isGuest ? 'กลับหน้าแรก' : 'ออกจากระบบ'}
            </Text>
          </TouchableOpacity>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
  },
  menu: {
    position: 'absolute',
    width: 250,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: spacing.sm,
    ...shadow,
  },
  profile: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    marginBottom: spacing.xs,
  },
  name: {
    fontSize: fontSize.md + 1,
    fontWeight: '700',
    color: colors.text,
  },
  role: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    marginTop: 2,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  itemText: {
    fontSize: fontSize.md,
    color: colors.text,
    marginLeft: spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: spacing.xs,
  },
});
