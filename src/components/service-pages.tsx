import type { ReactNode } from 'react';
import { Link } from 'expo-router';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { WorldHeritageBackdrop } from '@/components/world-heritage-backdrop';
import { colors } from '@/theme';

type ServiceRoute = '/' | '/landing' | '/presentation' | '/analytics' | '/judge' | '/airlines' | '/support';
type ServicePageName = 'landing' | 'presentation' | 'analytics';

const navigation: { href: ServiceRoute; label: string; key: ServicePageName }[] = [
  { href: '/landing', label: '서비스 소개', key: 'landing' },
  { href: '/presentation', label: '발표 자료', key: 'presentation' },
  { href: '/analytics', label: '이용 분석', key: 'analytics' },
];

export function ServicePage({
  active,
  children,
  scroll = true,
  showFooter = true,
}: {
  active: ServicePageName;
  children: ReactNode;
  scroll?: boolean;
  showFooter?: boolean;
}) {
  const content = (
    <View style={styles.content}>
      <ServiceHeader active={active} />
      {children}
      {showFooter ? <ServiceFooter /> : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <WorldHeritageBackdrop />
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {content}
        </ScrollView>
      ) : content}
    </SafeAreaView>
  );
}

function ServiceHeader({ active }: { active: ServicePageName }) {
  return (
    <View style={styles.header}>
      <Link href="/landing" asChild>
        <Pressable accessibilityRole="link" accessibilityLabel="기내안심 서비스 소개로 이동" style={styles.brandLink}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>기</Text></View>
          <Text style={styles.brandName}>기내안심</Text>
        </Pressable>
      </Link>
      <View style={styles.nav}>
        {navigation.map((item) => (
          <Link key={item.key} href={item.href} asChild>
            <Pressable accessibilityRole="link" accessibilityState={{ selected: active === item.key }} style={StyleSheet.flatten([styles.navLink, active === item.key && styles.navLinkActive])}>
              <Text style={[styles.navText, active === item.key && styles.navTextActive]}>{item.label}</Text>
            </Pressable>
          </Link>
        ))}
        <Link href="/" asChild>
          <Pressable accessibilityRole="link" style={styles.appLink}>
            <Text style={styles.appLinkText}>앱 열기</Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

export function ServiceFooter() {
  return (
    <View style={styles.footer}>
      <Text style={styles.footerBrand}>기내안심</Text>
      <Text style={styles.footerText}>
        항공사 공식 안내를 최종 기준으로 확인하세요. 서비스 이용 분석은 익명 세션의 화면 경로와 기능 사용 여부만 기록하며, 상품명·직접 입력 문구·FAQ 검색어·사진은 분석 이벤트에 저장하지 않습니다.
      </Text>
    </View>
  );
}

export function ServiceButton({
  href,
  label,
  tone = 'primary',
  compact = false,
  onPress,
}: {
  href: ServiceRoute;
  label: string;
  tone?: 'primary' | 'secondary' | 'dark';
  compact?: boolean;
  onPress?: () => void;
}) {
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        onPress={onPress}
        style={({ pressed }) => StyleSheet.flatten([
          styles.button,
          tone === 'primary' && styles.buttonPrimary,
          tone === 'secondary' && styles.buttonSecondary,
          tone === 'dark' && styles.buttonDark,
          compact && styles.buttonCompact,
          pressed && styles.buttonPressed,
        ])}
      >
        <Text style={[styles.buttonText, tone !== 'secondary' && styles.buttonTextLight]}>{label}</Text>
      </Pressable>
    </Link>
  );
}

export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return <Text style={[styles.eyebrow, light && styles.eyebrowLight]}>{children}</Text>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  scrollContent: { flexGrow: 1, paddingBottom: 24 },
  content: { width: '100%', maxWidth: 1180, alignSelf: 'center', paddingHorizontal: 22 },
  header: { minHeight: 74, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  brandLink: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  brandMark: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.blue },
  brandMarkText: { color: colors.white, fontSize: 18, fontWeight: '900' },
  brandName: { color: colors.ink, fontSize: 17, fontWeight: '900', letterSpacing: -0.5 },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 3, flexWrap: 'wrap' },
  navLink: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 10, borderRadius: 10 },
  navLinkActive: { backgroundColor: colors.blueSoft },
  navText: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  navTextActive: { color: colors.blueDark },
  appLink: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 13, borderRadius: 10, backgroundColor: colors.blue },
  appLinkText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  footer: { gap: 5, paddingTop: 24, paddingBottom: 14, marginTop: 36, borderTopWidth: 1, borderTopColor: colors.border },
  footerBrand: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  footerText: { color: colors.muted, fontSize: 11, lineHeight: 17 },
  button: { minHeight: 50, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 12, borderWidth: 1, borderRadius: 14 },
  buttonPrimary: { backgroundColor: colors.blue, borderColor: colors.blue },
  buttonSecondary: { backgroundColor: colors.surface, borderColor: colors.border },
  buttonDark: { backgroundColor: colors.ink, borderColor: colors.ink },
  buttonCompact: { minHeight: 42, paddingHorizontal: 15, borderRadius: 12 },
  buttonPressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  buttonText: { color: colors.blueDark, fontSize: 14, fontWeight: '800' },
  buttonTextLight: { color: colors.white },
  eyebrow: { color: colors.blue, fontSize: 12, fontWeight: '900', letterSpacing: 1.2 },
  eyebrowLight: { color: colors.blueOnDeepMuted },
});
