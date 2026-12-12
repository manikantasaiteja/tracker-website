import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Linking,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Colors, Spacing, FontSize, Radius } from '../../constants/theme';

const FEATURES = [
  { icon: '📋', text: 'Track every application and interview' },
  { icon: '🎯', text: 'ATS checker — score your resume instantly' },
  { icon: '✉️', text: 'AI cover letters downloaded as PDF' },
  { icon: '📧', text: 'Gmail sync — auto-detect job emails' },
  { icon: '📱', text: 'Works on iOS, Android, and web' },
];

export default function LandingScreen() {
  const router = useRouter();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      {/* Brand */}
      <View style={styles.brandRow}>
        <Text style={styles.logo}>Trackr</Text>
      </View>

      {/* Hero */}
      <View style={styles.hero}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>JOB SEARCH, ORGANISED</Text>
        </View>

        <Text style={styles.title}>
          Stop losing track of{'\n'}
          <Text style={styles.titleAccent}>your applications</Text>
        </Text>

        <Text style={styles.sub}>
          One place for every application, interview, and offer — with AI tools
          to sharpen your resume and auto-sync from Gmail.
        </Text>
      </View>

      {/* CTA Buttons */}
      <View style={styles.ctaRow}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => router.push('/(auth)/register')}
        >
          <Text style={styles.primaryBtnText}>Create free account</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.outlineBtn}
          onPress={() => router.push('/(auth)/login')}
        >
          <Text style={styles.outlineBtnText}>Sign in</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.note}>Free to use · No credit card needed</Text>

      {/* Features */}
      <View style={styles.featuresBox}>
        {FEATURES.map((f) => (
          <View key={f.text} style={styles.featureRow}>
            <Text style={styles.featureIcon}>{f.icon}</Text>
            <Text style={styles.featureText}>{f.text}</Text>
          </View>
        ))}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account? </Text>
        <Link href="/(auth)/login" style={styles.footerLink}>Sign in →</Link>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingBottom: 60 },

  brandRow: {
    paddingTop: 60,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  logo: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: -0.5,
  },

  hero: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primary + '18',
    borderWidth: 1,
    borderColor: Colors.primary + '40',
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: Spacing.lg,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: Colors.primary,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: Colors.text,
    lineHeight: 42,
    letterSpacing: -0.5,
    marginBottom: Spacing.md,
  },
  titleAccent: {
    color: Colors.primary,
  },
  sub: {
    fontSize: FontSize.md,
    color: Colors.textMuted,
    lineHeight: 24,
  },

  ctaRow: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  primaryBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: 15,
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  primaryBtnText: {
    color: Colors.white,
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  outlineBtn: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingVertical: 15,
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  outlineBtnText: {
    color: Colors.text,
    fontSize: FontSize.md,
    fontWeight: '600',
  },

  note: {
    textAlign: 'center',
    fontSize: FontSize.xs,
    color: Colors.textDim,
    marginBottom: Spacing.xl,
  },

  featuresBox: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 6,
  },
  featureIcon: { fontSize: 20, width: 28, textAlign: 'center' },
  featureText: { fontSize: FontSize.sm, color: Colors.textMuted, flex: 1, lineHeight: 20 },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: Spacing.lg,
  },
  footerText: { fontSize: FontSize.sm, color: Colors.textDim },
  footerLink: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: '600' },
});
