import { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  SafeAreaView, StatusBar, Alert, ActivityIndicator,
  TextInput, Modal, KeyboardAvoidingView, Platform, Image
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../supabase.js';
import {
  globalCart, globalWishlist, cartListeners, wishlistListeners,
  updateQty, removeFromCart, toggleGlobalWishlist
} from './index';

type CheckoutStep = 'address' | 'payment' | 'confirm';

const PAYMENT_METHODS = [
  { id: 'cod',        label: 'Cash on Delivery',  emoji: '💵', desc: 'Pay when you receive' },
  { id: 'upi',        label: 'UPI',                emoji: '📱', desc: 'GPay, PhonePe, Paytm' },
  { id: 'card',       label: 'Credit/Debit Card',  emoji: '💳', desc: 'Visa, Mastercard, Rupay' },
  { id: 'netbanking', label: 'Net Banking',         emoji: '🏦', desc: 'All major banks' },
];

export default function CartScreen() {
  const [cart, setCart] = useState<any[]>([...globalCart]);
  const [wishlist, setWishlist] = useState<any[]>([...globalWishlist]);
  const [placing, setPlacing] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [step, setStep] = useState<CheckoutStep>('address');
  const [orderingItem, setOrderingItem] = useState<any>(null);
  const router = useRouter();

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');

  // Address
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');

  // Payment
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  useEffect(() => {
    cartListeners.push(setCart);
    wishlistListeners.push(setWishlist);
    loadUserInfo();
    return () => {
      const ci = cartListeners.indexOf(setCart);
      if (ci > -1) cartListeners.splice(ci, 1);
      const wi = wishlistListeners.indexOf(setWishlist);
      if (wi > -1) wishlistListeners.splice(wi, 1);
    };
  }, []);

  const loadUserInfo = async () => {
    const { data } = await supabase.auth.getSession();
    const u = data?.session?.user;
    if (u) {
      setName(u.user_metadata?.full_name || u.user_metadata?.name || '');
      setPhone(u.user_metadata?.phone || '');
    }
  };

  // ✅ Apply coupon from Supabase
  const applyCoupon = async () => {
    if (!couponCode.trim()) { setCouponError('Please enter a coupon code'); return; }
    setCouponLoading(true);
    setCouponError('');
    try {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', couponCode.trim().toUpperCase())
        .eq('is_active', true)
        .single();

      if (error || !data) {
        setCouponError('❌ Invalid or expired coupon code');
        setAppliedCoupon(null);
      } else if (data.used_count >= data.max_uses) {
        setCouponError('❌ This coupon has reached its usage limit');
        setAppliedCoupon(null);
      } else if (data.min_order > 0 && cartSubtotal < data.min_order) {
        setCouponError(`❌ Min. order ₹${data.min_order} required for this coupon`);
        setAppliedCoupon(null);
      } else {
        setAppliedCoupon(data);
        setCouponError('');
      }
    } catch (e) {
      setCouponError('❌ Something went wrong');
    }
    setCouponLoading(false);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponError('');
  };

  // ✅ Calculate discount from coupon
  const getCouponDiscount = (subtotal: number) => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.type === 'flat') return appliedCoupon.value;
    if (appliedCoupon.type === 'percentage') return Math.round(subtotal * appliedCoupon.value / 100);
    if (appliedCoupon.type === 'free_delivery') return 0; // handled in delivery fee
    return 0;
  };

  const getCouponDeliveryFree = () => appliedCoupon?.type === 'free_delivery';

  // Totals
  const itemsToOrder = orderingItem ? [{ ...orderingItem, qty: orderingItem.qty || 1 }] : cart;
  const orderSubtotal = itemsToOrder.reduce((s, i) => s + i.price * (i.qty || 1), 0);
  const orderDelivery = (orderSubtotal >= 299 || getCouponDeliveryFree()) ? 0 : 40;
  const orderCouponDiscount = getCouponDiscount(orderSubtotal);
  const orderPayable = Math.max(0, orderSubtotal + orderDelivery - orderCouponDiscount);

  const cartSubtotal = cart.reduce((s, i) => s + i.price * (i.qty || 1), 0);
  const cartDelivery = (cartSubtotal >= 299 || getCouponDeliveryFree()) ? 0 : 40;
  const cartCouponDiscount = getCouponDiscount(cartSubtotal);
  const autoDiscount = cartSubtotal >= 500 ? 50 : 0;
  const cartPayable = Math.max(0, cartSubtotal + cartDelivery - cartCouponDiscount - autoDiscount);
  const totalQty = cart.reduce((s, p) => s + p.qty, 0);

  const openSingleItemCheckout = (item: any) => {
    setOrderingItem(item);
    setStep('address');
    setShowCheckout(true);
  };

  const openAllItemsCheckout = () => {
    if (cart.length === 0) { Alert.alert('Empty Cart', 'Please add items first!'); return; }
    setOrderingItem(null);
    setStep('address');
    setShowCheckout(true);
  };

  const goToPayment = () => {
    if (!name.trim()) { Alert.alert('Required', 'Please enter your name.'); return; }
    if (!phone.trim() || phone.length < 10) { Alert.alert('Required', 'Enter valid 10-digit phone.'); return; }
    if (!address.trim()) { Alert.alert('Required', 'Please enter your address.'); return; }
    if (!city.trim()) { Alert.alert('Required', 'Please enter your city.'); return; }
    if (!pincode.trim() || pincode.length < 6) { Alert.alert('Required', 'Enter valid 6-digit pincode.'); return; }
    setStep('payment');
  };

  const goToConfirm = () => {
    if (paymentMethod === 'upi' && !upiId.trim()) { Alert.alert('Required', 'Please enter UPI ID.'); return; }
    if (paymentMethod === 'card') {
      if (cardNumber.replace(/\s/g, '').length < 16) { Alert.alert('Required', 'Enter valid card number.'); return; }
      if (!cardName.trim()) { Alert.alert('Required', 'Enter card holder name.'); return; }
      if (cardExpiry.length < 5) { Alert.alert('Required', 'Enter valid expiry MM/YY.'); return; }
      if (cardCvv.length < 3) { Alert.alert('Required', 'Enter valid CVV.'); return; }
    }
    setStep('confirm');
  };

  const handlePlaceOrder = async () => {
    setShowCheckout(false);
    setPlacing(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData?.session?.user;

      const fullAddress = `${name} | ${phone} | ${address}, ${city} - ${pincode}`;
      const paymentInfo = paymentMethod === 'upi' ? `UPI: ${upiId}`
        : paymentMethod === 'card' ? `Card: **** **** **** ${cardNumber.slice(-4)}`
        : paymentMethod === 'netbanking' ? 'Net Banking'
        : 'Cash on Delivery';

      const orderData = {
        user_id: user?.id || null,
        user_email: user?.email || 'guest@nestgrocery.com',
        items: itemsToOrder.map(item => ({
          name: item.name, price: item.price,
          qty: item.qty || 1, unit: item.unit,
          subtotal: item.price * (item.qty || 1),
        })),
        total: orderPayable,
        status: 'placed',
        address: `${fullAddress} | Payment: ${paymentInfo}${appliedCoupon ? ` | Coupon: ${appliedCoupon.code}` : ''}`,
      };

      const { error } = await supabase.from('Orders').insert([orderData]);

      if (error) {
        Alert.alert('Order Failed', error.message);
      } else {
        // ✅ Increment coupon usage
        if (appliedCoupon) {
          await supabase
            .from('coupons')
            .update({ used_count: appliedCoupon.used_count + 1 })
            .eq('id', appliedCoupon.id);
          setAppliedCoupon(null);
          setCouponCode('');
        }

        if (orderingItem) {
          removeFromCart(orderingItem.name);
          Alert.alert('🎉 Order Placed!',
            `${orderingItem.name} ordered!\nDelivery: ${address}, ${city}\nPayment: ${paymentInfo}`,
            [{ text: 'Track Order', onPress: () => router.push('/orders') }]
          );
        } else {
          globalCart.length = 0;
          cartListeners.forEach((fn: any) => fn([]));
          Alert.alert('🎉 Order Placed!',
            `All items ordered!\nDelivery: ${address}, ${city}\nPayment: ${paymentInfo}`,
            [{ text: 'Track Order', onPress: () => router.replace('/orders') }]
          );
        }
        setOrderingItem(null);
      }
    } catch (e) {
      Alert.alert('Error', 'Something went wrong.');
    }
    setPlacing(false);
  };

  const formatCardNumber = (text: string) => text.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  const formatExpiry = (text: string) => {
    const c = text.replace(/\D/g, '').slice(0, 4);
    return c.length >= 2 ? c.slice(0, 2) + '/' + c.slice(2) : c;
  };

  if (cart.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0f2318" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🛒 My Cart</Text>
          <Text style={styles.headerSub}>0 items</Text>
        </View>
        <View style={styles.emptyWrap}>
          <Text style={{ fontSize: 80, marginBottom: 16 }}>🛒</Text>
          <Text style={styles.emptyTitle}>Your cart is empty!</Text>
          <Text style={styles.emptySub}>Add some fresh products from the home screen</Text>
          <TouchableOpacity style={styles.shopBtn} onPress={() => router.push('/')}>
            <Text style={styles.shopBtnText}>Browse Products →</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f2318" />
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>🛒 My Cart</Text>
          <Text style={styles.headerSub}>{totalQty} item{totalQty !== 1 ? 's' : ''}</Text>
        </View>
        <TouchableOpacity
          onPress={() => Alert.alert('Clear Cart', 'Remove all items?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Clear', style: 'destructive', onPress: () => { globalCart.length = 0; cartListeners.forEach((fn: any) => fn([])); } }
          ])}
          style={styles.clearBtn}
        >
          <Text style={styles.clearBtnText}>🗑️ Clear</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 160 }}>
        {/* Cart Items */}
        <View style={{ marginHorizontal: 16, marginTop: 16 }}>
          {cart.map((item, i) => {
            const isWishlisted = !!wishlist.find((p: any) => p.name === item.name);
            return (
              <View key={i} style={styles.cartItem}>
                {/* ✅ Real product image */}
                <View style={[styles.itemEmojiBg, { backgroundColor: item.color || '#f5eeff', overflow: 'hidden' }]}>
                  {item.image ? (
                    <Image
                      source={{ uri: item.image }}
                      style={{ width: '100%', height: '100%', borderRadius: 12 }}
                      resizeMode="cover"
                    />
                  ) : (
                    <Text style={{ fontSize: 28 }}>{item.emoji || '🛒'}</Text>
                  )}
                </View>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={[styles.itemPrice, { color: item.accent || '#16a34a' }]}>₹{item.price} / {item.unit || 'unit'}</Text>
                  <Text style={styles.itemSubtotal}>
                    Subtotal: <Text style={{ fontWeight: '800', color: '#0f2318' }}>₹{item.price * item.qty}</Text>
                  </Text>
                  <TouchableOpacity onPress={() => toggleGlobalWishlist(item)}>
                    <Text style={{ fontSize: 11, color: isWishlisted ? '#ef4444' : '#9ca3af', fontWeight: '700', marginTop: 2 }}>
                      {isWishlisted ? '❤️ Wishlisted' : '🤍 Save for later'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.orderNowBtn, { borderColor: item.accent || '#16a34a' }]}
                    onPress={() => openSingleItemCheckout(item)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.orderNowBtnText, { color: item.accent || '#16a34a' }]}>⚡ Order This Now</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.itemRight}>
                  <TouchableOpacity onPress={() => removeFromCart(item.name)} style={styles.removeBtn}>
                    <Text style={{ color: '#ef4444', fontSize: 14, fontWeight: '800' }}>✕</Text>
                  </TouchableOpacity>
                  <View style={styles.qtyRow}>
                    <TouchableOpacity style={[styles.qtyBtn, { backgroundColor: '#fee2e2' }]} onPress={() => updateQty(item.name, -1)}>
                      <Text style={{ color: '#ef4444', fontWeight: '900', fontSize: 16 }}>−</Text>
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{item.qty}</Text>
                    <TouchableOpacity style={[styles.qtyBtn, { backgroundColor: item.accent || '#16a34a' }]} onPress={() => updateQty(item.name, 1)}>
                      <Text style={{ color: '#fff', fontWeight: '900', fontSize: 16 }}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {/* ✅ COUPON SECTION */}
        <View style={styles.couponSection}>
          <Text style={styles.couponTitle}>🎁 Have a Coupon Code?</Text>
          {appliedCoupon ? (
            <View style={styles.appliedCoupon}>
              <View style={styles.appliedCouponLeft}>
                <Text style={styles.appliedCouponEmoji}>✅</Text>
                <View>
                  <Text style={styles.appliedCouponCode}>{appliedCoupon.code}</Text>
                  <Text style={styles.appliedCouponDesc}>{appliedCoupon.description}</Text>
                </View>
              </View>
              <TouchableOpacity onPress={removeCoupon} style={styles.removeCouponBtn}>
                <Text style={{ color: '#ef4444', fontWeight: '800', fontSize: 13 }}>✕ Remove</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.couponInput}>
                <TextInput
                  style={styles.couponTextInput}
                  placeholder="Enter coupon code"
                  placeholderTextColor="#9ca3af"
                  value={couponCode}
                  onChangeText={t => { setCouponCode(t.toUpperCase()); setCouponError(''); }}
                  autoCapitalize="characters"
                />
                <TouchableOpacity
                  style={[styles.applyBtn, couponLoading && { backgroundColor: '#9ca3af' }]}
                  onPress={applyCoupon}
                  disabled={couponLoading}
                >
                  {couponLoading
                    ? <ActivityIndicator size="small" color="#fff" />
                    : <Text style={styles.applyBtnText}>Apply</Text>
                  }
                </TouchableOpacity>
              </View>
              {couponError ? <Text style={styles.couponError}>{couponError}</Text> : null}
              <TouchableOpacity onPress={() => router.push('/coupons')} style={styles.viewCouponsBtn}>
                <Text style={styles.viewCouponsBtnText}>🎁 View all available coupons →</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Delivery Banner */}
        <View style={styles.deliveryBanner}>
          <Text style={styles.deliveryText}>
            {cartDelivery === 0 ? '🎉 You got FREE delivery!' : `🚚 Add ₹${299 - cartSubtotal} more for FREE delivery`}
          </Text>
        </View>

        {/* Order Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>💰 Cart Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>₹{cartSubtotal}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery</Text>
            <Text style={[styles.summaryValue, cartDelivery === 0 && { color: '#16a34a' }]}>
              {cartDelivery === 0 ? 'FREE 🎉' : `₹${cartDelivery}`}
            </Text>
          </View>
          {autoDiscount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Auto Discount</Text>
              <Text style={[styles.summaryValue, { color: '#16a34a' }]}>-₹{autoDiscount}</Text>
            </View>
          )}
          {appliedCoupon && cartCouponDiscount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: '#16a34a' }]}>🎁 {appliedCoupon.code}</Text>
              <Text style={[styles.summaryValue, { color: '#16a34a' }]}>-₹{cartCouponDiscount}</Text>
            </View>
          )}
          {appliedCoupon?.type === 'free_delivery' && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: '#7c3aed' }]}>🚚 {appliedCoupon.code}</Text>
              <Text style={[styles.summaryValue, { color: '#7c3aed' }]}>FREE Delivery</Text>
            </View>
          )}
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total Payable</Text>
            <Text style={styles.totalValue}>₹{cartPayable}</Text>
          </View>
          {(cartCouponDiscount > 0 || appliedCoupon?.type === 'free_delivery') && (
            <View style={styles.savingsBanner}>
              <Text style={styles.savingsText}>
                🎉 You're saving ₹{cartCouponDiscount + (getCouponDeliveryFree() ? 40 : 0)} with coupon!
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <View>
          <Text style={{ fontSize: 11, color: '#9ca3af', fontWeight: '600' }}>{totalQty} items</Text>
          <Text style={{ fontSize: 20, fontWeight: '900', color: '#16a34a' }}>₹{cartPayable}</Text>
          {appliedCoupon && <Text style={{ fontSize: 10, color: '#16a34a', fontWeight: '700' }}>🎁 Coupon applied!</Text>}
        </View>
        <TouchableOpacity
          style={[styles.checkoutBtn, placing && { backgroundColor: '#9ca3af' }]}
          onPress={openAllItemsCheckout}
          disabled={placing}
          activeOpacity={0.85}
        >
          {placing
            ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <ActivityIndicator color="#4ade80" size="small" />
                <Text style={styles.checkoutBtnText}>Placing...</Text>
              </View>
            : <Text style={styles.checkoutBtnText}>🛒 Order All Items</Text>
          }
        </TouchableOpacity>
      </View>

      {/* CHECKOUT MODAL */}
      <Modal visible={showCheckout} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <View style={[styles.orderTypeBanner, { backgroundColor: orderingItem ? '#dbeafe' : '#dcfce7' }]}>
                <Text style={[styles.orderTypeText, { color: orderingItem ? '#1d4ed8' : '#16a34a' }]}>
                  {orderingItem
                    ? `⚡ Ordering: ${orderingItem.name} (₹${orderingItem.price})`
                    : `🛒 All ${cart.length} items · ₹${cartPayable}${appliedCoupon ? ` · 🎁 ${appliedCoupon.code}` : ''}`
                  }
                </Text>
              </View>

              {/* Step indicator */}
              <View style={styles.stepIndicator}>
                {['📍 Address', '💳 Payment', '✅ Confirm'].map((s, i) => {
                  const stepKeys: CheckoutStep[] = ['address', 'payment', 'confirm'];
                  const active = step === stepKeys[i];
                  const done = stepKeys.indexOf(step) > i;
                  return (
                    <View key={s} style={styles.stepItem}>
                      <View style={[styles.stepDot, active && styles.stepDotActive, done && styles.stepDotDone]}>
                        <Text style={{ fontSize: 10, color: active || done ? '#fff' : '#9ca3af' }}>{done ? '✓' : i + 1}</Text>
                      </View>
                      <Text style={[styles.stepLabel, (active || done) && { color: '#0f2318', fontWeight: '800' }]}>{s}</Text>
                    </View>
                  );
                })}
              </View>

              <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 460 }}>

                {/* STEP 1 — ADDRESS */}
                {step === 'address' && (
                  <View>
                    <Text style={styles.stepTitle}>📍 Delivery Address</Text>
                    {/* Coupon field in checkout too */}
                    {!orderingItem && (
                      <View style={{ marginBottom: 16 }}>
                        <Text style={styles.inputLabel}>🎁 Coupon Code (Optional)</Text>
                        {appliedCoupon ? (
                          <View style={[styles.appliedCoupon, { marginTop: 0 }]}>
                            <View style={styles.appliedCouponLeft}>
                              <Text style={styles.appliedCouponEmoji}>✅</Text>
                              <Text style={styles.appliedCouponCode}>{appliedCoupon.code} applied!</Text>
                            </View>
                            <TouchableOpacity onPress={removeCoupon}>
                              <Text style={{ color: '#ef4444', fontWeight: '800' }}>✕</Text>
                            </TouchableOpacity>
                          </View>
                        ) : (
                          <View style={styles.couponInput}>
                            <TextInput
                              style={styles.couponTextInput}
                              placeholder="Enter coupon code"
                              placeholderTextColor="#9ca3af"
                              value={couponCode}
                              onChangeText={t => { setCouponCode(t.toUpperCase()); setCouponError(''); }}
                              autoCapitalize="characters"
                            />
                            <TouchableOpacity style={styles.applyBtn} onPress={applyCoupon} disabled={couponLoading}>
                              {couponLoading ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.applyBtnText}>Apply</Text>}
                            </TouchableOpacity>
                          </View>
                        )}
                        {couponError ? <Text style={styles.couponError}>{couponError}</Text> : null}
                      </View>
                    )}
                    <Text style={styles.inputLabel}>👤 Full Name *</Text>
                    <TextInput style={styles.input} placeholder="Enter your full name" placeholderTextColor="#9ca3af" value={name} onChangeText={setName} autoCapitalize="words" />
                    <Text style={styles.inputLabel}>📱 Phone Number *</Text>
                    <TextInput style={styles.input} placeholder="10-digit phone number" placeholderTextColor="#9ca3af" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={10} />
                    <Text style={styles.inputLabel}>🏠 House/Flat No & Street *</Text>
                    <TextInput style={[styles.input, { height: 70, textAlignVertical: 'top' }]} placeholder="House no, Street, Area" placeholderTextColor="#9ca3af" value={address} onChangeText={setAddress} multiline />
                    <Text style={styles.inputLabel}>🏙️ City *</Text>
                    <TextInput style={styles.input} placeholder="Enter city" placeholderTextColor="#9ca3af" value={city} onChangeText={setCity} autoCapitalize="words" />
                    <Text style={styles.inputLabel}>📮 Pincode *</Text>
                    <TextInput style={styles.input} placeholder="6-digit pincode" placeholderTextColor="#9ca3af" value={pincode} onChangeText={setPincode} keyboardType="number-pad" maxLength={6} />
                    <TouchableOpacity style={styles.nextBtn} onPress={goToPayment}>
                      <Text style={styles.nextBtnText}>Next: Payment →</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* STEP 2 — PAYMENT */}
                {step === 'payment' && (
                  <View>
                    <Text style={styles.stepTitle}>💳 Payment Method</Text>
                    {PAYMENT_METHODS.map(method => (
                      <TouchableOpacity
                        key={method.id}
                        style={[styles.paymentOption, paymentMethod === method.id && styles.paymentOptionActive]}
                        onPress={() => setPaymentMethod(method.id)}
                      >
                        <Text style={{ fontSize: 24, marginRight: 12 }}>{method.emoji}</Text>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.paymentLabel, paymentMethod === method.id && { color: '#0f2318' }]}>{method.label}</Text>
                          <Text style={styles.paymentDesc}>{method.desc}</Text>
                        </View>
                        <View style={[styles.radioCircle, paymentMethod === method.id && styles.radioCircleActive]}>
                          {paymentMethod === method.id && <View style={styles.radioDot} />}
                        </View>
                      </TouchableOpacity>
                    ))}
                    {paymentMethod === 'upi' && (
                      <View style={styles.extraFields}>
                        <Text style={styles.inputLabel}>📱 UPI ID *</Text>
                        <TextInput style={styles.input} placeholder="yourname@upi" placeholderTextColor="#9ca3af" value={upiId} onChangeText={setUpiId} autoCapitalize="none" keyboardType="email-address" />
                      </View>
                    )}
                    {paymentMethod === 'card' && (
                      <View style={styles.extraFields}>
                        <Text style={styles.inputLabel}>💳 Card Number *</Text>
                        <TextInput style={styles.input} placeholder="1234 5678 9012 3456" placeholderTextColor="#9ca3af" value={cardNumber} onChangeText={t => setCardNumber(formatCardNumber(t))} keyboardType="number-pad" maxLength={19} />
                        <Text style={styles.inputLabel}>👤 Card Holder Name *</Text>
                        <TextInput style={styles.input} placeholder="Name on card" placeholderTextColor="#9ca3af" value={cardName} onChangeText={setCardName} autoCapitalize="characters" />
                        <View style={{ flexDirection: 'row', gap: 10 }}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.inputLabel}>📅 Expiry *</Text>
                            <TextInput style={styles.input} placeholder="MM/YY" placeholderTextColor="#9ca3af" value={cardExpiry} onChangeText={t => setCardExpiry(formatExpiry(t))} keyboardType="number-pad" maxLength={5} />
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.inputLabel}>🔒 CVV *</Text>
                            <TextInput style={styles.input} placeholder="123" placeholderTextColor="#9ca3af" value={cardCvv} onChangeText={setCardCvv} keyboardType="number-pad" maxLength={3} secureTextEntry />
                          </View>
                        </View>
                      </View>
                    )}
                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                      <TouchableOpacity style={styles.backBtn} onPress={() => setStep('address')}>
                        <Text style={styles.backBtnText}>← Back</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.nextBtn, { flex: 1 }]} onPress={goToConfirm}>
                        <Text style={styles.nextBtnText}>Review Order →</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                {/* STEP 3 — CONFIRM */}
                {step === 'confirm' && (
                  <View>
                    <Text style={styles.stepTitle}>✅ Order Summary</Text>
                    <View style={styles.confirmSection}>
                      <Text style={styles.confirmSectionTitle}>📍 Delivering To</Text>
                      <Text style={styles.confirmText}>{name} | {phone}</Text>
                      <Text style={styles.confirmText}>{address}, {city} - {pincode}</Text>
                    </View>
                    <View style={styles.confirmSection}>
                      <Text style={styles.confirmSectionTitle}>💳 Payment</Text>
                      <Text style={styles.confirmText}>
                        {paymentMethod === 'cod' ? '💵 Cash on Delivery'
                          : paymentMethod === 'upi' ? `📱 UPI: ${upiId}`
                          : paymentMethod === 'card' ? `💳 Card: **** ${cardNumber.slice(-4)}`
                          : '🏦 Net Banking'}
                      </Text>
                    </View>
                    <View style={styles.confirmSection}>
                      <Text style={styles.confirmSectionTitle}>🛒 Items ({itemsToOrder.length})</Text>
                      {itemsToOrder.map((item, i) => (
                        <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                          <Text style={styles.confirmText}>{item.name} × {item.qty || 1}</Text>
                          <Text style={[styles.confirmText, { fontWeight: '700' }]}>₹{item.price * (item.qty || 1)}</Text>
                        </View>
                      ))}
                    </View>
                    <View style={styles.confirmSection}>
                      <Text style={styles.confirmSectionTitle}>💰 Price Breakdown</Text>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                        <Text style={styles.confirmText}>Subtotal</Text>
                        <Text style={[styles.confirmText, { fontWeight: '700' }]}>₹{orderSubtotal}</Text>
                      </View>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                        <Text style={styles.confirmText}>Delivery</Text>
                        <Text style={[styles.confirmText, { fontWeight: '700', color: orderDelivery === 0 ? '#16a34a' : '#374151' }]}>
                          {orderDelivery === 0 ? 'FREE 🎉' : `₹${orderDelivery}`}
                        </Text>
                      </View>
                      {appliedCoupon && orderCouponDiscount > 0 && (
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                          <Text style={[styles.confirmText, { color: '#16a34a' }]}>🎁 {appliedCoupon.code}</Text>
                          <Text style={[styles.confirmText, { fontWeight: '700', color: '#16a34a' }]}>-₹{orderCouponDiscount}</Text>
                        </View>
                      )}
                    </View>
                    <View style={styles.confirmTotal}>
                      <Text style={styles.confirmTotalLabel}>Total to Pay</Text>
                      <Text style={styles.confirmTotalValue}>₹{orderPayable}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                      <TouchableOpacity style={styles.backBtn} onPress={() => setStep('payment')}>
                        <Text style={styles.backBtnText}>← Back</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.placeOrderBtn, { flex: 1 }]} onPress={handlePlaceOrder}>
                        <Text style={styles.placeOrderBtnText}>🎉 Place Order</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </ScrollView>

              <TouchableOpacity style={styles.closeBtn} onPress={() => { setShowCheckout(false); setOrderingItem(null); }}>
                <Text style={styles.closeBtnText}>✕ Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:           { flex: 1, backgroundColor: '#faf7ff' },
  header:              { backgroundColor: '#9b59b6', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle:         { color: '#fff', fontSize: 22, fontWeight: '900' },
  headerSub:           { color: '#f3e8ff', fontSize: 12, marginTop: 2 },
  clearBtn:            { backgroundColor: 'rgba(239,68,68,0.12)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(239,68,68,0.25)' },
  clearBtnText:        { color: '#ef4444', fontWeight: '700', fontSize: 13 },
  emptyWrap:           { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyTitle:          { fontSize: 22, fontWeight: '800', color: '#3b0764', marginBottom: 8 },
  emptySub:            { fontSize: 14, color: '#c4b5fd', textAlign: 'center', marginBottom: 24 },
  shopBtn:             { backgroundColor: '#9b59b6', paddingHorizontal: 28, paddingVertical: 14, borderRadius: 30 },
  shopBtnText:         { color: '#fff', fontWeight: '800', fontSize: 15 },
  cartItem:            { backgroundColor: '#fff', borderRadius: 18, padding: 14, flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12, elevation: 3 },
  itemEmojiBg:         { width: 56, height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12, marginTop: 2 },
  itemInfo:            { flex: 1 },
  itemName:            { fontSize: 15, fontWeight: '800', color: '#0f2318', marginBottom: 2 },
  itemPrice:           { fontSize: 13, fontWeight: '700', marginBottom: 2 },
  itemSubtotal:        { fontSize: 12, color: '#9ca3af', marginBottom: 4 },
  orderNowBtn:         { borderWidth: 2, borderRadius: 10, paddingVertical: 6, paddingHorizontal: 10, alignItems: 'center', marginTop: 6, alignSelf: 'flex-start' },
  orderNowBtnText:     { fontSize: 12, fontWeight: '800' },
  itemRight:           { alignItems: 'center', gap: 8, marginLeft: 8 },
  removeBtn:           { width: 28, height: 28, borderRadius: 14, backgroundColor: '#fee2e2', alignItems: 'center', justifyContent: 'center' },
  qtyRow:              { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f3f4f6', borderRadius: 10, overflow: 'hidden' },
  qtyBtn:              { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  qtyText:             { fontSize: 13, fontWeight: '900', color: '#0f2318', paddingHorizontal: 8 },
  // Coupon
  couponSection:       { backgroundColor: '#fff', borderRadius: 20, marginHorizontal: 16, marginTop: 12, padding: 16, elevation: 3, borderWidth: 1, borderColor: '#f5eeff' },
  couponTitle:         { fontSize: 15, fontWeight: '800', color: '#3b0764', marginBottom: 12 },
  couponInput:         { flexDirection: 'row', gap: 8 },
  couponTextInput:     { flex: 1, borderWidth: 2, borderColor: '#e5e7eb', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: '#0f2318', backgroundColor: '#f9fafb', letterSpacing: 1 },
  applyBtn:            { backgroundColor: '#9b59b6', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, justifyContent: 'center' },
  applyBtnText:        { color: '#fff', fontWeight: '900', fontSize: 14 },
  couponError:         { color: '#ef4444', fontSize: 12, fontWeight: '600', marginTop: 6 },
  viewCouponsBtn:      { marginTop: 10 },
  viewCouponsBtnText:  { color: '#16a34a', fontSize: 13, fontWeight: '700' },
  appliedCoupon:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#f0fdf4', borderRadius: 12, padding: 12, borderWidth: 1.5, borderColor: '#4ade80', marginTop: 8 },
  appliedCouponLeft:   { flexDirection: 'row', alignItems: 'center', gap: 8 },
  appliedCouponEmoji:  { fontSize: 20 },
  appliedCouponCode:   { fontSize: 15, fontWeight: '900', color: '#0f2318' },
  appliedCouponDesc:   { fontSize: 11, color: '#16a34a', marginTop: 1 },
  removeCouponBtn:     { padding: 4 },
  savingsBanner:       { backgroundColor: '#f0fdf4', borderRadius: 10, padding: 10, marginTop: 8, alignItems: 'center' },
  savingsText:         { color: '#16a34a', fontWeight: '700', fontSize: 13 },
  deliveryBanner:      { backgroundColor: '#f0fdf4', borderWidth: 1, borderColor: '#bbf7d0', borderRadius: 12, marginHorizontal: 16, marginTop: 8, padding: 12, alignItems: 'center' },
  deliveryText:        { color: '#16a34a', fontWeight: '700', fontSize: 13 },
  summaryCard:         { backgroundColor: '#fff', borderRadius: 20, marginHorizontal: 16, marginTop: 12, padding: 20, elevation: 3 },
  summaryTitle:        { fontSize: 16, fontWeight: '800', color: '#3b0764', marginBottom: 14 },
  summaryRow:          { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  summaryLabel:        { fontSize: 14, color: '#9ca3af' },
  summaryValue:        { fontSize: 14, fontWeight: '600', color: '#374151' },
  divider:             { height: 1.5, backgroundColor: '#f0f0f0', marginVertical: 10 },
  totalLabel:          { fontSize: 16, fontWeight: '800', color: '#3b0764' },
  totalValue:          { fontSize: 20, fontWeight: '900', color: '#9b59b6' },
  footer:              { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', padding: 16, paddingBottom: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', elevation: 10, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  checkoutBtn:         { backgroundColor: '#9b59b6', paddingHorizontal: 20, paddingVertical: 14, borderRadius: 16, elevation: 6 },
  checkoutBtnText:     { color: '#fff', fontWeight: '900', fontSize: 14 },
  modalOverlay:        { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard:           { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 30, maxHeight: '94%' },
  orderTypeBanner:     { borderRadius: 12, padding: 10, marginBottom: 14, alignItems: 'center' },
  orderTypeText:       { fontSize: 13, fontWeight: '800' },
  stepIndicator:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  stepItem:            { alignItems: 'center', flex: 1 },
  stepDot:             { width: 28, height: 28, borderRadius: 14, backgroundColor: '#e5e7eb', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  stepDotActive:       { backgroundColor: '#9b59b6' },
  stepDotDone:         { backgroundColor: '#e91e8c' },
  stepLabel:           { fontSize: 10, color: '#c4b5fd', fontWeight: '600', textAlign: 'center' },
  stepTitle:           { fontSize: 18, fontWeight: '900', color: '#3b0764', marginBottom: 14 },
  inputLabel:          { fontSize: 12, fontWeight: '800', color: '#7c3aed', marginBottom: 6, marginTop: 8 },
  input:               { borderWidth: 2, borderColor: '#e8d5f5', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: '#3b0764', backgroundColor: '#faf7ff', marginBottom: 4 },
  nextBtn:             { backgroundColor: '#9b59b6', borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 16 },
  nextBtnText:         { color: '#fff', fontWeight: '900', fontSize: 15 },
  backBtn:             { borderWidth: 2, borderColor: '#e5e7eb', borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 16, paddingHorizontal: 20 },
  backBtnText:         { color: '#6b7280', fontWeight: '700', fontSize: 14 },
  paymentOption:       { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: '#e5e7eb', borderRadius: 16, padding: 14, marginBottom: 10, backgroundColor: '#f9fafb' },
  paymentOptionActive: { borderColor: '#4ade80', backgroundColor: '#f0fdf4' },
  paymentLabel:        { fontSize: 14, fontWeight: '700', color: '#374151', marginBottom: 2 },
  paymentDesc:         { fontSize: 11, color: '#9ca3af' },
  radioCircle:         { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#d1d5db', alignItems: 'center', justifyContent: 'center' },
  radioCircleActive:   { borderColor: '#0f2318' },
  radioDot:            { width: 12, height: 12, borderRadius: 6, backgroundColor: '#0f2318' },
  extraFields:         { backgroundColor: '#f0fdf4', borderRadius: 16, padding: 14, marginTop: 8 },
  confirmSection:      { backgroundColor: '#f9fafb', borderRadius: 14, padding: 14, marginBottom: 10 },
  confirmSectionTitle: { fontSize: 13, fontWeight: '800', color: '#0f2318', marginBottom: 8 },
  confirmText:         { fontSize: 13, color: '#6b7280', marginBottom: 2 },
  confirmTotal:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f0fdf4', borderRadius: 14, padding: 14, marginBottom: 8 },
  confirmTotalLabel:   { fontSize: 15, fontWeight: '700', color: '#0f2318' },
  confirmTotalValue:   { fontSize: 24, fontWeight: '900', color: '#9b59b6' },
  placeOrderBtn:       { backgroundColor: '#9b59b6', borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 16 },
  placeOrderBtnText:   { color: '#fff', fontWeight: '900', fontSize: 16 },
  closeBtn:            { marginTop: 12, padding: 12, alignItems: 'center' },
  closeBtnText:        { color: '#9ca3af', fontWeight: '700', fontSize: 14 },
});
