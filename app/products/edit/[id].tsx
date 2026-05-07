import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import ProductForm from '@/components/ProductForm';
import { productService } from '@/lib/services';
import { colors, fontSize, spacing } from '@/lib/theme';
import type { IProduct } from '@/types';

export default function EditProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<IProduct | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let active = true;

    productService
      .get(id)
      .then((data) => {
        if (active) setProduct(data);
      })
      .catch((err: { message?: string }) => {
        if (active) {
          Alert.alert('Error', err.message || 'Failed to load product', [
            { text: 'OK', onPress: () => router.back() },
          ]);
        }
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [id, router]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Product not found</Text>
      </View>
    );
  }

  return <ProductForm mode="edit" initialProduct={product} />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  error: { fontSize: fontSize.base, color: colors.error },
});
