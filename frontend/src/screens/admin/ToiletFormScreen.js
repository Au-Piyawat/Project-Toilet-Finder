import React, { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import AppHeader from '../../components/common/AppHeader';
import LoadingView from '../../components/common/LoadingView';
import ToiletForm from '../../components/toilet/ToiletForm';
import { toiletsApi } from '../../api';
import commonStyles from '../../theme/commonStyles';

// หน้าเดียวใช้ทั้ง "เพิ่มห้องน้ำ" (ส่ง buildingId) และ "แก้ไขห้องน้ำ" (ส่ง toiletId)
export default function ToiletFormScreen({ route, navigation }) {
  const { buildingId, buildingName, toiletId } = route.params || {};
  const isEdit = Boolean(toiletId);

  const [toilet, setToilet] = useState(isEdit ? null : {});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit) {
      toiletsApi
        .get(toiletId)
        .then(setToilet)
        .catch((e) => {
          Alert.alert('โหลดข้อมูลไม่สำเร็จ', e.message);
          navigation.goBack();
        });
    } else if (!buildingId) {
      Alert.alert('ข้อมูลไม่ครบ', 'ไม่พบอาคารที่จะเพิ่มห้องน้ำ', [
        { text: 'ตกลง', onPress: () => navigation.goBack() },
      ]);
    }
  }, [isEdit, toiletId, buildingId, navigation]);

  const handleSubmit = async (values, newImage) => {
    try {
      setSaving(true);

      // อัปโหลดรูปใหม่ก่อน (ถ้ามี) แล้วค่อยบันทึกข้อมูลพร้อม URL รูป
      const imageUrl = newImage ? await toiletsApi.uploadImage(newImage) : values.image_url;
      const payload = { ...values, image_url: imageUrl || '' };

      if (isEdit) {
        await toiletsApi.update(toiletId, payload);
      } else {
        await toiletsApi.create({ ...payload, building_id: buildingId });
      }

      Alert.alert('สำเร็จ', isEdit ? 'อัปเดตข้อมูลเรียบร้อย' : 'เพิ่มห้องน้ำเรียบร้อย', [
        { text: 'ตกลง', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('บันทึกไม่สำเร็จ', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={commonStyles.screen}>
      <AppHeader
        subtitle={isEdit ? toilet?.toilet_name : buildingName}
        title={isEdit ? 'แก้ไขห้องน้ำ' : 'เพิ่มห้องน้ำ'}
        onBack={() => navigation.goBack()}
      />

      {toilet ? (
        <ToiletForm
          initialValues={toilet}
          submitLabel={isEdit ? 'บันทึกการแก้ไข' : 'เพิ่มห้องน้ำ'}
          submitting={saving}
          onSubmit={handleSubmit}
        />
      ) : (
        <LoadingView message="กำลังโหลดข้อมูล..." />
      )}
    </View>
  );
}
