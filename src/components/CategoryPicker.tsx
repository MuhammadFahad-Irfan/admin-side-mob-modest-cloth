import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, radii, spacing, fontSize } from '@/lib/theme';
import type { Category } from '@/types';

interface CategoryPickerProps {
  value: Category;
  onChange: (category: Category) => void;
}

const CATEGORIES: { value: Category; label: string }[] = [
  { value: 'Women', label: 'Women' },
  { value: 'Child', label: 'Children' },
  { value: 'Islamic', label: 'Islamic Modest' },
  { value: 'Jewellery', label: 'Jewellery' },
  { value: 'Shoes', label: 'Shoes' },
  { value: 'Bags', label: 'Bags' },
];

export default function CategoryPicker({ value, onChange }: CategoryPickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        Category <Text style={styles.required}>*</Text>
      </Text>
      <View style={styles.options}>
        {CATEGORIES.map((cat) => {
          const isSelected = value === cat.value;
          return (
            <TouchableOpacity
              key={cat.value}
              onPress={() => onChange(cat.value)}
              style={[styles.option, isSelected && styles.optionSelected]}
              activeOpacity={0.7}
            >
              <Text
                style={[styles.optionText, isSelected && styles.optionTextSelected]}
              >
                {cat.label}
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
  required: { color: colors.error },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  option: {
    flexGrow: 1,
    flexBasis: '45%',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  optionSelected: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  optionText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  optionTextSelected: {
    color: colors.primary,
    fontWeight: '700',
  },
});
