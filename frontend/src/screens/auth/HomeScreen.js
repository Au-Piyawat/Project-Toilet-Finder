import React from 'react';
import { StyleSheet, View } from 'react-native';
import AuthLayout from '../../components/auth/AuthLayout';
import Button from '../../components/common/Button';
import { ROUTES } from '../../navigation/routes';
import { startGuestSession } from '../../utils/session';
import { spacing } from '../../theme';

export default function HomeScreen({ navigation }) {
  const continueAsGuest = async () => {
    await startGuestSession();
    navigation.reset({ index: 0, routes: [{ name: ROUTES.NEARBY_TOILETS }] });
  };

  return (
    <AuthLayout subtitle="หาห้องน้ำที่ใกล้ที่สุดในมหาวิทยาลัย ได้ในไม่กี่วินาที" centered>
      <View style={styles.buttons}>
        <Button
          title="เข้าสู่ระบบ"
          icon="log-in-outline"
          onPress={() => navigation.navigate(ROUTES.LOGIN)}
        />
        <Button
          title="ใช้งานแบบไม่ล็อกอิน"
          icon="person-outline"
          variant="outline"
          onPress={continueAsGuest}
        />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  buttons: {
    width: '100%',
    gap: spacing.md,
  },
});
