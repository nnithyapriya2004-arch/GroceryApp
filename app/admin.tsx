import { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  SafeAreaView, StatusBar, Alert, ActivityIndicator,
  RefreshControl, TextInput, Modal, Switch, Platform,
  KeyboardAvoidingView
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../supabase.js';

const ADMIN_EMAIL = 'n.nithyapriya2004@gmail.com';

const ORDER_STATUSES = [
  { key: 'placed',      label: 'Placed',          emoji: '✅', color: '#16a34a', bg: '#dcfce7' },
  { key: 'confirmed',   label: 'Confirmed',        emoji: '📋', color: '#1d4ed8', bg: '#dbeafe' },
  { key: 'processing',  label: 'Processing',       emoji: '🔄', color: '#d97706', bg: '#fef3c7' },
  { key: 'shipped',     label: 'Out for Delivery', emoji: '🚚', color: '#7c3aed', bg: '#ede9fe' },
  { key: 'delivered',   label: 'Delivered',        emoji: '🏠', color: '#16a34a', bg: '#dcfce7' },
  { key: 'cancelled',   label: 'Cancelled',        emoji: '❌', color: '#ef4444', bg: '#fee2e2' },
];

const ALL_PRODUCTS = [
  { name: 'Tomato', emoji: '🍅' }, { name: 'Carrot', emoji: '🥕' },
  { name: 'Onion', emoji: '🧅' }, { name: 'Spinach', emoji: '🥬' },
  { name: 'Potato', emoji: '🥔' }, { name: 'Capsicum', emoji: '🫑' },
  { name: 'Broccoli', emoji: '🥦' }, { name: 'Cauliflower', emoji: '🥦' },
  { name: 'Cabbage', emoji: '🥬' }, { name: 'Beetroot', emoji: '🟣' },
  { name: 'Cucumber', emoji: '🥒' }, { name: 'Bitter Gourd', emoji: '🥬' },
  { name: 'Lady Finger', emoji: '🫘' }, { name: 'Garlic', emoji: '🧄' },
  { name: 'Drumstick', emoji: '🌿' }, { name: 'Apple', emoji: '🍎' },
  { name: 'Banana', emoji: '🍌' }, { name: 'Mango', emoji: '🥭' },
  { name: 'Orange', emoji: '🍊' }, { name: 'Grapes', emoji: '🍇' },
  { name: 'Watermelon', emoji: '🍉' }, { name: 'Pomegranate', emoji: '🍎' },
  { name: 'Papaya', emoji: '🍈' }, { name: 'Pineapple', emoji: '🍍' },
  { name: 'Guava', emoji: '🍏' }, { name: 'Kiwi', emoji: '🥝' },
  { name: 'Strawberry', emoji: '🍓' }, { name: 'Milk', emoji: '🥛' },
  { name: 'Paneer', emoji: '🧀' }, { name: 'Eggs', emoji: '🥚' },
  { name: 'Butter', emoji: '🧈' }, { name: 'Curd', emoji: '🥛' },
  { name: 'Cheese', emoji: '🧀' }, { name: 'Ghee', emoji: '🫙' },
  { name: 'Lassi', emoji: '🥤' }, { name: 'Basmati Rice', emoji: '🍚' },
  { name: 'Toor Dal', emoji: '🫘' }, { name: 'Chana Dal', emoji: '🫘' },
  { name: 'Moong Dal', emoji: '🫘' }, { name: 'Wheat Flour', emoji: '🌾' },
  { name: 'Turmeric', emoji: '🟡' }, { name: 'Chilli Powder', emoji: '🌶️' },
  { name: 'Garam Masala', emoji: '🫙' }, { name: 'Sunflower Oil', emoji: '🌻' },
  { name: 'Coconut Oil', emoji: '🥥' }, { name: 'Olive Oil', emoji: '🫒' },
];

const COUPON_TYPES = [
  { key: 'flat',          label: 'Flat Discount',  emoji: '💰' },
  { key: 'percentage',    label: '% Discount',     emoji: '📊' },
  { key: 'free_delivery', label: 'Free Delivery',  emoji: '🚚' },
];

type Tab = 'dashboard' | 'orders' | 'stock' | 'coupons';

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
  });
}

export default function AdminScreen() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [orders, setOrders] = useState<any[]>([]);
  const [stock, setStock] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchOrder, setSearchOrder] = useState('');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);
  const [editingStock, setEditingStock] = useState<string | null>(null);
  const [newStockQty, setNewStockQty] = useState('');

  // Coupon form
  const [showCouponForm, setShowCouponForm] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newType, setNewType] = useState('flat');
  const [newValue, setNewValue] = useState('');
  const [newMinOrder, setNewMinOrder] = useState('');
  const [newMaxUses, setNewMaxUses] = useState('100');
  const [newDesc, setNewDesc] = useState('');
  const [savingCoupon, setSavingCoupon] = useState(false);

  useFocusEffect(useCallback(() => { checkAdminAndLoad(); }, []));

  const checkAdminAndLoad = async () => {
    setLoading(true);
    const { data } = await supabase.auth.getSession();
    const user = data?.session?.user;
    if (user?.email === ADMIN_EMAIL) {
      setIsAdmin(true);
      await Promise.all([fetchOrders(), fetchStock(), fetchCoupons()]);
    } else {
      setIsAdmin(false);
    }
    setLoading(false);
  };

  const fetchOrders = async () => {
    const { data } = await supabase.from('Orders').select('*').order('created_at', { ascending: false });
    setOrders(data || []);
  };

  const fetchStock = async () => {
    const { data } = await supabase.from('StockData').select('*').order('Stock_name');
    setStock(data || []);
  };

  const fetchCoupons = async () => {
    const { data } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
    setCoupons(data || []);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchOrders(), fetchStock(), fetchCoupons()]);
    setRefreshing(false);
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    setUpdatingOrder(orderId);
    const { error } = await supabase.from('Orders').update({ status: newStatus }).eq('id', orderId);
    if (error) { Alert.alert('Error', error.message); }
    else { setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o)); }
    setUpdatingOrder(null);
  };

  const updateStock = async (stockName: string, qty: number) => {
    const { error } = await supabase.from('StockData').update({ Available_quantity: qty }).eq('Stock_name', stockName);
    if (!error) {
      setStock(prev => prev.map(s => s.Stock_name === stockName ? { ...s, Available_quantity: qty } : s));
      setEditingStock(null);
      setNewStockQty('');
    }
  };

  const toggleCoupon = async (id: string, current: boolean) => {
    await supabase.from('coupons').update({ is_active: !current }).eq('id', id);
    setCoupons(prev => prev.map(c => c.id === id ? { ...c, is_active: !current } : c));
  };

  const deleteCoupon = async (id: string, code: string) => {
    Alert.alert('Delete Coupon', `Delete coupon "${code}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          await supabase.from('coupons').delete().eq('id', id);
          setCoupons(prev => prev.filter(c => c.id !== id));
        }
      }
    ]);
  };

  const saveCoupon = async () => {
    if (!newCode.trim()) { Alert.alert('Required', 'Enter coupon code'); return; }
    if (newType !== 'free_delivery' && !newValue.trim()) { Alert.alert('Required', 'Enter discount value'); return; }
    if (!newDesc.trim()) { Alert.alert('Required', 'Enter description'); return; }
    setSavingCoupon(true);
    const { error } = await supabase.from('coupons').insert([{
      code: newCode.trim().toUpperCase(),
      type: newType,
      value: parseFloat(newValue) || 0,
      min_order: parseFloat(newMinOrder) || 0,
      max_uses: parseInt(newMaxUses) || 100,
      used_count: 0,
      is_active: true,
      description: newDesc.trim(),
    }]);
    if (error) {
      Alert.alert('Error', error.message.includes('unique') ? 'Coupon code already exists!' : error.message);
    } else {
      setShowCouponForm(false);
      setNewCode(''); setNewType('flat'); setNewValue('');
      setNewMinOrder(''); setNewMaxUses('100'); setNewDesc('');
      fetchCoupons();
      Alert.alert('✅ Created!', `Coupon "${newCode.toUpperCase()}" added!`);
    }
    setSavingCoupon(false);
  };

  // Stats
  const totalOrders = orders.length;
  const totalRevenue = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + (o.total || 0), 0);
  const pendingOrders = orders.filter(o => o.status === 'placed').length;
  const deliveredOrders = orders.filter(o => o.status === 'delivered').length;
  const lowStockItems = stock.filter(s => s.Available_quantity <= 5).length;
  const activeCoupons = coupons.filter(c => c.is_active).length;

  const filteredOrders = orders.filter(o => {
    const matchStatus = filterStatus === 'all' || o.status === filterStatus;
    const matchSearch = searchOrder === '' ||
      o.id?.slice(-6).toUpperCase().includes(searchOrder.toUpperCase()) ||
      o.user_email?.toLowerCase().includes(searchOrder.toLowerCase());
    return matchStatus && matchSearch;
  });

  const getStatusInfo = (key: string) => ORDER_STATUSES.find(s => s.key === key) || ORDER_STATUSES[0];

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0f2318" />
        <View style={styles.header}><Text style={styles.headerTitle}>📊 Admin Panel</Text></View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color="#4ade80" />
          <Text style={{ color: '#9ca3af', marginTop: 12 }}>Loading admin panel...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0f2318" />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12 }}>
            <Text style={{ color: '#4ade80', fontSize: 22 }}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>📊 Admin Panel</Text>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 }}>
          <Text style={{ fontSize: 64, marginBottom: 16 }}>🔐</Text>
          <Text style={{ fontSize: 20, fontWeight: '900', color: '#0f2318', marginBottom: 8 }}>Access Denied</Text>
          <Text style={{ fontSize: 14, color: '#9ca3af', textAlign: 'center', marginBottom: 24 }}>
            Only admins can access this section.{'\n'}Please login with your admin account.
          </Text>
          <TouchableOpacity style={styles.loginBtn} onPress={() => router.push('/login')}>
            <Text style={styles.loginBtnText}>🔐 Login as Admin</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f2318" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12 }}>
          <Text style={{ color: '#4ade80', fontSize: 22 }}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>📊 Admin Panel</Text>
          <Text style={styles.headerSub}>NestGrocery Management</Text>
        </View>
        <TouchableOpacity onPress={onRefresh} style={{ padding: 8 }}>
          <Text style={{ fontSize: 20 }}>🔄</Text>
        </TouchableOpacity>
      </View>

      {/* Tab Bar */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabBarScroll}
        contentContainerStyle={{ paddingHorizontal: 8 }}
      >
        {([
          { key: 'dashboard', label: '📊 Dashboard' },
          { key: 'orders',    label: `📦 Orders${pendingOrders > 0 ? ` (${pendingOrders})` : ''}` },
          { key: 'stock',     label: `🗃️ Stock${lowStockItems > 0 ? ` ⚠️${lowStockItems}` : ''}` },
          { key: 'coupons',   label: `🎁 Coupons (${activeCoupons})` },
        ] as { key: Tab; label: string }[]).map(t => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tabBtn, tab === t.key && styles.tabBtnActive]}
            onPress={() => setTab(t.key)}
          >
            <Text style={[styles.tabBtnText, tab === t.key && styles.tabBtnTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4ade80']} />}
      >

        {/* ===== DASHBOARD ===== */}
        {tab === 'dashboard' && (
          <View>
            <Text style={styles.sectionTitle}>📈 Overview</Text>
            <View style={styles.statsGrid}>
              {[
                { label: 'Total Orders', value: totalOrders,     emoji: '📦', bg: '#dbeafe', color: '#1d4ed8' },
                { label: 'Revenue',      value: `₹${totalRevenue.toLocaleString()}`, emoji: '💰', bg: '#dcfce7', color: '#16a34a' },
                { label: 'Pending',      value: pendingOrders,   emoji: '⏳', bg: '#fef3c7', color: '#d97706' },
                { label: 'Delivered',    value: deliveredOrders, emoji: '✅', bg: '#dcfce7', color: '#16a34a' },
                { label: 'Low Stock',    value: lowStockItems,   emoji: '⚠️', bg: '#fef3c7', color: '#d97706' },
                { label: 'Coupons',      value: activeCoupons,   emoji: '🎁', bg: '#ede9fe', color: '#7c3aed' },
              ].map(stat => (
                <View key={stat.label} style={[styles.statCard, { backgroundColor: stat.bg }]}>
                  <Text style={{ fontSize: 24, marginBottom: 6 }}>{stat.emoji}</Text>
                  <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
              ))}
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>📊 Orders by Status</Text>
            <View style={styles.statusBreakdown}>
              {ORDER_STATUSES.map(s => {
                const count = orders.filter(o => o.status === s.key).length;
                const pct = totalOrders > 0 ? Math.round((count / totalOrders) * 100) : 0;
                return (
                  <View key={s.key} style={styles.statusRow}>
                    <Text style={{ fontSize: 16, width: 28 }}>{s.emoji}</Text>
                    <Text style={styles.statusRowLabel}>{s.label}</Text>
                    <View style={styles.statusBarWrap}>
                      <View style={[styles.statusBar, { width: `${Math.max(pct, 2)}%`, backgroundColor: s.color }]} />
                    </View>
                    <Text style={[styles.statusCount, { color: s.color }]}>{count}</Text>
                  </View>
                );
              })}
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>🕐 Recent Orders</Text>
            {orders.slice(0, 5).map(order => {
              const si = getStatusInfo(order.status);
              return (
                <TouchableOpacity
                  key={order.id}
                  style={styles.recentOrderCard}
                  onPress={() => { setTab('orders'); setExpandedOrder(order.id); }}
                  activeOpacity={0.8}
                >
                  <View style={[styles.recentOrderDot, { backgroundColor: si.bg }]}>
                    <Text style={{ fontSize: 14 }}>{si.emoji}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.recentOrderId}>#{order.id?.slice(-6).toUpperCase()}</Text>
                    <Text style={styles.recentOrderEmail} numberOfLines={1}>{order.user_email}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.recentOrderTotal}>₹{order.total}</Text>
                    <Text style={[styles.recentOrderStatus, { color: si.color }]}>{si.label}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* ===== ORDERS ===== */}
        {tab === 'orders' && (
          <View>
            <View style={styles.searchWrap}>
              <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Search by order ID or email..."
                placeholderTextColor="#9ca3af"
                value={searchOrder}
                onChangeText={setSearchOrder}
              />
              {searchOrder.length > 0 && (
                <TouchableOpacity onPress={() => setSearchOrder('')}>
                  <Text style={{ color: '#9ca3af' }}>✕</Text>
                </TouchableOpacity>
              )}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              {[{ key: 'all', label: 'All', emoji: '📋' }, ...ORDER_STATUSES].map(s => (
                <TouchableOpacity
                  key={s.key}
                  style={[styles.filterChip, filterStatus === s.key && styles.filterChipActive]}
                  onPress={() => setFilterStatus(s.key)}
                >
                  <Text style={{ fontSize: 12, marginRight: 4 }}>{s.emoji}</Text>
                  <Text style={[styles.filterChipText, filterStatus === s.key && { color: '#fff' }]}>
                    {s.label} ({s.key === 'all' ? orders.length : orders.filter(o => o.status === s.key).length})
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {filteredOrders.length === 0 ? (
              <View style={{ alignItems: 'center', padding: 40 }}>
                <Text style={{ fontSize: 48 }}>📭</Text>
                <Text style={{ color: '#9ca3af', marginTop: 8, fontWeight: '600' }}>No orders found</Text>
              </View>
            ) : (
              filteredOrders.map(order => {
                const si = getStatusInfo(order.status);
                const isExpanded = expandedOrder === order.id;
                const items = Array.isArray(order.items) ? order.items : [];
                return (
                  <View key={order.id} style={styles.orderCard}>
                    <TouchableOpacity
                      style={styles.orderHeader}
                      onPress={() => setExpandedOrder(isExpanded ? null : order.id)}
                      activeOpacity={0.8}
                    >
                      <View style={[styles.orderStatusDot, { backgroundColor: si.bg }]}>
                        <Text style={{ fontSize: 16 }}>{si.emoji}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <Text style={styles.orderId}>#{order.id?.slice(-6).toUpperCase()}</Text>
                          <View style={[styles.statusPill, { backgroundColor: si.bg }]}>
                            <Text style={[styles.statusPillText, { color: si.color }]}>{si.label.toUpperCase()}</Text>
                          </View>
                        </View>
                        <Text style={styles.orderEmail} numberOfLines={1}>{order.user_email}</Text>
                        <Text style={styles.orderMeta}>
                          {items.length} items · ₹{order.total} · {formatDate(order.created_at)}
                        </Text>
                      </View>
                      <Text style={{ color: '#9ca3af', fontSize: 18 }}>{isExpanded ? '▲' : '▼'}</Text>
                    </TouchableOpacity>

                    {isExpanded && (
                      <View style={styles.orderExpanded}>
                        <Text style={styles.expandLabel}>🛒 Items</Text>
                        {items.map((item: any, i: number) => (
                          <View key={i} style={styles.itemRow}>
                            <Text style={styles.itemName}>{item.name} × {item.qty}</Text>
                            <Text style={styles.itemSubtotal}>₹{item.subtotal}</Text>
                          </View>
                        ))}
                        {order.address && (
                          <View style={{ marginTop: 10 }}>
                            <Text style={styles.expandLabel}>📍 Address & Payment</Text>
                            <Text style={styles.addressText}>{order.address}</Text>
                          </View>
                        )}
                        <Text style={[styles.expandLabel, { marginTop: 12 }]}>🔄 Update Status</Text>
                        <View style={styles.statusButtons}>
                          {ORDER_STATUSES.map(s => (
                            <TouchableOpacity
                              key={s.key}
                              style={[
                                styles.statusUpdateBtn,
                                {
                                  borderColor: s.color,
                                  backgroundColor: order.status === s.key ? s.color : 'transparent'
                                }
                              ]}
                              onPress={() => {
                                if (order.status === s.key) return;
                                Alert.alert('Update Status', `Change to "${s.label}"?`, [
                                  { text: 'Cancel', style: 'cancel' },
                                  { text: 'Update ✅', onPress: () => updateOrderStatus(order.id, s.key) }
                                ]);
                              }}
                              disabled={updatingOrder === order.id}
                            >
                              {updatingOrder === order.id
                                ? <ActivityIndicator size="small" color={s.color} />
                                : <>
                                    <Text style={{ fontSize: 12 }}>{s.emoji}</Text>
                                    <Text style={[styles.statusUpdateText, { color: order.status === s.key ? '#fff' : s.color }]}>
                                      {s.label}
                                    </Text>
                                  </>
                              }
                            </TouchableOpacity>
                          ))}
                        </View>
                      </View>
                    )}
                  </View>
                );
              })
            )}
          </View>
        )}

        {/* ===== STOCK ===== */}
        {tab === 'stock' && (
          <View>
            {lowStockItems > 0 && (
              <View style={styles.warningBanner}>
                <Text style={styles.warningText}>⚠️ {lowStockItems} item{lowStockItems > 1 ? 's' : ''} running low on stock!</Text>
              </View>
            )}
            <Text style={styles.sectionTitle}>📦 Stock Levels</Text>
            <Text style={{ color: '#9ca3af', fontSize: 13, marginBottom: 12 }}>Tap Edit or use +/− to update quantity</Text>

            {stock.length === 0 ? (
              <View style={{ alignItems: 'center', padding: 40 }}>
                <Text style={{ fontSize: 48 }}>📭</Text>
                <Text style={{ color: '#9ca3af', marginTop: 8 }}>No stock data found</Text>
              </View>
            ) : (
              stock.map(item => {
                const qty = item.Available_quantity;
                const isLow = qty <= 5;
                const isOut = qty === 0;
                const isEditing = editingStock === item.Stock_name;
                const emoji = ALL_PRODUCTS.find(p => p.name === item.Stock_name)?.emoji || '📦';
                return (
                  <View key={item.Stock_name} style={[styles.stockCard, isLow && styles.stockCardLow]}>
                    <View style={[styles.stockEmoji, { backgroundColor: isOut ? '#fee2e2' : isLow ? '#fef3c7' : '#dcfce7' }]}>
                      <Text style={{ fontSize: 22 }}>{emoji}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.stockName}>{item.Stock_name}</Text>
                      <Text style={[styles.stockQty, { color: isOut ? '#ef4444' : isLow ? '#d97706' : '#16a34a' }]}>
                        {isOut ? '❌ Out of stock' : isLow ? `⚠️ Only ${qty} left` : `✅ ${qty} in stock`}
                      </Text>
                    </View>
                    {isEditing ? (
                      <View style={styles.editWrap}>
                        <TextInput
                          style={styles.editInput}
                          value={newStockQty}
                          onChangeText={setNewStockQty}
                          keyboardType="number-pad"
                          autoFocus
                          placeholder="Qty"
                          placeholderTextColor="#9ca3af"
                        />
                        <TouchableOpacity
                          style={styles.editSaveBtn}
                          onPress={() => {
                            const q = parseInt(newStockQty);
                            if (!isNaN(q) && q >= 0) updateStock(item.Stock_name, q);
                            else Alert.alert('Invalid', 'Enter a valid quantity');
                          }}
                        >
                          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>Save</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.editCancelBtn}
                          onPress={() => { setEditingStock(null); setNewStockQty(''); }}
                        >
                          <Text style={{ color: '#ef4444', fontWeight: '800', fontSize: 12 }}>✕</Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <View style={styles.stockActions}>
                        <TouchableOpacity
                          style={styles.editBtn}
                          onPress={() => { setEditingStock(item.Stock_name); setNewStockQty(String(qty)); }}
                        >
                          <Text style={styles.editBtnText}>✏️ Edit</Text>
                        </TouchableOpacity>
                        <View style={styles.qtyBtns}>
                          <TouchableOpacity
                            style={[styles.stockQtyBtn, { backgroundColor: '#fee2e2' }]}
                            onPress={() => qty > 0 && updateStock(item.Stock_name, qty - 1)}
                          >
                            <Text style={{ color: '#ef4444', fontWeight: '900' }}>−</Text>
                          </TouchableOpacity>
                          <Text style={styles.qtyVal}>{qty}</Text>
                          <TouchableOpacity
                            style={[styles.stockQtyBtn, { backgroundColor: '#dcfce7' }]}
                            onPress={() => updateStock(item.Stock_name, qty + 1)}
                          >
                            <Text style={{ color: '#16a34a', fontWeight: '900' }}>+</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    )}
                  </View>
                );
              })
            )}
          </View>
        )}

        {/* ===== COUPONS ===== */}
        {tab === 'coupons' && (
          <View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <Text style={styles.sectionTitle}>🎁 Manage Coupons</Text>
              <TouchableOpacity style={styles.addCouponBtn} onPress={() => setShowCouponForm(true)}>
                <Text style={styles.addCouponBtnText}>+ New Coupon</Text>
              </TouchableOpacity>
            </View>

            {coupons.length === 0 ? (
              <View style={{ alignItems: 'center', padding: 40 }}>
                <Text style={{ fontSize: 48 }}>🎁</Text>
                <Text style={{ color: '#9ca3af', marginTop: 8 }}>No coupons yet. Create one!</Text>
              </View>
            ) : (
              coupons.map(coupon => {
                const typeColorMap: any = {
                  flat: { emoji: '💰', color: '#16a34a' },
                  percentage: { emoji: '📊', color: '#1d4ed8' },
                  free_delivery: { emoji: '🚚', color: '#7c3aed' },
                };
                const typeInfo = typeColorMap[coupon.type] || { emoji: '🎁', color: '#16a34a' };
                const usagePct = coupon.max_uses > 0 ? Math.round((coupon.used_count / coupon.max_uses) * 100) : 0;

                return (
                  <View key={coupon.id} style={[styles.couponCard, !coupon.is_active && { opacity: 0.6 }]}>
                    <View style={styles.couponCardTop}>
                      <View style={styles.couponCardLeft}>
                        <Text style={{ fontSize: 24 }}>{typeInfo.emoji}</Text>
                        <View>
                          <Text style={styles.couponCode}>{coupon.code}</Text>
                          <Text style={styles.couponTypeText}>
                            {coupon.type === 'flat' ? `₹${coupon.value} off`
                              : coupon.type === 'percentage' ? `${coupon.value}% off`
                              : 'Free Delivery'}
                            {coupon.min_order > 0 ? ` · Min ₹${coupon.min_order}` : ''}
                          </Text>
                        </View>
                      </View>
                      <Switch
                        value={coupon.is_active}
                        onValueChange={() => toggleCoupon(coupon.id, coupon.is_active)}
                        trackColor={{ false: '#e5e7eb', true: '#4ade80' }}
                        thumbColor={coupon.is_active ? '#0f2318' : '#fff'}
                      />
                    </View>
                    <Text style={styles.couponDesc}>{coupon.description}</Text>
                    <View style={styles.couponUsageRow}>
                      <View style={styles.couponUsageBar}>
                        <View style={[styles.couponUsageFill, { width: `${Math.max(usagePct, 2)}%`, backgroundColor: typeInfo.color }]} />
                      </View>
                      <Text style={styles.couponUsageText}>{coupon.used_count}/{coupon.max_uses} used</Text>
                    </View>
                    <TouchableOpacity style={styles.deleteCouponBtn} onPress={() => deleteCoupon(coupon.id, coupon.code)}>
                      <Text style={styles.deleteCouponText}>🗑️ Delete Coupon</Text>
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </View>
        )}
      </ScrollView>

      {/* ===== NEW COUPON MODAL ===== */}
      <Modal visible={showCouponForm} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>🎁 Create New Coupon</Text>

              <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 500 }}>
                <Text style={styles.formLabel}>Coupon Code *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. SAVE50"
                  placeholderTextColor="#9ca3af"
                  value={newCode}
                  onChangeText={t => setNewCode(t.toUpperCase())}
                  autoCapitalize="characters"
                />

                <Text style={styles.formLabel}>Discount Type *</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                  {COUPON_TYPES.map(t => (
                    <TouchableOpacity
                      key={t.key}
                      style={[styles.typeChip, newType === t.key && styles.typeChipActive]}
                      onPress={() => setNewType(t.key)}
                    >
                      <Text style={{ fontSize: 16 }}>{t.emoji}</Text>
                      <Text style={[styles.typeChipText, newType === t.key && { color: '#fff' }]}>{t.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {newType !== 'free_delivery' && (
                  <>
                    <Text style={styles.formLabel}>
                      {newType === 'flat' ? 'Discount Amount (₹) *' : 'Discount Percentage (%) *'}
                    </Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder={newType === 'flat' ? 'e.g. 50' : 'e.g. 10'}
                      placeholderTextColor="#9ca3af"
                      value={newValue}
                      onChangeText={setNewValue}
                      keyboardType="numeric"
                    />
                  </>
                )}

                <Text style={styles.formLabel}>Min. Order Amount (₹)</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="0 = no minimum"
                  placeholderTextColor="#9ca3af"
                  value={newMinOrder}
                  onChangeText={setNewMinOrder}
                  keyboardType="numeric"
                />

                <Text style={styles.formLabel}>Max Uses</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="100"
                  placeholderTextColor="#9ca3af"
                  value={newMaxUses}
                  onChangeText={setNewMaxUses}
                  keyboardType="numeric"
                />

                <Text style={styles.formLabel}>Description *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. ₹50 off on your first order"
                  placeholderTextColor="#9ca3af"
                  value={newDesc}
                  onChangeText={setNewDesc}
                />

                <TouchableOpacity
                  style={[styles.saveBtn, savingCoupon && { backgroundColor: '#9ca3af' }]}
                  onPress={saveCoupon}
                  disabled={savingCoupon}
                >
                  {savingCoupon
                    ? <ActivityIndicator color="#4ade80" />
                    : <Text style={styles.saveBtnText}>✅ Create Coupon</Text>
                  }
                </TouchableOpacity>

                <TouchableOpacity style={styles.cancelFormBtn} onPress={() => setShowCouponForm(false)}>
                  <Text style={styles.cancelFormBtnText}>Cancel</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:          { flex: 1, backgroundColor: '#f4f6f0' },
  header:             { backgroundColor: '#0f2318', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 16, flexDirection: 'row', alignItems: 'center' },
  headerTitle:        { color: '#fff', fontSize: 20, fontWeight: '900', flex: 1 },
  headerSub:          { color: '#86efac', fontSize: 11, marginTop: 1 },
  loginBtn:           { backgroundColor: '#0f2318', paddingHorizontal: 28, paddingVertical: 14, borderRadius: 30 },
  loginBtnText:       { color: '#4ade80', fontWeight: '800', fontSize: 15 },
  tabBarScroll:       { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f0f0f0', maxHeight: 52 },
  tabBtn:             { paddingHorizontal: 16, paddingVertical: 14 },
  tabBtnActive:       { borderBottomWidth: 3, borderBottomColor: '#16a34a' },
  tabBtnText:         { fontSize: 12, fontWeight: '700', color: '#9ca3af' },
  tabBtnTextActive:   { color: '#0f2318', fontWeight: '900' },
  sectionTitle:       { fontSize: 16, fontWeight: '900', color: '#0f2318', marginBottom: 12 },
  statsGrid:          { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard:           { borderRadius: 16, padding: 14, alignItems: 'center', flex: 1, minWidth: '28%' },
  statValue:          { fontSize: 18, fontWeight: '900', marginBottom: 2 },
  statLabel:          { fontSize: 10, color: '#6b7280', fontWeight: '600', textAlign: 'center' },
  statusBreakdown:    { backgroundColor: '#fff', borderRadius: 16, padding: 16, elevation: 3 },
  statusRow:          { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 8 },
  statusRowLabel:     { fontSize: 12, fontWeight: '600', color: '#374151', width: 110 },
  statusBarWrap:      { flex: 1, height: 8, backgroundColor: '#f3f4f6', borderRadius: 4, overflow: 'hidden' },
  statusBar:          { height: '100%', borderRadius: 4 },
  statusCount:        { fontSize: 13, fontWeight: '800', width: 24, textAlign: 'right' },
  recentOrderCard:    { backgroundColor: '#fff', borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', marginBottom: 8, elevation: 2, gap: 10 },
  recentOrderDot:     { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  recentOrderId:      { fontSize: 14, fontWeight: '800', color: '#0f2318' },
  recentOrderEmail:   { fontSize: 11, color: '#9ca3af' },
  recentOrderTotal:   { fontSize: 15, fontWeight: '900', color: '#0f2318' },
  recentOrderStatus:  { fontSize: 10, fontWeight: '700' },
  searchWrap:         { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 4, marginBottom: 12, elevation: 3 },
  searchInput:        { flex: 1, paddingVertical: 12, fontSize: 14, color: '#111827' },
  filterChip:         { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#e5e7eb', marginRight: 8 },
  filterChipActive:   { backgroundColor: '#0f2318', borderColor: '#0f2318' },
  filterChipText:     { fontSize: 11, fontWeight: '700', color: '#374151' },
  orderCard:          { backgroundColor: '#fff', borderRadius: 16, marginBottom: 12, elevation: 3, overflow: 'hidden' },
  orderHeader:        { padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  orderStatusDot:     { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  orderId:            { fontSize: 14, fontWeight: '900', color: '#0f2318' },
  orderEmail:         { fontSize: 11, color: '#9ca3af', marginTop: 1 },
  orderMeta:          { fontSize: 11, color: '#6b7280', marginTop: 2 },
  statusPill:         { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  statusPillText:     { fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  orderExpanded:      { borderTopWidth: 1, borderTopColor: '#f3f4f6', padding: 14 },
  expandLabel:        { fontSize: 12, fontWeight: '800', color: '#0f2318', marginBottom: 8 },
  itemRow:            { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: '#f9fafb' },
  itemName:           { fontSize: 13, color: '#374151' },
  itemSubtotal:       { fontSize: 13, fontWeight: '700', color: '#0f2318' },
  addressText:        { fontSize: 12, color: '#6b7280', lineHeight: 18 },
  statusButtons:      { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  statusUpdateBtn:    { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 10, borderWidth: 1.5 },
  statusUpdateText:   { fontSize: 11, fontWeight: '700' },
  warningBanner:      { backgroundColor: '#fef3c7', borderRadius: 12, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#fde68a', alignItems: 'center' },
  warningText:        { color: '#d97706', fontWeight: '700', fontSize: 13 },
  stockCard:          { backgroundColor: '#fff', borderRadius: 14, padding: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 8, elevation: 2, gap: 10 },
  stockCardLow:       { borderWidth: 1.5, borderColor: '#fde68a' },
  stockEmoji:         { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  stockName:          { fontSize: 14, fontWeight: '700', color: '#0f2318', marginBottom: 2 },
  stockQty:           { fontSize: 11, fontWeight: '600' },
  stockActions:       { alignItems: 'flex-end', gap: 6 },
  editBtn:            { backgroundColor: '#f3f4f6', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  editBtnText:        { fontSize: 11, fontWeight: '700', color: '#374151' },
  qtyBtns:            { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stockQtyBtn:        { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  qtyVal:             { fontSize: 14, fontWeight: '900', color: '#0f2318', minWidth: 28, textAlign: 'center' },
  editWrap:           { flexDirection: 'row', alignItems: 'center', gap: 6 },
  editInput:          { borderWidth: 2, borderColor: '#4ade80', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, width: 70, fontSize: 14, color: '#0f2318', backgroundColor: '#f0fdf4' },
  editSaveBtn:        { backgroundColor: '#16a34a', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8 },
  editCancelBtn:      { backgroundColor: '#fee2e2', paddingHorizontal: 8, paddingVertical: 7, borderRadius: 8 },
  addCouponBtn:       { backgroundColor: '#0f2318', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12 },
  addCouponBtnText:   { color: '#4ade80', fontWeight: '800', fontSize: 13 },
  couponCard:         { backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 12, elevation: 3 },
  couponCardTop:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  couponCardLeft:     { flexDirection: 'row', alignItems: 'center', gap: 10 },
  couponCode:         { fontSize: 16, fontWeight: '900', color: '#0f2318' },
  couponTypeText:     { fontSize: 12, color: '#9ca3af', marginTop: 1 },
  couponDesc:         { fontSize: 13, color: '#6b7280', marginBottom: 8 },
  couponUsageRow:     { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  couponUsageBar:     { flex: 1, height: 6, backgroundColor: '#f3f4f6', borderRadius: 3, overflow: 'hidden' },
  couponUsageFill:    { height: '100%', borderRadius: 3 },
  couponUsageText:    { fontSize: 11, color: '#9ca3af', fontWeight: '600' },
  deleteCouponBtn:    { alignSelf: 'flex-start', backgroundColor: '#fee2e2', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  deleteCouponText:   { color: '#ef4444', fontWeight: '700', fontSize: 12 },
  modalOverlay:       { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard:          { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 30, maxHeight: '90%' },
  modalTitle:         { fontSize: 20, fontWeight: '900', color: '#0f2318', marginBottom: 16 },
  formLabel:          { fontSize: 12, fontWeight: '800', color: '#374151', marginBottom: 6, marginTop: 10 },
  formInput:          { borderWidth: 2, borderColor: '#e5e7eb', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: '#111827', backgroundColor: '#f9fafb', marginBottom: 4 },
  typeChip:           { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 10, borderRadius: 12, backgroundColor: '#f3f4f6', borderWidth: 2, borderColor: '#e5e7eb' },
  typeChipActive:     { backgroundColor: '#0f2318', borderColor: '#0f2318' },
  typeChipText:       { fontSize: 11, fontWeight: '700', color: '#374151' },
  saveBtn:            { backgroundColor: '#0f2318', borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 16 },
  saveBtnText:        { color: '#4ade80', fontWeight: '900', fontSize: 15 },
  cancelFormBtn:      { borderRadius: 14, padding: 14, alignItems: 'center', marginTop: 8, borderWidth: 2, borderColor: '#e5e7eb' },
  cancelFormBtnText:  { color: '#9ca3af', fontWeight: '700', fontSize: 14 },
});
