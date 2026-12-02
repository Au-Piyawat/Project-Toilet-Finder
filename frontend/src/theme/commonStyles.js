import { StyleSheet } from 'react-native';
import { colors, fontSize, radius, shadow, spacing } from './index';

// style ที่ใช้ซ้ำหลายหน้า (ใช้ร่วมกันทั้งฝั่ง admin และ user)
const commonStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.xl,
    paddingBottom: 120, // เผื่อพื้นที่ปุ่มลอยด้านล่าง
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg + 2,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
    ...shadow,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.text,
  },
  sectionCaption: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    marginTop: 2,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mutedText: {
    color: colors.textMuted,
    textAlign: 'center',
    padding: spacing.lg,
  },
});

export default commonStyles;
