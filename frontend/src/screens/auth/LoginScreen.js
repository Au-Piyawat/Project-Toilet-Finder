import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AuthLayout, { AuthCard } from '../../components/auth/AuthLayout';
import Button from '../../components/common/Button';
import TextField from '../../components/common/TextField';
import { authApi } from '../../api';
import { ROUTES } from '../../navigation/routes';
import { ROLES, saveSession } from '../../utils/session';
import { colors, fontSize, spacing } from '../../theme';

export default function LoginScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      Alert.alert('กรอกข้อมูลให้ครบ');
      return;
    }

    try {
      setLoading(true);
      const data = await authApi.login(username.trim(), password);
      await saveSession(data);

      const home = data.role === ROLES.ADMIN ? ROUTES.FACULTY_LIST : ROUTES.NEARBY_TOILETS;
      navigation.reset({ index: 0, routes: [{ name: home }] });
    } catch (e) {
      Alert.alert('เข้าสู่ระบบไม่สำเร็จ', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout subtitle="ยินดีต้อนรับกลับ เข้าสู่ระบบเพื่อใช้งานต่อ" onBack={() => navigation.goBack()}>
      <AuthCard>
        <TextField
          label="ชื่อผู้ใช้"
          icon="person-outline"
          placeholder="กรอกชื่อผู้ใช้"
          autoCapitalize="none"
          value={username}
          onChangeText={setUsername}
        />
        <TextField
          label="รหัสผ่าน"
          icon="lock-closed-outline"
          placeholder="กรอกรหัสผ่าน"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
      </AuthCard>

      <Button title="เข้าสู่ระบบ" loading={loading} onPress={handleLogin} style={styles.fullWidth} />

      <View style={styles.footer}>
        <Text style={styles.footerText}>ยังไม่มีบัญชี?</Text>
        <TouchableOpacity onPress={() => navigation.navigate(ROUTES.SIGN_UP)}>
          <Text style={styles.footerLink}>สมัครสมาชิก</Text>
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
