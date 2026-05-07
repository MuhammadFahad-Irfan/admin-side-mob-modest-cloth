import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  Image,
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { orderService } from '@/lib/services';
import {
  colors,
  spacing,
  fontSize,
  radii,
  formatPrice,
  formatDateTime,
  getStatusColor,
} from '@/lib/theme';
import type { IOrder, OrderStatus, PaymentStatus } from '@/types';

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

const PAYMENT_STATUSES: PaymentStatus[] = ['pending', 'paid', 'failed', 'refunded'];

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<IOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;

    orderService
      .get(id)
      .then((data) => {
        if (active) setOrder(data);
      })
      .catch((err: { message?: string }) => {
        if (active) {
          Alert.alert('Error', err.message || 'Failed to load order', [
            { text: 'OK', onPress: () => router.back() },
          ]);
        }
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [id, router]);

  const updateStatus = async (
    field: 'orderStatus' | 'paymentStatus',
    value: OrderStatus | PaymentStatus
  ) => {
    if (!order) return;
    setUpdating(true);
    try {
      const updated = await orderService.update(order._id, { [field]: value });
      setOrder(updated);
    } catch (err) {
      const error = err as { message?: string };
      Alert.alert('Error', error.message || 'Failed to update');
    } finally {
      setUpdating(false);
    }
  };

  const showStatusPicker = (
    field: 'orderStatus' | 'paymentStatus',
    options: readonly string[],
    currentValue: string
  ) => {
    Alert.alert(
      `Change ${field === 'orderStatus' ? 'Order' : 'Payment'} Status`,
      `Currently: ${currentValue}`,
      [
        ...options
          .filter((o) => o !== currentValue)
          .map((option) => ({
            text: option.charAt(0).toUpperCase() + option.slice(1),
            onPress: () =>
              updateStatus(field, option as OrderStatus | PaymentStatus),
          })),
        { text: 'Cancel', style: 'cancel' as const },
      ]
    );
  };

  const callCustomer = () => {
    if (order?.phone) Linking.openURL(`tel:${order.phone}`);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.center}>
        <Text>Order not found</Text>
      </View>
    );
  }

  const orderStatusColor = getStatusColor(order.orderStatus);
  const paymentStatusColor = getStatusColor(order.paymentStatus);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.headerCard}>
        <Text style={styles.orderNumberLabel}>Order Number</Text>
        <Text style={styles.orderNumber}>{order.orderNumber}</Text>
        <Text style={styles.orderDate}>{formatDateTime(order.createdAt)}</Text>

        <View style={styles.statusBadges}>
          <View style={[styles.badge, { backgroundColor: paymentStatusColor.bg }]}>
            <Text style={[styles.badgeText, { color: paymentStatusColor.text }]}>
              💳 {order.paymentStatus.toUpperCase()}
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: orderStatusColor.bg }]}>
            <Text style={[styles.badgeText, { color: orderStatusColor.text }]}>
              📦 {order.orderStatus.toUpperCase()}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Update Status</Text>
        <TouchableOpacity
          style={styles.statusButton}
          onPress={() =>
            showStatusPicker('orderStatus', ORDER_STATUSES, order.orderStatus)
          }
          disabled={updating}
          activeOpacity={0.7}
        >
          <View>
            <Text style={styles.statusButtonLabel}>Order Status</Text>
            <Text style={styles.statusButtonValue}>{order.orderStatus}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.statusButton}
          onPress={() =>
            showStatusPicker('paymentStatus', PAYMENT_STATUSES, order.paymentStatus)
          }
          disabled={updating}
          activeOpacity={0.7}
        >
          <View>
            <Text style={styles.statusButtonLabel}>Payment Status</Text>
            <Text style={styles.statusButtonValue}>{order.paymentStatus}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>

        {updating ? (
          <View style={styles.updatingRow}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.updatingText}>Updating...</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Customer</Text>

        <View style={styles.infoRow}>
          <Ionicons name="person-outline" size={18} color={colors.textSecondary} />
          <Text style={styles.infoText}>{order.customerName}</Text>
        </View>

        <TouchableOpacity style={styles.infoRow} onPress={callCustomer}>
          <Ionicons name="call-outline" size={18} color={colors.primary} />
          <Text style={[styles.infoText, styles.linkText]}>{order.phone}</Text>
        </TouchableOpacity>

        {order.email ? (
          <View style={styles.infoRow}>
            <Ionicons name="mail-outline" size={18} color={colors.textSecondary} />
            <Text style={styles.infoText}>{order.email}</Text>
          </View>
        ) : null}

        <View style={styles.infoRow}>
          <Ionicons
            name="location-outline"
            size={18}
            color={colors.textSecondary}
          />
          <Text style={styles.infoText}>
            {order.address}, {order.city}
          </Text>
        </View>

        {order.notes ? (
          <View style={styles.notesBox}>
            <Text style={styles.notesLabel}>Notes:</Text>
            <Text style={styles.notesText}>{order.notes}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Items ({order.products.length})</Text>
        {order.products.map((item, idx) => (
          <View key={idx} style={styles.itemRow}>
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.itemImage} />
            ) : (
              <View style={[styles.itemImage, styles.itemImagePlaceholder]}>
                <Ionicons name="cube-outline" size={20} color={colors.textMuted} />
              </View>
            )}
            <View style={styles.itemBody}>
              <Text style={styles.itemName} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={styles.itemMeta}>
                {item.quantity} × {formatPrice(item.price)}
              </Text>
            </View>
            <Text style={styles.itemTotal}>
              {formatPrice(item.price * item.quantity)}
            </Text>
          </View>
        ))}

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalAmount}>{formatPrice(order.totalAmount)}</Text>
        </View>

        <View style={styles.paymentMethodRow}>
          <Text style={styles.paymentMethodLabel}>Payment Method</Text>
          <Text style={styles.paymentMethodValue}>
            {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Easypaisa'}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, paddingBottom: spacing.xxl },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  headerCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  orderNumberLabel: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  orderNumber: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.text,
    fontFamily: 'monospace',
    marginTop: 2,
  },
  orderDate: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  statusBadges: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    flexWrap: 'wrap',
  },
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.full,
  },
  badgeText: { fontSize: fontSize.xs, fontWeight: '700' },
  section: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    fontSize: fontSize.base,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.md,
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.background,
    borderRadius: radii.md,
    marginBottom: spacing.sm,
  },
  statusButtonLabel: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  statusButtonValue: {
    fontSize: fontSize.base,
    color: colors.text,
    fontWeight: '700',
    textTransform: 'capitalize',
    marginTop: 2,
  },
  updatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  updatingText: { fontSize: fontSize.xs, color: colors.textSecondary },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  infoText: { fontSize: fontSize.sm, color: colors.text, flex: 1 },
  linkText: { color: colors.primary, fontWeight: '600' },
  notesBox: {
    backgroundColor: colors.background,
    padding: spacing.md,
    borderRadius: radii.md,
    marginTop: spacing.sm,
  },
  notesLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 4,
  },
  notesText: { fontSize: fontSize.sm, color: colors.text },
  itemRow: {
    flexDirection: 'row',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  itemImage: {
    width: 56,
    height: 56,
    borderRadius: radii.md,
    backgroundColor: colors.background,
  },
  itemImagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  itemBody: { flex: 1, justifyContent: 'center' },
  itemName: { fontSize: fontSize.sm, fontWeight: '600', color: colors.text },
  itemMeta: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  itemTotal: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.text,
    alignSelf: 'center',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
    marginTop: spacing.sm,
  },
  totalLabel: {
    fontSize: fontSize.base,
    fontWeight: '700',
    color: colors.text,
  },
  totalAmount: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.primary,
  },
  paymentMethodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    marginTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  paymentMethodLabel: { fontSize: fontSize.sm, color: colors.textSecondary },
  paymentMethodValue: {
    fontSize: fontSize.sm,
    color: colors.text,
    fontWeight: '600',
  },
});
