import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StatusBadge from './StatusBadge';
import commonStyles from '../../theme/commonStyles';
import { colors, fontSize, radius, spacing } from '../../theme';
import {
  formatDays,
  formatOpeningHours,
  getToiletTypeIcon,
  getToiletTypeLabel,
  TYPES_WITH_URINALS,
} from '../../constants/toilet';
import { toCoordinate } from '../../utils/distance';

// กล่องตัวเลข เช่น "3 ห้องน้ำ"
function StatTile({ icon, value, label }) {
  return (
    <View style={styles.statTile}>
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// แถวรายละเอียดมีไอคอนนำหน้า
function DetailRow({ icon, label, value }) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}>
        <Ionicons name={icon} size={18} color={colors.textSecondary} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
}

// รายละเอียดห้องน้ำ ใช้ร่วมกันทั้งหน้า admin และ user
// ปุ่มด้านล่างแต่ละหน้าส่งมาเองผ่าน children
export default function ToiletInfoCard({ toilet, showCoordinates = false, children }) {
  const amenities = Array.isArray(toilet.amenities) ? toilet.amenities : [];
  const coordinate = toCoordinate(toilet);
  const hasUrinals = TYPES_WITH_URINALS.includes(toilet.toilet_type);

  return (
    <View>
      {toilet.image_url ? (
        <Image source={{ uri: toilet.image_url }} style={styles.hero} />
      ) : (
        <View style={[styles.hero, styles.heroEmpty]}>
          <Ionicons name="image-outline" size={40} color={colors.textMuted} />
          <Text style={styles.heroEmptyText}>ยังไม่มีรูปภาพ</Text>
        </View>
      )}

      <View style={commonStyles.card}>
        <View style={styles.header}>
          <View style={styles.flex}>
            <Text style={styles.name}>{toilet.toilet_name}</Text>
            <View style={[commonStyles.row, styles.typeRow]}>
              <Ionicons name={getToiletTypeIcon(toilet.toilet_type)} size={15} color={colors.textMuted} />
              <Text style={styles.typeText}>{getToiletTypeLabel(toilet.toilet_type)}</Text>
            </View>
          </View>
          <StatusBadge status={toilet.status} />
        </View>

        <View style={styles.stats}>
          <StatTile icon="grid-outline" value={toilet.restrooms ?? 0} label="ห้องน้ำ" />
          {hasUrinals ? <StatTile icon="man-outline" value={toilet.urinals ?? 0} label="โถปัสสาวะ" /> : null}
          <StatTile icon="water-outline" value={toilet.sinks ?? 0} label="อ่างล้างมือ" />
        </View>

        <DetailRow
          icon="time-outline"
          label="เวลาเปิด-ปิด"
          value={formatOpeningHours(toilet.open_time, toilet.close_time)}
        />
        <DetailRow icon="calendar-outline" label="วันทำการ" value={formatDays(toilet.days)} />
        {toilet.prayer_room ? <DetailRow icon="moon-outline" label="ห้องละหมาด" value="มี" /> : null}
        {toilet.description ? (
          <DetailRow icon="information-circle-outline" label="หมายเหตุ" value={toilet.description} />
        ) : null}
        {showCoordinates && coordinate ? (
          <DetailRow
            icon="location-outline"
            label="พิกัด"
            value={`${coordinate.latitude.toFixed(6)}, ${coordinate.longitude.toFixed(6)}`}
          />
        ) : null}

        <Text style={commonStyles.label}>สิ่งอำนวยความสะดวก</Text>
        {amenities.length > 0 ? (
          <View style={styles.amenities}>
            {amenities.map((item) => (
              <View key={item} style={styles.amenity}>
                <Ionicons name="checkmark-circle" size={15} color={colors.success} />
                <Text style={styles.amenityText}>{item}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.muted}>ไม่มีข้อมูล</Text>
        )}

        {children ? <View style={styles.actions}>{children}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  hero: {
    width: '100%',
    height: 220,
    borderRadius: radius.lg,
    marginBottom: spacing.lg,
  },
  heroEmpty: {
    backgroundColor: colors.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEmptyText: {
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  name: {
    fontSize: fontSize.xl + 2,
    fontWeight: '800',
    color: colors.text,
    marginRight: spacing.sm,
  },
  typeRow: {
    marginTop: spacing.xs,
  },
  typeText: {
    color: colors.textMuted,
    fontSize: fontSize.sm + 1,
    marginLeft: spacing.xs,
  },
  stats: {
    flexDirection: 'row',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    marginHorizontal: -spacing.xs,
  },
  statTile: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    marginHorizontal: spacing.xs,
  },
  statValue: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.text,
    marginTop: spacing.xs,
  },
  statLabel: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  detailIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.chip,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  detailLabel: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  detailValue: {
    fontSize: fontSize.md,
    color: colors.text,
    fontWeight: '600',
    marginTop: 1,
  },
  amenities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  amenity: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.successSoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  amenityText: {
    color: colors.successText,
    fontSize: fontSize.sm,
    fontWeight: '600',
    marginLeft: spacing.xs,
  },
  muted: {
    color: colors.textMuted,
  },
  actions: {
    flexDirection: 'row',
    marginTop: spacing.xl,
    marginHorizontal: -spacing.xs,
  },
});
