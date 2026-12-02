import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, spacing } from '../../theme';

const STATUS_STYLE = {
  open: { label: 'เปิดอยู่', color: colors.successText, dot: colors.success, background: colors.successSoft },
  closed: { label: 'ปิดอยู่', color: colors.dangerText, dot: colors.danger, background: colors.dangerSoft },
  maintenance: { label: 'ปิดปรับปรุง', color: colors.warningText, dot: colors.warning, background: colors.warningSoft },
};

// ป้ายสถานะแบบเม็ดยา มีจุดสีด้านหน้า
export default function StatusBadge({ status, small = false }) {
  const style = STATUS_STYLE[status] || STATUS_STYLE.closed;

  return (
    <View style={[styles.badge, small && styles.small, { backgroundColor: style.background }]}>
      <View style={[styles.dot, { backgroundColor: style.dot }]} />
      <Text style={[styles.text, small && styles.textSmall, { color: style.color }]}>
        {style.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  small: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 6,
  },
  text: {
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  textSmall: {
    fontSize: fontSize.xs,
  },
});
