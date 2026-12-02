import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import commonStyles from '../../theme/commonStyles';
import { colors, spacing } from '../../theme';

export default function LoadingView({ message = 'กำลังโหลด...' }) {
  return (
    <View style={commonStyles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={{ marginTop: spacing.sm, color: colors.textSecondary }}>{message}</Text>
    </View>
  );
}
