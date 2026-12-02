import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadow } from '../../theme';

// ปุ่มกลมขาว เช่น ปุ่มย้อนกลับ ปุ่มบนแผนที่
export default function CircleButton({
  icon,
  onPress,
  color = colors.text,
  floating = false,
  accessibilityLabel,
  style,
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      hitSlop={6}
      accessibilityLabel={accessibilityLabel}
      style={[styles.button, floating && shadow, style]}
    >
      <Ionicons name={icon} size={22} color={color} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
