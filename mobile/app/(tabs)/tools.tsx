import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Spacing, FontSize, Radius } from '../../constants/theme';

const TOOLS = [
  {
    id: 'ats-checker',
    title: 'ATS Checker',
    description: 'Score your resume against a job description',
    icon: '🎯',
    color: '#6366f1',
  },
  {
    id: 'resume-optimizer',
    title: 'Resume Optimizer',
    description: 'Get AI suggestions to improve your resume',
    icon: '📄',
    color: '#3b82f6',
  },
  {
    id: 'cover-letter',
    title: 'Cover Letter',
    description: 'Generate a tailored cover letter',
    icon: '✉️',
    color: '#10b981',
  },
];

export default function ToolsScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>AI Tools</Text>
        <Text style={styles.headerSub}>Powered by Groq AI</Text>
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {TOOLS.map(tool => (
          <TouchableOpacity
            key={tool.id}
            style={styles.card}
            onPress={() => router.push(`/tools/${tool.id}` as any)}
          >
            <View style={[styles.iconBox, { backgroundColor: tool.color + '20' }]}>
              <Text style={styles.icon}>{tool.icon}</Text>
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.toolTitle}>{tool.title}</Text>
              <Text style={styles.toolDesc}>{tool.description}</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        ))}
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
  list: { padding: Spacing.md },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface,
    borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: Colors.border,
  },
  iconBox: { width: 48, height: 48, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md },
  icon: { fontSize: 24 },
  cardBody: { flex: 1 },
  toolTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  toolDesc: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: 2 },
  arrow: { fontSize: 22, color: Colors.textDim },
});
