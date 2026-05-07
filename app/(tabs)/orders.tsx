import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { orderService } from '@/lib/services';
import { useAuth } from '@/context/AuthContext';
import {
  colors,
  spacing,
  fontSize,
  radii,
  formatPrice,
  formatDate,
  getStatusColor,
} from '@/lib/theme';
import type { IOrder, OrderStatus } from '@/types';

const FILTERS: { value: OrderStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function OrdersScreen() {
  const router = useRouter();
  const { logout } = useAuth();
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');

  const loadOrders = useCallback(
    async (showLoader = true) => {
      if (showLoader) setLoading(true);
      try {
        const data = await orderService.list({
          limit: 50,
          orderStatus: filter !== 'all' ? filter : undefined,
        });
        setOrders(data.orders);
      } catch (err) {
        const error = err as { message?: string; status?: number };
        if (error.status === 401) {
          await logout();
          return;
        }
        Alert.alert('Error', error.message || 'Failed to load orders');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [filter, logout]
  );

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadOrders(false);
  };

  const renderOrder = ({ item }: { item: IOrder }) => {
    const orderStatusColor = getStatusColor(item.orderStatus);
    const paymentStatusColor = getStatusColor(item.paymentStatus);

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/orders/${item._id}`)}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.orderNumber}>{item.orderNumber}</Text>
          <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
        </View>

        <View style={styles.customerRow}>
          <Ionicons name="person-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.customerName} numberOfLines={1}>
            {item.customerName}
          </Text>
        </View>

        <View style={styles.customerRow}>
          <Ionicons name="call-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.phone}>{item.phone}</Text>
        </View>

        <Text style={styles.itemsText}>
          {item.products.length} item{item.products.length !== 1 ? 's' : ''} ·{' '}
          {item.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Easypaisa'}
        </Text>

        <View style={styles.cardFooter}>
          <View style={styles.statusRow}>
            <View
              style={[styles.badge, { backgroundColor: paymentStatusColor.bg }]}
            >
              <Text style={[styles.badgeText, { color: paymentStatusColor.text }]}>
                {item.paymentStatus.toUpperCase()}
              </Text>
            </View>
            <View
              style={[styles.badge, { backgroundColor: orderStatusColor.bg }]}
            >
              <Text style={[styles.badgeText, { color: orderStatusColor.text }]}>
                {item.orderStatus.toUpperCase()}
              </Text>
            </View>
          </View>
          <Text style={styles.total}>{formatPrice(item.totalAmount)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {FILTERS.map((f) => {
          const isActive = filter === f.value;
          return (
            <TouchableOpacity
              key={f.value}
              onPress={() => setFilter(f.value)}
              style={[styles.filterChip, isActive && styles.filterChipActive]}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.filterChipText,
                  isActive && styles.filterChipTextActive,
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item._id}
          renderItem={renderOrder}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={64} color={colors.textMuted} />
              <Text style={styles.emptyTitle}>No orders yet</Text>
              <Text style={styles.emptySubtitle}>
                Orders will appear here when customers place them
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  filterRow: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  filterChipTextActive: { color: '#fff' },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  orderNumber: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.text,
    fontFamily: 'monospace',
  },
  date: { fontSize: fontSize.xs, color: colors.textSecondary },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  customerName: {
    fontSize: fontSize.sm,
    color: colors.text,
    fontWeight: '600',
    flex: 1,
  },
  phone: { fontSize: fontSize.xs, color: colors.textSecondary },
  itemsText: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  statusRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    flex: 1,
    flexWrap: 'wrap',
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radii.full,
  },
  badgeText: { fontSize: 10, fontWeight: '700' },
  total: { fontSize: fontSize.base, fontWeight: '700', color: colors.primary },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
    marginTop: spacing.xxl,
  },
  emptyTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.md,
  },
  emptySubtitle: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});
