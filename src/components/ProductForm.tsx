import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  Switch,
  KeyboardAvoidingView,
  Platform,
  Image,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Input from './Input';
import Button from './Button';
import CategoryPicker from './CategoryPicker';
import ProductImagePicker from './ProductImagePicker';
import ChipSelector from './ChipSelector';
import TagInput from './TagInput';
import MatchingItemsPicker from './MatchingItemsPicker';
import { productService } from '@/lib/services';
import { colors, spacing, fontSize, radii } from '@/lib/theme';
import type {
  IProduct,
  Category,
  Occasion,
  ProductInput,
  ProductType,
  SuitableFor,
} from '@/types';
import {
  parseYouTubeId,
  youTubeWatchUrl,
  youTubeThumbnail,
} from '@/lib/youtube';

const PRODUCT_TYPE_OPTIONS: { value: ProductType; label: string }[] = [
  // Anchors — bundle around these
  { value: 'abaya', label: 'Abaya' },
  { value: 'frock', label: 'Frock' },
  { value: 'set', label: 'Set' },
  // Fillers — added to bundles under remaining budget
  { value: 'hijab', label: 'Hijab' },
  { value: 'cap', label: 'Cap' },
  // Cross-sell — surface only via matchingItems
  { value: 'jewellery', label: 'Jewellery' },
  { value: 'shoes', label: 'Shoes' },
  { value: 'bag', label: 'Bag' },
  { value: 'other', label: 'Other' },
];

/**
 * Which product types make sense under each category. Drives the chip filter
 * on the product form so admins only see relevant choices, and resets the
 * selection when the category changes to something incompatible.
 */
const PRODUCT_TYPES_BY_CATEGORY: Record<Category, ProductType[]> = {
  Women: ['abaya', 'set', 'hijab', 'other'],
  Child: ['frock', 'set', 'other'],
  Islamic: ['abaya', 'hijab', 'cap', 'set', 'other'],
  Jewellery: ['jewellery', 'other'],
  Shoes: ['shoes', 'other'],
  Bags: ['bag', 'other'],
};

const OCCASION_OPTIONS: { value: Occasion; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'wedding', label: 'Wedding' },
  { value: 'eid', label: 'Eid' },
  { value: 'prayer', label: 'Prayer' },
  { value: 'school', label: 'School' },
  { value: 'gift', label: 'Gift' },
  { value: 'travel', label: 'Travel' },
];

const SUITABLE_FOR_OPTIONS: { value: SuitableFor; label: string }[] = [
  { value: 'women', label: 'Women' },
  { value: 'kids', label: 'Kids' },
];

const AGE_GROUP_SUGGESTIONS = ['0-2y', '3-5y', '6-8y', '9-12y', 'teen', 'adult'];

interface ProductFormProps {
  initialProduct?: IProduct;
  mode: 'create' | 'edit';
}

export default function ProductForm({ initialProduct, mode }: ProductFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    name: initialProduct?.name || '',
    description: initialProduct?.description || '',
    price: initialProduct?.price?.toString() || '',
    stock: initialProduct?.stock?.toString() || '',
    category: (initialProduct?.category || 'Women') as Category,
    images: initialProduct?.images || ([] as string[]),
    videoUrl: initialProduct?.videoUrl || '',
    productType: initialProduct?.productType,
    occasions: initialProduct?.occasions || ([] as Occasion[]),
    tags: initialProduct?.tags || ([] as string[]),
    suitableFor: initialProduct?.suitableFor || ([] as SuitableFor[]),
    ageGroup: initialProduct?.ageGroup || ([] as string[]),
    matchingItems: initialProduct?.matchingItems || ([] as string[]),
    isFeatured: initialProduct?.isFeatured || false,
  });

  const videoId = form.videoUrl.trim() ? parseYouTubeId(form.videoUrl) : null;

  const update = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K]
  ) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const allowedProductTypes = PRODUCT_TYPES_BY_CATEGORY[form.category];
  const productTypeOptions = PRODUCT_TYPE_OPTIONS.filter((opt) =>
    allowedProductTypes.includes(opt.value)
  );

  const setCategory = (next: Category) => {
    setForm((f) => {
      const stillValid =
        f.productType && PRODUCT_TYPES_BY_CATEGORY[next].includes(f.productType);
      return {
        ...f,
        category: next,
        productType: stillValid ? f.productType : undefined,
      };
    });
  };

  const validate = (): string | null => {
    // Match the validation rules from the API contract.
    if (form.name.trim().length < 2) return 'Product name is required (min 2 chars)';
    if (form.name.trim().length > 200) return 'Product name is too long (max 200 chars)';
    if (form.description.trim().length < 10)
      return 'Description must be at least 10 characters';
    const price = parseFloat(form.price);
    if (isNaN(price) || price < 0) return 'Please enter a valid price';
    const stock = parseInt(form.stock, 10);
    if (isNaN(stock) || stock < 0) return 'Please enter a valid stock count';
    if (form.images.length === 0) return 'Please add at least one product image';
    if (form.videoUrl.trim() && !parseYouTubeId(form.videoUrl)) {
      return 'Video URL must be a valid YouTube link';
    }
    return null;
  };

  const handleSubmit = async () => {
    const error = validate();
    if (error) {
      Alert.alert('Validation Error', error);
      return;
    }

    const payload: ProductInput = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: parseFloat(form.price),
      stock: parseInt(form.stock, 10),
      category: form.category,
      images: form.images,
      // Send the canonical watch URL when valid; clear the field when blank.
      videoUrl: videoId ? youTubeWatchUrl(videoId) : undefined,
      productType: form.productType,
      occasions: form.occasions,
      tags: form.tags,
      suitableFor: form.suitableFor,
      ageGroup: form.ageGroup,
      matchingItems: form.matchingItems,
      isFeatured: form.isFeatured,
    };

    setSubmitting(true);
    try {
      if (mode === 'create') {
        await productService.create(payload);
        Alert.alert('Success', 'Product created successfully!', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } else if (initialProduct) {
        await productService.update(initialProduct._id, payload);
        Alert.alert('Success', 'Product updated successfully!', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      }
    } catch (err) {
      const error = err as { message?: string; errors?: Record<string, string> };
      // If the backend returned per-field errors, show them all.
      if (error.errors) {
        const fieldErrors = Object.entries(error.errors)
          .map(([k, v]) => `${k}: ${v}`)
          .join('\n');
        Alert.alert('Validation Failed', fieldErrors);
      } else {
        Alert.alert('Error', error.message || 'Operation failed');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = () => {
    if (!initialProduct) return;
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete "${initialProduct.name}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await productService.remove(initialProduct._id);
              Alert.alert('Deleted', 'Product deleted successfully', [
                { text: 'OK', onPress: () => router.back() },
              ]);
            } catch (err) {
              const error = err as { message?: string };
              Alert.alert('Error', error.message || 'Failed to delete product');
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Information</Text>

          <Input
            label="Product Name"
            required
            value={form.name}
            onChangeText={(v) => update('name', v)}
            placeholder="e.g. Premium Black Burkha"
            maxLength={200}
          />

          <Input
            label="Description"
            required
            value={form.description}
            onChangeText={(v) => update('description', v)}
            placeholder="Describe materials, sizing, care instructions..."
            multiline
            numberOfLines={5}
            style={styles.textarea}
            textAlignVertical="top"
          />

          <View style={styles.row}>
            <Input
              label="Price (PKR)"
              required
              value={form.price}
              onChangeText={(v) => update('price', v.replace(/[^0-9.]/g, ''))}
              placeholder="2999"
              keyboardType="decimal-pad"
              containerStyle={styles.halfInput}
            />
            <Input
              label="Stock"
              required
              value={form.stock}
              onChangeText={(v) => update('stock', v.replace(/[^0-9]/g, ''))}
              placeholder="50"
              keyboardType="number-pad"
              containerStyle={styles.halfInput}
            />
          </View>

          <CategoryPicker
            value={form.category}
            onChange={setCategory}
          />

          <View style={styles.featuredRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.featuredLabel}>Featured Product</Text>
              <Text style={styles.featuredHint}>
                Show this product on the home page
              </Text>
            </View>
            <Switch
              value={form.isFeatured}
              onValueChange={(v) => update('isFeatured', v)}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Images</Text>
          <ProductImagePicker
            images={form.images}
            onChange={(v) => update('images', v)}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Classification</Text>

          <ChipSelector<ProductType>
            label="Product type"
            hint={`Filtered for ${form.category}. Tap again to clear.`}
            options={productTypeOptions}
            value={form.productType}
            onChange={(v) => update('productType', v)}
            clearable
          />

          <ChipSelector<Occasion>
            label="Occasions"
            multiple
            options={OCCASION_OPTIONS}
            value={form.occasions}
            onChange={(v) => update('occasions', v)}
          />

          <ChipSelector<SuitableFor>
            label="Suitable for"
            multiple
            options={SUITABLE_FOR_OPTIONS}
            value={form.suitableFor}
            onChange={(v) => update('suitableFor', v)}
          />

          <TagInput
            label="Tags"
            hint="Free-form keywords for search (e.g. silk, embroidered)."
            placeholder="Add a tag"
            values={form.tags}
            onChange={(v) => update('tags', v)}
            lowercase
          />

          <TagInput
            label="Age group"
            hint="Especially useful for kids' items."
            placeholder="e.g. 3-5y"
            values={form.ageGroup}
            onChange={(v) => update('ageGroup', v)}
            suggestions={AGE_GROUP_SUGGESTIONS}
            lowercase
          />

          <MatchingItemsPicker
            values={form.matchingItems}
            excludeId={initialProduct?._id}
            onChange={(v) => update('matchingItems', v)}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Video (optional)</Text>
          <Input
            label="YouTube URL"
            value={form.videoUrl}
            onChangeText={(v) => update('videoUrl', v)}
            placeholder="https://youtu.be/..."
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            error={
              form.videoUrl.trim() && !videoId
                ? 'Not a valid YouTube link'
                : undefined
            }
          />

          {videoId ? (
            <TouchableOpacity
              style={styles.videoPreview}
              onPress={() => Linking.openURL(youTubeWatchUrl(videoId))}
              activeOpacity={0.85}
            >
              <Image
                source={{ uri: youTubeThumbnail(videoId) }}
                style={styles.videoThumb}
              />
              <View style={styles.videoOverlay}>
                <Ionicons name="logo-youtube" size={36} color="#fff" />
              </View>
              <Text style={styles.videoHint}>
                Tap to preview on YouTube. Saved with the product so the
                website can embed it.
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <Button
          title={mode === 'create' ? 'Create Product' : 'Update Product'}
          onPress={handleSubmit}
          loading={submitting}
          disabled={deleting}
          style={styles.submitButton}
        />

        {mode === 'edit' && initialProduct ? (
          <Button
            title="Delete Product"
            variant="danger"
            onPress={handleDelete}
            loading={deleting}
            disabled={submitting}
            style={styles.deleteButton}
          />
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl * 2,
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.md,
  },
  textarea: {
    minHeight: 100,
    paddingTop: spacing.md,
  },
  row: { flexDirection: 'row', gap: spacing.md },
  halfInput: { flex: 1 },
  featuredRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  featuredLabel: {
    fontSize: fontSize.base,
    fontWeight: '600',
    color: colors.text,
  },
  featuredHint: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  submitButton: { marginTop: spacing.sm },
  deleteButton: { marginTop: spacing.md },
  videoPreview: {
    marginTop: spacing.sm,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: '#000',
    position: 'relative',
  },
  videoThumb: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
  },
  videoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoHint: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    padding: spacing.sm,
    backgroundColor: colors.surface,
  },
});
