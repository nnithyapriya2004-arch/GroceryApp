import { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image,
  StyleSheet, SafeAreaView, StatusBar, Switch, Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../supabase.js';
import { globalCart, globalWishlist, cartListeners, wishlistListeners } from './index';

export default function ProfileScreen() {
  const router = useRouter();
  const [offers, setOffers] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [cartCount, setCartCount] = useState(globalCart.length);
  const [wishlistCount, setWishlistCount] = useState(globalWishlist.length);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
      const updateCart = (c: any[]) => setCartCount(c.length);
      const updateWishlist = (w: any[]) => setWishlistCount(w.length);
      cartListeners.push(updateCart);
      wishlistListeners.push(updateWishlist);
      const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
        const u = session?.user ?? null;
        setUser(u);
        if (u) {
          setUserEmail(u.email || '');
          setUserName(u.user_metadata?.full_name || u.user_metadata?.name || '');
        } else { setUserEmail(''); setUserName(''); }
      });
      return () => {
        listener?.subscription?.unsubscribe();
        const ci = cartListeners.indexOf(updateCart); if (ci > -1) cartListeners.splice(ci, 1);
        const wi = wishlistListeners.indexOf(updateWishlist); if (wi > -1) wishlistListeners.splice(wi, 1);
      };
    }, [])
  );

  const loadProfile = async () => {
    try {
      const { data } = await supabase.auth.getSession();
      const u = data?.session?.user ?? null;
      setUser(u);
      if (u) { setUserEmail(u.email || ''); setUserName(u.user_metadata?.full_name || u.user_metadata?.name || ''); }
      const savedImage = await AsyncStorage.getItem('nestgrocery_profile_image');
      setProfileImage(savedImage || null);
    } catch (e) {}
  };

  const getDisplayName = () => {
    if (userName) return userName;
    if (userEmail) return userEmail.split('@')[0];
    return 'Guest User';
  };

  const getInitials = () => {
    if (userName) {
      const parts = userName.trim().split(' ');
      if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
      return parts[0][0].toUpperCase();
    }
    if (userEmail) return userEmail[0].toUpperCase();
    return '?';
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => {
        await supabase.auth.signOut();
        setUser(null); setUserEmail(''); setUserName(''); setProfileImage(null);
        globalCart.length = 0; cartListeners.forEach((fn: any) => fn([]));
        globalWishlist.length = 0; wishlistListeners.forEach((fn: any) => fn([]));
        await AsyncStorage.removeItem('nestgrocery_cart');
        await AsyncStorage.removeItem('nestgrocery_wishlist');
        Alert.alert('👋 Logged out', 'See you soon!');
      }}
    ]);
  };

  const handleClearAll = () => {
    Alert.alert('Clear All Data', 'This will clear your cart and wishlist.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: async () => {
        globalCart.length = 0; globalWishlist.length = 0;
        cartListeners.forEach((fn: any) => fn([])); wishlistListeners.forEach((fn: any) => fn([]));
        await AsyncStorage.removeItem('nestgrocery_cart'); await AsyncStorage.removeItem('nestgrocery_wishlist');
        Alert.alert('✅ Done', 'Cart and wishlist cleared!');
      }}
    ]);
  };

  const menuSections = [
    { title: '🛒 MY ACTIVITY', items: [
      { icon: '📦', label: 'My Orders',  sub: 'View & track orders',  onPress: () => router.push('/orders'),  bg: '#f5eeff' },
      { icon: '❤️', label: 'Wishlist',   sub: `${wishlistCount} saved items`, onPress: () => router.push('/wishlist'), bg: '#fff0f9' },
      { icon: '🛒', label: 'My Cart',    sub: `${cartCount} items`,   onPress: () => router.push('/cart'),    bg: '#f5eeff' },
    ]},
    { title: '💰 SAVINGS', items: [
      { icon: '🎁', label: 'Coupons & Offers', sub: 'Apply discounts', onPress: () => router.push('/coupons'), bg: '#fff0f9' },
      { icon: '💜', label: 'Nest Wallet',       sub: '₹0.00 balance',  onPress: () => Alert.alert('Coming Soon!'), bg: '#f5eeff' },
    ]},
    { title: '🔐 ADMIN', items: [
      { icon: '📊', label: 'Admin Dashboard', sub: 'Manage store', onPress: () => router.push('/admin'), bg: '#fff0f9' },
    ]},
    { title: '⚙️ SETTINGS', items: [
      { icon: '🔔', label: 'Notifications', sub: 'Order updates', onPress: () => router.push('/notifications'), bg: '#f5eeff' },
      { icon: '🏷️', label: 'Offer Alerts',  sub: 'Deals & discounts', toggle: true, value: offers, onToggle: setOffers, bg: '#fff0f9' },
    ]},
    { title: '🆘 SUPPORT', items: [
      { icon: '💬', label: 'Chat Support',          sub: '24/7 help',      onPress: () => Alert.alert('Coming Soon!'), bg: '#f5eeff' },
      { icon: '⭐', label: 'Rate the App',           sub: 'Share feedback', onPress: () => Alert.alert('Thank you! ⭐'), bg: '#fff0f9' },
      { icon: '🗑️', label: 'Clear Cart & Wishlist', sub: 'Reset all data', onPress: handleClearAll, bg: '#fff3f3', danger: true },
    ]},
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5eeff" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.bubble1} /><View style={styles.bubble2} />
        <View style={styles.headerTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>My Profile 👤</Text>
            <Text style={styles.headerSub}>Manage your account</Text>
          </View>
          {user && (
            <TouchableOpacity style={styles.editBtn} onPress={() => router.push('/editprofile')}>
              <Text style={styles.editBtnText}>✏️ Edit</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Profile info */}
        <View style={styles.profileRow}>
          <View style={styles.avatarWrap}>
            {user ? (
              profileImage
                ? <Image source={{ uri: profileImage }} style={styles.avatarPhoto} />
                : <View style={styles.avatarCircle}>
                    <Text style={styles.initialsText}>{getInitials()}</Text>
                  </View>
            ) : (
              <View style={[styles.avatarCircle, { backgroundColor: '#e8d5f5' }]}>
                <Text style={{ fontSize: 30 }}>👤</Text>
              </View>
            )}
            {user && <View style={styles.onlineDot} />}
          </View>
          <View style={{ flex: 1 }}>
            {user ? (
              <>
                <Text style={styles.profileName}>{getDisplayName()}</Text>
                <Text style={styles.profileEmail}>📧 {userEmail}</Text>
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedText}>✅ Verified Member</Text>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.profileName}>Guest User</Text>
                <Text style={styles.profileEmail}>Not logged in</Text>
                <Text style={{ color: '#c4b5fd', fontSize: 11, marginTop: 2 }}>Sign in to save your data</Text>
              </>
            )}
          </View>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

        {/* Auth card for guests */}
        {!user && (
          <View style={styles.authCard}>
            <Text style={styles.authTitle}>🌸 Join Nest Mart</Text>
            <Text style={styles.authSub}>Save your cart, wishlist & order history</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
              <TouchableOpacity style={styles.loginBtn} onPress={() => router.push('/login')}>
                <Text style={styles.loginBtnText}>🔐 Login</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.signupBtn} onPress={() => router.push('/signup')}>
                <Text style={styles.signupBtnText}>🌸 Sign Up</Text>
              </TouchableOpacity>
            </View>
            {['🚚 Free delivery above ₹299', '💰 ₹50 off on first order', '❤️ Save wishlist & orders'].map(p => (
              <Text key={p} style={styles.perkText}>{p}</Text>
            ))}
          </View>
        )}

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: 'Orders',   value: user ? '—' : '0',    emoji: '📦', color: '#9b59b6' },
            { label: 'Wishlist', value: `${wishlistCount}`,   emoji: '❤️', color: '#e91e8c' },
            { label: 'Cart',     value: `${cartCount}`,       emoji: '🛒', color: '#9b59b6' },
            { label: 'Savings',  value: user ? '₹240' : '₹0', emoji: '💜', color: '#e91e8c' },
          ].map(stat => (
            <View key={stat.label} style={styles.statItem}>
              <Text style={{ fontSize: 22, marginBottom: 4 }}>{stat.emoji}</Text>
              <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Premium */}
        <View style={styles.premiumBanner}>
          <View style={styles.premiumBubble} />
          <View style={{ flex: 1 }}>
            <Text style={styles.premiumTitle}>🌟 Nest Mart Premium</Text>
            <Text style={styles.premiumSub}>Free delivery · Extra 5% off · Priority support</Text>
          </View>
          <TouchableOpacity style={styles.upgradeBtn} onPress={() => Alert.alert('Coming Soon!')}>
            <Text style={styles.upgradeBtnText}>Upgrade</Text>
          </TouchableOpacity>
        </View>

        {/* Menu */}
        {menuSections.map(section => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.menuCard}>
              {section.items.map((item: any, i: number) => (
                <View key={item.label}>
                  <TouchableOpacity style={styles.menuItem}
                    onPress={item.toggle ? undefined : item.onPress}
                    activeOpacity={item.toggle ? 1 : 0.7}>
                    <View style={[styles.menuIcon, { backgroundColor: item.bg }]}>
                      <Text style={{ fontSize: 18 }}>{item.icon}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.menuLabel, item.danger && { color: '#ef4444' }]}>{item.label}</Text>
                      <Text style={styles.menuSub}>{item.sub}</Text>
                    </View>
                    {item.toggle ? (
                      <Switch value={item.value} onValueChange={item.onToggle}
                        trackColor={{ false: '#e5e7eb', true: '#e8d5f5' }}
                        thumbColor={item.value ? '#9b59b6' : '#fff'} />
                    ) : (
                      <Text style={[styles.menuArrow, item.danger && { color: '#ef4444' }]}>›</Text>
                    )}
                  </TouchableOpacity>
                  {i < section.items.length - 1 && <View style={styles.divider} />}
                </View>
              ))}
            </View>
          </View>
        ))}

        {/* Footer */}
        <View style={{ alignItems: 'center', marginTop: 24, paddingVertical: 16 }}>
          <Text style={{ fontSize: 22, marginBottom: 4 }}>🛒</Text>
          <Text style={{ fontSize: 15, fontWeight: '900', color: '#9b59b6', marginBottom: 4 }}>Nest Mart</Text>
          <Text style={{ fontSize: 11, color: '#c4b5fd' }}>Version 1.0.0 · Made with 💜 in India</Text>
        </View>

        {user ? (
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutBtnText}>🚪 Logout</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.loginNavBtn} onPress={() => router.push('/login')}>
            <Text style={styles.loginNavBtnText}>🔐 Login to your account →</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: '#faf7ff' },
  header:          { backgroundColor: '#f5eeff', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24, position: 'relative', overflow: 'hidden', borderBottomWidth: 1, borderBottomColor: '#e8d5f5' },
  bubble1:         { position: 'absolute', width: 160, height: 160, borderRadius: 80, backgroundColor: '#e8d5f5', top: -50, right: -30, opacity: 0.7 },
  bubble2:         { position: 'absolute', width: 90, height: 90, borderRadius: 45, backgroundColor: '#fde8f3', bottom: -20, left: 10, opacity: 0.6 },
  headerTop:       { flexDirection: 'row', alignItems: 'center', marginBottom: 16, zIndex: 1 },
  headerTitle:     { fontSize: 20, fontWeight: '900', color: '#3b0764' },
  headerSub:       { fontSize: 11, color: '#a78bfa', marginTop: 1 },
  editBtn:         { backgroundColor: '#e8d5f5', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: '#c4b5fd' },
  editBtnText:     { color: '#7c3aed', fontWeight: '700', fontSize: 12 },
  profileRow:      { flexDirection: 'row', alignItems: 'center', gap: 14, zIndex: 1 },
  avatarWrap:      { position: 'relative' },
  avatarPhoto:     { width: 68, height: 68, borderRadius: 34, borderWidth: 3, borderColor: '#9b59b6' },
  avatarCircle:    { width: 68, height: 68, borderRadius: 34, backgroundColor: '#9b59b6', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#e8d5f5' },
  initialsText:    { fontSize: 24, color: '#fff', fontWeight: '900' },
  onlineDot:       { position: 'absolute', bottom: 2, right: 2, width: 14, height: 14, borderRadius: 7, backgroundColor: '#10b981', borderWidth: 2, borderColor: '#fff' },
  profileName:     { fontSize: 17, fontWeight: '900', color: '#3b0764', marginBottom: 2 },
  profileEmail:    { fontSize: 12, color: '#a78bfa', marginBottom: 5 },
  verifiedBadge:   { backgroundColor: '#dcfce7', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, alignSelf: 'flex-start' },
  verifiedText:    { color: '#059669', fontSize: 10, fontWeight: '700' },
  authCard:        { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 16, borderRadius: 18, padding: 18, elevation: 3, borderWidth: 1.5, borderColor: '#e8d5f5' },
  authTitle:       { fontSize: 17, fontWeight: '900', color: '#3b0764', marginBottom: 4 },
  authSub:         { fontSize: 13, color: '#a78bfa', marginBottom: 14 },
  loginBtn:        { flex: 1, backgroundColor: '#9b59b6', borderRadius: 12, padding: 13, alignItems: 'center' },
  loginBtnText:    { color: '#fff', fontWeight: '900', fontSize: 14 },
  signupBtn:       { flex: 1, backgroundColor: '#fff0f9', borderRadius: 12, padding: 13, alignItems: 'center', borderWidth: 1.5, borderColor: '#e91e8c' },
  signupBtnText:   { color: '#e91e8c', fontWeight: '900', fontSize: 14 },
  perkText:        { color: '#9b59b6', fontSize: 12, fontWeight: '600', marginBottom: 3 },
  statsRow:        { flexDirection: 'row', marginHorizontal: 16, marginTop: 14, backgroundColor: '#fff', borderRadius: 18, padding: 16, elevation: 3, shadowColor: '#9b59b6', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, borderWidth: 1, borderColor: '#f5eeff' },
  statItem:        { flex: 1, alignItems: 'center' },
  statValue:       { fontSize: 17, fontWeight: '900', marginBottom: 2 },
  statLabel:       { fontSize: 10, color: '#c4b5fd', fontWeight: '600' },
  premiumBanner:   { marginHorizontal: 16, marginTop: 12, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', backgroundColor: '#9b59b6', overflow: 'hidden', position: 'relative' },
  premiumBubble:   { position: 'absolute', width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(233,30,140,0.25)', right: -10, top: -20 },
  premiumTitle:    { color: '#fff', fontSize: 13, fontWeight: '800', marginBottom: 3 },
  premiumSub:      { color: '#e8d5f5', fontSize: 11 },
  upgradeBtn:      { backgroundColor: '#fff', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12 },
  upgradeBtnText:  { color: '#9b59b6', fontWeight: '900', fontSize: 12 },
  section:         { marginHorizontal: 16, marginTop: 14 },
  sectionTitle:    { fontSize: 10, fontWeight: '800', color: '#c4b5fd', marginBottom: 8, marginLeft: 4, letterSpacing: 1.2 },
  menuCard:        { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', elevation: 2, borderWidth: 1, borderColor: '#f5eeff' },
  menuItem:        { flexDirection: 'row', alignItems: 'center', padding: 14 },
  menuIcon:        { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  menuLabel:       { fontSize: 14, fontWeight: '700', color: '#3b0764', marginBottom: 2 },
  menuSub:         { fontSize: 11, color: '#c4b5fd' },
  menuArrow:       { fontSize: 22, color: '#d8b4fe' },
  divider:         { height: 1, backgroundColor: '#faf7ff', marginHorizontal: 14 },
  logoutBtn:       { marginHorizontal: 16, marginTop: 8, marginBottom: 16, backgroundColor: '#fff0f9', borderRadius: 14, padding: 15, alignItems: 'center', borderWidth: 1.5, borderColor: '#f9a8d4' },
  logoutBtnText:   { color: '#e91e8c', fontWeight: '900', fontSize: 15 },
  loginNavBtn:     { marginHorizontal: 16, marginTop: 8, marginBottom: 16, backgroundColor: '#9b59b6', borderRadius: 14, padding: 15, alignItems: 'center' },
  loginNavBtnText: { color: '#fff', fontWeight: '900', fontSize: 15 },
});
