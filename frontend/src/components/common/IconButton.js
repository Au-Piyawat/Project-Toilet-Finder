import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../../theme';

const TONES = {
  default: { background: colors.chip, icon: colors.textSecondary },
  primary: { background: colors.primarySoft, icon: colors.primary },
  danger: { background: colors.dangerSoft, icon: colors.danger },
};

// ปุ่มไอคอนสี่เหลี่ยมมุมมนเล็กๆ (แก้ไข / ลบ / เพิ่ม)
export default function IconButton({ icon, onPress, tone = 'default', accessibilityLabel, style }) {
  const theme = TONES[tone] || TONES.default;

  return (
    <TouchableOpacity
      onPress={onPress}
      hitSlop={4}
      accessibilityLabel={accessibilityLabel}
      style={[styles.button, { backgroundColor: theme.background }, style]}
    >
      <Ionicons name={icon} size={18} color={theme.icon} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
});
