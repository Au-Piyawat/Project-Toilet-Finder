import React, { useCallback, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AppHeader from '../../components/common/AppHeader';
import EmptyState from '../../components/common/EmptyState';
import Fab from '../../components/common/Fab';
import IconButton from '../../components/common/IconButton';
import InlineEditInput from '../../components/common/InlineEditInput';
import ListCard from '../../components/common/ListCard';
import LoadingView from '../../components/common/LoadingView';
import { buildingsApi, facultiesApi } from '../../api';
import { ROUTES } from '../../navigation/routes';
import commonStyles from '../../theme/commonStyles';

// หน้าหลักของ admin: รายชื่อคณะ
export default function FacultyListScreen({ navigation }) {
  const [faculties, setFaculties] = useState([]);
  const [buildingCount, setBuildingCount] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [facultyList, buildings] = await Promise.all([
        facultiesApi.list(),
        buildingsApi.list(),
      ]);
      const counts = {};
      buildings.forEach((b) => {
        counts[b.faculty_id] = (counts[b.faculty_id] || 0) + 1;
      });
      setFaculties(facultyList);
      setBuildingCount(counts);
    } catch (e) {
      Alert.alert('โหลดข้อมูลไม่สำเร็จ', e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // โหลดใหม่ทุกครั้งที่กลับมาหน้านี้ (เช่น หลังเพิ่มคณะ)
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

  const rename = async (faculty, name) => {
    setEditingId(null);
    if (!name || name === faculty.name) return;
    try {
      await facultiesApi.rename(faculty.id, name);
      setFaculties((prev) => prev.map((f) => (f.id === faculty.id ? { ...f, name } : f)));
    } catch (e) {
      Alert.alert('บันทึกไม่สำเร็จ', e.message);
    }
  };

  const confirmDelete = (faculty) => {
    Alert.alert('ยืนยันการลบ', `คุณต้องการลบคณะ "${faculty.name}" ใช่หรือไม่?`, [
      { text: 'ยกเลิก', style: 'cancel' },
      {
        text: 'ลบ',
        style: 'destructive',
        onPress: async () => {
          try {
            await facultiesApi.remove(faculty.id);
            setFaculties((prev) => prev.filter((f) => f.id !== faculty.id));
          } catch (e) {
            Alert.alert('ลบไม่สำเร็จ', e.message);
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }) => {
    const isEditing = editingId === item.id;
    const count = buildingCount[item.id] || 0;

    return (
      <ListCard
        icon="school-outline"
        title={
          isEditing ? (
            <InlineEditInput initialValue={item.name} onDone={(name) => rename(item, name)} />
          ) : (
            item.name
          )
        }
        subtitle={isEditing ? null : `${count} อาคาร`}
        onPress={
          isEditing
            ? undefined
            : () =>
                navigation.navigate(ROUTES.BUILDING_LIST, {
                  facultyId: item.id,
                  facultyName: item.name,
                })
        }
        right={
          isEditing ? null : (
            <View style={commonStyles.row}>
              <IconButton
                icon="pencil"
                onPress={() => setEditingId(item.id)}
                accessibilityLabel={`แก้ชื่อคณะ ${item.name}`}
              />
              <IconButton
                icon="trash-outline"
                tone="danger"
                onPress={() => confirmDelete(item)}
                accessibilityLabel={`ลบคณะ ${item.name}`}
              />
            </View>
          )
        }
      />
    );
  };

  return (
    <View style={commonStyles.screen}>
      <AppHeader subtitle="ผู้ดูแลระบบ" title="จัดการคณะ" />

      {loading ? (
        <LoadingView />
      ) : (
        <FlatList
          data={faculties}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={[commonStyles.scrollContent, styles.list]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
          ListEmptyComponent={
            <EmptyState
              icon="school-outline"
              title="ยังไม่มีคณะ"
              message="กดปุ่ม เพิ่มคณะ ด้านล่างเพื่อเริ่มต้น"
            />
          }
        />
      )}

      <Fab label="เพิ่มคณะ" onPress={() => navigation.navigate(ROUTES.ADD_FACULTY)} />
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingTop: 4,
  },
});
