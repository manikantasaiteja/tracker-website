import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native';
import { Link } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { Colors, Spacing, FontSize, Radius } from '../../constants/theme';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleReset = async () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your email address.');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'https://trackr.saiteja.cloud/reset-password',
    });
    setLoading(false);
    if (error) {
      Alert.alert('Error', error.message);
    } else {
      setSent(true);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.logo}>Trackr</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Reset password</Text>

          {sent ? (
            <>
              <Text style={styles.successText}>
                Check your email — we sent a reset link to {email}.
              </Text>
              <Link href="/(auth)/login" style={styles.button}>
                <Text style={styles.buttonText}>Back to Login</Text>
              </Link>
            </>
          ) : (
            <>
              <Text style={styles.description}>
                Enter your email and we'll send you a reset link.
              </Text>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                placeholderTextColor={Colors.textDim}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
              <TouchableOpacity
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={handleReset}
                disabled={loading}
              >
                <Text style={styles.buttonText}>{loading ? 'Sending…' : 'Send Reset Link'}</Text>
              </TouchableOpacity>
            </>
          )}

          <View style={styles.footer}>
            <Link href="/(auth)/login" style={styles.footerLink}>← Back to login</Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: Spacing.lg },
  header: { alignItems: 'center', marginBottom: Spacing.xl },
  logo: { fontSize: 42, fontWeight: '800', color: Colors.primary, letterSpacing: -1 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  title: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm },
  description: { color: Colors.textMuted, fontSize: FontSize.sm, marginBottom: Spacing.lg },
  successText: { color: Colors.success, fontSize: FontSize.md, marginBottom: Spacing.lg, lineHeight: 22 },
  label: { fontSize: FontSize.sm, color: Colors.textMuted, marginBottom: Spacing.xs, fontWeight: '500' },
  input: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    color: Colors.text,
    fontSize: FontSize.md,
    marginBottom: Spacing.md,
  },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: Colors.white, fontSize: FontSize.md, fontWeight: '700', textAlign: 'center' },
  footer: { alignItems: 'center', marginTop: Spacing.sm },
  footerLink: { color: Colors.primary, fontSize: FontSize.sm },
});
