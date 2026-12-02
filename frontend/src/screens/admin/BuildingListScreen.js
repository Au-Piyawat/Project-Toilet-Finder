import React, { useCallback, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import AppHeader from '../../components/common/AppHeader';
import EmptyState from '../../components/common/EmptyState';
import Fab from '../../components/common/Fab';
import IconButton from '../../components/common/IconButton';
import InlineEditInput from '../../components/common/InlineEditInput';
import ListCard from '../../components/common/ListCard';
import LoadingView from '../../components/common/LoadingView';
import StatusBadge from '../../components/toilet/StatusBadge';
import { buildingsApi, toiletsApi } from '../../api';
import { ROUTES } from '../../navigation/routes';
import { getToiletTypeIcon, getToiletTypeLabel } from '../../constants/toilet';
import commonStyles from '../../theme/commonStyles';
import { colors, fontSize, radius, spacing } from '../../theme';

function groupByBuilding(toilets) {
  const grouped = {};
  toilets.forEach((toilet) => {
    if (!grouped[toilet.building_id]) grouped[toilet.building_id] = [];
    grouped[toilet.building_id].push(toilet);
  });
  return grouped;
}

// รายชื่ออาคารของคณะ + ห้องน้ำในแต่ละอาคาร (แตะการ์ดอาคารเพื่อกาง/พับ)
export default function BuildingListScreen({ route, navigation }) {
  const { facultyId, facultyName = 'คณะ' } = route.params || {};

  const [buildings, setBuildings] = useState([]);
  const [toiletsByBuilding, setToiletsByBuilding] = useState({});
  const [expanded, setExpanded] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const isFirstLoad = useRef(true);

  // โหลดอาคารและห้องน้ำทั้งหมดพร้อมกันครั้งเดียว แทนการยิง API ทีละอาคาร
  const loadData = useCallback(async () => {
    try {
      const [buildingList, toilets] = await Promise.all([
        buildingsApi.list(facultyId),
        toiletsApi.listAll(),
      ]);
      setBuildings(buildingList);
      setToiletsByBuilding(groupByBuilding(toilets));

      if (isFirstLoad.current && buildingList.length > 0) {
        setExpanded({ [buildingList[0].id]: true });
      }
      isFirstLoad.current = false;
    } catch (e) {
      Alert.alert('โหลดข้อมูลไม่สำเร็จ', e.message);
    } finally {
      setLoading(false);
    }
  }, [facultyId]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const refresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const toggleExpand = (id) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const renameBuilding = async (building, name) => {
    setEditingId(null);
    if (!name || name === building.building_name) return;
    try {
      await buildingsApi.update(building.id, { building_name: name });
      setBuildings((prev) =>
        prev.map((b) => (b.id === building.id ? { ...b, building_name: name } : b))
      );
    } catch (e) {
      Alert.alert('บันทึกไม่สำเร็จ', e.message);
    }
  };

  const confirmDelete = (label, onConfirm) => {
    Alert.alert('ยืนยันการลบ', `คุณต้องการลบ "${label}" ใช่หรือไม่?`, [
      { text: 'ยกเลิก', style: 'cancel' },
      {
        text: 'ลบ',
        style: 'destructive',
        onPress: async () => {
          try {
            await onConfirm();
            loadData();
          } catch (e) {
            Alert.alert('ลบไม่สำเร็จ', e.message);
          }
        },
      },
    ]);
  };

  const renderToilets = (buildingId) => {
    const toilets = toiletsByBuilding[buildingId] || [];

    if (toilets.length === 0) {
      return <Text style={styles.emptyToilets}>ยังไม่มีห้องน้ำ กดปุ่ม ＋ เพื่อเพิ่ม</Text>;
    }

    return toilets.map((toilet) => (
      <TouchableOpacity
        key={toilet.id}
        style={styles.toiletRow}
        onPress={() => navigation.navigate(ROUTES.ADMIN_TOILET_DETAIL, { toiletId: toilet.id })}
      >
        <View style={styles.toiletIcon}>
          <Ionicons name={getToiletTypeIcon(toilet.toilet_type)} size={16} color={colors.textSecondary} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.toiletName} numberOfLines={1}>
            {toilet.toilet_name}
          </Text>
          <Text style={styles.toiletMeta}>{getToiletTypeLabel(toilet.toilet_type)}</Text>
        </View>
        <StatusBadge status={toilet.status} small />
        <IconButton
          icon="trash-outline"
          tone="danger"
          onPress={() => confirmDelete(toilet.toilet_name, () => toiletsApi.remove(toilet.id))}
          accessibilityLabel={`ลบห้องน้ำ ${toilet.toilet_name}`}
        />
      </TouchableOpacity>
    ));
  };

  const renderItem = ({ item }) => {
    const isEditing = editingId === item.id;
    const isExpanded = Boolean(expanded[item.id]);
    const toiletCount = (toiletsByBuilding[item.id] || []).length;

    return (
      <ListCard
        icon="business-outline"
        title={
          isEditing ? (
            <InlineEditInput
              initialValue={item.building_name}
              onDone={(name) => renameBuilding(item, name)}
            />
          ) : (
            item.building_name
          )
        }
        subtitle={isEditing ? null : `${item.floor ?? 0} ชั้น · ${toiletCount} ห้องน้ำ`}
        onPress={isEditing ? undefined : () => toggleExpand(item.id)}
        right={
          isEditing ? null : (
            <Ionicons
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={colors.textMuted}
            />
          )
        }
      >
        {isExpanded && !isEditing ? (
          <View style={styles.expanded}>
            {renderToilets(item.id)}

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.addToilet}
                onPress={() =>
                  navigation.navigate(ROUTES.TOILET_FORM, {
                    buildingId: item.id,
                    buildingName: item.building_name,
                  })
                }
              >
                <Ionicons name="add" size={18} color={colors.primary} />
                <Text style={styles.addToiletText}>เพิ่มห้องน้ำ</Text>
              </TouchableOpacity>
              <IconButton
                icon="pencil"
                onPress={() => setEditingId(item.id)}
                accessibilityLabel={`แก้ชื่ออาคาร ${item.building_name}`}
              />
              <IconButton
                icon="trash-outline"
                tone="danger"
                onPress={() => confirmDelete(item.building_name, () => buildingsApi.remove(item.id))}
                accessibilityLabel={`ลบอาคาร ${item.building_name}`}
              />
            </View>
          </View>
        ) : null}
      </ListCard>
    );
  };

  return (
    <View style={commonStyles.screen}>
      <AppHeader subtitle={facultyName} title="รายชื่ออาคาร" onBack={() => navigation.goBack()} />

      {loading ? (
        <LoadingView />
      ) : (
        <FlatList
          data={buildings}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={[commonStyles.scrollContent, styles.list]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
          ListEmptyComponent={
            <EmptyState
              icon="business-outline"
              title="ยังไม่มีอาคาร"
              message="กดปุ่ม เพิ่มอาคาร ด้านล่างเพื่อเริ่มต้น"
            />
          }
        />
      )}

      <Fab
        label="เพิ่มอาคาร"
        onPress={() => navigation.navigate(ROUTES.ADD_BUILDING, { facultyId, facultyName })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  list: {
    paddingTop: 4,
  },
  expanded: {
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    paddingHorizontal: spacing.lg - 2,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  toiletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  toiletIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.chip,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  toiletName: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.text,
  },
  toiletMeta: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  emptyToilets: {
    color: colors.textMuted,
    paddingVertical: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  addToilet: {
    flex: 1,
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
  },
  addToiletText: {
    color: colors.primary,
    fontWeight: '700',
    marginLeft: spacing.xs,
  },
});
