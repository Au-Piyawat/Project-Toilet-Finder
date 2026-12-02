import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fontSize, radius, shadowStrong, spacing } from '../../theme';

// ปุ่มลอยมุมขวาล่าง (Floating Action Button) สำหรับเพิ่มรายการ
export default function Fab({ label, icon = 'add', onPress }) {
  const insets = useSafeAreaInsets();

  return (
    <TouchableOpacity
      style={[styles.fab, { bottom: insets.bottom + spacing.xl }]}
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityLabel={label}
    >
      <Ionicons name={icon} size={24} color={colors.white} />
      {label ? <Text style={styles.label}>{label}</Text> : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: spacing.xl,
    minHeight: 56,
    minWidth: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    ...shadowStrong,
  },
  label: {
    color: colors.white,
    fontSize: fontSize.md,
    fontWeight: '700',
    marginLeft: spacing.sm,
  },
});
