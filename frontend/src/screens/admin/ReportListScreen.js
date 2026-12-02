import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../../components/common/AppHeader';
import EmptyState from '../../components/common/EmptyState';
import LoadingView from '../../components/common/LoadingView';
import { reportsApi } from '../../api';
import { REPORT_STATUS, VIEWED_REPORT_STATUS } from '../../constants/report';
import { ROUTES } from '../../navigation/routes';
import commonStyles from '../../theme/commonStyles';
import { colors, fontSize, radius, shadow, spacing } from '../../theme';

// เก็บไว้ในเครื่องว่า admin เปิดดูรายงานไหนไปแล้ว
const VIEWED_REPORTS_KEY = 'viewedReports';

function getDisplayStatus(report, isViewed) {
  if (report.status === 'open' && isViewed) return VIEWED_REPORT_STATUS;
  return REPORT_STATUS[report.status] || REPORT_STATUS.open;
}

export default function ReportListScreen({ navigation }) {
  const [reports, setReports] = useState([]);
  const [viewedIds, setViewedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(VIEWED_REPORTS_KEY)
      .then((saved) => setViewedIds(saved ? JSON.parse(saved) : []))
      .catch(() => setViewedIds([]));
  }, []);

  const loadReports = useCallback(async () => {
    try {
      setReports(await reportsApi.list());
    } catch (e) {
      if (e.status === 401 || e.status === 403) {
        Alert.alert('ต้องเข้าสู่ระบบแอดมิน', 'กรุณาเข้าสู่ระบบอีกครั้ง', [
          { text: 'ตกลง', onPress: () => navigation.replace(ROUTES.LOGIN) },
        ]);
      } else {
        Alert.alert('โหลดรายการไม่สำเร็จ', e.message);
      }
    } finally {
      setLoading(false);
    }
  }, [navigation]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const refresh = async () => {
    setRefreshing(true);
    await loadReports();
    setRefreshing(false);
  };

  const openReport = async (report) => {
    const status = getDisplayStatus(report, viewedIds.includes(report.id));
    Alert.alert(
      report.toilet_name || 'ไม่ระบุห้องน้ำ',
      [`📋 ปัญหาที่พบ\n${report.message || 'ไม่ระบุปัญหา'}`, `⚙️ สถานะ: ${status.label}`].join('\n\n')
    );

    if (!viewedIds.includes(report.id)) {
      const updated = [...viewedIds, report.id];
      setViewedIds(updated);
      await AsyncStorage.setItem(VIEWED_REPORTS_KEY, JSON.stringify(updated));
    }
  };

  const newCount = reports.filter((r) => r.status === 'open' && !viewedIds.includes(r.id)).length;

  const renderItem = ({ item }) => {
    const isViewed = viewedIds.includes(item.id);
    const status = getDisplayStatus(item, isViewed);
    const createdAt = item.createdAt
      ? new Date(item.createdAt).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })
      : '';

    return (
      <TouchableOpacity style={styles.card} onPress={() => openReport(item)} activeOpacity={0.8}>
        <View style={commonStyles.row}>
          <View style={[styles.iconBox, { backgroundColor: `${status.color}1A` }]}>
            <Ionicons name="alert-circle" size={20} color={status.color} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.toiletName} numberOfLines={1}>
              {item.toilet_name || 'ไม่ระบุห้องน้ำ'}
            </Text>
            <Text style={styles.time}>{createdAt}</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: `${status.color}1A` }]}>
            <Text style={[styles.badgeText, { color: status.color }]}>{status.label}</Text>
          </View>
        </View>

        <Text style={styles.message} numberOfLines={2}>
          {item.message || '(ไม่มีข้อความ)'}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={commonStyles.screen}>
      <AppHeader
        subtitle={newCount > 0 ? `ใหม่ ${newCount} รายการ` : 'ไม่มีรายการใหม่'}
        title="รายการแจ้งปัญหา"
        onBack={() => navigation.goBack()}
      />

      {loading ? (
        <LoadingView />
      ) : (
        <FlatList
          data={reports}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={[commonStyles.scrollContent, styles.list]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
          ListEmptyComponent={
            <EmptyState
              icon="checkmark-done-circle-outline"
              title="ยังไม่มีการแจ้งปัญหา"
              message="เมื่อผู้ใช้แจ้งปัญหาห้องน้ำ รายการจะแสดงที่นี่"
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  list: {
    paddingTop: 4,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg - 2,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
    ...shadow,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  toiletName: {
    fontWeight: '700',
    fontSize: fontSize.md + 1,
    color: colors.text,
  },
  time: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  badge: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md - 2,
    paddingVertical: 4,
    marginLeft: spacing.sm,
  },
  badgeText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  message: {
    color: colors.textSecondary,
    fontSize: fontSize.sm + 1,
    lineHeight: 20,
    marginTop: spacing.md,
  },
});
