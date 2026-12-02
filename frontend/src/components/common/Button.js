import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, radius, spacing } from '../../theme';

// สีของปุ่มแต่ละแบบ: พื้นหลัง / ตัวอักษร
const VARIANTS = {
  primary: { background: colors.primary, text: colors.white },
  secondary: { background: colors.primarySoft, text: colors.primary },
  success: { background: colors.successSoft, text: colors.successText },
  warning: { background: colors.warningSoft, text: colors.warningText },
  danger: { background: colors.dangerSoft, text: colors.dangerText },
  outline: { background: colors.surface, text: colors.text, border: colors.border },
};

// ปุ่มหลักของแอป
// variant: primary | secondary | success | warning | danger | outline
// size: md | sm
export default function Button({
  title,
  onPress,
  icon,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  style,
}) {
  const theme = VARIANTS[variant] || VARIANTS.primary;
  const isDisabled = disabled || loading;
  const isSmall = size === 'sm';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      style={[
        styles.button,
        isSmall && styles.small,
        { backgroundColor: theme.background },
        theme.border && { borderWidth: 1, borderColor: theme.border },
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={theme.text} />
      ) : (
        <>
          {icon ? (
            <Ionicons name={icon} size={isSmall ? 18 : 20} color={theme.text} style={styles.icon} />
          ) : null}
          <Text style={[styles.text, isSmall && styles.textSmall, { color: theme.text }]}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
  },
  small: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
  },
  disabled: {
    opacity: 0.5,
  },
  icon: {
    marginRight: spacing.sm,
  },
  text: {
    fontSize: fontSize.md + 1,
    fontWeight: '700',
  },
  textSmall: {
    fontSize: fontSize.md - 1,
  },
});
