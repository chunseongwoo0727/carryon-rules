import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WorldHeritageBackdrop } from '@/components/world-heritage-backdrop';
import { colors, layout } from '@/theme';

const actions = [
  { title: '항공사별 규정', route: '/airlines', tone: 'light' },
  { title: 'AI 상품 반입 판별', route: '/judge', tone: 'primary' },
  { title: '상담 / 자주 하는 질문', route: '/support', tone: 'light' },
] as const;

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const compact = width < 420;

  return (
    <SafeAreaView style={styles.safeArea}>
      <WorldHeritageBackdrop featured />
      <View style={styles.page}>
        <View style={styles.wordmarkWrap}>
          <Text style={styles.wordmark}>기내안심</Text>
        </View>
        <View style={styles.centerStage}>
          <View style={[styles.actionRow, { maxWidth: layout.pageMaxWidth, gap: compact ? 9 : 18 }]}>
            {actions.map((action, index) => {
              const primary = action.tone === 'primary';
              return (
                <Pressable
                  key={action.route}
                  accessibilityRole="button"
                  accessibilityLabel={action.title}
                  onPress={() => router.push(action.route)}
                  style={({ pressed }) => [
                    styles.actionButton,
                    { minHeight: compact ? 112 : 144 },
                    primary ? styles.primaryButton : styles.secondaryButton,
                    pressed && styles.pressed,
                    index === 1 && compact && styles.middleButton,
                  ]}
                >
                  <Text
                    style={[styles.actionTitle, primary ? styles.primaryTitle : styles.secondaryTitle, compact && styles.compactTitle]}
                  >
                    {action.title}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  page: { flex: 1, alignSelf: 'center', width: '100%', maxWidth: layout.pageMaxWidth, paddingHorizontal: 22 },
  wordmarkWrap: { paddingTop: 14, paddingBottom: 8 },
  wordmark: { color: colors.ink, fontSize: 22, fontWeight: '800', letterSpacing: -0.6 },
  centerStage: { flex: 1, justifyContent: 'center', paddingBottom: 42 },
  actionRow: { width: '100%', alignSelf: 'center', flexDirection: 'row' },
  actionButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 22,
    paddingHorizontal: 8,
    paddingVertical: 18,
    borderWidth: 1,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 9 },
    shadowOpacity: 0.055,
    shadowRadius: 18,
    elevation: 2,
  },
  secondaryButton: { backgroundColor: colors.surface, borderColor: colors.border },
  primaryButton: { backgroundColor: colors.blue, borderColor: colors.blue },
  middleButton: { borderRadius: 24 },
  actionTitle: { maxWidth: 160, textAlign: 'center', fontWeight: '700', letterSpacing: -0.35, lineHeight: 22 },
  compactTitle: { fontSize: 14, lineHeight: 21 },
  secondaryTitle: { color: colors.ink, fontSize: 17 },
  primaryTitle: { color: colors.white, fontSize: 17 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.985 }] },
});
