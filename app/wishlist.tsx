import { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  SafeAreaView, StatusBar, Alert, Image
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  globalCart, globalWishlist, cartListeners, wishlistListeners,
  addToCart, toggleGlobalWishlist
} from './index';

export default function WishlistScreen() {
  const [wishlist, setWishlist] = useState<any[]>([...globalWishlist]);
  const [cart, setCart] = useState<any[]>([...globalCart]);
  const [imgErrors, setImgErrors] = useState<any>({});
  const router = useRouter();

  useEffect(() => {
    wishlistListeners.push(setWishlist);
    cartListeners.push(setCart);
    return () => {
      const wi = wishlistListeners.indexOf(setWishlist);
      if (wi > -1) wishlistListeners.splice(wi, 1);
      const ci = cartListeners.indexOf(setCart);
      if (ci > -1) cartListeners.splice(ci, 1);
    };
  }, []);

  const isInCart = (name: string) => !!cart.find(p => p.name === name);

  const handleAddAllToCart = () => {
    wishlist.forEach(item => { if (!isInCart(item.name)) addToCart(item); });
    Alert.alert('✅ Done!', 'All wishlist items added to cart!');
  };

  if (wishlist.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#9b59b6" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>❤️ Wishlist</Text>
          <Text style={styles.headerSub}>0 saved items</Text>
        </View>
        <View style={styles.emptyWrap}>
          <Text style={{ fontSize: 72, marginBottom: 16 }}>🤍</Text>
          <Text style={styles.emptyTitle}>Your wishlist is empty!</Text>
          <Text style={styles.emptySub}>Tap the ❤️ on any product to save it here</Text>
          <TouchableOpacity style={styles.browseBtn} onPress={() => router.push('/')}>
            <Text style={styles.browseBtnText}>Browse Products →</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#9b59b6" />
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>❤️ Wishlist</Text>
          <Text style={styles.headerSub}>{wishlist.length} saved item{wishlist.length !== 1 ? 's' : ''}</Text>
        </View>
        <TouchableOpacity
          onPress={() => Alert.alert('Clear Wishlist', 'Remove all saved items?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Clear', style: 'destructive', onPress: () => { globalWishlist.length = 0; wishlistListeners.forEach((fn: any) => fn([])); } }
          ])}
          style={styles.clearBtn}
        >
          <Text style={styles.clearBtnText}>🗑️ Clear</Text>
        </TouchableOpacity>
      </View>

      {/* Add all banner */}
      <TouchableOpacity style={styles.addAllBanner} onPress={handleAddAllToCart} activeOpacity={0.85}>
        <Text style={styles.addAllText}>🛒 Add All to Cart ({wishlist.length} items)</Text>
        <Text style={styles.addAllArrow}>→</Text>
      </TouchableOpacity>

      <FlatList
        data={wishlist}
        keyExtractor={(_, i) => i.toString()}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Text style={styles.sectionTitle}>💾 Saved Items ({wishlist.length})</Text>
        }
        renderItem={({ item }) => {
          const inCart = isInCart(item.name);
          const imgFailed = imgErrors[item.id || item.name];
          return (
            <TouchableOpacity
              style={styles.wishlistCard}
              onPress={() => router.push({ pathname: '/productdetail', params: { ...item } })}
              activeOpacity={0.85}
            >
              {/* ✅ Real product image */}
              <View style={[styles.imageWrap, { backgroundColor: item.color || '#f5eeff' }]}>
                {item.image && !imgFailed ? (
                  <Image
                    source={{ uri: item.image }}
                    style={styles.productImage}
                    resizeMode="cover"
                    onError={() => setImgErrors((prev: any) => ({ ...prev, [item.id || item.name]: true }))}
                  />
                ) : (
                  <Text style={{ fontSize: 32 }}>{item.emoji || '🛒'}</Text>
                )}
              </View>

              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={[styles.itemPrice, { color: item.accent || '#9b59b6' }]}>
                  ₹{item.price}
                  <Text style={styles.itemUnit}> / {item.unit || 'unit'}</Text>
                </Text>
                <View style={styles.tagRow}>
                  <View style={[styles.tagChip, { backgroundColor: (item.accent || '#9b59b6') + '20' }]}>
                    <Text style={[styles.tagChipText, { color: item.accent || '#9b59b6' }]}>{item.tag || 'Fresh'}</Text>
                  </View>
                  {inCart && (
                    <View style={styles.inCartChip}>
                      <Text style={styles.inCartChipText}>✅ In Cart</Text>
                    </View>
                  )}
                </View>
              </View>

              <View style={styles.itemActions}>
                <TouchableOpacity
                  onPress={() => toggleGlobalWishlist(item)}
                  style={styles.removeBtn}
                >
                  <Text style={{ fontSize: 18 }}>❤️</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    if (!inCart) addToCart(item);
                    else Alert.alert('Already in cart!', `${item.name} is already in your cart.`);
                  }}
                  style={[styles.cartBtn, { backgroundColor: inCart ? '#f5eeff' : '#9b59b6' }]}
                >
                  <Text style={[styles.cartBtnText, { color: inCart ? '#9b59b6' : '#fff' }]}>
                    {inCart ? '✓ Added' : '+ Cart'}
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        }}
        ListFooterComponent={
          <View style={styles.totalCard}>
            <Text style={styles.totalCardTitle}>💰 Wishlist Value</Text>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total ({wishlist.length} items)</Text>
              <Text style={styles.totalValue}>₹{wishlist.reduce((s, i) => s + i.price, 0)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Items in Cart</Text>
              <Text style={{ fontWeight: '700', color: '#9b59b6', fontSize: 14 }}>
                {wishlist.filter(i => isInCart(i.name)).length} / {wishlist.length}
              </Text>
            </View>
            <TouchableOpacity style={styles.goCartBtn} onPress={() => router.push('/cart')}>
              <Text style={styles.goCartBtnText}>View Cart →</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: '#faf7ff' },
  header:          { backgroundColor: '#9b59b6', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle:     { color: '#fff', fontSize: 22, fontWeight: '900' },
  headerSub:       { color: '#f3e8ff', fontSize: 12, marginTop: 2 },
  clearBtn:        { backgroundColor: 'rgba(239,68,68,0.12)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)' },
  clearBtnText:    { color: '#ef4444', fontWeight: '700', fontSize: 13 },
  addAllBanner:    { backgroundColor: '#9b59b6', marginHorizontal: 16, marginTop: 14, borderRadius: 14, paddingHorizontal: 20, paddingVertical: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 4 },
  addAllText:      { color: '#fff', fontWeight: '800', fontSize: 14 },
  addAllArrow:     { color: '#f3e8ff', fontSize: 18, fontWeight: '900' },
  emptyWrap:       { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyTitle:      { fontSize: 22, fontWeight: '800', color: '#3b0764', marginBottom: 8 },
  emptySub:        { fontSize: 14, color: '#c4b5fd', textAlign: 'center', marginBottom: 24, lineHeight: 22 },
  browseBtn:       { backgroundColor: '#9b59b6', paddingHorizontal: 28, paddingVertical: 14, borderRadius: 30 },
  browseBtnText:   { color: '#fff', fontWeight: '800', fontSize: 15 },
  sectionTitle:    { fontSize: 16, fontWeight: '800', color: '#3b0764', marginBottom: 14 },
  wishlistCard:    { backgroundColor: '#fff', borderRadius: 18, padding: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 10, elevation: 3, shadowColor: '#9b59b6', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, borderWidth: 1, borderColor: '#f5eeff' },
  // ✅ Real image
  imageWrap:       { width: 72, height: 72, borderRadius: 14, overflow: 'hidden', marginRight: 12, alignItems: 'center', justifyContent: 'center' },
  productImage:    { width: '100%', height: '100%' },
  itemInfo:        { flex: 1 },
  itemName:        { fontSize: 15, fontWeight: '800', color: '#3b0764', marginBottom: 3 },
  itemPrice:       { fontSize: 16, fontWeight: '900', marginBottom: 6 },
  itemUnit:        { fontSize: 12, color: '#c4b5fd', fontWeight: '400' },
  tagRow:          { flexDirection: 'row', gap: 6, alignItems: 'center' },
  tagChip:         { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  tagChipText:     { fontSize: 10, fontWeight: '700' },
  inCartChip:      { backgroundColor: '#f5eeff', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  inCartChipText:  { fontSize: 10, fontWeight: '700', color: '#9b59b6' },
  itemActions:     { alignItems: 'center', gap: 8 },
  removeBtn:       { width: 36, height: 36, borderRadius: 18, backgroundColor: '#fce7f3', alignItems: 'center', justifyContent: 'center' },
  cartBtn:         { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  cartBtnText:     { fontSize: 12, fontWeight: '800' },
  totalCard:       { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginTop: 8, elevation: 3, borderWidth: 1, borderColor: '#f5eeff' },
  totalCardTitle:  { fontSize: 16, fontWeight: '800', color: '#3b0764', marginBottom: 14 },
  totalRow:        { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  totalLabel:      { fontSize: 14, color: '#c4b5fd' },
  totalValue:      { fontSize: 18, fontWeight: '900', color: '#9b59b6' },
  goCartBtn:       { backgroundColor: '#9b59b6', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 8 },
  goCartBtnText:   { color: '#fff', fontWeight: '800', fontSize: 14 },
});
