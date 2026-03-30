import React from 'react';
import {
  View,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { COLORS, RADIUS } from '../constants/theme';

interface FormFieldProps extends TextInputProps {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  rightAction?: { label: string; onPress: () => void };
}

export function FormField({
  label,
  required,
  error,
  hint,
  rightAction,
  style,
  ...props
}: FormFieldProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
        {rightAction ? (
          <TouchableOpacity onPress={rightAction.onPress} hitSlop={8}>
            <Text style={styles.rightAction}>{rightAction.label}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
      <TextInput
        style={[styles.input, error ? styles.inputError : null, style]}
        placeholderTextColor={COLORS.textTertiary}
        {...props}
      />
      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 16 },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  required: { color: COLORS.danger },
  rightAction: { fontSize: 12, color: COLORS.primary, fontWeight: '500' },
  input: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    padding: 12,
    fontSize: 14,
    color: COLORS.text,
    minHeight: 44,
  },
  inputError: { borderColor: COLORS.danger },
  error: { fontSize: 11, color: COLORS.danger, marginTop: 4 },
  hint: { fontSize: 11, color: COLORS.textTertiary, marginTop: 4 },
});
