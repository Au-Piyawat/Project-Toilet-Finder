import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import Button from '../common/Button';
import ChipGroup from '../common/ChipGroup';
import FormSection from '../common/FormSection';
import TextField from '../common/TextField';
import ImagePickerField from './ImagePickerField';
import LocationPicker from './LocationPicker';
import commonStyles from '../../theme/commonStyles';
import { colors, fontSize, spacing } from '../../theme';
import {
  AMENITIES,
  DAYS,
  isOpen24Hours,
  MANUAL_STATUS_OPTIONS,
  TOILET_TYPES,
  TYPES_WITH_URINALS,
} from '../../constants/toilet';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const EMPTY_TOILET = {
  toilet_name: '',
  toilet_type: 'male',
  restrooms: 0,
  urinals: 0,
  sinks: 0,
  open_time: '00:00',
  close_time: '24:00',
  days: DAYS.map((d) => d.value),
  amenities: [],
  manualStatus: 'auto',
  description: '',
  prayer_room: false,
  latitude: null,
  longitude: null,
  image_url: '',
};

// แปลงข้อมูลจาก backend เป็นค่าในฟอร์ม (ช่องตัวเลขเก็บเป็นข้อความเพื่อให้พิมพ์ได้)
function toFormState(toilet) {
  const t = { ...EMPTY_TOILET, ...toilet };
  return {
    toilet_name: t.toilet_name,
    toilet_type: t.toilet_type,
    restrooms: String(t.restrooms ?? 0),
    urinals: String(t.urinals ?? 0),
    sinks: String(t.sinks ?? 0),
    open_time: t.open_time,
    close_time: t.close_time,
    days: Array.isArray(t.days) ? t.days : [],
    amenities: Array.isArray(t.amenities) ? t.amenities : [],
    manualStatus: t.manualStatus || 'auto',
    description: t.description || '',
    prayer_room: Boolean(t.prayer_room),
    latitude: t.latitude != null ? String(t.latitude) : '',
    longitude: t.longitude != null ? String(t.longitude) : '',
    image_url: t.image_url || '',
  };
}

const toCount = (text) => Math.max(0, parseInt(text, 10) || 0);

const toNumberOrNull = (text) => {
  const value = parseFloat(String(text ?? '').trim());
  return Number.isNaN(value) ? null : value;
};

function SwitchRow({ label, value, onValueChange }) {
  return (
    <View style={styles.switchRow}>
      <Text style={styles.switchLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ true: colors.primary, false: colors.border }}
        thumbColor={colors.white}
      />
    </View>
  );
}

// ฟอร์มห้องน้ำ ใช้ทั้งตอน "เพิ่ม" และ "แก้ไข"
// onSubmit(values, newImageAsset) — newImageAsset เป็น null ถ้าไม่ได้เลือกรูปใหม่
export default function ToiletForm({ initialValues, submitLabel, submitting, onSubmit }) {
  const [form, setForm] = useState(() => toFormState(initialValues));
  const [is24h, setIs24h] = useState(() => isOpen24Hours(form.open_time, form.close_time));
  const [newImage, setNewImage] = useState(null);

  const setField = (field) => (value) => setForm((prev) => ({ ...prev, [field]: value }));
  const hasUrinals = TYPES_WITH_URINALS.includes(form.toilet_type);

  const handleSubmit = () => {
    const toiletName = form.toilet_name.trim();
    if (!toiletName) {
      Alert.alert('ข้อมูลไม่ครบ', 'กรุณาใส่ชื่อห้องน้ำ');
      return;
    }

    const openTime = is24h ? '00:00' : form.open_time.trim();
    const closeTime = is24h ? '24:00' : form.close_time.trim();
    if (!TIME_PATTERN.test(openTime) || !(TIME_PATTERN.test(closeTime) || closeTime === '24:00')) {
      Alert.alert('เวลาไม่ถูกต้อง', 'กรุณากรอกเวลาแบบ 08:00 หรือ 17:30');
      return;
    }

    const latitude = toNumberOrNull(form.latitude);
    const longitude = toNumberOrNull(form.longitude);
    if ((latitude === null) !== (longitude === null)) {
      Alert.alert('พิกัดไม่ครบ', 'กรุณากรอกทั้ง Latitude และ Longitude หรือเว้นว่างทั้งคู่');
      return;
    }

    onSubmit(
      {
        toilet_name: toiletName,
        toilet_type: form.toilet_type,
        restrooms: toCount(form.restrooms),
        urinals: hasUrinals ? toCount(form.urinals) : 0,
        sinks: toCount(form.sinks),
        open_time: openTime,
        close_time: closeTime,
        days: form.days,
        amenities: form.amenities,
        manualStatus: form.manualStatus,
        description: form.description.trim(),
        prayer_room: form.prayer_room,
        latitude,
        longitude,
        image_url: form.image_url,
      },
      newImage
    );
  };

  return (
    <ScrollView
      contentContainerStyle={commonStyles.scrollContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <FormSection icon="information-circle-outline" title="ข้อมูลทั่วไป">
        <View style={styles.imageSpacing}>
          <ImagePickerField imageUri={newImage?.uri || form.image_url} onPick={setNewImage} />
        </View>
        <TextField
          label="ชื่อห้องน้ำ"
          value={form.toilet_name}
          onChangeText={setField('toilet_name')}
          placeholder="เช่น ห้องน้ำชั้น 1 ฝั่งลิฟต์"
        />
        <Text style={commonStyles.label}>ประเภท</Text>
        <ChipGroup
          options={TOILET_TYPES}
          value={form.toilet_type}
          onChange={setField('toilet_type')}
        />
      </FormSection>

      <FormSection icon="grid-outline" title="จำนวน">
        <View style={styles.row}>
          <TextField
            label="ห้องน้ำ"
            containerStyle={styles.cell}
            keyboardType="number-pad"
            value={form.restrooms}
            onChangeText={setField('restrooms')}
          />
          {hasUrinals ? (
            <TextField
              label="โถปัสสาวะ"
              containerStyle={styles.cell}
              keyboardType="number-pad"
              value={form.urinals}
              onChangeText={setField('urinals')}
            />
          ) : null}
          <TextField
            label="อ่างล้างมือ"
            containerStyle={styles.cell}
            keyboardType="number-pad"
            value={form.sinks}
            onChangeText={setField('sinks')}
          />
        </View>
      </FormSection>

      <FormSection icon="time-outline" title="เวลาทำการ">
        <Text style={commonStyles.label}>วันทำการ</Text>
        <ChipGroup options={DAYS} value={form.days} onChange={setField('days')} multiple />

        <SwitchRow label="เปิด 24 ชั่วโมง" value={is24h} onValueChange={setIs24h} />
        {!is24h ? (
          <View style={styles.row}>
            <TextField
              label="เวลาเปิด"
              containerStyle={styles.cell}
              value={form.open_time}
              onChangeText={setField('open_time')}
              placeholder="08:00"
            />
            <TextField
              label="เวลาปิด"
              containerStyle={styles.cell}
              value={form.close_time}
              onChangeText={setField('close_time')}
              placeholder="17:00"
            />
          </View>
        ) : null}

        <Text style={commonStyles.label}>สถานะ</Text>
        <ChipGroup
          options={MANUAL_STATUS_OPTIONS}
          value={form.manualStatus}
          onChange={setField('manualStatus')}
        />
      </FormSection>

      <FormSection icon="sparkles-outline" title="สิ่งอำนวยความสะดวก">
        <View style={styles.chipSpacing}>
          <ChipGroup
            options={AMENITIES}
            value={form.amenities}
            onChange={setField('amenities')}
            multiple
          />
        </View>
        <SwitchRow label="มีห้องละหมาด" value={form.prayer_room} onValueChange={setField('prayer_room')} />
        <TextField
          label="หมายเหตุ"
          value={form.description}
          onChangeText={setField('description')}
          placeholder="เช่น อยู่ข้างลิฟต์ฝั่งซ้าย"
          multiline
        />
      </FormSection>

      <FormSection icon="location-outline" title="ตำแหน่ง">
        <LocationPicker
          latitude={form.latitude}
          longitude={form.longitude}
          onChange={({ latitude, longitude }) =>
            setForm((prev) => ({ ...prev, latitude, longitude }))
          }
        />
      </FormSection>

      <Button title={submitLabel} icon="checkmark" loading={submitting} onPress={handleSubmit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  imageSpacing: {
    marginTop: spacing.md,
  },
  chipSpacing: {
    marginTop: spacing.md,
  },
  row: {
    flexDirection: 'row',
    marginHorizontal: -spacing.xs,
  },
  cell: {
    flex: 1,
    marginHorizontal: spacing.xs,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingVertical: spacing.xs,
  },
  switchLabel: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.text,
  },
});
