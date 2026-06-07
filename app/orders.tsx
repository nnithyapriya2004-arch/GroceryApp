import { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  SafeAreaView, StatusBar, ActivityIndicator, Alert, RefreshControl, Image
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../supabase.js';

const ORDER_STEPS = [
  { key: 'placed',      label: 'Order Placed',    emoji: '✅', color: '#16a34a' },
  { key: 'confirmed',   label: 'Confirmed',        emoji: '📋', color: '#0284c7' },
  { key: 'processing',  label: 'Processing',       emoji: '🔄', color: '#f59e0b' },
  { key: 'shipped',     label: 'Out for Delivery', emoji: '🚚', color: '#8b5cf6' },
  { key: 'delivered',   label: 'Delivered',        emoji: '🏠', color: '#16a34a' },
];

const STATUS_COLORS: any = {
  placed:     { bg: '#dcfce7', text: '#16a34a' },
  confirmed:  { bg: '#dbeafe', text: '#1d4ed8' },
  processing: { bg: '#fef3c7', text: '#d97706' },
  shipped:    { bg: '#ede9fe', text: '#7c3aed' },
  delivered:  { bg: '#dcfce7', text: '#16a34a' },
  cancelled:  { bg: '#fee2e2', text: '#ef4444' },
};

function getStepIndex(status: string) {
  return ORDER_STEPS.findIndex(s => s.key === status);
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

export default function OrdersScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchOrders();
    }, [])
  );

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData?.session?.user;

      // ✅ Not logged in — show empty
      if (!user) {
        setIsLoggedIn(false);
        setOrders([]);
        setLoading(false);
        return;
      }

      setIsLoggedIn(true);

      // ✅ Only fetch THIS user's orders by email
      const { data, error } = await supabase
        .from('Orders')
        .select('*')
        .eq('user_email', user.email)
        .order('created_at', { ascending: false });

      if (error) {
        Alert.alert('Error', error.message);
      } else {
        setOrders(data || []);
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to load orders.');
    }
    setLoading(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  const cancelOrder = async (orderId: string) => {
    Alert.alert('Cancel Order?', 'Are you sure?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Cancel Order', style: 'destructive',
        onPress: async () => {
          await supabase.from('Orders').update({ status: 'cancelled' }).eq('id', orderId);
          fetchOrders();
        }
      }
    ]);
  };

  const getStatusColor = (status: string) => STATUS_COLORS[status] || STATUS_COLORS.placed;

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0f2318" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>📦 My Orders</Text>
          <Text style={styles.headerSub}>Loading...</Text>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color="#4ade80" />
          <Text style={{ color: '#9ca3af', marginTop: 12, fontWeight: '600' }}>Loading your orders...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ✅ Not logged in
  if (!isLoggedIn) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0f2318" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>📦 My Orders</Text>
          <Text style={styles.headerSub}>0 orders</Text>
        </View>
        <View style={styles.emptyWrap}>
          <Text style={{ fontSize: 72, marginBottom: 16 }}>🔐</Text>
          <Text style={styles.emptyTitle}>Please Login First!</Text>
          <Text style={styles.emptySub}>Login to view your order history and track deliveries</Text>
          <TouchableOpacity style={styles.shopBtn} onPress={() => router.push('/login')}>
            <Text style={styles.shopBtnText}>🔐 Login Now →</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.shopBtn, { backgroundColor: '#dcfce7', marginTop: 10 }]}
            onPress={() => router.push('/')}
          >
            <Text style={[styles.shopBtnText, { color: '#16a34a' }]}>🛒 Browse Products</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f2318" />
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>📦 My Orders</Text>
          <Text style={styles.headerSub}>{orders.length} order{orders.length !== 1 ? 's' : ''}</Text>
        </View>
        <TouchableOpacity onPress={fetchOrders} style={styles.refreshBtn}>
          <Text style={{ fontSize: 18 }}>🔄</Text>
        </TouchableOpacity>
      </View>

      {orders.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={{ fontSize: 72, marginBottom: 16 }}>📦</Text>
          <Text style={styles.emptyTitle}>No orders yet!</Text>
          <Text style={styles.emptySub}>Your orders will appear here after you place them</Text>
          <TouchableOpacity style={styles.shopBtn} onPress={() => router.push('/')}>
            <Text style={styles.shopBtnText}>Start Shopping →</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 16 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4ade80']} />}
        >
          {orders.map((order) => {
            const isExpanded = expandedOrder === order.id;
            const statusColor = getStatusColor(order.status);
            const stepIndex = getStepIndex(order.status);
            const items = Array.isArray(order.items) ? order.items : [];

            return (
              <View key={order.id} style={styles.orderCard}>
                <TouchableOpacity
                  style={styles.orderHeader}
                  onPress={() => setExpandedOrder(isExpanded ? null : order.id)}
                  activeOpacity={0.8}
                >
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <Text style={styles.orderId}>Order #{order.id?.slice(-6).toUpperCase()}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: statusColor.bg }]}>
                        <Text style={[styles.statusText, { color: statusColor.text }]}>{order.status?.toUpperCase()}</Text>
                      </View>
                    </View>
                    <Text style={styles.orderDate}>{formatDate(order.created_at)}</Text>
                    <Text style={styles.orderItems}>
                      {items.length} item{items.length !== 1 ? 's' : ''} · <Text style={{ color: '#16a34a', fontWeight: '800' }}>₹{order.total}</Text>
                    </Text>
                  </View>
                  <Text style={{ fontSize: 18, color: '#9ca3af' }}>{isExpanded ? '▲' : '▼'}</Text>
                </TouchableOpacity>

                {order.status !== 'cancelled' && (
                  <View style={styles.trackingWrap}>
                    <View style={styles.trackingBar}>
                      {ORDER_STEPS.map((step, i) => (
                        <View key={step.key} style={styles.trackingStepWrap}>
                          <View style={[styles.trackingDot, i <= stepIndex ? { backgroundColor: step.color } : { backgroundColor: '#e5e7eb' }]}>
                            <Text style={{ fontSize: 10 }}>{i <= stepIndex ? step.emoji : '○'}</Text>
                          </View>
                          {i < ORDER_STEPS.length - 1 && (
                            <View style={[styles.trackingLine, i < stepIndex ? { backgroundColor: '#4ade80' } : { backgroundColor: '#e5e7eb' }]} />
                          )}
                        </View>
                      ))}
                    </View>
                    <View style={styles.trackingLabels}>
                      {ORDER_STEPS.map((step, i) => (
                        <Text key={step.key} style={[styles.trackingLabel, i === stepIndex && { color: '#0f2318', fontWeight: '800' }]}>
                          {step.label}
                        </Text>
                      ))}
                    </View>
                  </View>
                )}

                {order.status === 'cancelled' && (
                  <View style={styles.cancelledBanner}>
                    <Text style={styles.cancelledText}>❌ This order was cancelled</Text>
                  </View>
                )}

                {isExpanded && (
                  <View style={styles.expandedSection}>
                    <Text style={styles.expandedTitle}>🛒 Order Items</Text>
                    {items.map((item: any, i: number) => (
                      <View key={i} style={styles.itemRow}>
                        <View style={[styles.itemImageWrap, { backgroundColor: '#f5eeff' }]}>
                          {item.image ? (
                            <Image source={{ uri: item.image }} style={{ width: '100%', height: '100%', borderRadius: 10 }} resizeMode="cover" />
                          ) : (
                            <Text style={{ fontSize: 20 }}>{item.emoji || '🛒'}</Text>
                          )}
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.itemName}>{item.name}</Text>
                          <Text style={styles.itemDetail}>₹{item.price} × {item.qty} {item.unit}</Text>
                        </View>
                        <Text style={styles.itemSubtotal}>₹{item.subtotal}</Text>
                      </View>
                    ))}
                    <View style={styles.orderTotal}>
                      <Text style={styles.orderTotalLabel}>Total Paid</Text>
                      <Text style={styles.orderTotalValue}>₹{order.total}</Text>
                    </View>
                    {order.status === 'placed' && (
                      <TouchableOpacity style={styles.cancelBtn} onPress={() => cancelOrder(order.id)}>
                        <Text style={styles.cancelBtnText}>❌ Cancel Order</Text>
                      </TouchableOpacity>
                    )}
                    {order.status === 'delivered' && (
                      <View style={styles.deliveredBanner}>
                        <Text style={styles.deliveredText}>🎉 Order delivered! Enjoy your groceries!</Text>
                      </View>
                    )}
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: '#faf7ff' },
  header:           { backgroundColor: '#9b59b6', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16, flexDirection: 'row', alignItems: 'center' },
  headerTitle:      { color: '#fff', fontSize: 22, fontWeight: '900' },
  headerSub:        { color: '#f3e8ff', fontSize: 12, marginTop: 2 },
  refreshBtn:       { padding: 8 },
  emptyWrap:        { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyTitle:       { fontSize: 22, fontWeight: '800', color: '#3b0764', marginBottom: 8 },
  emptySub:         { fontSize: 14, color: '#c4b5fd', textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  shopBtn:          { backgroundColor: '#9b59b6', paddingHorizontal: 28, paddingVertical: 14, borderRadius: 30 },
  shopBtnText:      { color: '#fff', fontWeight: '800', fontSize: 15 },
  orderCard:        { backgroundColor: '#fff', borderRadius: 20, marginBottom: 16, elevation: 4, overflow: 'hidden', borderWidth: 1, borderColor: '#f5eeff' },
  orderHeader:      { padding: 16, flexDirection: 'row', alignItems: 'center' },
  orderId:          { fontSize: 15, fontWeight: '900', color: '#3b0764' },
  statusBadge:      { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statusText:       { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  orderDate:        { fontSize: 11, color: '#9ca3af', marginBottom: 4 },
  orderItems:       { fontSize: 13, color: '#6b7280', fontWeight: '600' },
  trackingWrap:     { paddingHorizontal: 16, paddingBottom: 16 },
  trackingBar:      { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  trackingStepWrap: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  trackingDot:      { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  trackingLine:     { flex: 1, height: 3, borderRadius: 2 },
  trackingLabels:   { flexDirection: 'row', justifyContent: 'space-between' },
  trackingLabel:    { fontSize: 8, color: '#9ca3af', fontWeight: '600', textAlign: 'center', flex: 1 },
  cancelledBanner:  { backgroundColor: '#fee2e2', marginHorizontal: 16, marginBottom: 12, borderRadius: 10, padding: 10, alignItems: 'center' },
  cancelledText:    { color: '#ef4444', fontWeight: '700', fontSize: 13 },
  expandedSection:  { borderTopWidth: 1, borderTopColor: '#f3f4f6', padding: 16 },
  expandedTitle:    { fontSize: 14, fontWeight: '800', color: '#0f2318', marginBottom: 12 },
  itemRow:          { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f5eeff', gap: 10 },
  itemImageWrap:    { width: 44, height: 44, borderRadius: 10, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  itemName:         { fontSize: 14, fontWeight: '700', color: '#3b0764' },
  itemDetail:       { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  itemSubtotal:     { fontSize: 14, fontWeight: '800', color: '#0f2318' },
  orderTotal:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 12, borderTopWidth: 2, borderTopColor: '#f3f4f6' },
  orderTotalLabel:  { fontSize: 15, fontWeight: '800', color: '#0f2318' },
  orderTotalValue:  { fontSize: 20, fontWeight: '900', color: '#16a34a' },
  cancelBtn:        { backgroundColor: '#fee2e2', borderRadius: 12, padding: 12, alignItems: 'center', marginTop: 12, borderWidth: 1, borderColor: '#fca5a5' },
  cancelBtnText:    { color: '#ef4444', fontWeight: '800', fontSize: 14 },
  deliveredBanner:  { backgroundColor: '#dcfce7', borderRadius: 12, padding: 12, alignItems: 'center', marginTop: 12 },
  deliveredText:    { color: '#16a34a', fontWeight: '700', fontSize: 13 },
});
