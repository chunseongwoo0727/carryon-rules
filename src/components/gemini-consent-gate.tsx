import { useEffect, useState, type ReactNode } from 'react';
import { router, usePathname } from 'expo-router';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { setUsageAnalyticsConsent } from '@/lib/analytics';
import { TravelLoader } from '@/components/travel-loader';
import { getGeminiDataConsent, saveGeminiDataConsent } from '@/lib/judge-preferences';
import { colors } from '@/theme';

export function GeminiConsentGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [accepted, setAccepted] = useState<boolean | null>(null);
  const [dismissedAfterDecline, setDismissedAfterDecline] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    let active = true;
    void getGeminiDataConsent()
      .then((value) => {
        if (active) setAccepted(value);
      })
      .catch(() => {
        if (active) setAccepted(false);
      });
    return () => { active = false; };
  }, []);

  const isPublicInfoPage = pathname === '/landing' || pathname === '/presentation' || pathname === '/analytics';
  const isAiPage = pathname === '/judge' || pathname === '/judge-item';

  const choose = async (next: boolean) => {
    if (saving) return;
    setSaving(true);
    setSaveError('');
    try {
      await saveGeminiDataConsent(next);
      setAccepted(next);
      setUsageAnalyticsConsent(next);
      setDismissedAfterDecline(!next);
      if (!next && isAiPage) router.replace('/');
    } catch {
      setSaveError('동의 상태를 저장하지 못했습니다. 다시 선택해 주세요.');
    } finally {
      setSaving(false);
    }
  };

  const visible = !isPublicInfoPage && accepted === false && (!dismissedAfterDecline || isAiPage);
  const blocked = !isPublicInfoPage && (accepted === null || visible);

  return (
    <View style={styles.root}>
      <View
        style={styles.appContent}
        pointerEvents={blocked ? 'none' : 'auto'}
        importantForAccessibility={blocked ? 'no-hide-descendants' : 'auto'}
      >
        {accepted === null && !isPublicInfoPage ? (
          <View style={styles.loadingBackground}>
            <TravelLoader title="기내안심을 준비하고 있어요" description="여행 정보를 불러오는 중입니다." />
          </View>
        ) : children}
      </View>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {}}
      >
        <View style={styles.backdrop}>
          <View
            style={styles.dialog}
            accessibilityViewIsModal
            importantForAccessibility="yes"
          >
            <Text accessibilityRole="header" style={styles.title}>
              AI 상품 판별 이용 동의
            </Text>
            <Text style={styles.body}>
              판별을 위해 입력한 상품명·규격 또는 첨부 사진이 Google Gemini로 전송됩니다. 사진 원본은 Supabase에 저장하지 않으며, 판별 결과와 적용 규정 근거는 Supabase에 저장됩니다.
            </Text>
            <Text style={styles.body}>
              서비스 개선을 위해 화면 이동, 항공사·물품 종류 선택, 판정 시작·완료 여부를 익명 세션 통계로 Supabase에 기록합니다. 상품명·직접 입력 문구·질문 검색어·사진은 분석 이벤트에 저장하지 않습니다.
            </Text>
            <Text style={styles.note}>
              동의하지 않으면 AI 판별과 익명 사용 분석은 진행되지 않습니다. 항공사 규정과 FAQ는 계속 이용할 수 있으며, 나중에 홈에서 AI 상품 반입 판별을 누르면 동의 안내가 다시 열립니다.
            </Text>
            {saveError ? <Text style={styles.error} accessibilityRole="alert">{saveError}</Text> : null}
            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="동의하고 시작"
                disabled={saving}
                onPress={() => { void choose(true); }}
                style={({ pressed }) => [styles.acceptButton, pressed && styles.pressed, saving && styles.disabled]}
              >
                <Text style={styles.acceptText}>동의하고 시작</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="동의하지 않음"
                disabled={saving}
                onPress={() => { void choose(false); }}
                style={({ pressed }) => [styles.declineButton, pressed && styles.pressed, saving && styles.disabled]}
              >
                <Text style={styles.declineText}>동의하지 않음</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  appContent: { flex: 1 },
  loadingBackground: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 22, backgroundColor: colors.background },
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: 'rgba(11, 35, 54, 0.72)',
  },
  dialog: {
    width: '100%',
    maxWidth: 480,
    padding: 22,
    gap: 14,
    borderWidth: 1,
    borderColor: colors.blueBorder,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  title: { color: colors.ink, fontSize: 20, lineHeight: 27, fontWeight: '800' },
  body: { color: colors.ink, fontSize: 14, lineHeight: 22 },
  note: { color: colors.muted, fontSize: 12, lineHeight: 19 },
  error: { color: colors.coral, fontSize: 12, lineHeight: 18, fontWeight: '700' },
  actions: { gap: 10, marginTop: 2 },
  acceptButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: colors.blue,
  },
  acceptText: { color: colors.white, fontSize: 15, fontWeight: '800' },
  declineButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.blueBorder,
    borderRadius: 12,
    backgroundColor: colors.blueSoft,
  },
  declineText: { color: colors.blueDark, fontSize: 14, fontWeight: '700' },
  pressed: { opacity: 0.78 },
  disabled: { opacity: 0.55 },
});
