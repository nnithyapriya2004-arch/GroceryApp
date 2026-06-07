import { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  SafeAreaView, StatusBar, ActivityIndicator, Alert, RefreshControl, Clipboard
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../supabase.js';

const TYPE_INFO: any = {
  flat:          { emoji: '💰', label: 'Flat Discount',   color: '#16a34a', bg: '#dcfce7' },
  percentage:    { emoji: '📊', label: '% Discount',      color: '#1d4ed8', bg: '#dbeafe' },
  free_delivery: { emoji: '🚚', label: 'Free Delivery',   color: '#7c3aed', bg: '#ede9fe' },
  first_order:   { emoji: '🎉', label: 'First Order',     color: '#d97706', bg: '#fef3c7' },
};

function getCouponValue(coupon: any) {
  if (coupon.type === 'flat') return `-₹${coupon.value}`;
  if (coupon.type === 'percentage') return `-${coupon.value}%`;
  if (coupon.type === 'free_delivery') return 'FREE Delivery';
  return `₹${coupon.value} off`;
}

export default function CouponsScreen() {
  const router = useRouter();
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => { fetchCoupons(); }, [])
  );

  const fetchCoupons = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });
    if (!error) setCoupons(data || []);
    setLoading(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchCoupons();
    setRefreshing(false);
  };

  const copyCode = (code: string) => {
    Clipboard.setString(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
    Alert.alert('✅ Copied!', `Coupon code "${code}" copied!\n\nGo to Cart and apply it.`);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0f2318" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🎁 Coupons & Offers</Text>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color="#4ade80" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f2318" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12 }}>
          <Text style={{ color: '#4ade80', fontSize: 22 }}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>🎁 Coupons & Offers</Text>
          <Text style={styles.headerSub}>{coupons.length} offers available</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4ade80']} />}
      >
        {/* Banner */}
        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>🎉 Save More on Every Order!</Text>
          <Text style={styles.bannerSub}>Apply these coupons at checkout to get discounts</Text>
        </View>

        {coupons.length === 0 ? (
          <View style={{ alignItems: 'center', padding: 40 }}>
            <Text style={{ fontSize: 64 }}>🎁</Text>
            <Text style={{ fontSize: 18, fontWeight: '800', color: '#0f2318', marginTop: 12 }}>No coupons available</Text>
            <Text style={{ color: '#9ca3af', marginTop: 8 }}>Check back later for offers!</Text>
          </View>
        ) : (
          coupons.map(coupon => {
            const typeInfo = TYPE_INFO[coupon.type] || TYPE_INFO.flat;
            const isCopied = copiedCode === coupon.code;
            const usageLeft = coupon.max_uses - coupon.used_count;
            const usagePct = Math.round((coupon.used_count / coupon.max_uses) * 100);

            return (
              <View key={coupon.id} style={styles.couponCard}>
                {/* Left stripe */}
                <View style={[styles.couponStripe, { backgroundColor: typeInfo.color }]} />

                <View style={styles.couponContent}>
                  {/* Top row */}
                  <View style={styles.couponTop}>
                    <View style={[styles.typeBadge, { backgroundColor: typeInfo.bg }]}>
                      <Text style={{ fontSize: 14 }}>{typeInfo.emoji}</Text>
                      <Text style={[styles.typeBadgeText, { color: typeInfo.color }]}>{typeInfo.label}</Text>
                    </View>
                    <Text style={[styles.couponValue, { color: typeInfo.color }]}>
                      {getCouponValue(coupon)}
                    </Text>
                  </View>

                  {/* Description */}
                  <Text style={styles.couponDesc}>{coupon.description}</Text>

                  {/* Min order */}
                  {coupon.min_order > 0 && (
                    <Text style={styles.minOrder}>Min. order: ₹{coupon.min_order}</Text>
                  )}

                  {/* Usage bar */}
                  <View style={styles.usageWrap}>
                    <View style={styles.usageBar}>
                      <View style={[styles.usageFill, { width: `${usagePct}%`, backgroundColor: typeInfo.color }]} />
                    </View>
                    <Text style={styles.usageText}>{usageLeft} uses left</Text>
                  </View>

                  {/* Code + Copy */}
                  <View style={styles.codeRow}>
                    <View style={styles.codeBox}>
                      <Text style={styles.codeText}>{coupon.code}</Text>
                    </View>
                    <TouchableOpacity
                      style={[styles.copyBtn, { backgroundColor: isCopied ? '#16a34a' : typeInfo.color }]}
                      onPress={() => copyCode(coupon.code)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.copyBtnText}>{isCopied ? '✅ Copied!' : '📋 Copy Code'}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })
        )}

        <TouchableOpacity style={styles.shopBtn} onPress={() => router.push('/cart')}>
          <Text style={styles.shopBtnText}>🛒 Go to Cart & Apply →</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#f4f6f0' },
  header:         { backgroundColor: '#0f2318', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 16, flexDirection: 'row', alignItems: 'center' },
  headerTitle:    { color: '#fff', fontSize: 20, fontWeight: '900' },
  headerSub:      { color: '#86efac', fontSize: 11, marginTop: 1 },
  banner:         { backgroundColor: '#0f2318', borderRadius: 20, padding: 20, marginBottom: 16 },
  bannerTitle:    { color: '#4ade80', fontSize: 18, fontWeight: '900', marginBottom: 4 },
  bannerSub:      { color: '#86efac', fontSize: 13 },
  couponCard:     { backgroundColor: '#fff', borderRadius: 16, marginBottom: 14, elevation: 4, flexDirection: 'row', overflow: 'hidden' },
  couponStripe:   { width: 6 },
  couponContent:  { flex: 1, padding: 14 },
  couponTop:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  typeBadge:      { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  typeBadgeText:  { fontSize: 11, fontWeight: '800' },
  couponValue:    { fontSize: 22, fontWeight: '900' },
  couponDesc:     { fontSize: 14, fontWeight: '700', color: '#0f2318', marginBottom: 4 },
  minOrder:       { fontSize: 11, color: '#9ca3af', marginBottom: 8 },
  usageWrap:      { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  usageBar:       { flex: 1, height: 6, backgroundColor: '#f3f4f6', borderRadius: 3, overflow: 'hidden' },
  usageFill:      { height: '100%', borderRadius: 3 },
  usageText:      { fontSize: 11, color: '#9ca3af', fontWeight: '600' },
  codeRow:        { flexDirection: 'row', alignItems: 'center', gap: 10 },
  codeBox:        { flex: 1, backgroundColor: '#f3f4f6', borderRadius: 10, paddingVertical: 10, paddingHorizontal: 14, borderWidth: 2, borderColor: '#e5e7eb', borderStyle: 'dashed' },
  codeText:       { fontSize: 16, fontWeight: '900', color: '#0f2318', letterSpacing: 1 },
  copyBtn:        { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10 },
  copyBtnText:    { color: '#fff', fontWeight: '800', fontSize: 12 },
  shopBtn:        { backgroundColor: '#0f2318', borderRadius: 16, padding: 16, alignItems: 'center', marginTop: 8 },
  shopBtnText:    { color: '#4ade80', fontWeight: '900', fontSize: 15 },
});
