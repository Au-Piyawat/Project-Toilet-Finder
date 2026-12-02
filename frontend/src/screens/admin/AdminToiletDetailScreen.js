import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AppHeader from '../../components/common/AppHeader';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import LoadingView from '../../components/common/LoadingView';
import ToiletInfoCard from '../../components/toilet/ToiletInfoCard';
import { toiletsApi } from '../../api';
import { ROUTES } from '../../navigation/routes';
import commonStyles from '../../theme/commonStyles';
import { spacing } from '../../theme';

export default function AdminToiletDetailScreen({ route, navigation }) {
  const { toiletId } = route.params;
  const [toilet, setToilet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadToilet = useCallback(async () => {
    try {
      setToilet(await toiletsApi.get(toiletId));
    } catch (e) {
      Alert.alert('โหลดข้อมูลไม่สำเร็จ', e.message);
    } finally {
      setLoading(false);
    }
  }, [toiletId]);

  // โหลดใหม่ทุกครั้งที่กลับมาหน้านี้ (เช่น หลังแก้ไข)
  useFocusEffect(
    useCallback(() => {
      loadToilet();
    }, [loadToilet])
  );

  const isOpen = toilet?.status === 'open';

  // ปิด = ปิดชั่วคราว (manualStatus: closed) / เปิด = กลับไปเปิดตามเวลาทำการ (manualStatus: auto)
  const toggleStatus = () => {
    const nextManualStatus = isOpen ? 'closed' : 'auto';
    const message = isOpen
      ? `ต้องการปิด "${toilet.toilet_name}" ชั่วคราวหรือไม่?`
      : `ต้องการเปิด "${toilet.toilet_name}" ตามเวลาทำการหรือไม่?`;

    Alert.alert('ยืนยัน', message, [
      { text: 'ยกเลิก', style: 'cancel' },
      {
        text: 'ยืนยัน',
        onPress: async () => {
          try {
            setSaving(true);
            await toiletsApi.setManualStatus(toiletId, nextManualStatus);
            const updated = await toiletsApi.get(toiletId);
            setToilet(updated);
            if (nextManualStatus === 'auto' && updated.status !== 'open') {
              Alert.alert('ยังปิดอยู่', 'ขณะนี้อยู่นอกเวลาทำการ ระบบจะเปิดให้อัตโนมัติเมื่อถึงเวลา');
            }
          } catch (e) {
            Alert.alert('ผิดพลาด', e.message);
          } finally {
            setSaving(false);
          }
        },
      },
    ]);
  };

  const confirmDelete = () => {
    Alert.alert('ยืนยัน', `ต้องการลบ "${toilet.toilet_name}" หรือไม่?`, [
      { text: 'ยกเลิก', style: 'cancel' },
      {
        text: 'ลบ',
        style: 'destructive',
        onPress: async () => {
          try {
            setSaving(true);
            await toiletsApi.remove(toiletId);
            navigation.goBack();
          } catch (e) {
            Alert.alert('ลบไม่สำเร็จ', e.message);
            setSaving(false);
          }
        },
      },
    ]);
  };

  const renderBody = () => {
    if (loading) return <LoadingView message="กำลังโหลดข้อมูล..." />;
    if (!toilet) return <EmptyState icon="alert-circle-outline" title="ไม่พบข้อมูลห้องน้ำ" />;

    return (
      <ScrollView contentContainerStyle={commonStyles.scrollContent} showsVerticalScrollIndicator={false}>
        <ToiletInfoCard toilet={toilet} showCoordinates>
          <Button
            title="แก้ไข"
            icon="pencil"
            variant="secondary"
            size="sm"
            disabled={saving}
            style={styles.action}
            onPress={() => navigation.navigate(ROUTES.TOILET_FORM, { toiletId })}
          />
          <Button
            title={isOpen ? 'ปิด' : 'เปิด'}
            icon={isOpen ? 'lock-closed-outline' : 'lock-open-outline'}
            variant={isOpen ? 'warning' : 'success'}
            size="sm"
            disabled={saving}
            style={styles.action}
            onPress={toggleStatus}
          />
          <Button
            title="ลบ"
            icon="trash-outline"
            variant="danger"
            size="sm"
            disabled={saving}
            style={styles.action}
            onPress={confirmDelete}
          />
        </ToiletInfoCard>
      </ScrollView>
    );
  };

  return (
    <View style={commonStyles.screen}>
      <AppHeader subtitle="รายละเอียด" title={toilet?.toilet_name || 'ห้องน้ำ'} onBack={() => navigation.goBack()} />
      {renderBody()}
    </View>
  );
}

const styles = StyleSheet.create({
  action: {
    flex: 1,
    marginHorizontal: spacing.xs,
  },
});
