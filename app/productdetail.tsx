import { useState, useEffect } from 'react';
import {
  View, Text, Image, TouchableOpacity, StyleSheet,
  SafeAreaView, StatusBar, ScrollView, Alert
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase } from '../supabase.js';
import { addToCart, toggleGlobalWishlist, globalCart, globalWishlist, cartListeners, wishlistListeners, updateQty } from './index';

export default function ProductDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [cart, setCart] = useState<any[]>([...globalCart]);
  const [wishlist, setWishlist] = useState<any[]>([...globalWishlist]);
  const [stock, setStock] = useState<number | null>(null);

  // Parse product from params
  const product = {
    id: Number(params.id),
    name: params.name as string,
    price: Number(params.price),
    unit: params.unit as string,
    tag: params.tag as string,
    color: params.color as string,
    accent: params.accent as string,
    image: params.image as string,
  };

  useEffect(() => {
    cartListeners.push(setCart);
    wishlistListeners.push(setWishlist);

    // Fetch stock
    const fetchStock = async () => {
      try {
        const { data } = await supabase.from('StockData').select('Available_quantity').eq('Stock_name', product.name).single();
        if (data) setStock(data.Available_quantity);
      } catch (e) {}
    };
    fetchStock();

    return () => {
      const ci = cartListeners.indexOf(setCart);
      if (ci > -1) cartListeners.splice(ci, 1);
      const wi = wishlistListeners.indexOf(setWishlist);
      if (wi > -1) wishlistListeners.splice(wi, 1);
    };
  }, []);

  const qty = cart.find(p => p.name === product.name)?.qty || 0;
  const wishlisted = !!wishlist.find(p => p.name === product.name);
  const isOutOfStock = stock === 0;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f2318" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={{ color: '#4ade80', fontSize: 22 }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Product Details</Text>
        <TouchableOpacity onPress={() => toggleGlobalWishlist(product)} style={styles.wishlistHeaderBtn}>
          <Text style={{ fontSize: 22 }}>{wishlisted ? '❤️' : '🤍'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

        {/* Product Image */}
        <View style={[styles.imageWrap, { backgroundColor: product.color }]}>
          <Image
            source={{ uri: product.image }}
            style={styles.productImage}
            resizeMode="cover"
          />
          {/* Category badge */}
          <View style={[styles.categoryBadge, { borderColor: product.accent }]}>
            <Text style={[styles.categoryBadgeText, { color: product.accent }]}>{product.tag}</Text>
          </View>
        </View>

        <View style={styles.detailsCard}>

          {/* Name & Price */}
          <View style={styles.nameRow}>
            <Text style={styles.productName}>{product.name}</Text>
            <TouchableOpacity onPress={() => toggleGlobalWishlist(product)}>
              <Text style={{ fontSize: 26 }}>{wishlisted ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: product.accent }]}>₹{product.price}</Text>
            <Text style={styles.unit}>per {product.unit}</Text>
          </View>

          {/* Stock Status */}
          <View style={styles.stockWrap}>
            {stock === null ? (
              <Text style={styles.stockText}>Checking stock...</Text>
            ) : stock > 5 ? (
              <View style={styles.stockBadge}>
                <Text style={styles.stockBadgeText}>✅ In Stock ({stock} available)</Text>
              </View>
            ) : stock > 0 ? (
              <View style={[styles.stockBadge, { backgroundColor: '#fef3c7' }]}>
                <Text style={[styles.stockBadgeText, { color: '#d97706' }]}>⚠️ Only {stock} left!</Text>
              </View>
            ) : (
              <View style={[styles.stockBadge, { backgroundColor: '#fee2e2' }]}>
                <Text style={[styles.stockBadgeText, { color: '#ef4444' }]}>❌ Out of Stock</Text>
              </View>
            )}
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Product Info */}
          <Text style={styles.sectionTitle}>📋 Product Details</Text>
          <View style={styles.infoGrid}>
            {[
              { label: 'Category', value: product.tag, emoji: '🏷️' },
              { label: 'Unit',     value: product.unit, emoji: '⚖️' },
              { label: 'Price',    value: `₹${product.price}/${product.unit}`, emoji: '💰' },
              { label: 'Origin',   value: 'Fresh & Local', emoji: '🌿' },
            ].map(info => (
              <View key={info.label} style={styles.infoItem}>
                <Text style={{ fontSize: 20, marginBottom: 4 }}>{info.emoji}</Text>
                <Text style={styles.infoLabel}>{info.label}</Text>
                <Text style={styles.infoValue}>{info.value}</Text>
              </View>
            ))}
          </View>

          <View style={styles.divider} />

          {/* Benefits */}
          <Text style={styles.sectionTitle}>✨ Why Choose This?</Text>
          <View style={styles.benefitsList}>
            {[
              '🌱 100% Fresh & Natural',
              '🚚 Fast delivery to your door',
              '✅ Quality checked before delivery',
              '💯 Best price guaranteed',
            ].map((benefit, i) => (
              <View key={i} style={styles.benefitItem}>
                <Text style={styles.benefitText}>{benefit}</Text>
              </View>
            ))}
          </View>

          <View style={styles.divider} />

          {/* Delivery Info */}
          <View style={styles.deliveryInfo}>
            <Text style={styles.sectionTitle}>🚚 Delivery Info</Text>
            <View style={styles.deliveryRow}>
              <Text style={styles.deliveryText}>🎉 Free delivery on orders above ₹299</Text>
            </View>
            <View style={styles.deliveryRow}>
              <Text style={styles.deliveryText}>⏰ Same day delivery available</Text>
            </View>
            <View style={styles.deliveryRow}>
              <Text style={styles.deliveryText}>📦 Secure & safe packaging</Text>
            </View>
          </View>

        </View>
      </ScrollView>

      {/* ✅ Bottom Add to Cart Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.totalWrap}>
          <Text style={styles.totalLabel}>Price</Text>
          <Text style={[styles.totalValue, { color: product.accent }]}>₹{product.price}</Text>
          <Text style={styles.totalUnit}>/{product.unit}</Text>
        </View>

        {qty > 0 ? (
          <View style={styles.qtyControl}>
            <TouchableOpacity
              style={[styles.qtyBtn, { backgroundColor: '#fee2e2' }]}
              onPress={() => updateQty(product.name, -1)}
            >
              <Text style={{ color: '#ef4444', fontSize: 22, fontWeight: '900' }}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qtyText}>{qty} in cart</Text>
            <TouchableOpacity
              style={[styles.qtyBtn, { backgroundColor: product.accent }]}
              onPress={() => updateQty(product.name, 1)}
            >
              <Text style={{ color: '#fff', fontSize: 22, fontWeight: '900' }}>+</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: isOutOfStock ? '#9ca3af' : '#0f2318' }]}
            onPress={() => {
              if (!isOutOfStock) {
                addToCart(product);
                Alert.alert('✅ Added!', `${product.name} added to cart!`, [
                  { text: 'Continue Shopping', style: 'cancel' },
                  { text: 'View Cart', onPress: () => router.push('/cart') }
                ]);
              }
            }}
            disabled={isOutOfStock}
            activeOpacity={0.85}
          >
            <Text style={styles.addBtnText}>
              {isOutOfStock ? '❌ Out of Stock' : '🛒 Add to Cart'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:          { flex: 1, backgroundColor: '#f4f6f0' },
  header:             { backgroundColor: '#0f2318', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn:            { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle:        { color: '#fff', fontSize: 18, fontWeight: '800' },
  wishlistHeaderBtn:  { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  imageWrap:          { height: 300, width: '100%', position: 'relative' },
  productImage:       { width: '100%', height: '100%' },
  categoryBadge:      { position: 'absolute', top: 16, right: 16, borderWidth: 2, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4, backgroundColor: 'rgba(255,255,255,0.95)' },
  categoryBadgeText:  { fontSize: 12, fontWeight: '800' },
  detailsCard:        { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, marginTop: -20, padding: 24, elevation: 4 },
  nameRow:            { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  productName:        { fontSize: 26, fontWeight: '900', color: '#0f2318', flex: 1 },
  priceRow:           { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginBottom: 14 },
  price:              { fontSize: 32, fontWeight: '900' },
  unit:               { fontSize: 14, color: '#9ca3af', fontWeight: '600' },
  stockWrap:          { marginBottom: 16 },
  stockText:          { color: '#9ca3af', fontSize: 13 },
  stockBadge:         { backgroundColor: '#dcfce7', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, alignSelf: 'flex-start' },
  stockBadgeText:     { color: '#16a34a', fontWeight: '700', fontSize: 13 },
  divider:            { height: 1, backgroundColor: '#f3f4f6', marginVertical: 16 },
  sectionTitle:       { fontSize: 16, fontWeight: '800', color: '#0f2318', marginBottom: 12 },
  infoGrid:           { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  infoItem:           { backgroundColor: '#f9fafb', borderRadius: 14, padding: 14, alignItems: 'center', flex: 1, minWidth: '45%' },
  infoLabel:          { fontSize: 11, color: '#9ca3af', fontWeight: '600', marginBottom: 2 },
  infoValue:          { fontSize: 13, fontWeight: '800', color: '#0f2318', textAlign: 'center' },
  benefitsList:       { gap: 8 },
  benefitItem:        { backgroundColor: '#f0fdf4', borderRadius: 12, padding: 12 },
  benefitText:        { fontSize: 14, color: '#16a34a', fontWeight: '600' },
  deliveryInfo:       { backgroundColor: '#f9fafb', borderRadius: 16, padding: 16 },
  deliveryRow:        { marginBottom: 8 },
  deliveryText:       { fontSize: 13, color: '#6b7280', fontWeight: '600' },
  bottomBar:          { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', padding: 16, paddingBottom: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', elevation: 12, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  totalWrap:          { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  totalLabel:         { fontSize: 13, color: '#9ca3af', fontWeight: '600' },
  totalValue:         { fontSize: 26, fontWeight: '900' },
  totalUnit:          { fontSize: 13, color: '#9ca3af' },
  qtyControl:         { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f3f4f6', borderRadius: 16, overflow: 'hidden' },
  qtyBtn:             { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  qtyText:            { fontSize: 14, fontWeight: '900', color: '#0f2318', paddingHorizontal: 12 },
  addBtn:             { borderRadius: 16, paddingHorizontal: 28, paddingVertical: 14, elevation: 4 },
  addBtnText:         { color: '#4ade80', fontWeight: '900', fontSize: 16 },
});
