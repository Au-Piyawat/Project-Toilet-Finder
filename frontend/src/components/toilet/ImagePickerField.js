import React from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { colors, fontSize, radius, spacing } from '../../theme';

// กล่องเลือกรูป: ยังไม่มีรูปจะเป็นกรอบเส้นประ แตะเพื่อเลือก
export default function ImagePickerField({ imageUri, onPick }) {
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('ขอสิทธิ์ไม่สำเร็จ', 'กรุณาอนุญาตให้เข้าถึงแกลเลอรี่');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.5, // บีบอัดรูปก่อนอัปโหลด ประหยัดพื้นที่ Cloudinary และโหลดเร็วขึ้น
    });
    if (!result.canceled) {
      onPick(result.assets[0]);
    }
  };

  if (imageUri) {
    return (
      <View>
        <Image source={{ uri: imageUri }} style={styles.image} />
        <TouchableOpacity style={styles.changeButton} onPress={pickImage}>
          <Ionicons name="camera-outline" size={16} color={colors.white} />
          <Text style={styles.changeText}>เปลี่ยนรูป</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <TouchableOpacity style={styles.placeholder} onPress={pickImage} activeOpacity={0.7}>
      <View style={styles.iconCircle}>
        <Ionicons name="image-outline" size={26} color={colors.primary} />
      </View>
      <Text style={styles.placeholderTitle}>เพิ่มรูปห้องน้ำ</Text>
      <Text style={styles.placeholderHint}>แตะเพื่อเลือกรูปจากแกลเลอรี่</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: 190,
    borderRadius: radius.md,
  },
  changeButton: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  changeText: {
    color: colors.white,
    fontWeight: '600',
    marginLeft: 6,
  },
  placeholder: {
    height: 170,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primaryBorder,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  placeholderTitle: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.primary,
  },
  placeholderHint: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    marginTop: 2,
  },
});
