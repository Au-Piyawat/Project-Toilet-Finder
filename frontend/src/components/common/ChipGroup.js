import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, radius, spacing } from '../../theme';

const normalize = (option) =>
  typeof option === 'string' ? { value: option, label: option } : option;

// กลุ่มปุ่มให้เลือกแบบเม็ดยา (pill)
// multiple: เลือกได้หลายอัน / allowDeselect: กดซ้ำเพื่อยกเลิก / scroll: เลื่อนแนวนอนแถวเดียว
export default function ChipGroup({
  options,
  value,
  onChange,
  multiple = false,
  allowDeselect = false,
  scroll = false,
}) {
  const selected = multiple ? value || [] : value;

  const isActive = (optionValue) =>
    multiple ? selected.includes(optionValue) : selected === optionValue;

  const handlePress = (optionValue) => {
    if (multiple) {
      onChange(
        isActive(optionValue)
          ? selected.filter((v) => v !== optionValue)
          : [...selected, optionValue]
      );
    } else if (allowDeselect && isActive(optionValue)) {
      onChange(null);
    } else {
      onChange(optionValue);
    }
  };

  const chips = options.map(normalize).map((option) => {
    const active = isActive(option.value);
    return (
      <TouchableOpacity
        key={String(option.value)}
        style={[styles.chip, active && styles.chipActive]}
        onPress={() => handlePress(option.value)}
        activeOpacity={0.8}
      >
        {option.icon ? (
          <Ionicons
            name={option.icon}
            size={15}
            color={active ? colors.white : colors.textSecondary}
            style={styles.icon}
          />
        ) : null}
        <Text style={[styles.text, active && styles.textActive]}>{option.label}</Text>
      </TouchableOpacity>
    );
  });

  if (scroll) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollRow}>
        {chips}
      </ScrollView>
    );
  }
  return <View style={styles.row}>{chips}</View>;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  scrollRow: {
    flexDirection: 'row',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.chip,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  chipActive: {
    backgroundColor: colors.primary,
  },
  icon: {
    marginRight: 5,
  },
  text: {
    fontSize: fontSize.sm + 1,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  textActive: {
    color: colors.white,
    fontWeight: '700',
  },
});
