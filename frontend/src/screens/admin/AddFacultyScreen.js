import React, { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import AppHeader from '../../components/common/AppHeader';
import Button from '../../components/common/Button';
import FormSection from '../../components/common/FormSection';
import TextField from '../../components/common/TextField';
import { facultiesApi } from '../../api';
import { ROUTES } from '../../navigation/routes';
import commonStyles from '../../theme/commonStyles';

export default function AddFacultyScreen({ navigation }) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const facultyName = name.trim();
    if (!facultyName) {
      Alert.alert('กรุณากรอกชื่อคณะ');
      return;
    }

    try {
      setSaving(true);
      const faculty = await facultiesApi.create(facultyName);
      const params = { facultyId: faculty.id, facultyName: faculty.name };

      // ไปหน้ารายชื่ออาคารของคณะใหม่ แล้วเปิดฟอร์มเพิ่มอาคารต่อทันที
      navigation.replace(ROUTES.BUILDING_LIST, params);
      navigation.navigate(ROUTES.ADD_BUILDING, params);
    } catch (e) {
      Alert.alert('บันทึกไม่สำเร็จ', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={commonStyles.screen}>
      <AppHeader title="เพิ่มคณะ" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={commonStyles.scrollContent} keyboardShouldPersistTaps="handled">
        <FormSection icon="school-outline" title="ข้อมูลคณะ">
          <TextField
            label="ชื่อคณะ"
            placeholder="เช่น คณะวิทยาศาสตร์"
            value={name}
            onChangeText={setName}
          />
        </FormSection>
        <Button title="บันทึกคณะ" icon="checkmark" loading={saving} onPress={handleSave} />
      </ScrollView>
    </View>
  );
}
