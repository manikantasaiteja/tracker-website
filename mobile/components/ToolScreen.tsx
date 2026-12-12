import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { callAI } from '../lib/api';
import { Colors, Spacing, FontSize, Radius } from '../constants/theme';

interface Field {
  key: string;
  label: string;
  placeholder: string;
  multiline?: boolean;
  lines?: number;
}

interface ToolScreenProps {
  title: string;
  description: string;
  icon: string;
  fields: Field[];
  buildPrompt: (values: Record<string, string>) => string;
  aiType: string;
}

export default function ToolScreen({ title, description, icon, fields, buildPrompt, aiType }: ToolScreenProps) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map(f => [f.key, '']))
  );
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    const missing = fields.filter(f => !values[f.key]?.trim());
    if (missing.length) {
      Alert.alert('Missing fields', missing.map(f => f.label).join(', ') + ' required.');
      return;
    }
    setLoading(true);
    setResult('');
    try {
      const prompt = buildPrompt(values);
      const text = await callAI(prompt, aiType);
      setResult(text);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerIcon}>{icon}</Text>
          <View>
            <Text style={styles.headerTitle}>{title}</Text>
            <Text style={styles.headerDesc}>{description}</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {/* Input fields */}
        {fields.map(field => (
          <View key={field.key}>
            <Text style={styles.label}>{field.label}</Text>
            <TextInput
              style={[styles.input, field.multiline && { height: (field.lines ?? 4) * 22, textAlignVertical: 'top' }]}
              value={values[field.key]}
              onChangeText={v => setValues(prev => ({ ...prev, [field.key]: v }))}
              placeholder={field.placeholder}
              placeholderTextColor={Colors.textDim}
              multiline={field.multiline}
              numberOfLines={field.lines}
            />
          </View>
        ))}

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Generating…' : 'Generate'}</Text>
        </TouchableOpacity>

        {/* Result */}
        {loading && (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={Colors.primary} size="large" />
            <Text style={styles.loadingText}>AI is working…</Text>
          </View>
        )}

        {result ? (
          <View style={styles.resultBox}>
            <View style={styles.resultHeader}>
              <Text style={styles.resultTitle}>Result</Text>
            </View>
            <Text style={styles.resultText} selectable>{result}</Text>
          </View>
        ) : !loading ? (
          <View style={styles.emptyResult}>
            <Text style={styles.emptyResultText}>Results will appear here after you submit</Text>
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
    paddingTop: 56, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md,
  },
  back: { marginBottom: Spacing.sm },
  backText: { color: Colors.primary, fontSize: FontSize.md, fontWeight: '600' },
  headerInfo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  headerIcon: { fontSize: 32 },
  headerTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text },
  headerDesc: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  body: { padding: Spacing.lg, paddingBottom: 60 },
  label: { fontSize: FontSize.sm, color: Colors.textMuted, marginBottom: Spacing.xs, fontWeight: '500' },
  input: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, padding: Spacing.md, color: Colors.text,
    fontSize: FontSize.sm, marginBottom: Spacing.md,
  },
  button: {
    backgroundColor: Colors.primary, borderRadius: Radius.md, padding: Spacing.md,
    alignItems: 'center', marginBottom: Spacing.lg,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: Colors.white, fontSize: FontSize.md, fontWeight: '700' },
  loadingBox: { alignItems: 'center', padding: Spacing.xl },
  loadingText: { color: Colors.textMuted, marginTop: Spacing.md },
  resultBox: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border, overflow: 'hidden',
  },
  resultHeader: {
    backgroundColor: Colors.primary + '20', padding: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  resultTitle: { color: Colors.primary, fontWeight: '700', fontSize: FontSize.sm },
  resultText: { padding: Spacing.md, color: Colors.text, fontSize: FontSize.sm, lineHeight: 22 },
  emptyResult: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.xl,
    alignItems: 'center', borderWidth: 1, borderColor: Colors.border,
  },
  emptyResultText: { color: Colors.textDim, fontSize: FontSize.sm, textAlign: 'center' },
});
