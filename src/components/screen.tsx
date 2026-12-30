import { router } from 'expo-router';
import { Stack } from 'expo-router/stack';
import type { PropsWithChildren } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WorldHeritageBackdrop } from '@/components/world-heritage-backdrop';
import { colors, layout } from '@/theme';

interface ScreenProps extends PropsWithChildren {
  title: string;
  subtitle?: string;
}

const isWeb = process.env.EXPO_OS === 'web';

function BackButton({ web = false }: { web?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="홈 화면으로 돌아가기"
      onPress={() => router.replace('/')}
      style={({ pressed }) => [styles.backButton, web && styles.webBackButton, pressed && styles.pressed]}
    >
      <Text style={styles.backText}>뒤로가기</Text>
    </Pressable>
  );
}

export function Screen({ title, subtitle, children }: ScreenProps) {
  return (
    <>
      <Stack.Screen
        options={{
          title,
          headerShown: !isWeb,
          headerBackVisible: false,
          headerTitleAlign: 'left',
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.ink, fontWeight: '700', fontSize: 17 },
          headerTintColor: colors.ink,
          headerShadowVisible: false,
          headerRight: isWeb ? undefined : () => <BackButton />,
        }}
      />
      <SafeAreaView
        style={styles.safeArea}
        edges={isWeb ? ['top', 'left', 'right', 'bottom'] : ['left', 'right', 'bottom']}
      >
        <WorldHeritageBackdrop />
        <View style={styles.page}>
          {isWeb ? (
            <View style={styles.topBar}>
              <Text style={styles.wordmark}>기내안심</Text>
              <BackButton web />
            </View>
          ) : null}
          <ScrollView
            style={styles.scroll}
            contentInsetAdjustmentBehavior="automatic"
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.content}>
              {isWeb ? <Text style={styles.pageTitle}>{title}</Text> : null}
              {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
              <View style={styles.body}>{children}</View>
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </>
  );
}

export function SectionTitle({ children, trailing }: PropsWithChildren<{ trailing?: string }>) {
  return (
    <View style={styles.sectionTitleRow}>
      <Text style={styles.sectionTitle}>{children}</Text>
      {trailing ? <Text style={styles.sectionTrailing}>{trailing}</Text> : null}
    </View>
  );
}

export function Surface({ children, style }: PropsWithChildren<{ style?: object }>) {
  return <View style={[styles.surface, style]}>{children}</View>;
}

export function Notice({ children, tone = 'neutral' }: PropsWithChildren<{ tone?: 'neutral' | 'warning' | 'danger' }>) {
  return (
    <View style={[styles.notice, tone === 'warning' && styles.noticeWarning, tone === 'danger' && styles.noticeDanger]}>
      <Text style={[styles.noticeText, tone === 'warning' && styles.noticeWarningText, tone === 'danger' && styles.noticeDangerText]}>
        {children}
      </Text>
    </View>
  );
}

export function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}>
      <Text style={styles.linkText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  page: { flex: 1, width: '100%', alignSelf: 'center', maxWidth: layout.pageMaxWidth },
  topBar: {
    minHeight: 62,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  wordmark: { fontSize: 17, fontWeight: '800', color: colors.ink, letterSpacing: -0.35 },
  backButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  webBackButton: { paddingRight: 0 },
  backText: { fontSize: 14, fontWeight: '700', color: colors.blueDark },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 22, paddingTop: 24, paddingBottom: 40 },
  content: { width: '100%', maxWidth: layout.contentMaxWidth, alignSelf: 'center' },
  pageTitle: { fontSize: 27, fontWeight: '800', color: colors.ink, letterSpacing: -0.9, lineHeight: 35 },
  subtitle: { marginTop: 2, color: colors.muted, fontSize: 14, lineHeight: 21 },
  body: { gap: 20, marginTop: 23 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  sectionTitle: { color: colors.ink, fontSize: 17, fontWeight: '700', letterSpacing: -0.25 },
  sectionTrailing: { color: colors.muted, fontSize: 12 },
  surface: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: 17,
  },
  notice: { paddingVertical: 12, paddingHorizontal: 14, borderRadius: 13, backgroundColor: colors.blueSoft },
  noticeWarning: { backgroundColor: colors.amberSoft },
  noticeDanger: { backgroundColor: colors.coralSoft },
  noticeText: { color: colors.blueDark, fontSize: 13, lineHeight: 19, fontWeight: '500' },
  noticeWarningText: { color: colors.amber },
  noticeDangerText: { color: colors.coral },
  linkButton: { alignSelf: 'flex-start', paddingVertical: 5 },
  linkText: { color: colors.blue, fontSize: 13, fontWeight: '700', textDecorationLine: 'underline' },
  pressed: { opacity: 0.72 },
});
