import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { supabase } from '../../lib/supabase';
import { API_BASE_URL } from '../../lib/types';
import { Colors, Spacing, FontSize, Radius } from '../../constants/theme';

export default function GmailScreen() {
  const [connecting, setConnecting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not logged in');

      const result = await WebBrowser.openAuthSessionAsync(
        `${API_BASE_URL}/api/gmail/auth`,
        'trackr://gmail-callback'
      );

      if (result.type === 'success') {
        Alert.alert('Connected', 'Gmail connected successfully!');
      }
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setConnecting(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    setSyncResult(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not logged in');

      const res = await fetch(`${API_BASE_URL}/api/gmail/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Sync failed');
      setSyncResult(`Synced ${json.synced ?? 0} emails`);
    } catch (err: any) {
      Alert.alert('Sync failed', err.message);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Gmail Sync</Text>
        <Text style={styles.headerSub}>Auto-detect job application emails</Text>
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.infoCard}>
          <Text style={styles.infoIcon}>📧</Text>
          <Text style={styles.infoTitle}>Connect Gmail</Text>
          <Text style={styles.infoDesc}>
            Trackr will scan your inbox for job application emails and automatically
            update your tracker. Only application-related emails are processed.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.button, connecting && styles.buttonDisabled]}
          onPress={handleConnect}
          disabled={connecting}
        >
          {connecting ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.buttonText}>Connect Gmail Account</Text>}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.buttonSecondary, syncing && styles.buttonDisabled]}
          onPress={handleSync}
          disabled={syncing}
        >
          {syncing ? <ActivityIndicator color={Colors.primary} /> : <Text style={styles.buttonSecondaryText}>Sync Now</Text>}
        </TouchableOpacity>

        {syncResult && (
          <View style={styles.successBanner}>
            <Text style={styles.successText}>✅ {syncResult}</Text>
          </View>
        )}

        <View style={styles.note}>
          <Text style={styles.noteText}>
            Note: Gmail OAuth connects through the web app. After connecting, syncing works directly from the mobile app.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    padding: Spacing.lg, paddingTop: 56, backgroundColor: Colors.surface,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.text },
  headerSub: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: 2 },
  body: { padding: Spacing.lg },
  infoCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.lg,
    alignItems: 'center', marginBottom: Spacing.lg, borderWidth: 1, borderColor: Colors.border,
  },
  infoIcon: { fontSize: 48, marginBottom: Spacing.md },
  infoTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm },
  infoDesc: { fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center', lineHeight: 20 },
  button: {
    backgroundColor: Colors.primary, borderRadius: Radius.md, padding: Spacing.md,
    alignItems: 'center', marginBottom: Spacing.sm,
  },
  buttonSecondary: {
    backgroundColor: 'transparent', borderRadius: Radius.md, padding: Spacing.md,
    alignItems: 'center', marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: Colors.primary,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: Colors.white, fontSize: FontSize.md, fontWeight: '700' },
  buttonSecondaryText: { color: Colors.primary, fontSize: FontSize.md, fontWeight: '700' },
  successBanner: {
    backgroundColor: Colors.success + '20', borderRadius: Radius.md, padding: Spacing.md,
    marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.success,
  },
  successText: { color: Colors.success, fontWeight: '600', textAlign: 'center' },
  note: {
    backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.md,
    marginTop: Spacing.lg, borderWidth: 1, borderColor: Colors.border,
  },
  noteText: { color: Colors.textDim, fontSize: FontSize.xs, lineHeight: 18 },
});
