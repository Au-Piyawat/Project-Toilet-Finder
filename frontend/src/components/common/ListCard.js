import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, radius, shadow, spacing } from '../../theme';

// การ์ดรายการหนึ่งแถว: ไอคอน + ชื่อ + คำอธิบาย + ส่วนขวา (ปุ่ม หรือ ลูกศร)
// ใช้กับรายการคณะ อาคาร ห้องน้ำ
export default function ListCard({
  icon,
  iconColor = colors.primary,
  iconBackground = colors.primarySoft,
  title,
  subtitle,
  onPress,
  right,
  children,
  style,
}) {
  const Container = onPress ? TouchableOpacity : View;

  return (
    <View style={[styles.card, style]}>
      <Container style={styles.row} onPress={onPress} activeOpacity={0.7}>
        {icon ? (
          <View style={[styles.iconBox, { backgroundColor: iconBackground }]}>
            <Ionicons name={icon} size={22} color={iconColor} />
          </View>
        ) : null}

        <View style={styles.text}>
          {typeof title === 'string' ? (
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
          ) : (
            title
          )}
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        {right !== undefined ? (
          right
        ) : onPress ? (
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        ) : null}
      </Container>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.md,
    ...shadow,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg - 2,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  text: {
    flex: 1,
    marginRight: spacing.sm,
  },
  title: {
    fontSize: fontSize.md + 1,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    marginTop: 2,
  },
});
