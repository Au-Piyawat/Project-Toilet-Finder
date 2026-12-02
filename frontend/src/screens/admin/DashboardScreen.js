import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BarChart } from 'react-native-gifted-charts';
import AppHeader from '../../components/common/AppHeader';
import EmptyState from '../../components/common/EmptyState';
import LoadingView from '../../components/common/LoadingView';
import { authApi, buildingsApi, facultiesApi, toiletsApi } from '../../api';
import commonStyles from '../../theme/commonStyles';
import { colors, fontSize, radius, shadow, spacing } from '../../theme';

const CHART_COLORS = ['#2563EB', '#14B8A6', '#F59E0B', '#EF4444', '#8B5CF6', '#0EA5E9'];
const DEFAULT_FACULTY_NAME = 'คณะวิทยาศาสตร์';

const STAT_CARDS = [
  { key: 'users', label: 'ผู้ใช้', icon: 'people', color: '#2563EB', background: '#EFF6FF' },
  { key: 'faculties', label: 'คณะ', icon: 'school', color: '#F59E0B', background: '#FEF3C7' },
  { key: 'buildings', label: 'อาคาร', icon: 'business', color: '#14B8A6', background: '#CCFBF1' },
  { key: 'toilets', label: 'ห้องน้ำ', icon: 'male-female', color: '#EF4444', background: '#FEE2E2' },
];

const shorten = (text, max) => (text.length > max ? `${text.slice(0, max)}…` : text);

const chartProps = {
  barWidth: 34,
  spacing: 22,
  noOfSections: 4,
  barBorderRadius: 8,
  yAxisThickness: 0,
  xAxisThickness: 0,
  yAxisTextStyle: { color: colors.textMuted, fontSize: 11 },
  xAxisLabelTextStyle: { color: colors.textSecondary, fontSize: 11 },
  rulesColor: colors.borderLight,
};

function StatCard({ label, value, icon, color, background }) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: background }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ChartCard({ title, children }) {
  return (
    <View style={commonStyles.card}>
      <Text style={[commonStyles.sectionTitle, styles.chartTitle]}>{title}</Text>
      {children}
    </View>
  );
}

export default function DashboardScreen({ navigation }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [selectedFaculty, setSelectedFaculty] = useState(null);

  useEffect(() => {
    // ดึงข้อมูลทั้งหมดพร้อมกันในรอบเดียว
    Promise.all([
      authApi.listUsers(),
      facultiesApi.list(),
      buildingsApi.list(),
      toiletsApi.listAll(),
    ])
      .then(([users, faculties, buildings, toilets]) => {
        setData({ users, faculties, buildings, toilets });
        const defaultFaculty =
          faculties.find((f) => f.name === DEFAULT_FACULTY_NAME) || faculties[0];
        setSelectedFaculty(defaultFaculty?.name ?? null);
      })
      .catch((e) => setError(e.message));
  }, []);

  // จัดกลุ่ม: คณะ → อาคาร → จำนวนห้องน้ำ
  const facultyStats = useMemo(() => {
    if (!data) return [];
    return data.faculties.map((faculty) => ({
      facultyName: faculty.name,
      buildings: data.buildings
        .filter((b) => b.faculty_id === faculty.id)
        .map((b) => ({
          buildingName: b.building_name || 'ไม่ทราบชื่อ',
          toiletCount: data.toilets.filter((t) => t.building_id === b.id).length,
        })),
    }));
  }, [data]);

  const renderBody = () => {
    if (error) {
      return <EmptyState icon="cloud-offline-outline" title="โหลดข้อมูลไม่สำเร็จ" message={error} />;
    }
    if (!data) return <LoadingView />;

    const openCount = data.toilets.filter((t) => t.status === 'open').length;

    const buildingsPerFaculty = facultyStats.map((f, i) => ({
      value: f.buildings.length,
      label: shorten(f.facultyName, 8),
      frontColor: CHART_COLORS[i % CHART_COLORS.length],
    }));

    const selectedGroup = facultyStats.find((f) => f.facultyName === selectedFaculty);

    return (
      <ScrollView contentContainerStyle={commonStyles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          {STAT_CARDS.map((card) => (
            <StatCard key={card.key} {...card} value={data[card.key].length} />
          ))}
        </View>

        <View style={[commonStyles.card, styles.openCard]}>
          <View style={styles.flex}>
            <Text style={styles.openLabel}>ห้องน้ำที่เปิดอยู่ตอนนี้</Text>
            <Text style={styles.openValue}>
              {openCount} <Text style={styles.openTotal}>/ {data.toilets.length}</Text>
            </Text>
          </View>
          <View style={styles.openIcon}>
            <Ionicons name="checkmark-circle" size={32} color={colors.success} />
          </View>
        </View>

        <ChartCard title="จำนวนอาคารแต่ละคณะ">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <BarChart data={buildingsPerFaculty} isAnimated {...chartProps} />
          </ScrollView>
        </ChartCard>

        <ChartCard title="ห้องน้ำแต่ละอาคาร">
          <TouchableOpacity style={styles.picker} onPress={() => setPickerVisible(true)}>
            <Ionicons name="school-outline" size={18} color={colors.textSecondary} />
            <Text style={styles.pickerText} numberOfLines={1}>
              {selectedFaculty || 'เลือกคณะ'}
            </Text>
            <Ionicons name="chevron-down" size={18} color={colors.textSecondary} />
          </TouchableOpacity>

          {selectedGroup && selectedGroup.buildings.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <BarChart
                data={selectedGroup.buildings.map((b, i) => ({
                  value: b.toiletCount,
                  label: shorten(b.buildingName, 10),
                  frontColor: CHART_COLORS[i % CHART_COLORS.length],
                }))}
                {...chartProps}
              />
            </ScrollView>
          ) : (
            <Text style={commonStyles.mutedText}>ยังไม่มีอาคารในคณะนี้</Text>
          )}
        </ChartCard>

        <Modal
          visible={pickerVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setPickerVisible(false)}
        >
          <Pressable style={styles.modalBackdrop} onPress={() => setPickerVisible(false)}>
            <View style={styles.modalCard}>
              <Text style={[commonStyles.sectionTitle, styles.modalTitle]}>เลือกคณะ</Text>
              <ScrollView>
                {facultyStats.map((f) => {
                  const active = f.facultyName === selectedFaculty;
                  return (
                    <TouchableOpacity
                      key={f.facultyName}
                      style={[styles.modalItem, active && styles.modalItemActive]}
                      onPress={() => {
                        setSelectedFaculty(f.facultyName);
                        setPickerVisible(false);
                      }}
                    >
                      <Text style={[styles.modalItemText, active && styles.modalItemTextActive]}>
                        {f.facultyName}
                      </Text>
                      {active ? <Ionicons name="checkmark" size={18} color={colors.primary} /> : null}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </Pressable>
        </Modal>
      </ScrollView>
    );
  };

  return (
    <View style={commonStyles.screen}>
      <AppHeader subtitle="ภาพรวมระบบ" title="แดชบอร์ด" onBack={() => navigation.goBack()} />
      {renderBody()}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
    ...shadow,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  statValue: {
    fontSize: fontSize.xxl + 4,
    fontWeight: '800',
    color: colors.text,
  },
  statLabel: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    marginTop: 2,
  },
  openCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  openLabel: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  openValue: {
    fontSize: fontSize.xxl + 4,
    fontWeight: '800',
    color: colors.successText,
    marginTop: 2,
  },
  openTotal: {
    fontSize: fontSize.lg,
    color: colors.textMuted,
    fontWeight: '600',
  },
  openIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chartTitle: {
    marginBottom: spacing.lg,
  },
  picker: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 46,
    marginBottom: spacing.lg,
  },
  pickerText: {
    flex: 1,
    fontSize: fontSize.md,
    color: colors.text,
    marginHorizontal: spacing.sm,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    paddingHorizontal: spacing.xxxl,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    maxHeight: '60%',
  },
  modalTitle: {
    marginBottom: spacing.sm,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
  },
  modalItemActive: {
    backgroundColor: colors.primarySoft,
  },
  modalItemText: {
    fontSize: fontSize.md,
    color: colors.text,
  },
  modalItemTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
});
