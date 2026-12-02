import React, { useRef, useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { colors, fontSize, radius, spacing } from '../../theme';

// ช่องแก้ชื่อในรายการ กด Enter หรือแตะที่อื่นเพื่อบันทึก (เรียก onDone ครั้งเดียวเสมอ)
export default function InlineEditInput({ initialValue, onDone }) {
  const [text, setText] = useState(initialValue);
  const doneRef = useRef(false);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone(text.trim());
  };

  return (
    <TextInput
      value={text}
      onChangeText={setText}
      autoFocus
      returnKeyType="done"
      onSubmitEditing={finish}
      onBlur={finish}
      style={styles.input}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    flex: 1,
    fontSize: fontSize.md + 1,
    fontWeight: '600',
    color: colors.text,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
  },
});
