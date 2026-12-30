import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Eyebrow, ServiceButton, ServicePage } from '@/components/service-pages';
import { useCatalog } from '@/hooks/use-catalog';
import { colors } from '@/theme';

type Slide = { kicker: string; title: string; body: string; points: string[]; aside: string; asideLabel: string };

export default function PresentationScreen() {
  const { width } = useWindowDimensions();
  const wide = width >= 820;
  const catalog = useCatalog();
  const [current, setCurrent] = useState(0);

  const slides: Slide[] = [
    {
      kicker: '기내안심 · 여행 준비 서비스',
      title: '짐을 싸기 전,\n한 번 더 확인.',
      body: '항공사별 수하물 규정과 AI 상품 판별을 한 흐름에 담아, 여행 물품을 더 간편하게 확인합니다.',
      points: ['기내와 위탁 결과를 따로 안내', '공식 규정과 근거 링크 연결'],
      aside: '기내 반입\n위탁 수하물',
      asideLabel: '두 가지를 각각 확인',
    },
    {
      kicker: '문제',
      title: '같은 물건도\n확인할 게 많습니다.',
      body: '항공사, 운임, 노선, 물품의 용량과 배터리 사양에 따라 적용 기준이 달라집니다.',
      points: ['규정이 공식 사이트마다 흩어져 있음', '기내 반입과 위탁은 허용 기준이 다를 수 있음', '사진에 표시된 숫자를 놓치기 쉬움'],
      aside: '항공사 × 물품 ×\n기내·위탁',
      asideLabel: '복잡한 확인 조건',
    },
    {
      kicker: '서비스',
      title: '확인 경로를\n세 가지로 모았습니다.',
      body: '앱의 홈 화면에서 필요한 도구를 바로 선택하고, 항공사 공식 정보와 연결합니다.',
      points: ['항공사별 규정', 'AI 상품 반입 판별', '상담 링크와 유사 FAQ'],
      aside: `${catalog.airlines.length}개 항공사`,
      asideLabel: '현재 등록된 항공사',
    },
    {
      kicker: 'AI 판별 흐름',
      title: '사진은 바로 판별,\n직접 입력은 꼭 필요한 정보만.',
      body: '이용 항공사를 고르고 라벨 또는 제품 사진을 첨부합니다. 사진을 사용할 수 없을 때는 물품 종류와 아는 규격을 입력합니다.',
      points: ['상품명·규격·사진 원본은 분석 이벤트에 포함하지 않음', '기내와 위탁 가능 여부를 각각 분리', '정보가 불충분하면 판정을 보류하고 추가 내용을 요청'],
      aside: '확인 필요',
      asideLabel: '추측하지 않는 판정',
    },
    {
      kicker: '데이터 기반',
      title: '공식 기준을 중심으로\n내용을 보여줍니다.',
      body: '규정과 FAQ는 항공사 자료를 기준으로 정리하고, 사용자가 직접 공식 페이지로 이동해 확인할 수 있습니다.',
      points: [`${catalog.rules.length}개 규정 항목`, `${catalog.faqs.length}개 FAQ`, '출처 링크와 기준일을 함께 안내'],
      aside: `${catalog.airlines.length} / ${catalog.rules.length} / ${catalog.faqs.length}`,
      asideLabel: '항공사 / 규정 / FAQ',
    },
    {
      kicker: '사용성',
      title: '반복 입력과\n불필요한 단계를 줄입니다.',
      body: '마지막으로 고른 항공사를 기억하고, 사진을 첨부하면 자동으로 판별을 시작합니다.',
      points: ['사진 입력은 촬영·앨범 선택 뒤 자동 판별', '직접 입력은 카테고리별 예시와 부족한 정보 안내', 'FAQ는 질문과 가장 가까운 답변을 우선 표시'],
      aside: '사진 → 결과',
      asideLabel: '짧은 기본 흐름',
    },
    {
      kicker: '서비스 개선',
      title: '페이지별 퍼널로\n사용 흐름을 살펴봅니다.',
      body: '홈, 규정, AI 판별, FAQ의 진입과 완료 단계를 익명 세션 기준으로 집계합니다.',
      points: ['페이지 조회·판정 시작/완료·FAQ 검색 횟수', '기간별 세션, 상위 페이지, 단계별 전환율', '상품명·질문 내용·사진은 분석 테이블에 저장하지 않음'],
      aside: '방문 → 입력\n→ 판정 완료',
      asideLabel: 'AI 판별 퍼널 예시',
    },
    {
      kicker: '마무리',
      title: '여행 준비를\n더 간단하고 분명하게.',
      body: '기내안심은 확인을 돕는 서비스입니다. 최종 탑승 여부는 항공사와 출발 공항의 공식 판단을 확인해 주세요.',
      points: ['항공사 공식 규정과 상담 경로 제공', '불확실하면 확인 필요로 안내', '실제 이용 데이터로 다음 개선점을 찾음'],
      aside: '기내안심',
      asideLabel: '출발 전에 한 번 더',
    },
  ];

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        setCurrent((value) => Math.min(slides.length - 1, value + 1));
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        setCurrent((value) => Math.max(0, value - 1));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [slides.length]);

  const slide = slides[current]!;
  const move = (delta: number) => setCurrent((value) => Math.max(0, Math.min(slides.length - 1, value + delta)));

  return (
    <ServicePage active="presentation">
      <View style={styles.pageIntro}>
        <View>
          <Eyebrow>웹 슬라이드덱</Eyebrow>
          <Text style={styles.pageTitle}>기내안심 서비스 소개</Text>
        </View>
        <Text style={styles.keyboardHint}>키보드 ← → 로 이동</Text>
      </View>

      <View style={[styles.slideFrame, wide && styles.slideFrameWide]}>
        <View style={styles.slideTopline}>
          <Text style={styles.slideBrand}>기내안심</Text>
          <Text style={styles.slideCount}>{String(current + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</Text>
        </View>
        <View style={[styles.slideMain, wide && styles.slideMainWide]}>
          <View style={styles.slideCopy}>
            <Text style={styles.slideKicker}>{slide.kicker}</Text>
            <Text style={[styles.slideTitle, !wide && styles.slideTitleSmall]}>{slide.title}</Text>
            <Text style={styles.slideBody}>{slide.body}</Text>
            <View style={styles.pointList}>
              {slide.points.map((point) => (
                <View key={point} style={styles.pointRow}>
                  <View style={styles.pointMark} />
                  <Text style={styles.pointText}>{point}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={styles.slideAside}>
            <Text style={styles.asideLabel}>{slide.asideLabel}</Text>
            <Text style={[styles.asideValue, !wide && styles.asideValueSmall]}>{slide.aside}</Text>
            <View style={styles.asideRule} />
            <Text style={styles.asideFooter}>짐을 싸기 전, 한 번 더 확인</Text>
          </View>
        </View>
        <View style={styles.slideBottom}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${((current + 1) / slides.length) * 100}%` }]} />
          </View>
          <Text style={styles.slideFooter}>항공사 규정 · AI 판별 · 여행 FAQ</Text>
        </View>
      </View>

      <View style={styles.controls}>
        <Pressable accessibilityRole="button" accessibilityLabel="이전 슬라이드" disabled={current === 0} onPress={() => move(-1)} style={[styles.controlButton, current === 0 && styles.controlDisabled]}>
          <Text style={styles.controlText}>이전</Text>
        </Pressable>
        <View style={styles.dots}>
          {slides.map((item, index) => (
            <Pressable
              key={item.kicker}
              accessibilityRole="button"
              accessibilityLabel={`${index + 1}번 슬라이드: ${item.kicker}`}
              accessibilityState={{ selected: current === index }}
              onPress={() => setCurrent(index)}
              style={[styles.dot, current === index && styles.dotActive]}
            />
          ))}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="다음 슬라이드" disabled={current === slides.length - 1} onPress={() => move(1)} style={[styles.controlButton, current === slides.length - 1 && styles.controlDisabled]}>
          <Text style={styles.controlText}>다음</Text>
        </Pressable>
      </View>

      {current === slides.length - 1 ? (
        <View style={styles.finalActions}>
          <ServiceButton href="/judge" label="앱에서 확인하기" />
          <ServiceButton href="/analytics" label="이용 분석 보기" tone="secondary" />
        </View>
      ) : null}
    </ServicePage>
  );
}

const styles = StyleSheet.create({
  pageIntro: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10, marginTop: 24, marginBottom: 16 },
  pageTitle: { marginTop: 6, color: colors.ink, fontSize: 23, fontWeight: '900', letterSpacing: -0.6 },
  keyboardHint: { color: colors.muted, fontSize: 11 },
  slideFrame: { minHeight: 545, padding: 22, justifyContent: 'space-between', borderRadius: 25, backgroundColor: colors.blueDeep, overflow: 'hidden' },
  slideFrameWide: { minHeight: 560, aspectRatio: 1.78, padding: 35 },
  slideTopline: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  slideBrand: { color: colors.blueOnDeep, fontSize: 12, fontWeight: '900', letterSpacing: 0.8 },
  slideCount: { color: colors.blueOnDeepMuted, fontSize: 12, fontWeight: '700', fontVariant: ['tabular-nums'] },
  slideMain: { flex: 1, gap: 22, justifyContent: 'center', paddingVertical: 27 },
  slideMainWide: { flexDirection: 'row', alignItems: 'center', gap: 44 },
  slideCopy: { flex: 1, gap: 14 },
  slideKicker: { color: colors.blueLight, fontSize: 12, fontWeight: '900', letterSpacing: 0.7 },
  slideTitle: { color: colors.white, fontSize: 36, lineHeight: 45, fontWeight: '900', letterSpacing: -1.2 },
  slideTitleSmall: { fontSize: 29, lineHeight: 37 },
  slideBody: { maxWidth: 640, color: colors.blueOnDeepMuted, fontSize: 14, lineHeight: 22 },
  pointList: { gap: 8, marginTop: 3 },
  pointRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 9 },
  pointMark: { width: 6, height: 6, marginTop: 7, borderRadius: 3, backgroundColor: colors.sunshine },
  pointText: { flex: 1, color: colors.blueOnDeep, fontSize: 12, lineHeight: 19 },
  slideAside: { minHeight: 170, justifyContent: 'center', padding: 20, borderRadius: 18, backgroundColor: colors.blueMid },
  asideLabel: { color: colors.blueOnDeep, fontSize: 11, fontWeight: '800' },
  asideValue: { marginTop: 12, color: colors.white, fontSize: 28, lineHeight: 35, fontWeight: '900', letterSpacing: -0.7 },
  asideValueSmall: { fontSize: 24, lineHeight: 31 },
  asideRule: { width: 46, height: 2, marginTop: 17, backgroundColor: colors.sunshine },
  asideFooter: { marginTop: 12, color: colors.blueOnDeep, fontSize: 10 },
  slideBottom: { gap: 10 },
  progressTrack: { height: 4, overflow: 'hidden', borderRadius: 4, backgroundColor: colors.blueMid },
  progressFill: { height: 4, borderRadius: 4, backgroundColor: colors.sunshine },
  slideFooter: { color: colors.blueOnDeepMuted, fontSize: 10 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingVertical: 15 },
  controlButton: { minWidth: 72, minHeight: 42, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 12, backgroundColor: colors.surface },
  controlDisabled: { opacity: 0.45 },
  controlText: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  dots: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 5, backgroundColor: colors.blueOnDeepMuted },
  dotActive: { width: 24, backgroundColor: colors.blue },
  finalActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 14 },
});
