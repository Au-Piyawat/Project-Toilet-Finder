import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AuthLayout, { AuthCard } from '../../components/auth/AuthLayout';
import Button from '../../components/common/Button';
import TextField from '../../components/common/TextField';
import { authApi } from '../../api';
import { ROUTES } from '../../navigation/routes';
import { colors, fontSize, spacing } from '../../theme';

const MIN_USERNAME_LENGTH = 3;
const MIN_PASSWORD_LENGTH = 4;

export default function SignUpScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    const name = username.trim();
    if (!name || !password || !confirmPassword) {
      Alert.alert('กรุณากรอกข้อมูลให้ครบ');
      return;
    }
    if (name.length < MIN_USERNAME_LENGTH) {
      Alert.alert('ชื่อผู้ใช้สั้นเกินไป', `กำหนดอย่างน้อย ${MIN_USERNAME_LENGTH} ตัวอักษร`);
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      Alert.alert('รหัสผ่านสั้นเกินไป', `กำหนดอย่างน้อย ${MIN_PASSWORD_LENGTH} ตัวอักษร`);
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('รหัสผ่านไม่ตรงกัน');
      return;
    }

    try {
      setLoading(true);
      await authApi.signup(name, password);
      Alert.alert('สมัครสมาชิกสำเร็จ', 'คุณสามารถเข้าสู่ระบบได้แล้ว');
      navigation.replace(ROUTES.LOGIN);
    } catch (e) {
      Alert.alert('สมัครไม่สำเร็จ', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout subtitle="สร้างบัญชีใหม่เพื่อแจ้งปัญหาห้องน้ำได้" onBack={() => navigation.goBack()}>
      <AuthCard>
        <TextField
          label="ชื่อผู้ใช้"
          icon="person-outline"
          placeholder={`อย่างน้อย ${MIN_USERNAME_LENGTH} ตัวอักษร`}
          autoCapitalize="none"
          value={username}
          onChangeText={setUsername}
        />
        <TextField
          label="รหัสผ่าน"
          icon="lock-closed-outline"
          placeholder={`อย่างน้อย ${MIN_PASSWORD_LENGTH} ตัวอักษร`}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        <TextField
          label="ยืนยันรหัสผ่าน"
          icon="shield-checkmark-outline"
          placeholder="กรอกรหัสผ่านอีกครั้ง"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />
      </AuthCard>

      <Button title="สมัครสมาชิก" loading={loading} onPress={handleSignUp} style={styles.fullWidth} />

      <View style={styles.footer}>
        <Text style={styles.footerText}>มีบัญชีอยู่แล้ว?</Text>
        <TouchableOpacity onPress={() => navigation.replace(ROUTES.LOGIN)}>
          <Text style={styles.footerLink}>เข้าสู่ระบบ</Text>
        </TouchableOpacity>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  fullWidth: {
    width: '100%',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  footerText: {
    color: colors.textSecondary,
    fontSize: fontSize.md - 1,
    marginRight: spacing.xs,
  },
  footerLink: {
    color: colors.primary,
    fontSize: fontSize.md - 1,
    fontWeight: '700',
  },
});
