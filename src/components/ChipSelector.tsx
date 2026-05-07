import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, fontSize, radii, spacing } from '@/lib/theme';

interface Option<T> {
  value: T;
  label: string;
}

interface SingleProps<T> {
  label?: string;
  hint?: string;
  options: Option<T>[];
  value: T | undefined;
  onChange: (v: T | undefined) => void;
  multiple?: false;
  /** When true, allow toggling off by tapping the selected single value. */
  clearable?: boolean;
}

interface MultiProps<T> {
  label?: string;
  hint?: string;
  options: Option<T>[];
  value: T[];
  onChange: (v: T[]) => void;
  multiple: true;
}

type Props<T> = SingleProps<T> | MultiProps<T>;

export default function ChipSelector<T>(props: Props<T>) {
  const { label, hint, options } = props;

  const isOn = (opt: T): boolean =>
    props.multiple
      ? (props.value as T[]).includes(opt)
      : props.value === opt;

  const toggle = (opt: T) => {
    if (props.multiple) {
      const set = new Set(props.value);
      if (set.has(opt)) set.delete(opt);
      else set.add(opt);
      props.onChange(Array.from(set));
    } else {
      // Single-select: optional clear if already selected and clearable
      if (props.clearable && props.value === opt) props.onChange(undefined);
      else props.onChange(opt);
    }
  };

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      <View style={styles.row}>
        {options.map((opt) => {
          const on = isOn(opt.value);
          return (
            <TouchableOpacity
              key={String(opt.value)}
              onPress={() => toggle(opt.value)}
              style={[styles.chip, on && styles.chipOn]}
              activeOpacity={0.7}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  hint: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipOn: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  chipTextOn: { color: colors.primary, fontWeight: '700' },
});
