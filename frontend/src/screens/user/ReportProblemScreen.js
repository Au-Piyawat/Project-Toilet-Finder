import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../../components/common/AppHeader';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import FormSection from '../../components/common/FormSection';
import TextField from '../../components/common/TextField';
import { reportsApi } from '../../api';
import { OTHER_ISSUE, REPORT_ISSUES } from '../../constants/report';
import commonStyles from '../../theme/commonStyles';
import { colors, fontSize, radius, spacing } from '../../theme';

function buildMessage(issues, details) {
  const lines = [];
  if (issues.length > 0) lines.push(`ปัญหาที่พบ: ${issues.join(', ')}`);
  if (details) lines.push(`เพิ่มเติม: ${details}`);
  return lines.join('\n');
}

export default function ReportProblemScreen({ route, navigation }) {
  const { toiletId, toiletName } = route.params || {};
  const [selectedIssues, setSelectedIssues] = useState([]);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isOtherSelected = selectedIssues.includes(OTHER_ISSUE);

  const toggleIssue = (issue) => {
    const isSelected = selectedIssues.includes(issue);
    setSelectedIssues((prev) => (isSelected ? prev.filter((x) => x !== issue) : [...prev, issue]));
    // ยกเลิก "อื่น ๆ" แล้วล้างรายละเอียดเพิ่มเติมด้วย
    if (issue === OTHER_ISSUE && isSelected) setDetails('');
  };

  const handleSubmit = async () => {
    const message = buildMessage(selectedIssues, details.trim());
    if (!message) {
      Alert.alert('กรุณาเลือกปัญหาอย่างน้อย 1 ข้อ');
      return;
    }

    try {
      setSubmitting(true);
      await reportsApi.create({ toilet_id: toiletId, toilet_name: toiletName, message });
      Alert.alert('ส่งรายงานสำเร็จ', 'ขอบคุณสำหรับการแจ้งปัญหา!', [
        { text: 'ตกลง', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('ส่งรายงานไม่สำเร็จ', e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={commonStyles.screen}>
      <AppHeader subtitle={toiletName} title="แจ้งปัญหา" onBack={() => navigation.goBack()} />

      {!toiletId ? (
        <EmptyState
          icon="alert-circle-outline"
          title="ยังไม่ได้เลือกห้องน้ำ"
          message='เลือกห้องน้ำก่อน แล้วกดปุ่ม "แจ้งปัญหา" ในหน้ารายละเอียด'
        />
      ) : (
        <ScrollView
          contentContainerStyle={commonStyles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <FormSection icon="construct-outline" title="ปัญหาที่พบ">
            <Text style={styles.hint}>เลือกได้มากกว่า 1 ข้อ</Text>
            <View style={styles.grid}>
              {REPORT_ISSUES.map(({ label, icon }) => {
                const active = selectedIssues.includes(label);
                return (
                  <TouchableOpacity
                    key={label}
                    activeOpacity={0.85}
                    style={[styles.issue, active && styles.issueActive]}
                    onPress={() => toggleIssue(label)}
                  >
                    <View style={[styles.issueIcon, active && styles.issueIconActive]}>
                      <Ionicons name={icon} size={18} color={active ? colors.white : colors.primary} />
                    </View>
                    <Text style={[styles.issueText, active && styles.issueTextActive]}>{label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </FormSection>

          {isOtherSelected ? (
            <FormSection icon="create-outline" title="รายละเอียดเพิ่มเติม">
              <TextField
                placeholder="อธิบายปัญหาที่พบ..."
                value={details}
                onChangeText={setDetails}
                multiline
              />
            </FormSection>
          ) : null}

          <Button
            title={selectedIssues.length > 0 ? `ส่งรายงาน (${selectedIssues.length})` : 'ส่งรายงาน'}
            icon="send"
            loading={submitting}
            onPress={handleSubmit}
          />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hint: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  issue: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderLight,
    padding: spacing.sm + 2,
    marginBottom: spacing.sm + 2,
  },
  issueActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  issueIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  issueIconActive: {
    backgroundColor: colors.primary,
  },
  issueText: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: '500',
  },
  issueTextActive: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
});
