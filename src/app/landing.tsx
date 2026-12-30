import { useWindowDimensions, StyleSheet, Text, View } from 'react-native';
import { Eyebrow, ServiceButton, ServicePage } from '@/components/service-pages';
import { useCatalog } from '@/hooks/use-catalog';
import { trackUsageEvent } from '@/lib/analytics';
import { colors } from '@/theme';

const features = [
  {
    number: '01',
    title: '항공사별 규정',
    body: '대한항공부터 이스타항공까지, 항공사를 고르면 기내·위탁·제한 품목 규정을 항목별로 확인합니다.',
  },
  {
    number: '02',
    title: '사진 또는 직접 입력',
    body: '제품이나 라벨 사진은 첨부 즉시 판별하고, 사진을 쓰기 어려우면 물품 종류와 아는 규격을 입력합니다.',
  },
  {
    number: '03',
    title: '상담과 FAQ',
    body: '항공사별 공식 상담·FAQ 링크와 질문에 가까운 답변을 한곳에서 찾습니다.',
  },
];

const travelItems = ['보조배터리·배터리 기기', '화장품·액체류', '스프레이·에어로졸', '의약품·의료용품', '음식·음료', '칼·공구·스포츠용품'];

export default function LandingScreen() {
  const { width } = useWindowDimensions();
  const wide = width >= 820;
  const catalog = useCatalog();

  return (
    <ServicePage active="landing">
      <View style={[styles.hero, wide && styles.heroWide]}>
        <View style={styles.heroCopy}>
          <Eyebrow light>여행 짐을 싸기 전에, 기내안심</Eyebrow>
          <Text style={[styles.heroTitle, !wide && styles.heroTitleSmall]}>
            이 물건,{ '\n' }기내에 가져가도 될까?
          </Text>
          <Text style={styles.heroBody}>
            항공사 규정을 찾고, 내 물품의 기내 반입과 위탁 가능 여부를 각각 확인하세요. 정보가 부족하면 추측하지 않고 필요한 내용을 알려드립니다.
          </Text>
          <View style={[styles.heroActions, !wide && styles.heroActionsStack]}>
            <ServiceButton
              href="/judge"
              label="내 물품 확인하기"
              onPress={() => trackUsageEvent('landing_cta', '/landing')}
            />
            <ServiceButton href="/airlines" label="항공사 규정 보기" tone="secondary" />
          </View>
          <Text style={styles.heroCaption}>상품 사진을 첨부하거나, 사진 없이 직접 입력할 수 있습니다.</Text>
        </View>

        <View style={[styles.previewCard, wide && styles.previewCardWide]}>
          <View style={styles.previewHeader}>
            <View>
              <Text style={styles.previewEyebrow}>판정 예시</Text>
              <Text style={styles.previewTitle}>휴대용 전자제품</Text>
            </View>
            <View style={styles.previewBadge}><Text style={styles.previewBadgeText}>정보 기준</Text></View>
          </View>
          <Text style={styles.previewNote}>라벨의 용량·전압 정보를 확인해 두 규정을 따로 비교합니다.</Text>
          <View style={styles.verdictRow}>
            <View style={styles.verdictBox}>
              <Text style={styles.verdictLabel}>기내 반입</Text>
              <Text style={styles.verdictValue}>확인 필요</Text>
            </View>
            <View style={styles.verdictBox}>
              <Text style={styles.verdictLabel}>위탁 수하물</Text>
              <Text style={styles.verdictValue}>확인 필요</Text>
            </View>
          </View>
          <Text style={styles.previewFoot}>사진만으로 알 수 없는 규격은 크기를 추정하지 않습니다.</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Eyebrow>서비스 한눈에 보기</Eyebrow>
        <Text style={styles.sectionTitle}>찾기부터 확인까지, 한곳에서</Text>
        <View style={[styles.stats, wide && styles.statsWide]}>
          <Stat value={String(catalog.airlines.length)} label="항공사" detail="항공사별 규정 조회" />
          <Stat value={String(catalog.rules.length)} label="규정 항목" detail="기내·위탁·제한 품목" />
          <Stat value={String(catalog.faqs.length)} label="FAQ" detail="항공사별 질문과 답변" />
        </View>
      </View>

      <View style={styles.section}>
        <Eyebrow>기내안심이 하는 일</Eyebrow>
        <Text style={styles.sectionTitle}>세 가지 여행 준비 도구</Text>
        <View style={[styles.featureGrid, wide && styles.featureGridWide]}>
          {features.map((feature) => (
            <View key={feature.number} style={[styles.feature, wide && styles.featureWide]}>
              <Text style={styles.featureNumber}>{feature.number}</Text>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureBody}>{feature.body}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.flowSection, wide && styles.flowSectionWide]}>
        <View style={styles.flowCopy}>
          <Eyebrow>AI 상품 반입 판별</Eyebrow>
          <Text style={styles.sectionTitle}>사진이면 바로, 직접 입력은 필요한 정보만</Text>
          <Text style={styles.flowBody}>
            이용 항공사를 선택한 뒤 제품 사진이나 라벨을 첨부하면 자동으로 판별합니다. 사진을 올릴 수 없으면 물품 종류를 고르고, 상품명 또는 아는 규격을 입력하세요.
          </Text>
          <Text style={styles.flowBody}>
            기내와 위탁 결과를 분리해서 보여주고, 자료가 흐리거나 핵심 규격이 빠지면 판정을 보류한 뒤 추가 사진이나 측정값을 요청합니다.
          </Text>
        </View>
        <View style={styles.itemPanel}>
          <Text style={styles.itemPanelTitle}>여행 짐에서 자주 확인하는 물품</Text>
          <View style={styles.itemList}>
            {travelItems.map((item) => (
              <View key={item} style={styles.itemRow}>
                <View style={styles.itemDot} />
                <Text style={styles.itemText}>{item}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.itemHint}>사진 없이 입력할 때는 종류별로 필요한 규격과 예시를 안내합니다.</Text>
        </View>
      </View>

      <View style={styles.safetySection}>
        <Text style={styles.safetyTitle}>확실하지 않으면, 확인 필요로 안내합니다.</Text>
        <Text style={styles.safetyBody}>
          AI는 제품 정보를 근거로 규정을 비교합니다. 사진에서 읽히지 않는 숫자나 제품 크기를 임의로 추측하지 않으며, 최종 운송 여부는 이용 항공사와 출발 공항의 공식 안내를 따릅니다.
        </Text>
        <ServiceButton href="/presentation" label="서비스 소개 자료 보기" tone="secondary" compact />
      </View>
    </ServicePage>
  );
}

function Stat({ value, label, detail }: { value: string; label: string; detail: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}<Text style={styles.statUnit}>개</Text></Text>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statDetail}>{detail}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { marginTop: 22, padding: 25, gap: 24, borderRadius: 28, backgroundColor: colors.blueDeep, overflow: 'hidden' },
  heroWide: { flexDirection: 'row', alignItems: 'center', padding: 44, gap: 38 },
  heroCopy: { flex: 1, gap: 16 },
  heroTitle: { color: colors.white, fontSize: 44, lineHeight: 54, fontWeight: '900', letterSpacing: -1.8 },
  heroTitleSmall: { fontSize: 34, lineHeight: 42, letterSpacing: -1.2 },
  heroBody: { maxWidth: 570, color: colors.blueOnDeep, fontSize: 15, lineHeight: 24 },
  heroActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 3 },
  heroActionsStack: { flexDirection: 'column', alignItems: 'stretch' },
  heroCaption: { color: colors.blueOnDeepMuted, fontSize: 11, lineHeight: 17 },
  previewCard: { padding: 20, gap: 14, borderRadius: 20, backgroundColor: colors.surface },
  previewCardWide: { width: 360, padding: 23 },
  previewHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  previewEyebrow: { color: colors.blue, fontSize: 11, fontWeight: '800' },
  previewTitle: { marginTop: 5, color: colors.ink, fontSize: 19, fontWeight: '900' },
  previewBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, backgroundColor: colors.blueSoft },
  previewBadgeText: { color: colors.blueDark, fontSize: 10, fontWeight: '800' },
  previewNote: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  verdictRow: { flexDirection: 'row', gap: 9 },
  verdictBox: { flex: 1, minHeight: 95, justifyContent: 'center', padding: 12, borderRadius: 14, backgroundColor: colors.amberSoft },
  verdictLabel: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  verdictValue: { marginTop: 8, color: colors.amber, fontSize: 16, fontWeight: '900' },
  previewFoot: { color: colors.muted, fontSize: 11, lineHeight: 17 },
  section: { gap: 14, marginTop: 54 },
  sectionTitle: { color: colors.ink, fontSize: 27, lineHeight: 35, fontWeight: '900', letterSpacing: -0.8 },
  stats: { gap: 10 },
  statsWide: { flexDirection: 'row' },
  stat: { flex: 1, paddingVertical: 16, paddingHorizontal: 18, borderRadius: 16, backgroundColor: colors.surface },
  statValue: { color: colors.blueDark, fontSize: 31, fontWeight: '900', letterSpacing: -1 },
  statUnit: { fontSize: 15, letterSpacing: 0 },
  statLabel: { marginTop: 6, color: colors.ink, fontSize: 13, fontWeight: '800' },
  statDetail: { marginTop: 4, color: colors.muted, fontSize: 11 },
  featureGrid: { gap: 10 },
  featureGridWide: { flexDirection: 'row' },
  feature: { flex: 1, minHeight: 180, padding: 18, borderRadius: 17, backgroundColor: colors.surface },
  featureWide: { width: '32%' },
  featureNumber: { color: colors.blue, fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  featureTitle: { marginTop: 17, color: colors.ink, fontSize: 17, fontWeight: '900' },
  featureBody: { marginTop: 9, color: colors.muted, fontSize: 12, lineHeight: 19 },
  flowSection: { gap: 18, marginTop: 54, padding: 22, borderRadius: 22, backgroundColor: colors.blueSoft },
  flowSectionWide: { flexDirection: 'row', alignItems: 'center', padding: 30, gap: 36 },
  flowCopy: { flex: 1, gap: 12 },
  flowBody: { color: colors.ink, fontSize: 13, lineHeight: 21 },
  itemPanel: { flex: 1, gap: 12, padding: 18, borderRadius: 16, backgroundColor: colors.surface },
  itemPanelTitle: { color: colors.ink, fontSize: 14, fontWeight: '900' },
  itemList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 7, paddingHorizontal: 9, borderRadius: 18, backgroundColor: colors.surfaceSoft },
  itemDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.blue },
  itemText: { color: colors.blueDark, fontSize: 11, fontWeight: '700' },
  itemHint: { color: colors.muted, fontSize: 11, lineHeight: 17 },
  safetySection: { gap: 12, marginTop: 48, padding: 24, borderRadius: 20, backgroundColor: colors.amberSoft },
  safetyTitle: { color: colors.amber, fontSize: 19, lineHeight: 27, fontWeight: '900' },
  safetyBody: { color: colors.ink, fontSize: 12, lineHeight: 19 },
});
