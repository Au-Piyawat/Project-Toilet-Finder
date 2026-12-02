import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useFocusEffect } from '@react-navigation/native';
import AppHeader from '../../components/common/AppHeader';
import ChipGroup from '../../components/common/ChipGroup';
import EmptyState from '../../components/common/EmptyState';
import ListCard from '../../components/common/ListCard';
import LoadingView from '../../components/common/LoadingView';
import { toiletsApi } from '../../api';
import { useSession } from '../../hooks/useSession';
import { ROUTES } from '../../navigation/routes';
import {
  AMENITIES,
  getToiletTypeIcon,
  getToiletTypeLabel,
  TOILET_TYPES,
} from '../../constants/toilet';
import { DEFAULT_RADIUS_KM, RADIUS_OPTIONS } from '../../constants/map';
import { formatDistance, getDistanceKm, toCoordinate } from '../../utils/distance';
import commonStyles from '../../theme/commonStyles';
import { colors, fontSize, radius, shadow, spacing } from '../../theme';

// หน้าหลักของผู้ใช้: ค้นหาห้องน้ำที่เปิดอยู่ใกล้ตัว
export default function NearbyToiletsScreen({ navigation }) {
  const { username } = useSession();

  const [toilets, setToilets] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [locationDenied, setLocationDenied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState('');
  const [filterVisible, setFilterVisible] = useState(false);
  const [selectedType, setSelectedType] = useState(null);
  const [selectedAmenity, setSelectedAmenity] = useState(null);
  const [radiusKm, setRadiusKm] = useState(DEFAULT_RADIUS_KM);

  const activeFilterCount = (selectedType ? 1 : 0) + (selectedAmenity ? 1 : 0);

  const loadToilets = useCallback(async () => {
    try {
      setToilets(await toiletsApi.listAll());
    } catch (e) {
      Alert.alert('โหลดข้อมูลไม่สำเร็จ', e.message);
    }
  }, []);

  // โหลดรายการห้องน้ำใหม่ทุกครั้งที่กลับมาหน้านี้ (สถานะเปิด-ปิดอาจเปลี่ยน)
  useFocusEffect(
    useCallback(() => {
      loadToilets().finally(() => setLoading(false));
    }, [loadToilets])
  );

  // ติดตามตำแหน่งตลอดเวลาที่อยู่หน้านี้ (อัปเดตเมื่อเดินไปเกิน 20 เมตร) และหยุดเมื่อออกจากหน้า
  // แยกจากการโหลดห้องน้ำ: ถ้าผู้ใช้ไม่อนุญาตก็ยังเห็นรายการห้องน้ำได้
  useFocusEffect(
    useCallback(() => {
      let subscription = null;
      let cancelled = false;

      (async () => {
        try {
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status !== 'granted') {
            if (!cancelled) setLocationDenied(true);
            return;
          }
          const watcher = await Location.watchPositionAsync(
            { accuracy: Location.Accuracy.Balanced, distanceInterval: 20 },
            (position) =>
              setUserLocation({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
              })
          );
          if (cancelled) {
            watcher.remove();
          } else {
            subscription = watcher;
            setLocationDenied(false);
          }
        } catch {
          if (!cancelled) setLocationDenied(true);
        }
      })();

      return () => {
        cancelled = true;
        subscription?.remove();
      };
    }, [])
  );

  const refresh = async () => {
    setRefreshing(true);
    await loadToilets();
    setRefreshing(false);
  };

  const visibleToilets = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    let list = toilets
      .filter((t) => t.status === 'open')
      .filter((t) => !keyword || t.toilet_name?.toLowerCase().includes(keyword))
      .filter((t) => !selectedType || t.toilet_type === selectedType)
      .filter((t) => !selectedAmenity || t.amenities?.includes(selectedAmenity))
      .map((t) => {
        const coordinate = toCoordinate(t);
        const distanceKm =
          userLocation && coordinate
            ? getDistanceKm(
                userLocation.latitude,
                userLocation.longitude,
                coordinate.latitude,
                coordinate.longitude
              )
            : null;
        return { ...t, distanceKm };
      });

    if (userLocation) {
      if (radiusKm != null) {
        list = list.filter((t) => t.distanceKm != null && t.distanceKm <= radiusKm);
      }
      list.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
    } else {
      list.sort((a, b) => a.toilet_name.localeCompare(b.toilet_name, 'th'));
    }
    return list;
  }, [toilets, userLocation, search, selectedType, selectedAmenity, radiusKm]);

  const radiusLabel = RADIUS_OPTIONS.find((o) => o.value === radiusKm)?.label;

  const renderItem = ({ item }) => (
    <ListCard
      icon={getToiletTypeIcon(item.toilet_type)}
      title={item.toilet_name}
      subtitle={getToiletTypeLabel(item.toilet_type)}
      onPress={() => navigation.navigate(ROUTES.USER_TOILET_DETAIL, { toiletId: item.id })}
      right={
        <View style={styles.distanceBox}>
          {item.distanceKm != null ? (
            <Text style={styles.distance}>{formatDistance(item.distanceKm)}</Text>
          ) : null}
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </View>
      }
    />
  );

  const listHeader = (
    <View>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color={colors.textMuted} />
        <TextInput
          placeholder="ค้นหาชื่อห้องน้ำ..."
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
        />
        <TouchableOpacity
          style={[styles.filterButton, filterVisible && styles.filterButtonActive]}
          onPress={() => setFilterVisible((v) => !v)}
          accessibilityLabel="ตัวกรอง"
        >
          <Ionicons
            name="options-outline"
            size={20}
            color={filterVisible ? colors.white : colors.primary}
          />
          {activeFilterCount > 0 ? (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
            </View>
          ) : null}
        </TouchableOpacity>
      </View>

      {filterVisible ? (
        <View style={[commonStyles.card, styles.filterPanel]}>
          <Text style={styles.filterLabel}>ประเภท</Text>
          <ChipGroup
            options={TOILET_TYPES}
            value={selectedType}
            onChange={setSelectedType}
            allowDeselect
          />
          <Text style={styles.filterLabel}>สิ่งอำนวยความสะดวก</Text>
          <ChipGroup
            options={AMENITIES}
            value={selectedAmenity}
            onChange={setSelectedAmenity}
            allowDeselect
          />
        </View>
      ) : null}

      {userLocation ? (
        <View style={styles.radiusRow}>
          <ChipGroup options={RADIUS_OPTIONS} value={radiusKm} onChange={setRadiusKm} scroll />
        </View>
      ) : null}

      {locationDenied ? (
        <View style={styles.notice}>
          <Ionicons name="location-outline" size={18} color={colors.warningText} />
          <Text style={styles.noticeText}>
            ไม่ได้รับสิทธิ์เข้าถึงตำแหน่ง จึงแสดงห้องน้ำทั้งหมดเรียงตามชื่อ
          </Text>
        </View>
      ) : null}

      <Text style={styles.resultText}>
        {userLocation && radiusKm != null
          ? `พบ ${visibleToilets.length} แห่ง ในรัศมี ${radiusLabel}`
          : `พบ ${visibleToilets.length} แห่ง`}
      </Text>
    </View>
  );

  return (
    <View style={commonStyles.screen}>
      <AppHeader subtitle={`สวัสดี, ${username || ''} 👋`} title="ห้องน้ำใกล้คุณ" />

      {loading ? (
        <LoadingView message="กำลังค้นหาห้องน้ำ..." />
      ) : (
        <FlatList
          data={visibleToilets}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListHeaderComponent={listHeader}
          contentContainerStyle={[commonStyles.scrollContent, styles.list]}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
          ListEmptyComponent={
            <EmptyState
              icon="search-outline"
              title="ไม่พบห้องน้ำ"
              message={
                userLocation && radiusKm != null
                  ? 'ลองขยายรัศมีค้นหา หรือเปลี่ยนตัวกรอง'
                  : 'ลองเปลี่ยนคำค้นหา หรือตัวกรอง'
              }
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingTop: 4,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingLeft: spacing.md + 2,
    paddingRight: 6,
    height: 54,
    borderWidth: 1,
    borderColor: colors.borderLight,
    ...shadow,
  },
  searchInput: {
    flex: 1,
    fontSize: fontSize.md,
    color: colors.text,
    marginLeft: spacing.sm,
  },
  filterButton: {
    width: 42,
    height: 42,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  filterBadgeText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '700',
  },
  filterPanel: {
    marginTop: spacing.md,
    marginBottom: 0,
  },
  filterLabel: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  radiusRow: {
    marginTop: spacing.lg,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.warningSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.lg,
  },
  noticeText: {
    flex: 1,
    color: colors.warningText,
    fontSize: fontSize.sm,
    marginLeft: spacing.sm,
  },
  resultText: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    fontWeight: '600',
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  distanceBox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  distance: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.primary,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    overflow: 'hidden',
    marginRight: spacing.xs,
  },
});
