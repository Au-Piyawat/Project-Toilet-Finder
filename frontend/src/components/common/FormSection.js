import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import commonStyles from '../../theme/commonStyles';
import { colors, radius, spacing } from '../../theme';

// การ์ดแบ่งหมวดในฟอร์ม มีไอคอนและหัวข้อ
export default function FormSection({ icon, title, children }) {
  return (
    <View style={commonStyles.card}>
      <View style={styles.header}>
        {icon ? (
          <View style={styles.iconBox}>
            <Ionicons name={icon} size={18} color={colors.primary} />
          </View>
        ) : null}
        <Text style={commonStyles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm + 2,
  },
});
