import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, StatusBar, Alert, ActivityIndicator,
  KeyboardAvoidingView, Platform, ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../supabase.js';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Fields', 'Please enter email and password.');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    setLoading(false);
    if (error) {
      Alert.alert('Login Failed', error.message);
    } else {
      router.replace('/profile');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5eeff" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>

          {/* Top decoration */}
          <View style={styles.topDecor}>
            <View style={styles.bubble1} />
            <View style={styles.bubble2} />
            <View style={styles.bubble3} />
            <View style={styles.headerContent}>
              <View style={styles.logoCircle}>
                <Text style={styles.logoEmoji}>🛒</Text>
              </View>
              <Text style={styles.appName}>Nest Mart</Text>
              <Text style={styles.appTagline}>Fresh groceries to your door 🌸</Text>
            </View>
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            <Text style={styles.welcomeText}>Welcome Back! 👋</Text>
            <Text style={styles.subText}>Sign in to continue shopping</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>📧 Email Address</Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.input}
                  placeholder="your@email.com"
                  placeholderTextColor="#c4b5fd"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>🔒 Password</Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Enter your password"
                  placeholderTextColor="#c4b5fd"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 6 }}>
                  <Text style={{ fontSize: 18 }}>{showPassword ? '🙈' : '👁️'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity style={styles.forgotBtn} onPress={() => {
              if (!email.trim()) { Alert.alert('Enter email', 'Enter your email first'); return; }
              supabase.auth.resetPasswordForEmail(email.trim()).then(({ error }) => {
                if (error) Alert.alert('Error', error.message);
                else Alert.alert('✅ Email sent!', 'Check your inbox for a reset link.');
              });
            }}>
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.loginBtn, loading && { opacity: 0.7 }]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.loginBtnText}>🔐 Sign In</Text>
              }
            </TouchableOpacity>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity style={styles.guestBtn} onPress={() => router.replace('/')} activeOpacity={0.8}>
              <Text style={styles.guestBtnText}>👤 Continue as Guest</Text>
            </TouchableOpacity>

            <View style={styles.signupRow}>
              <Text style={styles.signupText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/signup')}>
                <Text style={styles.signupLink}>Sign Up →</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Perks */}
          <View style={styles.perksRow}>
            {['🚚 Free delivery', '🎁 Coupons', '💜 Member deals'].map(p => (
              <View key={p} style={styles.perkChip}>
                <Text style={styles.perkText}>{p}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#faf7ff' },
  topDecor:      { backgroundColor: '#f5eeff', paddingTop: 48, paddingBottom: 56, alignItems: 'center', position: 'relative', overflow: 'hidden' },
  bubble1:       { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: '#e8d5f5', top: -80, right: -60, opacity: 0.7 },
  bubble2:       { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: '#fde8f3', bottom: -40, left: -30, opacity: 0.8 },
  bubble3:       { position: 'absolute', width: 80, height: 80, borderRadius: 40, backgroundColor: '#e8d5f5', top: 20, left: 30, opacity: 0.5 },
  headerContent: { alignItems: 'center', zIndex: 2 },
  logoCircle:    { width: 80, height: 80, borderRadius: 40, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 12, elevation: 6, shadowColor: '#9b59b6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 12 },
  logoEmoji:     { fontSize: 40 },
  appName:       { fontSize: 32, fontWeight: '900', color: '#3b0764', letterSpacing: 0.5 },
  appTagline:    { fontSize: 13, color: '#a78bfa', marginTop: 4 },
  card:          { backgroundColor: '#fff', borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: -24, padding: 28, paddingBottom: 20, elevation: 6, shadowColor: '#9b59b6', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.08, shadowRadius: 16 },
  welcomeText:   { fontSize: 24, fontWeight: '900', color: '#3b0764', marginBottom: 4 },
  subText:       { fontSize: 14, color: '#a78bfa', marginBottom: 24 },
  inputGroup:    { marginBottom: 14 },
  inputLabel:    { fontSize: 13, fontWeight: '800', color: '#7c3aed', marginBottom: 8 },
  inputWrap:     { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: '#e8d5f5', borderRadius: 14, paddingHorizontal: 16, backgroundColor: '#faf7ff' },
  input:         { paddingVertical: 13, fontSize: 15, color: '#3b0764', flex: 1 },
  forgotBtn:     { alignSelf: 'flex-end', marginBottom: 18, marginTop: -2 },
  forgotText:    { color: '#e91e8c', fontWeight: '700', fontSize: 13 },
  loginBtn:      { backgroundColor: '#9b59b6', borderRadius: 14, paddingVertical: 15, alignItems: 'center', elevation: 4, shadowColor: '#9b59b6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  loginBtnText:  { color: '#fff', fontWeight: '900', fontSize: 16 },
  dividerRow:    { flexDirection: 'row', alignItems: 'center', marginVertical: 18, gap: 12 },
  dividerLine:   { flex: 1, height: 1, backgroundColor: '#e8d5f5' },
  dividerText:   { color: '#c4b5fd', fontWeight: '700', fontSize: 13 },
  guestBtn:      { borderWidth: 2, borderColor: '#e8d5f5', borderRadius: 14, paddingVertical: 13, alignItems: 'center', backgroundColor: '#faf7ff' },
  guestBtnText:  { color: '#9b59b6', fontWeight: '800', fontSize: 15 },
  signupRow:     { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  signupText:    { color: '#c4b5fd', fontSize: 14 },
  signupLink:    { color: '#e91e8c', fontWeight: '800', fontSize: 14 },
  perksRow:      { flexDirection: 'row', justifyContent: 'center', gap: 8, padding: 20, flexWrap: 'wrap' },
  perkChip:      { backgroundColor: '#f5eeff', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: '#e8d5f5' },
  perkText:      { color: '#9b59b6', fontSize: 12, fontWeight: '700' },
});
