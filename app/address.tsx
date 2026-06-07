import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, SafeAreaView, StatusBar, Modal, Alert
} from 'react-native';
import { useRouter } from 'expo-router';

const ADDRESS_TYPES = [
  { label: 'Home', icon: '🏠' },
  { label: 'Work', icon: '🏢' },
  { label: 'Other', icon: '📍' },
];

const DELIVERY_SLOTS = [
  { id: 1, label: 'Morning',   time: '7:00 AM – 10:00 AM', icon: '🌅', available: true  },
  { id: 2, label: 'Afternoon', time: '12:00 PM – 3:00 PM', icon: '☀️', available: true  },
  { id: 3, label: 'Evening',   time: '5:00 PM – 8:00 PM',  icon: '🌆', available: true  },
  { id: 4, label: 'Night',     time: '8:00 PM – 10:00 PM', icon: '🌙', available: false },
];

const DEFAULT_ADDRESSES = [
  { id: 1, type: 'Home', icon: '🏠', name: 'Ravi Kumar', phone: '+91 98765 43210', line1: '42, Anna Nagar', line2: 'Chennai, Tamil Nadu', pincode: '600040', isDefault: true  },
  { id: 2, type: 'Work', icon: '🏢', name: 'Ravi Kumar', phone: '+91 98765 43210', line1: '12, T. Nagar',   line2: 'Chennai, Tamil Nadu', pincode: '600017', isDefault: false },
];

export default function AddressScreen() {
  const router = useRouter();
  const [addresses, setAddresses] = useState(DEFAULT_ADDRESSES);
  const [selectedSlot, setSelectedSlot] = useState(1);
  const [selectedDate, setSelectedDate] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [editAddress, setEditAddress] = useState<any>(null);

  // Form state
  const [formType, setFormType] = useState('Home');
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formLine1, setFormLine1] = useState('');
  const [formLine2, setFormLine2] = useState('');
  const [formPincode, setFormPincode] = useState('');

  // Delivery dates (next 5 days)
  const dates = Array.from({ length: 5 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    return {
      day: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      date: d.getDate(),
      month: d.toLocaleDateString('en-IN', { month: 'short' }),
    };
  });

  const openAddForm = () => {
    setEditAddress(null);
    setFormType('Home');
    setFormName(''); setFormPhone('');
    setFormLine1(''); setFormLine2(''); setFormPincode('');
    setShowModal(true);
  };

  const openEditForm = (addr: any) => {
    setEditAddress(addr);
    setFormType(addr.type);
    setFormName(addr.name); setFormPhone(addr.phone);
    setFormLine1(addr.line1); setFormLine2(addr.line2); setFormPincode(addr.pincode);
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formName.trim() || !formLine1.trim() || !formPincode.trim()) {
      Alert.alert('Missing Fields', 'Please fill in Name, Address, and Pincode.');
      return;
    }
    const icon = ADDRESS_TYPES.find(t => t.label === formType)?.icon || '📍';
    if (editAddress) {
      setAddresses(prev => prev.map(a => a.id === editAddress.id
        ? { ...a, type: formType, icon, name: formName, phone: formPhone, line1: formLine1, line2: formLine2, pincode: formPincode }
        : a
      ));
    } else {
      const newAddr = {
        id: Date.now(), type: formType, icon, name: formName,
        phone: formPhone, line1: formLine1, line2: formLine2,
        pincode: formPincode, isDefault: addresses.length === 0,
      };
      setAddresses(prev => [...prev, newAddr]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: number) => {
    Alert.alert('Delete Address', 'Remove this address?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => setAddresses(prev => prev.filter(a => a.id !== id)) }
    ]);
  };

  const setDefault = (id: number) => {
    setAddresses(prev => prev.map(a => ({ ...a, isDefault: a.id === id })));
  };

  const defaultAddr = addresses.find(a => a.isDefault);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f2318" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={{ color: '#4ade80', fontSize: 22 }}>‹</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>📍 Address & Delivery</Text>
          <Text style={styles.headerSub}>Manage your delivery preferences</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

        {/* Delivering To */}
        {defaultAddr && (
          <View style={styles.deliveringCard}>
            <View style={styles.deliveringHeader}>
              <Text style={styles.deliveringTitle}>🚚 Delivering To</Text>
              <TouchableOpacity onPress={() => setDefault(addresses[0].id)}>
                <Text style={styles.changeText}>Change →</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.deliveringBody}>
              <Text style={{ fontSize: 28, marginRight: 12 }}>{defaultAddr.icon}</Text>
              <View>
                <Text style={styles.deliveringName}>{defaultAddr.name} · {defaultAddr.type}</Text>
                <Text style={styles.deliveringAddr}>{defaultAddr.line1}</Text>
                <Text style={styles.deliveringAddr}>{defaultAddr.line2} – {defaultAddr.pincode}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Delivery Date */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📅 Choose Delivery Date</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {dates.map((d, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.dateChip, selectedDate === i && styles.dateChipActive]}
                onPress={() => setSelectedDate(i)}
              >
                <Text style={[styles.dateDay, selectedDate === i && { color: '#4ade80' }]}>{d.day}</Text>
                <Text style={[styles.dateNum, selectedDate === i && { color: '#fff' }]}>{d.date}</Text>
                <Text style={[styles.dateMonth, selectedDate === i && { color: '#86efac' }]}>{d.month}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Delivery Slot */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⏰ Choose Delivery Slot</Text>
          <View style={styles.slotsGrid}>
            {DELIVERY_SLOTS.map(slot => (
              <TouchableOpacity
                key={slot.id}
                style={[
                  styles.slotCard,
                  selectedSlot === slot.id && styles.slotCardActive,
                  !slot.available && styles.slotCardDisabled,
                ]}
                onPress={() => slot.available && setSelectedSlot(slot.id)}
                activeOpacity={slot.available ? 0.8 : 1}
              >
                <Text style={styles.slotIcon}>{slot.icon}</Text>
                <Text style={[styles.slotLabel, selectedSlot === slot.id && { color: '#fff' }]}>{slot.label}</Text>
                <Text style={[styles.slotTime, selectedSlot === slot.id && { color: '#86efac' }]}>{slot.time}</Text>
                {!slot.available && (
                  <View style={styles.unavailableBadge}>
                    <Text style={styles.unavailableText}>Full</Text>
                  </View>
                )}
                {selectedSlot === slot.id && (
                  <View style={styles.selectedTick}>
                    <Text style={{ color: '#0f2318', fontSize: 12, fontWeight: '900' }}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Slot Summary */}
        <View style={styles.slotSummary}>
          <Text style={styles.slotSummaryText}>
            📦 Delivery on <Text style={{ fontWeight: '900', color: '#0f2318' }}>{dates[selectedDate]?.day}, {dates[selectedDate]?.date} {dates[selectedDate]?.month}</Text>
            {' '}between <Text style={{ fontWeight: '900', color: '#0f2318' }}>{DELIVERY_SLOTS.find(s => s.id === selectedSlot)?.time}</Text>
          </Text>
        </View>

        {/* Saved Addresses */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>🏠 Saved Addresses</Text>
            <TouchableOpacity style={styles.addBtn} onPress={openAddForm}>
              <Text style={styles.addBtnText}>+ Add New</Text>
            </TouchableOpacity>
          </View>

          {addresses.length === 0 ? (
            <View style={styles.emptyAddresses}>
              <Text style={{ fontSize: 40, marginBottom: 8 }}>📍</Text>
              <Text style={{ fontWeight: '700', color: '#9ca3af' }}>No addresses saved yet</Text>
              <TouchableOpacity style={styles.addFirstBtn} onPress={openAddForm}>
                <Text style={styles.addFirstBtnText}>+ Add Your First Address</Text>
              </TouchableOpacity>
            </View>
          ) : (
            addresses.map(addr => (
              <View key={addr.id} style={[styles.addressCard, addr.isDefault && styles.addressCardDefault]}>
                {addr.isDefault && (
                  <View style={styles.defaultBadge}>
                    <Text style={styles.defaultBadgeText}>✅ Default</Text>
                  </View>
                )}
                <View style={styles.addressTop}>
                  <View style={styles.addressTypeRow}>
                    <Text style={{ fontSize: 24, marginRight: 10 }}>{addr.icon}</Text>
                    <View>
                      <Text style={styles.addressType}>{addr.type}</Text>
                      <Text style={styles.addressName}>{addr.name} · {addr.phone}</Text>
                    </View>
                  </View>
                </View>
                <Text style={styles.addressLine}>{addr.line1}</Text>
                <Text style={styles.addressLine}>{addr.line2} – {addr.pincode}</Text>

                <View style={styles.addressActions}>
                  {!addr.isDefault && (
                    <TouchableOpacity style={styles.actionBtn} onPress={() => setDefault(addr.id)}>
                      <Text style={styles.actionBtnText}>Set Default</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity style={styles.actionBtn} onPress={() => openEditForm(addr)}>
                    <Text style={styles.actionBtnText}>✏️ Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, { borderColor: '#fecaca' }]} onPress={() => handleDelete(addr.id)}>
                    <Text style={[styles.actionBtnText, { color: '#ef4444' }]}>🗑️ Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Delivery Info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>🚚 Delivery Information</Text>
          {[
            { icon: '✅', text: 'Free delivery on orders above ₹299' },
            { icon: '⚡', text: 'Express delivery available in 2 hours' },
            { icon: '📦', text: 'Contactless delivery available' },
            { icon: '🔄', text: 'Easy returns within 24 hours' },
            { icon: '📱', text: 'Real-time tracking on every order' },
          ].map(row => (
            <View key={row.text} style={styles.infoRow}>
              <Text style={{ fontSize: 16, marginRight: 10 }}>{row.icon}</Text>
              <Text style={styles.infoText}>{row.text}</Text>
            </View>
          ))}
        </View>

        {/* Confirm Button */}
        <TouchableOpacity
          style={styles.confirmBtn}
          onPress={() => Alert.alert('✅ Saved!', `Delivery slot confirmed!\n\n📅 ${dates[selectedDate]?.day}, ${dates[selectedDate]?.date} ${dates[selectedDate]?.month}\n⏰ ${DELIVERY_SLOTS.find(s => s.id === selectedSlot)?.time}\n📍 ${defaultAddr?.line1 || 'No address set'}`)}
          activeOpacity={0.85}
        >
          <Text style={styles.confirmBtnText}>✅ Confirm Delivery Preferences</Text>
        </TouchableOpacity>

      </ScrollView>

      {/* ADD / EDIT ADDRESS MODAL */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editAddress ? '✏️ Edit Address' : '➕ Add New Address'}</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 22 }}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ padding: 20 }} showsVerticalScrollIndicator={false}>

              {/* Address Type */}
              <Text style={styles.fieldLabel}>Address Type</Text>
              <View style={styles.typeRow}>
                {ADDRESS_TYPES.map(t => (
                  <TouchableOpacity
                    key={t.label}
                    style={[styles.typeChip, formType === t.label && styles.typeChipActive]}
                    onPress={() => setFormType(t.label)}
                  >
                    <Text style={{ fontSize: 18 }}>{t.icon}</Text>
                    <Text style={[styles.typeChipText, formType === t.label && { color: '#0f2318' }]}>{t.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Fields */}
              {[
                { label: '👤 Full Name *', value: formName, set: setFormName, placeholder: 'Your full name' },
                { label: '📱 Phone Number', value: formPhone, set: setFormPhone, placeholder: '+91 98765 43210', keyboard: 'phone-pad' },
                { label: '🏠 Address Line 1 *', value: formLine1, set: setFormLine1, placeholder: 'House no, Street name' },
                { label: '📍 Address Line 2', value: formLine2, set: setFormLine2, placeholder: 'City, State' },
                { label: '🔢 Pincode *', value: formPincode, set: setFormPincode, placeholder: '600001', keyboard: 'numeric' },
              ].map(f => (
                <View key={f.label}>
                  <Text style={styles.fieldLabel}>{f.label}</Text>
                  <TextInput
                    style={styles.fieldInput}
                    placeholder={f.placeholder}
                    placeholderTextColor="#9ca3af"
                    value={f.value}
                    onChangeText={f.set}
                    keyboardType={(f.keyboard as any) || 'default'}
                  />
                </View>
              ))}

              <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
                <Text style={styles.saveBtnText}>{editAddress ? '💾 Update Address' : '➕ Save Address'}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <View style={{ height: 20 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f0' },
  header: { backgroundColor: '#0f2318', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: { width: 32, alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '900' },
  headerSub: { color: '#86efac', fontSize: 12, marginTop: 2 },

  deliveringCard: { backgroundColor: '#0f2318', margin: 16, borderRadius: 20, padding: 18 },
  deliveringHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  deliveringTitle: { color: '#fff', fontSize: 14, fontWeight: '800' },
  changeText: { color: '#4ade80', fontWeight: '700', fontSize: 13 },
  deliveringBody: { flexDirection: 'row', alignItems: 'center' },
  deliveringName: { color: '#fff', fontWeight: '800', fontSize: 14, marginBottom: 3 },
  deliveringAddr: { color: '#86efac', fontSize: 12 },

  section: { marginHorizontal: 16, marginTop: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#0f2318', marginBottom: 12 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  addBtn: { backgroundColor: '#0f2318', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  addBtnText: { color: '#4ade80', fontWeight: '800', fontSize: 13 },

  // Date chips
  dateChip: { alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12, marginRight: 10, borderWidth: 2, borderColor: '#e5e7eb', minWidth: 70 },
  dateChipActive: { backgroundColor: '#0f2318', borderColor: '#0f2318' },
  dateDay: { fontSize: 11, fontWeight: '700', color: '#9ca3af', marginBottom: 4 },
  dateNum: { fontSize: 22, fontWeight: '900', color: '#0f2318', marginBottom: 2 },
  dateMonth: { fontSize: 11, color: '#9ca3af', fontWeight: '600' },

  // Slots
  slotsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  slotCard: { width: '47%', backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 2, borderColor: '#e5e7eb', position: 'relative' },
  slotCardActive: { backgroundColor: '#0f2318', borderColor: '#0f2318' },
  slotCardDisabled: { opacity: 0.5 },
  slotIcon: { fontSize: 28, marginBottom: 6 },
  slotLabel: { fontSize: 14, fontWeight: '800', color: '#0f2318', marginBottom: 3 },
  slotTime: { fontSize: 11, color: '#9ca3af', fontWeight: '600' },
  unavailableBadge: { position: 'absolute', top: 8, right: 8, backgroundColor: '#fee2e2', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  unavailableText: { color: '#ef4444', fontSize: 10, fontWeight: '700' },
  selectedTick: { position: 'absolute', top: 8, right: 8, backgroundColor: '#4ade80', width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },

  slotSummary: { backgroundColor: '#f0fdf4', borderWidth: 1.5, borderColor: '#bbf7d0', borderRadius: 14, marginHorizontal: 16, marginTop: 12, padding: 14 },
  slotSummaryText: { color: '#16a34a', fontSize: 13, lineHeight: 20 },

  // Address cards
  addressCard: { backgroundColor: '#fff', borderRadius: 18, padding: 16, marginBottom: 10, borderWidth: 2, borderColor: '#e5e7eb', elevation: 2 },
  addressCardDefault: { borderColor: '#4ade80' },
  defaultBadge: { backgroundColor: '#dcfce7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, alignSelf: 'flex-start', marginBottom: 10 },
  defaultBadgeText: { color: '#16a34a', fontWeight: '700', fontSize: 12 },
  addressTop: { marginBottom: 8 },
  addressTypeRow: { flexDirection: 'row', alignItems: 'center' },
  addressType: { fontSize: 15, fontWeight: '900', color: '#0f2318' },
  addressName: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  addressLine: { fontSize: 13, color: '#374151', fontWeight: '500', marginBottom: 2 },
  addressActions: { flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap' },
  actionBtn: { paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1.5, borderColor: '#e5e7eb', borderRadius: 10 },
  actionBtnText: { fontSize: 12, fontWeight: '700', color: '#374151' },

  emptyAddresses: { backgroundColor: '#fff', borderRadius: 18, padding: 32, alignItems: 'center', elevation: 2 },
  addFirstBtn: { marginTop: 16, backgroundColor: '#0f2318', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 14 },
  addFirstBtnText: { color: '#4ade80', fontWeight: '800', fontSize: 14 },

  infoCard: { backgroundColor: '#fff', borderRadius: 20, marginHorizontal: 16, marginTop: 16, padding: 20, elevation: 3 },
  infoTitle: { fontSize: 15, fontWeight: '800', color: '#0f2318', marginBottom: 14 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  infoText: { fontSize: 13, color: '#374151', fontWeight: '500' },

  confirmBtn: { backgroundColor: '#0f2318', marginHorizontal: 16, marginTop: 16, borderRadius: 16, padding: 18, alignItems: 'center', elevation: 6 },
  confirmBtnText: { color: '#4ade80', fontWeight: '900', fontSize: 16 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalBox: { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '90%' },
  modalHeader: { backgroundColor: '#0f2318', padding: 20, borderTopLeftRadius: 28, borderTopRightRadius: 28, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: '900' },
  typeRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  typeChip: { flex: 1, alignItems: 'center', paddingVertical: 12, borderWidth: 2, borderColor: '#e5e7eb', borderRadius: 14, gap: 4, backgroundColor: '#f9fafb' },
  typeChipActive: { backgroundColor: '#4ade80', borderColor: '#4ade80' },
  typeChipText: { fontSize: 12, fontWeight: '700', color: '#9ca3af' },
  fieldLabel: { fontSize: 12, fontWeight: '800', color: '#374151', marginBottom: 8, marginTop: 4 },
  fieldInput: { borderWidth: 2, borderColor: '#e5e7eb', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 14, color: '#111827', backgroundColor: '#f9fafb', marginBottom: 12 },
  saveBtn: { backgroundColor: '#0f2318', borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 8, elevation: 6 },
  saveBtnText: { color: '#4ade80', fontWeight: '900', fontSize: 16 },
  cancelBtn: { borderWidth: 2, borderColor: '#e5e7eb', borderRadius: 14, padding: 14, alignItems: 'center', marginTop: 10 },
  cancelBtnText: { color: '#9ca3af', fontWeight: '600', fontSize: 14 },
});
