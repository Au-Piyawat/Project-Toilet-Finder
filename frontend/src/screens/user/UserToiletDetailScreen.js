import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import AppHeader from '../../components/common/AppHeader';
import Button from '../../components/common/Button';
import LoadingView from '../../components/common/LoadingView';
import ToiletInfoCard from '../../components/toilet/ToiletInfoCard';
import { toiletsApi } from '../../api';
import { useSession } from '../../hooks/useSession';
import { ROUTES } from '../../navigation/routes';
import { toCoordinate } from '../../utils/distance';
import commonStyles from '../../theme/commonStyles';
import { spacing } from '../../theme';

export default function UserToiletDetailScreen({ route, navigation }) {
  const { toiletId } = route.params || {};
  const { isGuest } = useSession();
  const [toilet, setToilet] = useState(null);

  useEffect(() => {
    if (!toiletId) {
      Alert.alert('ไม่พบข้อมูล', 'ไม่มีรหัสห้องน้ำ');
      navigation.goBack();
      return;
    }
    toiletsApi
      .get(toiletId)
      .then(setToilet)
      .catch((e) => {
        Alert.alert('ไม่พบข้อมูล', e.message);
        navigation.goBack();
      });
  }, [toiletId, navigation]);

  const goToMap = () => {
    if (!toCoordinate(toilet)) {
      Alert.alert('ไม่มีตำแหน่ง', 'ห้องน้ำนี้ยังไม่มีข้อมูลพิกัด');
      return;
    }
    navigation.navigate(ROUTES.NAVIGATE_MAP, { toilet });
  };

  const goToReport = () => {
    if (isGuest) {
      Alert.alert('ต้องเข้าสู่ระบบก่อน', 'ฟีเจอร์แจ้งปัญหาสำหรับผู้ที่เข้าสู่ระบบเท่านั้น');
      return;
    }
    navigation.navigate(ROUTES.REPORT_PROBLEM, {
      toiletId: toilet.id,
      toiletName: toilet.toilet_name,
    });
  };

  return (
    <View style={commonStyles.screen}>
      <AppHeader
        subtitle="รายละเอียด"
        title={toilet?.toilet_name || 'ห้องน้ำ'}
        onBack={() => navigation.goBack()}
      />

      {toilet ? (
        <ScrollView contentContainerStyle={commonStyles.scrollContent} showsVerticalScrollIndicator={false}>
          <ToiletInfoCard toilet={toilet}>
            <Button title="นำทาง" icon="navigate" style={styles.primaryAction} onPress={goToMap} />
            <Button
              title="แจ้งปัญหา"
              icon="alert-circle-outline"
              variant="danger"
              style={styles.secondaryAction}
              onPress={goToReport}
            />
          </ToiletInfoCard>
        </ScrollView>
      ) : (
        <LoadingView />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  primaryAction: {
    flex: 3,
    marginHorizontal: spacing.xs,
  },
  secondaryAction: {
    flex: 2,
    marginHorizontal: spacing.xs,
  },
});
