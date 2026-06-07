import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, StatusBar, Alert, ActivityIndicator,
  KeyboardAvoidingView, Platform, ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../supabase.js';

export default function SignupScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSignup = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Missing Fields', 'Please fill in all fields.'); return;
    }
    if (password !== confirm) {
      Alert.alert('Password Mismatch', 'Passwords do not match.'); return;
    }
    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters.'); return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: { data: { full_name: name.trim() } },
    });
    setLoading(false);
    if (error) {
      Alert.alert('Signup Failed', error.message);
    } else {
      Alert.alert('🎉 Account Created!', 'Welcome to Nest Mart!',
        [{ text: 'Login Now', onPress: () => router.replace('/login') }]
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5eeff" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>

          <View style={styles.topDecor}>
            <View style={styles.bubble1} />
            <View style={styles.bubble2} />
            <View style={styles.headerContent}>
              <View style={styles.logoCircle}>
                <Text style={styles.logoEmoji}>🛒</Text>
              </View>
              <Text style={styles.appName}>Nest Mart</Text>
              <Text style={styles.appTagline}>Join us today 🌸</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.welcomeText}>Create Account 🌸</Text>
            <Text style={styles.subText}>Sign up for free</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>👤 Full Name</Text>
              <View style={styles.inputWrap}>
                <TextInput style={styles.input} placeholder="Your full name" placeholderTextColor="#c4b5fd"
                  value={name} onChangeText={setName} autoCapitalize="words" />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>📧 Email Address</Text>
              <View style={styles.inputWrap}>
                <TextInput style={styles.input} placeholder="your@email.com" placeholderTextColor="#c4b5fd"
                  value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>🔒 Password</Text>
              <View style={styles.inputWrap}>
                <TextInput style={[styles.input, { flex: 1 }]} placeholder="Min 6 characters" placeholderTextColor="#c4b5fd"
                  value={password} onChangeText={setPassword} secureTextEntry={!showPass} />
                <TouchableOpacity onPress={() => setShowPass(!showPass)} style={{ padding: 6 }}>
                  <Text style={{ fontSize: 18 }}>{showPass ? '🙈' : '👁️'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>🔒 Confirm Password</Text>
              <View style={[styles.inputWrap, confirm && confirm !== password && { borderColor: '#ef4444' }]}>
                <TextInput style={styles.input} placeholder="Repeat password" placeholderTextColor="#c4b5fd"
                  value={confirm} onChangeText={setConfirm} secureTextEntry={!showPass} />
              </View>
              {confirm && confirm !== password && (
                <Text style={{ color: '#ef4444', fontSize: 11, marginTop: 4 }}>❌ Passwords don't match</Text>
              )}
            </View>

            <View style={styles.perksBox}>
              {['🚚 Free delivery above ₹299', '💰 ₹50 off on first order', '🎁 Exclusive member coupons'].map(p => (
                <Text key={p} style={styles.perkItem}>{p}</Text>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.signupBtn, loading && { opacity: 0.7 }]}
              onPress={handleSignup} disabled={loading} activeOpacity={0.85}
            >
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.signupBtnText}>🌸 Create Account</Text>}
            </TouchableOpacity>

            <View style={styles.loginRow}>
              <Text style={styles.loginText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.replace('/login')}>
                <Text style={styles.loginLink}>Sign In →</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#faf7ff' },
  topDecor:     { backgroundColor: '#f5eeff', paddingTop: 40, paddingBottom: 52, alignItems: 'center', position: 'relative', overflow: 'hidden' },
  bubble1:      { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: '#e8d5f5', top: -70, right: -50, opacity: 0.6 },
  bubble2:      { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: '#fde8f3', bottom: -30, left: -20, opacity: 0.7 },
  headerContent:{ alignItems: 'center', zIndex: 2 },
  logoCircle:   { width: 74, height: 74, borderRadius: 37, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 10, elevation: 5, shadowColor: '#9b59b6', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.15, shadowRadius: 10 },
  logoEmoji:    { fontSize: 36 },
  appName:      { fontSize: 30, fontWeight: '900', color: '#3b0764' },
  appTagline:   { fontSize: 13, color: '#a78bfa', marginTop: 3 },
  card:         { backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, marginTop: -22, padding: 26, elevation: 5 },
  welcomeText:  { fontSize: 22, fontWeight: '900', color: '#3b0764', marginBottom: 4 },
  subText:      { fontSize: 13, color: '#a78bfa', marginBottom: 20 },
  inputGroup:   { marginBottom: 13 },
  inputLabel:   { fontSize: 13, fontWeight: '800', color: '#7c3aed', marginBottom: 7 },
  inputWrap:    { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: '#e8d5f5', borderRadius: 13, paddingHorizontal: 14, backgroundColor: '#faf7ff' },
  input:        { paddingVertical: 12, fontSize: 14, color: '#3b0764', flex: 1 },
  perksBox:     { backgroundColor: '#faf7ff', borderRadius: 12, padding: 14, marginBottom: 18, borderWidth: 1.5, borderColor: '#e8d5f5' },
  perkItem:     { color: '#9b59b6', fontSize: 12, fontWeight: '600', marginBottom: 4 },
  signupBtn:    { backgroundColor: '#e91e8c', borderRadius: 14, paddingVertical: 15, alignItems: 'center', elevation: 4, shadowColor: '#e91e8c', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.25, shadowRadius: 8 },
  signupBtnText:{ color: '#fff', fontWeight: '900', fontSize: 16 },
  loginRow:     { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  loginText:    { color: '#c4b5fd', fontSize: 14 },
  loginLink:    { color: '#9b59b6', fontWeight: '800', fontSize: 14 },
});
