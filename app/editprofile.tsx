import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, StatusBar, ScrollView, Alert, Image,
  ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../supabase.js';

export default function EditProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    setLoading(true);
    try {
      const { data } = await supabase.auth.getSession();
      const u = data?.session?.user ?? null;
      setUser(u);
      if (u) {
        setEmail(u.email || '');
        setFullName(u.user_metadata?.full_name || u.user_metadata?.name || '');
        setPhone(u.user_metadata?.phone || '');
      }
      // Load saved profile image from local storage
      const savedImage = await AsyncStorage.getItem('nestgrocery_profile_image');
      if (savedImage) setProfileImage(savedImage);
    } catch (e) {}
    setLoading(false);
  };

  // ✅ Pick image from gallery
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photo library.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setProfileImage(uri);
      await AsyncStorage.setItem('nestgrocery_profile_image', uri);
    }
  };

  // ✅ Take photo with camera
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your camera.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setProfileImage(uri);
      await AsyncStorage.setItem('nestgrocery_profile_image', uri);
    }
  };

  const showImageOptions = () => {
    Alert.alert('Change Profile Photo', 'Choose an option', [
      { text: '📷 Take Photo',       onPress: takePhoto },
      { text: '🖼️ Choose from Gallery', onPress: pickImage },
      { text: '🗑️ Remove Photo',     onPress: removePhoto, style: 'destructive' },
      { text: 'Cancel',              style: 'cancel' },
    ]);
  };

  const removePhoto = async () => {
    setProfileImage(null);
    await AsyncStorage.removeItem('nestgrocery_profile_image');
  };

  // ✅ Save profile to Supabase
  const handleSave = async () => {
    if (!fullName.trim()) {
      Alert.alert('Missing Name', 'Please enter your full name.');
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: fullName.trim(),
          name: fullName.trim(),
          phone: phone.trim(),
        }
      });
      if (error) {
        Alert.alert('Save Failed', error.message);
      } else {
        Alert.alert('✅ Profile Updated!', 'Your profile has been saved successfully.', [
          { text: 'OK', onPress: () => router.back() }
        ]);
      }
    } catch (e) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
    setSaving(false);
  };

  const getInitials = () => {
    if (fullName) {
      const parts = fullName.trim().split(' ');
      if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
      return parts[0][0].toUpperCase();
    }
    if (email) return email[0].toUpperCase();
    return '?';
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color="#4ade80" />
          <Text style={{ color: '#9ca3af', marginTop: 12 }}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f2318" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={{ color: '#4ade80', fontSize: 22 }}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <Text style={styles.headerSub}>Update your information</Text>
        </View>
        <TouchableOpacity
          style={[styles.saveHeaderBtn, saving && { opacity: 0.6 }]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving
            ? <ActivityIndicator size="small" color="#0f2318" />
            : <Text style={styles.saveHeaderBtnText}>Save</Text>
          }
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

        {/* ✅ Profile Image Section */}
        <View style={styles.avatarSection}>
          <TouchableOpacity onPress={showImageOptions} activeOpacity={0.8}>
            {profileImage ? (
              <Image source={{ uri: profileImage }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarInitials}>
                <Text style={styles.avatarInitialsText}>{getInitials()}</Text>
              </View>
            )}
            {/* Camera icon overlay */}
            <View style={styles.cameraOverlay}>
              <Text style={{ fontSize: 16 }}>📷</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.avatarHint}>Tap to change photo</Text>
        </View>

        {/* Form */}
        <View style={styles.formCard}>

          {/* Full Name */}
          <Text style={styles.label}>👤 Full Name</Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              placeholder="Enter your full name"
              placeholderTextColor="#9ca3af"
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
            />
          </View>

          {/* Email — read only */}
          <Text style={styles.label}>📧 Email Address</Text>
          <View style={[styles.inputWrap, { backgroundColor: '#f3f4f6' }]}>
            <TextInput
              style={[styles.input, { color: '#9ca3af' }]}
              value={email}
              editable={false}
            />
            <Text style={{ fontSize: 12, color: '#9ca3af', paddingRight: 14 }}>🔒</Text>
          </View>
          <Text style={styles.hint}>Email cannot be changed</Text>

          {/* Phone */}
          <Text style={styles.label}>📱 Phone Number</Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              placeholder="Enter your phone number"
              placeholderTextColor="#9ca3af"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              maxLength={10}
            />
          </View>

        </View>

        {/* Image options quick buttons */}
        <View style={styles.photoOptionsCard}>
          <Text style={styles.photoTitle}>📸 Profile Photo</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
            <TouchableOpacity style={styles.photoBtn} onPress={takePhoto}>
              <Text style={{ fontSize: 24, marginBottom: 4 }}>📷</Text>
              <Text style={styles.photoBtnText}>Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.photoBtn} onPress={pickImage}>
              <Text style={{ fontSize: 24, marginBottom: 4 }}>🖼️</Text>
              <Text style={styles.photoBtnText}>Gallery</Text>
            </TouchableOpacity>
            {profileImage && (
              <TouchableOpacity style={[styles.photoBtn, { borderColor: '#ef4444' }]} onPress={removePhoto}>
                <Text style={{ fontSize: 24, marginBottom: 4 }}>🗑️</Text>
                <Text style={[styles.photoBtnText, { color: '#ef4444' }]}>Remove</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveBtn, saving && { backgroundColor: '#9ca3af' }]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.85}
        >
          {saving ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <ActivityIndicator color="#4ade80" size="small" />
              <Text style={styles.saveBtnText}>Saving...</Text>
            </View>
          ) : (
            <Text style={styles.saveBtnText}>✅ Save Changes</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:           { flex: 1, backgroundColor: '#f4f6f0' },
  header:              { backgroundColor: '#0f2318', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn:             { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle:         { color: '#fff', fontSize: 20, fontWeight: '900' },
  headerSub:           { color: '#86efac', fontSize: 11, marginTop: 2 },
  saveHeaderBtn:       { backgroundColor: '#4ade80', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  saveHeaderBtnText:   { color: '#0f2318', fontWeight: '900', fontSize: 13 },
  avatarSection:       { alignItems: 'center', paddingVertical: 28 },
  avatarImage:         { width: 110, height: 110, borderRadius: 55, borderWidth: 4, borderColor: '#4ade80' },
  avatarInitials:      { width: 110, height: 110, borderRadius: 55, backgroundColor: '#0f2318', alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: '#4ade80' },
  avatarInitialsText:  { fontSize: 40, color: '#4ade80', fontWeight: '900' },
  cameraOverlay:       { position: 'absolute', bottom: 4, right: 4, backgroundColor: '#4ade80', width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  avatarHint:          { color: '#9ca3af', fontSize: 13, marginTop: 10, fontWeight: '600' },
  formCard:            { backgroundColor: '#fff', marginHorizontal: 16, borderRadius: 20, padding: 20, elevation: 4 },
  label:               { fontSize: 12, fontWeight: '800', color: '#374151', marginBottom: 8, marginTop: 4 },
  inputWrap:           { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: '#e5e7eb', borderRadius: 14, paddingHorizontal: 14, marginBottom: 8, backgroundColor: '#f9fafb' },
  input:               { flex: 1, paddingVertical: 14, fontSize: 15, color: '#111827' },
  hint:                { fontSize: 11, color: '#9ca3af', marginBottom: 16, marginLeft: 4 },
  photoOptionsCard:    { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 14, borderRadius: 20, padding: 20, elevation: 4 },
  photoTitle:          { fontSize: 15, fontWeight: '800', color: '#0f2318' },
  photoBtn:            { flex: 1, backgroundColor: '#f4f6f0', borderRadius: 14, paddingVertical: 14, alignItems: 'center', borderWidth: 2, borderColor: '#e5e7eb' },
  photoBtnText:        { fontSize: 12, fontWeight: '700', color: '#374151' },
  saveBtn:             { backgroundColor: '#0f2318', marginHorizontal: 16, marginTop: 20, borderRadius: 16, padding: 18, alignItems: 'center', elevation: 6 },
  saveBtnText:         { color: '#4ade80', fontWeight: '900', fontSize: 16 },
  cancelBtn:           { marginHorizontal: 16, marginTop: 10, borderRadius: 16, padding: 16, alignItems: 'center', borderWidth: 2, borderColor: '#e5e7eb' },
  cancelBtnText:       { color: '#9ca3af', fontWeight: '700', fontSize: 15 },
});
