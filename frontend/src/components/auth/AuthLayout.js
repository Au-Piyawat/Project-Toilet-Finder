import React from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CircleButton from '../common/CircleButton';
import { colors, fontSize, radius, shadow, spacing } from '../../theme';

const logo = require('../../../assets/applogo.png');

export const APP_NAME = 'Toilet Finder U';

// โครงหน้าที่ใช้ร่วมกันของหน้า Home / Login / Sign Up
// พื้นหลังไล่สีฟ้าอ่อน + โลโก้ในกล่องขาว
export default function AuthLayout({ subtitle, onBack, children, centered = false }) {
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient colors={['#DBEAFE', colors.background, colors.background]} style={styles.flex}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {onBack ? (
          <CircleButton
            icon="chevron-back"
            onPress={onBack}
            accessibilityLabel="ย้อนกลับ"
            style={[styles.back, { top: insets.top + spacing.sm }]}
          />
        ) : null}

        <ScrollView
          contentContainerStyle={[
            styles.container,
            { paddingTop: insets.top + 72, paddingBottom: insets.bottom + spacing.xxxl },
            centered && styles.centered,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoBox}>
            <Image source={logo} style={styles.logo} resizeMode="contain" />
          </View>
          <Text style={styles.title}>{APP_NAME}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

// กล่องขาวครอบช่องกรอกข้อมูล
export function AuthCard({ children }) {
  return <View style={styles.card}>{children}</View>;
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  back: {
    position: 'absolute',
    left: spacing.xl,
    zIndex: 10,
  },
  container: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.xxl,
  },
  centered: {
    justifyContent: 'center',
  },
  logoBox: {
    width: 112,
    height: 112,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
    ...shadow,
  },
  logo: {
    width: 84,
    height: 84,
  },
  title: {
    fontSize: fontSize.title,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.xxxl,
    textAlign: 'center',
  },
  card: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xl,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
    ...shadow,
  },
});
