import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Button from './Button';
import { colors, fontSize, radii, spacing } from '@/lib/theme';
import type { Category } from '@/types';

export type SortOption =
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'rating'
  | 'featured';

export interface ProductFilters {
  category?: Category;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sort: SortOption;
  featured?: boolean;
}

export const DEFAULT_FILTERS: ProductFilters = { sort: 'newest' };

/** Count user-applied filters (sort default of "newest" doesn't count). */
export function countActiveFilters(f: ProductFilters): number {
  let n = 0;
  if (f.category) n++;
  if (f.minPrice !== undefined) n++;
  if (f.maxPrice !== undefined) n++;
  if (f.minRating !== undefined) n++;
  if (f.featured) n++;
  if (f.sort !== 'newest') n++;
  return n;
}

const CATEGORIES: { value: Category; label: string }[] = [
  { value: 'Women', label: 'Women' },
  { value: 'Child', label: 'Children' },
  { value: 'Islamic', label: 'Islamic' },
  { value: 'Jewellery', label: 'Jewellery' },
  { value: 'Shoes', label: 'Shoes' },
  { value: 'Bags', label: 'Bags' },
];

const SORTS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price ↑' },
  { value: 'price-desc', label: 'Price ↓' },
  { value: 'rating', label: 'Rating' },
  { value: 'featured', label: 'Featured' },
];

const RATINGS: number[] = [4, 3, 2, 1];

interface Props {
  visible: boolean;
  initial: ProductFilters;
  onClose: () => void;
  onApply: (filters: ProductFilters) => void;
}

export default function ProductFilterSheet({
  visible,
  initial,
  onClose,
  onApply,
}: Props) {
  const [draft, setDraft] = useState<ProductFilters>(initial);
  const [minPriceText, setMinPriceText] = useState('');
  const [maxPriceText, setMaxPriceText] = useState('');

  // Resync when the sheet is reopened (parent state may have changed).
  useEffect(() => {
    if (visible) {
      setDraft(initial);
      setMinPriceText(initial.minPrice?.toString() ?? '');
      setMaxPriceText(initial.maxPrice?.toString() ?? '');
    }
  }, [visible, initial]);

  const update = <K extends keyof ProductFilters>(
    key: K,
    value: ProductFilters[K]
  ) => setDraft((d) => ({ ...d, [key]: value }));

  const reset = () => {
    setDraft(DEFAULT_FILTERS);
    setMinPriceText('');
    setMaxPriceText('');
  };

  const apply = () => {
    // Commit price text to numeric values; treat blank/invalid as cleared.
    const minPrice = parseFloat(minPriceText);
    const maxPrice = parseFloat(maxPriceText);
    onApply({
      ...draft,
      minPrice: !isNaN(minPrice) && minPrice > 0 ? minPrice : undefined,
      maxPrice: !isNaN(maxPrice) && maxPrice > 0 ? maxPrice : undefined,
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableOpacity
          style={styles.backdropTouch}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Filter & Sort</Text>
            <TouchableOpacity onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.body}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: spacing.md }}
          >
            <Section label="Sort by">
              <ChipRow
                options={SORTS}
                value={draft.sort}
                onChange={(v) => update('sort', v)}
              />
            </Section>

            <Section label="Category">
              <ChipRow
                options={[{ value: undefined, label: 'All' }, ...CATEGORIES]}
                value={draft.category}
                onChange={(v) => update('category', v)}
              />
            </Section>

            <Section label="Price (PKR)">
              <View style={styles.priceRow}>
                <TextInput
                  value={minPriceText}
                  onChangeText={(v) => setMinPriceText(v.replace(/[^0-9.]/g, ''))}
                  placeholder="Min"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="decimal-pad"
                  style={styles.priceInput}
                />
                <Text style={styles.priceSeparator}>—</Text>
                <TextInput
                  value={maxPriceText}
                  onChangeText={(v) => setMaxPriceText(v.replace(/[^0-9.]/g, ''))}
                  placeholder="Max"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="decimal-pad"
                  style={styles.priceInput}
                />
              </View>
            </Section>

            <Section label="Minimum rating">
              <ChipRow
                options={[
                  { value: undefined, label: 'Any' },
                  ...RATINGS.map((r) => ({
                    value: r,
                    label: `${r}★ & up`,
                  })),
                ]}
                value={draft.minRating}
                onChange={(v) => update('minRating', v)}
              />
            </Section>

            <View style={styles.featuredRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.featuredLabel}>Featured only</Text>
                <Text style={styles.featuredHint}>
                  Show only products marked featured
                </Text>
              </View>
              <Switch
                value={!!draft.featured}
                onValueChange={(v) => update('featured', v || undefined)}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#fff"
              />
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Button
              title="Reset"
              variant="secondary"
              onPress={reset}
              style={{ flex: 1 }}
            />
            <View style={{ width: spacing.md }} />
            <Button
              title="Apply"
              onPress={apply}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>{label}</Text>
      {children}
    </View>
  );
}

function ChipRow<T>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.chips}>
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <TouchableOpacity
            key={String(opt.value ?? '__any')}
            onPress={() => onChange(opt.value)}
            style={[styles.chip, selected && styles.chipOn]}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, selected && styles.chipTextOn]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  backdropTouch: { flex: 1 },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text },
  body: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  section: { marginBottom: spacing.lg },
  sectionLabel: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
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
  chipText: { fontSize: fontSize.sm, color: colors.textSecondary, fontWeight: '500' },
  chipTextOn: { color: colors.primary, fontWeight: '700' },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  priceInput: {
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
  priceSeparator: { color: colors.textMuted, fontSize: fontSize.base },
  featuredRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  featuredLabel: { fontSize: fontSize.base, fontWeight: '600', color: colors.text },
  featuredHint: { fontSize: fontSize.xs, color: colors.textSecondary, marginTop: 2 },
  footer: {
    flexDirection: 'row',
    padding: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
});
