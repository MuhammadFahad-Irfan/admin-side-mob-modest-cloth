import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Button from '@/components/Button';
import { orderService } from '@/lib/services';
import { useAuth } from '@/context/AuthContext';
import {
  colors,
  fontSize,
  radii,
  spacing,
  formatPrice,
  formatDateTime,
  getStatusColor,
} from '@/lib/theme';
import type { IOrder } from '@/types';

export default function OrderLookupScreen() {
  const router = useRouter();
  const { logout } = useAuth();
  const [orderNumber, setOrderNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<IOrder | null>(null);
  const [error, setError] = useState<string | null>(null);

  const lookup = async () => {
    const trimmed = orderNumber.trim();
    if (!trimmed) {
      setError('Please enter an order number.');
      setResult(null);
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const order = await orderService.lookupByOrderNumber(trimmed);
      setResult(order);
    } catch (err) {
      const e = err as { message?: string; status?: number };
      if (e.status === 401) {
        await logout();
        return;
      }
      setError(
        e.status === 404
          ? `No order found with number "${trimmed}".`
          : e.message || 'Failed to look up order'
      );
    } finally {
      setLoading(false);
    }
  };

  const clear = () => {
    setOrderNumber('');
    setResult(null);
    setError(null);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.title}>Find Order</Text>
          <Text style={styles.subtitle}>
            Enter the order number to view details and update status.
          </Text>

          <View style={styles.inputRow}>
            <Ionicons
              name="receipt-outline"
              size={18}
              color={colors.textMuted}
            />
            <TextInput
              value={orderNumber}
              onChangeText={(v) => {
                setOrderNumber(v);
                if (error) setError(null);
              }}
              onSubmitEditing={lookup}
              placeholder="e.g. ORD-1234"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="characters"
              autoCorrect={false}
              returnKeyType="search"
              style={styles.input}
            />
            {orderNumber ? (
              <TouchableOpacity onPress={clear} hitSlop={8}>
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={colors.textMuted}
                />
              </TouchableOpacity>
            ) : null}
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Button
            title="Look Up Order"
            onPress={lookup}
            loading={loading}
            disabled={!orderNumber.trim()}
            style={styles.submit}
          />
        </View>

        {result ? <ResultCard order={result} onOpen={() => router.push(`/orders/${result._id}`)} /> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function ResultCard({ order, onOpen }: { order: IOrder; onOpen: () => void }) {
  const orderColor = getStatusColor(order.orderStatus);
  const payColor = getStatusColor(order.paymentStatus);

  return (
    <TouchableOpacity
      style={styles.resultCard}
      onPress={onOpen}
      activeOpacity={0.7}
    >
      <View style={styles.resultHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.resultLabel}>ORDER</Text>
          <Text style={styles.resultNumber}>{order.orderNumber}</Text>
          <Text style={styles.resultDate}>{formatDateTime(order.createdAt)}</Text>
        </View>
        <Ionicons name="chevron-forward" size={22} color={colors.textMuted} />
      </View>

      <View style={styles.resultBadges}>
        <View style={[styles.badge, { backgroundColor: payColor.bg }]}>
          <Text style={[styles.badgeText, { color: payColor.text }]}>
            💳 {order.paymentStatus.toUpperCase()}
          </Text>
        </View>
        <View style={[styles.badge, { backgroundColor: orderColor.bg }]}>
          <Text style={[styles.badgeText, { color: orderColor.text }]}>
            📦 {order.orderStatus.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.resultRow}>
        <Ionicons name="person-outline" size={16} color={colors.textSecondary} />
        <Text style={styles.resultText}>{order.customerName}</Text>
      </View>
      <View style={styles.resultRow}>
        <Ionicons name="call-outline" size={16} color={colors.textSecondary} />
        <Text style={styles.resultText}>{order.phone}</Text>
      </View>
      <View style={styles.resultRow}>
        <Ionicons
          name="location-outline"
          size={16}
          color={colors.textSecondary}
        />
        <Text style={styles.resultText} numberOfLines={2}>
          {order.address}, {order.city}
        </Text>
      </View>

      <View style={styles.resultFooter}>
        <Text style={styles.itemsCount}>
          {order.products.length} item{order.products.length === 1 ? '' : 's'}
        </Text>
        <Text style={styles.totalAmount}>{formatPrice(order.totalAmount)}</Text>
      </View>

      <Text style={styles.openHint}>Tap to view full details & update status</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    minHeight: 48,
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: fontSize.base,
    color: colors.text,
    paddingVertical: spacing.sm,
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace' }),
  },
  error: {
    color: colors.error,
    fontSize: fontSize.sm,
    marginTop: spacing.sm,
  },
  submit: { marginTop: spacing.md },
  resultCard: {
    marginTop: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  resultLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
  resultNumber: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.text,
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace' }),
    marginTop: 2,
  },
  resultDate: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  resultBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  badgeText: { fontSize: fontSize.xs, fontWeight: '700' },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 4,
  },
  resultText: { fontSize: fontSize.sm, color: colors.text, flex: 1 },
  resultFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  itemsCount: { fontSize: fontSize.sm, color: colors.textSecondary },
  totalAmount: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.primary,
  },
  openHint: {
    fontSize: fontSize.xs,
    color: colors.primary,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: spacing.sm,
  },
});
