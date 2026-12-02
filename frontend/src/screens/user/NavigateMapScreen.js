import React, { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CircleButton from '../../components/common/CircleButton';
import EmptyState from '../../components/common/EmptyState';
import LoadingView from '../../components/common/LoadingView';
import StatusBadge from '../../components/toilet/StatusBadge';
import { ARRIVAL_DISTANCE_METERS, CLOSE_ZOOM } from '../../constants/map';
import { getToiletTypeIcon, getToiletTypeLabel } from '../../constants/toilet';
import { formatDistance, getDistanceKm, toCoordinate } from '../../utils/distance';
import commonStyles from '../../theme/commonStyles';
import { colors, fontSize, radius, shadow, spacing } from '../../theme';

const WALKING_METERS_PER_MINUTE = 80;

// นำทางไปห้องน้ำ: ติดตามตำแหน่งแบบเรียลไทม์ แสดงเส้นตรงและระยะทาง
export default function NavigateMapScreen({ route, navigation }) {
  const { toilet } = route.params;
  const toiletLocation = toCoordinate(toilet);
  const insets = useSafeAreaInsets();

  const [userLocation, setUserLocation] = useState(null);
  const [distanceKm, setDistanceKm] = useState(null);
  const [loading, setLoading] = useState(true);

  const mapRef = useRef(null);
  const watcherRef = useRef(null); // ใช้ ref เพื่อหยุด GPS ได้จริงตอนออกจากหน้า
  const arrivedRef = useRef(false); // กัน alert "ถึงแล้ว" เด้งซ้ำ
  const centeredRef = useRef(false); // เลื่อนกล้องไปหาผู้ใช้แค่ครั้งแรก

  useEffect(() => {
    if (!toiletLocation) {
      setLoading(false);
      return undefined;
    }

    let cancelled = false;

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('ต้องการสิทธิ์ตำแหน่ง', 'กรุณาอนุญาตให้เข้าถึงตำแหน่งที่ตั้ง');
          return;
        }

        const subscription = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.Highest, timeInterval: 3000, distanceInterval: 1 },
          (position) => {
            const current = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            };
            setUserLocation(current);

            if (!centeredRef.current && mapRef.current) {
              centeredRef.current = true;
              mapRef.current.animateToRegion({ ...current, ...CLOSE_ZOOM }, 500);
            }

            const km = getDistanceKm(
              current.latitude,
              current.longitude,
              toiletLocation.latitude,
              toiletLocation.longitude
            );
            setDistanceKm(km);

            if (km * 1000 <= ARRIVAL_DISTANCE_METERS && !arrivedRef.current) {
              arrivedRef.current = true;
              watcherRef.current?.remove();
              Alert.alert('🚻 ถึงที่หมายแล้ว', 'คุณถึงห้องน้ำเรียบร้อย', [
                { text: 'ตกลง', onPress: () => navigation.popToTop() },
              ]);
            }
          }
        );

        // ถ้าออกจากหน้าไปก่อนที่ GPS จะเริ่มทำงาน ให้หยุดทันที
        if (cancelled) subscription.remove();
        else watcherRef.current = subscription;
      } catch {
        Alert.alert('เกิดข้อผิดพลาด', 'ไม่สามารถโหลดตำแหน่งได้');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      watcherRef.current?.remove();
    };
  }, []);

  const backButton = (
    <CircleButton
      icon="chevron-back"
      floating
      onPress={() => navigation.goBack()}
      accessibilityLabel="ย้อนกลับ"
      style={[styles.floating, styles.left, { top: insets.top + spacing.md }]}
    />
  );

  if (!toiletLocation) {
    return (
      <View style={commonStyles.screen}>
        {backButton}
        <View style={commonStyles.center}>
          <EmptyState icon="location-outline" title="ห้องน้ำนี้ยังไม่มีข้อมูลตำแหน่ง" />
        </View>
      </View>
    );
  }

  if (loading) return <LoadingView message="กำลังโหลดแผนที่..." />;

  const walkingMinutes =
    distanceKm != null ? Math.max(1, Math.round((distanceKm * 1000) / WALKING_METERS_PER_MINUTE)) : null;

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={{ ...(userLocation || toiletLocation), ...CLOSE_ZOOM }}
        showsUserLocation
        showsMyLocationButton={false}
      >
        <Marker coordinate={toiletLocation} title={toilet.toilet_name} pinColor={colors.primary} />
        {userLocation ? (
          <Polyline
            coordinates={[userLocation, toiletLocation]}
            strokeColor={colors.primary}
            strokeWidth={4}
            lineDashPattern={[8, 6]}
          />
        ) : null}
      </MapView>

      {backButton}
      <CircleButton
        icon="locate"
        color={colors.primary}
        floating
        onPress={() => {
          if (userLocation) mapRef.current?.animateToRegion({ ...userLocation, ...CLOSE_ZOOM }, 500);
        }}
        accessibilityLabel="ไปที่ตำแหน่งของฉัน"
        style={[styles.floating, styles.right, { top: insets.top + spacing.md }]}
      />

      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xl }]}>
        <View style={styles.handle} />
        <View style={commonStyles.row}>
          <View style={styles.typeIcon}>
            <Ionicons name={getToiletTypeIcon(toilet.toilet_type)} size={22} color={colors.primary} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.name} numberOfLines={1}>
              {toilet.toilet_name}
            </Text>
            <Text style={styles.type}>{getToiletTypeLabel(toilet.toilet_type)}</Text>
          </View>
          <StatusBadge status={toilet.status} small />
        </View>

        <View style={styles.metrics}>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>ระยะทาง</Text>
            <Text style={styles.metricValue}>
              {distanceKm != null ? formatDistance(distanceKm) : 'กำลังหาตำแหน่ง...'}
            </Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>เดินประมาณ</Text>
            <Text style={styles.metricValue}>{walkingMinutes != null ? `${walkingMinutes} นาที` : '-'}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  floating: {
    position: 'absolute',
    zIndex: 10,
  },
  left: {
    left: spacing.lg,
  },
  right: {
    right: spacing.lg,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    ...shadow,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: spacing.lg,
  },
  typeIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  name: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.text,
  },
  type: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    marginTop: 2,
  },
  metrics: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  metric: {
    flex: 1,
    alignItems: 'center',
  },
  metricDivider: {
    width: 1,
    backgroundColor: colors.border,
  },
  metricLabel: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  metricValue: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.text,
    marginTop: 2,
  },
});
