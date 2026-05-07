import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, radii, spacing } from '@/lib/theme';

interface Props {
  label: string;
  hint?: string;
  placeholder?: string;
  values: string[];
  onChange: (next: string[]) => void;
  /** Suggested chips users can tap to add quickly. */
  suggestions?: string[];
  /** Lowercase the value before storing. */
  lowercase?: boolean;
  /** Cap the number of tags to prevent runaway lists. */
  max?: number;
}

export default function TagInput({
  label,
  hint,
  placeholder,
  values,
  onChange,
  suggestions,
  lowercase,
  max = 30,
}: Props) {
  const [draft, setDraft] = useState('');

  const add = (raw: string) => {
    const v = (lowercase ? raw.toLowerCase() : raw).trim();
    if (!v) return;
    if (values.includes(v)) return;
    if (values.length >= max) return;
    onChange([...values, v]);
    setDraft('');
  };

  const remove = (v: string) => {
    onChange(values.filter((x) => x !== v));
  };

  const remainingSuggestions = (suggestions ?? []).filter(
    (s) => !values.includes(lowercase ? s.toLowerCase() : s)
  );

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}

      {values.length > 0 ? (
        <View style={styles.chips}>
          {values.map((v) => (
            <View key={v} style={styles.chip}>
              <Text style={styles.chipText}>{v}</Text>
              <TouchableOpacity onPress={() => remove(v)} hitSlop={6}>
                <Ionicons name="close" size={14} color={colors.primary} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.inputRow}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={() => add(draft)}
          placeholder={placeholder ?? 'Type and tap Add'}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          returnKeyType="done"
          autoCapitalize={lowercase ? 'none' : 'sentences'}
          autoCorrect={false}
        />
        <TouchableOpacity
          style={[styles.addButton, !draft.trim() && styles.addButtonDisabled]}
          onPress={() => add(draft)}
          disabled={!draft.trim()}
          activeOpacity={0.7}
        >
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

      {remainingSuggestions.length > 0 ? (
        <View style={styles.suggestions}>
          <Text style={styles.suggestLabel}>Suggested:</Text>
          <View style={styles.chips}>
            {remainingSuggestions.map((s) => (
              <TouchableOpacity
                key={s}
                onPress={() => add(s)}
                style={styles.suggestChip}
                activeOpacity={0.7}
              >
                <Text style={styles.suggestChipText}>+ {s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ) : null}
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
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: fontSize.sm,
    color: colors.primary,
    fontWeight: '600',
  },
  inputRow: { flexDirection: 'row', gap: spacing.sm },
  input: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: fontSize.base,
    color: colors.text,
    minHeight: 48,
  },
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
  },
  addButtonDisabled: { opacity: 0.5 },
  addButtonText: { color: '#fff', fontWeight: '700', fontSize: fontSize.sm },
  suggestions: { marginTop: spacing.sm },
  suggestLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  suggestChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  suggestChipText: { fontSize: fontSize.xs, color: colors.textSecondary, fontWeight: '600' },
});
