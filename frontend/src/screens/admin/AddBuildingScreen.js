import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import AppHeader from '../../components/common/AppHeader';
import Button from '../../components/common/Button';
import FormSection from '../../components/common/FormSection';
import TextField from '../../components/common/TextField';
import { buildingsApi } from '../../api';
import commonStyles from '../../theme/commonStyles';

export default function AddBuildingScreen({ route, navigation }) {
  const { facultyId, facultyName = 'คณะ' } = route.params || {};
  const [name, setName] = useState('');
  const [floor, setFloor] = useState('1');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!facultyId) {
      Alert.alert('ไม่พบคณะ', 'กรุณากลับไปเลือกคณะก่อน', [
        { text: 'ตกลง', onPress: () => navigation.goBack() },
      ]);
    }
  }, [facultyId, navigation]);

  const handleSave = async () => {
    const buildingName = name.trim();
    const floorNumber = Number(floor || 0);

    if (!buildingName) {
      Alert.alert('กรุณากรอกชื่ออาคาร');
      return;
    }
    if (!Number.isInteger(floorNumber) || floorNumber < 0) {
      Alert.alert('จำนวนชั้นไม่ถูกต้อง');
      return;
    }

    try {
      setSaving(true);
      await buildingsApi.create({
        building_name: buildingName,
        floor: floorNumber,
        faculty_id: facultyId,
      });
      Alert.alert('สำเร็จ', `เพิ่มอาคาร "${buildingName}" แล้ว`, [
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
      <AppHeader subtitle={facultyName} title="เพิ่มอาคาร" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={commonStyles.scrollContent} keyboardShouldPersistTaps="handled">
        <FormSection icon="business-outline" title="ข้อมูลอาคาร">
          <TextField label="ชื่ออาคาร" placeholder="เช่น BSC" value={name} onChangeText={setName} />
          <TextField
            label="จำนวนชั้น"
            keyboardType="number-pad"
            value={floor}
            onChangeText={setFloor}
          />
        </FormSection>
        <Button
          title="บันทึกอาคาร"
          icon="checkmark"
          loading={saving}
          disabled={!facultyId}
          onPress={handleSave}
        />
      </ScrollView>
    </View>
  );
}
