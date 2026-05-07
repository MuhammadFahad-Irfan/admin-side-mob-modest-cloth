import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Button from './Button';
import { productService } from '@/lib/services';
import { colors, fontSize, formatPrice, radii, spacing } from '@/lib/theme';
import type { IProduct } from '@/types';

interface Props {
  /** IDs currently saved on the form. */
  values: string[];
  /** Excluded from results — usually the product being edited (cannot match itself). */
  excludeId?: string;
  onChange: (ids: string[]) => void;
}

export default function MatchingItemsPicker({
  values,
  excludeId,
  onChange,
}: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState<Set<string>>(new Set());

  // Cache labels of already-selected items so chips render even before the
  // full product list has loaded (e.g. on edit-mode first paint).
  const [labels, setLabels] = useState<Record<string, IProduct>>({});

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    productService
      .list({ limit: 50, sort: 'newest', search: search || undefined })
      .then((data) => {
        if (!active) return;
        const filtered = excludeId
          ? data.products.filter((p) => p._id !== excludeId)
          : data.products;
        setProducts(filtered);
        setLabels((prev) => {
          const next = { ...prev };
          for (const p of filtered) next[p._id] = p;
          return next;
        });
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [open, search, excludeId]);

  const openSheet = () => {
    setDraft(new Set(values));
    setSearch('');
    setOpen(true);
  };

  const toggle = (id: string) => {
    setDraft((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const apply = () => {
    onChange(Array.from(draft));
    setOpen(false);
  };

  const removeChip = (id: string) => {
    onChange(values.filter((v) => v !== id));
  };

  const selectedSummary = useMemo(
    () =>
      values.map((id) => ({
        id,
        product: labels[id],
      })),
    [values, labels]
  );

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Matching items</Text>
      <Text style={styles.hint}>
        Pick other products to recommend alongside this one.
      </Text>

      {selectedSummary.length > 0 ? (
        <View style={styles.selectedChips}>
          {selectedSummary.map(({ id, product }) => (
            <View key={id} style={styles.chip}>
              {product?.images[0] ? (
                <Image source={{ uri: product.images[0] }} style={styles.chipThumb} />
              ) : (
                <View style={[styles.chipThumb, styles.chipThumbPlaceholder]} />
              )}
              <Text style={styles.chipText} numberOfLines={1}>
                {product?.name ?? id.slice(-6)}
              </Text>
              <TouchableOpacity onPress={() => removeChip(id)} hitSlop={6}>
                <Ionicons name="close" size={14} color={colors.primary} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      ) : null}

      <TouchableOpacity
        style={styles.addButton}
        onPress={openSheet}
        activeOpacity={0.7}
      >
        <Ionicons name="add" size={18} color={colors.primary} />
        <Text style={styles.addButtonText}>
          {values.length > 0 ? 'Edit selection' : 'Pick matching products'}
        </Text>
      </TouchableOpacity>

      <Modal
        visible={open}
        animationType="slide"
        transparent
        onRequestClose={() => setOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.backdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={() => setOpen(false)}
          />
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Matching items</Text>
              <TouchableOpacity onPress={() => setOpen(false)} hitSlop={8}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.searchBar}>
              <Ionicons name="search" size={18} color={colors.textMuted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search products..."
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
                autoCorrect={false}
                returnKeyType="search"
              />
            </View>

            {loading ? (
              <View style={styles.center}>
                <ActivityIndicator color={colors.primary} />
              </View>
            ) : (
              <FlatList
                data={products}
                keyExtractor={(p) => p._id}
                style={{ flex: 1 }}
                keyboardShouldPersistTaps="handled"
                ListEmptyComponent={
                  <View style={styles.center}>
                    <Text style={styles.empty}>No products found</Text>
                  </View>
                }
                renderItem={({ item }) => {
                  const checked = draft.has(item._id);
                  return (
                    <TouchableOpacity
                      style={styles.row}
                      onPress={() => toggle(item._id)}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.checkbox, checked && styles.checkboxOn]}>
                        {checked ? (
                          <Ionicons name="checkmark" size={14} color="#fff" />
                        ) : null}
                      </View>
                      {item.images[0] ? (
                        <Image
                          source={{ uri: item.images[0] }}
                          style={styles.rowImage}
                        />
                      ) : (
                        <View style={[styles.rowImage, styles.chipThumbPlaceholder]} />
                      )}
                      <View style={{ flex: 1 }}>
                        <Text style={styles.rowName} numberOfLines={1}>
                          {item.name}
                        </Text>
                        <Text style={styles.rowMeta}>
                          {item.category} · {formatPrice(item.price)}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                }}
              />
            )}

            <View style={styles.footer}>
              <Text style={styles.count}>{draft.size} selected</Text>
              <Button title="Apply" onPress={apply} style={{ minWidth: 120 }} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  selectedChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primary,
    maxWidth: 200,
  },
  chipThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.background,
  },
  chipThumbPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: fontSize.xs,
    color: colors.primary,
    fontWeight: '600',
    flexShrink: 1,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
    borderStyle: 'dashed',
  },
  addButtonText: { color: colors.primary, fontWeight: '700', fontSize: fontSize.sm },

  // Modal
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    height: '85%',
    flexDirection: 'column',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sheetTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    margin: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: fontSize.base,
    color: colors.text,
    paddingVertical: spacing.xs,
  },
  center: { padding: spacing.xl, alignItems: 'center' },
  empty: { color: colors.textSecondary },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  checkboxOn: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  rowImage: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.background,
  },
  rowName: { fontSize: fontSize.sm, fontWeight: '600', color: colors.text },
  rowMeta: { fontSize: fontSize.xs, color: colors.textSecondary, marginTop: 2 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  count: { fontSize: fontSize.sm, color: colors.textSecondary, fontWeight: '600' },
});
