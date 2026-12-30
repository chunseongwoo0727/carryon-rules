import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Host, TextInput, useNativeState } from '@expo/ui';
import { Eyebrow, ServicePage } from '@/components/service-pages';
import { TravelLoader } from '@/components/travel-loader';
import {
  fetchAnalyticsSummary,
  getAnalyticsAdminClient,
  type AnalyticsRange,
  type AnalyticsSummary,
  type FunnelStep,
} from '@/lib/analytics-dashboard';
import { colors } from '@/theme';

const ranges: { days: AnalyticsRange; label: string }[] = [
  { days: 7, label: '7일' },
  { days: 30, label: '30일' },
  { days: 90, label: '90일' },
];

const funnelOptions: { key: keyof AnalyticsSummary['funnels']; label: string }[] = [
  { key: 'ai', label: 'AI 판별' },
  { key: 'rules', label: '규정 조회' },
  { key: 'faq', label: 'FAQ 검색' },
  { key: 'contact', label: '상담 이동' },
  { key: 'landing', label: '소개 페이지' },
];

const pageNames: Record<string, string> = {
  '/': '앱 홈',
  '/airlines': '항공사 규정',
  '/judge': 'AI 판별 진입',
  '/judge-item': '상품 정보 입력',
  '/support': '상담·FAQ',
  '/landing': '서비스 소개',
  '/presentation': '발표 자료',
  '/analytics': '이용 분석',
};

const categoryNames: Record<string, string> = {
  power_bank: '보조배터리',
  battery_electronics: '배터리 내장 기기',
  liquid: '화장품·액체류',
  spray: '스프레이',
  medicine: '의약품·의료용품',
  food: '음식·음료',
  sharp_sport_tool: '칼·공구·스포츠',
  other: '기타 물품',
};

const analyticsAdminClient = getAnalyticsAdminClient();

export default function AnalyticsScreen() {
  const { width } = useWindowDimensions();
  const wide = width >= 860;
  const client = analyticsAdminClient;
  const [session, setSession] = useState<Session | null>(null);
  const loginEmail = useNativeState('');
  const [rangeDays, setRangeDays] = useState<AnalyticsRange>(30);
  const [funnelKey, setFunnelKey] = useState<keyof AnalyticsSummary['funnels']>('ai');
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loadedRange, setLoadedRange] = useState<AnalyticsRange | null>(null);
  const [sendingLink, setSendingLink] = useState(false);
  const [linkSent, setLinkSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!client) return undefined;

    let active = true;
    void client.auth.getSession().then(({ data }) => {
      if (active) setSession(data.session);
    });
    const { data } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (active) {
        setSession(nextSession);
        if (nextSession) setError('');
      }
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [client]);

  const isAuthenticated = Boolean(session && !session.user.is_anonymous);

  useEffect(() => {
    if (!client || !isAuthenticated) return undefined;
    let active = true;
    void fetchAnalyticsSummary(client, rangeDays)
      .then((next) => { if (active) setSummary(next); })
      .catch(() => { if (active) setError('분석 자료를 불러오지 못했습니다. 로그인 권한과 Supabase 연결을 확인해 주세요.'); })
      .finally(() => { if (active) setLoadedRange(rangeDays); });
    return () => { active = false; };
  }, [client, isAuthenticated, rangeDays]);

  const loading = isAuthenticated && loadedRange !== rangeDays && !error;

  const sendLoginLink = useCallback(async () => {
    if (!client || typeof window === 'undefined') return;
    const email = loginEmail.value.trim();
    if (!email) {
      setError('관리자 계정 이메일을 입력해 주세요.');
      return;
    }
    setSendingLink(true);
    setError('');
    setLinkSent(false);
    const { error: authError } = await client.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: new URL(window.location.pathname, window.location.origin).toString(),
        shouldCreateUser: false,
      },
    });
    if (authError) setError('로그인 링크를 보내지 못했습니다. Supabase Auth의 이메일 로그인과 현재 사이트 주소 허용 설정을 확인해 주세요.');
    else setLinkSent(true);
    setSendingLink(false);
  }, [client, loginEmail]);

  const signOut = useCallback(async () => {
    if (!client) return;
    await client.auth.signOut();
    setSummary(null);
    setLoadedRange(null);
  }, [client]);

  return (
    <ServicePage active="analytics">
      <View style={styles.pageTitleRow}>
        <View>
          <Eyebrow>기내안심 · 내부 서비스 지표</Eyebrow>
          <Text style={styles.pageTitle}>서비스 이용 분석</Text>
          <Text style={styles.pageSubtitle}>페이지 이동부터 주요 기능 완료까지 흐름을 확인합니다.</Text>
        </View>
        {isAuthenticated ? (
          <Pressable accessibilityRole="button" onPress={() => { void signOut(); }} style={styles.signOutButton}>
            <Text style={styles.signOutText}>로그아웃</Text>
          </Pressable>
        ) : null}
      </View>

      {!client ? (
        <View style={styles.authPanel}>
          <Text style={styles.panelTitle}>웹 브라우저에서 열어 주세요.</Text>
          <Text style={styles.panelBody}>이 분석 화면은 관리자 인증을 위해 웹 환경에서만 조회할 수 있습니다.</Text>
        </View>
      ) : !isAuthenticated ? (
        <View style={styles.authPanel}>
          <View style={styles.authMark}><Text style={styles.authMarkText}>잠금</Text></View>
          <Text style={styles.panelTitle}>관리자 로그인</Text>
          <Text style={styles.panelBody}>판별 기록과 페이지 흐름을 보호하기 위해 관리자 계정으로 로그인해야 합니다.</Text>
          <Text style={styles.adminEmailLabel}>관리자 계정 이메일</Text>
          <View style={styles.adminEmailBox}>
            <Host matchContents={{ vertical: true }} style={styles.emailInputHost}>
              <TextInput
                accessibilityLabel="관리자 계정 이메일"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                inputMode="email"
                keyboardType="email-address"
                onChangeText={(value) => { loginEmail.set(value); }}
                placeholder="이메일 주소 입력"
                placeholderTextColor={colors.muted}
                style={styles.emailInput}
                textStyle={styles.emailInputText}
                value={loginEmail}
              />
            </Host>
          </View>
          {linkSent ? <Text style={styles.successText}>로그인 링크를 보냈습니다. 이메일에서 링크를 열면 이 화면으로 돌아옵니다.</Text> : null}
          {error ? <Text style={styles.errorText} accessibilityRole="alert">{error}</Text> : null}
          <Pressable accessibilityRole="button" disabled={sendingLink} onPress={() => { void sendLoginLink(); }} style={[styles.primaryButton, sendingLink && styles.disabled]}>
            {sendingLink ? <ActivityIndicator color={colors.white} /> : <Text style={styles.primaryButtonText}>이메일로 로그인 링크 받기</Text>}
          </Pressable>
          <Text style={styles.authFootnote}>로그인 링크가 돌아오지 않으면 Supabase Auth의 Redirect URLs에 배포된 사이트 주소를 추가해 주세요.</Text>
        </View>
      ) : (
        <>
          <View style={styles.filters}>
            <Text style={styles.filterLabel}>기간</Text>
            <View style={styles.rangeButtons}>
              {ranges.map((range) => (
                <Pressable key={range.days} accessibilityRole="button" accessibilityState={{ selected: rangeDays === range.days }} onPress={() => { setError(''); setSummary(null); setLoadedRange(null); setRangeDays(range.days); }} style={[styles.rangeButton, rangeDays === range.days && styles.rangeButtonActive]}>
                  <Text style={[styles.rangeText, rangeDays === range.days && styles.rangeTextActive]}>{range.label}</Text>
                </Pressable>
              ))}
            </View>
            {loading ? <ActivityIndicator color={colors.blue} /> : null}
          </View>

          {error ? <View style={styles.errorPanel}><Text style={styles.errorText}>{error}</Text></View> : null}
          {summary ? (
            <>
              {summary.truncated ? <Text style={styles.warningText}>선택한 기간의 일부 기록만 표시하고 있습니다. 수집량이 늘면 요약 쿼리로 전환해야 합니다.</Text> : null}
              <View style={[styles.metricGrid, wide && styles.metricGridWide]}>
                <Metric label="방문 세션" value={summary.totals.sessions} detail="익명 앱 세션" />
                <Metric label="페이지 조회" value={summary.totals.pageViews} detail={`세션당 평균 ${summary.totals.averagePagesPerSession}페이지`} />
                <Metric label="AI 판정 완료" value={summary.totals.aiCompleted} detail={`시작 대비 완료 ${summary.totals.aiCompletionRate}%`} />
                <Metric label="AI 판별 누적" value={summary.totals.lifetimeJudgments} detail={`선택 기간 ${summary.totals.judgmentsInRange}건`} />
              </View>

              <View style={[styles.sectionGrid, wide && styles.sectionGridWide]}>
                <View style={styles.sectionBlock}>
                  <SectionHeading title="일별 이용 흐름" description="세션과 페이지 조회" />
                  <TrendChart summary={summary} rangeDays={rangeDays} />
                </View>
                <View style={styles.sectionBlock}>
                  <SectionHeading title="페이지별 유입" description="조회수와 고유 세션" />
                  <PagesTable pages={summary.pages} />
                </View>
              </View>

              <View style={styles.sectionBlock}>
                <View style={styles.funnelHeader}>
                  <SectionHeading title="페이지별 퍼널" description="같은 익명 세션 안에서 단계 순서를 확인합니다." />
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.funnelOptions}>
                    {funnelOptions.map((option) => (
                      <Pressable key={option.key} accessibilityRole="button" accessibilityState={{ selected: funnelKey === option.key }} onPress={() => setFunnelKey(option.key)} style={[styles.funnelOption, funnelKey === option.key && styles.funnelOptionActive]}>
                        <Text style={[styles.funnelOptionText, funnelKey === option.key && styles.funnelOptionTextActive]}>{option.label}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>
                <FunnelView steps={summary.funnels[funnelKey]} />
              </View>

              <View style={[styles.sectionGrid, wide && styles.sectionGridWide]}>
                <View style={styles.sectionBlock}>
                  <SectionHeading title="물품 종류" description="AI 판별 저장 기록 기준" />
                  <CountList rows={summary.judgments.byCategory} labels={categoryNames} empty="선택 기간에 AI 판별 기록이 없습니다." />
                </View>
                <View style={styles.sectionBlock}>
                  <SectionHeading title="기내·위탁 판정" description="AI 판별 저장 기록의 결과 분포" />
                  <ResultDistribution title="기내 반입" rows={summary.judgments.cabinResults} />
                  <ResultDistribution title="위탁 수하물" rows={summary.judgments.checkedResults} />
                  <CountList rows={summary.judgments.byMethod} labels={{ photo: '사진 첨부', text: '직접 입력' }} empty="기간 내 기록이 없습니다." />
                </View>
              </View>

              <View style={styles.dataNote}>
                <Text style={styles.dataNoteTitle}>기록 기준</Text>
                <Text style={styles.dataNoteText}>페이지 퍼널 이벤트는 계측 적용 이후부터 쌓입니다. 이전 페이지 방문은 복원할 수 없으며, 누적 AI 판별 건수와 기간별 AI 저장 기록만 기존 데이터에서 가져옵니다.</Text>
                <Text style={styles.dataNoteText}>분석 이벤트에는 상품명, 직접 입력한 규격, FAQ 검색 문장, 사진 원본을 저장하지 않습니다.</Text>
              </View>
            </>
          ) : loading ? (
            <TravelLoader compact title="이용 흐름을 불러오고 있어요" description="페이지별 지표와 퍼널을 준비하는 중입니다." />
          ) : !error ? (
            <View style={styles.loadingPanel}><Text style={styles.panelTitle}>분석 자료가 없습니다.</Text><Text style={styles.panelBody}>기간 내 방문 이벤트가 쌓이면 퍼널과 페이지별 지표가 여기에 표시됩니다.</Text></View>
          ) : null}
        </>
      )}
    </ServicePage>
  );
}

function Metric({ label, value, detail }: { label: string; value: number; detail: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value.toLocaleString('ko-KR')}</Text>
      <Text style={styles.metricDetail}>{detail}</Text>
    </View>
  );
}

function SectionHeading({ title, description }: { title: string; description: string }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionDescription}>{description}</Text>
    </View>
  );
}

function TrendChart({ summary, rangeDays }: { summary: AnalyticsSummary; rangeDays: AnalyticsRange }) {
  const bucketSize = rangeDays === 90 ? 7 : 1;
  const bars = useMemo(() => {
    const output: { label: string; sessions: number; pageViews: number; aiResults: number }[] = [];
    for (let index = 0; index < summary.daily.length; index += bucketSize) {
      const rows = summary.daily.slice(index, index + bucketSize);
      const last = rows[rows.length - 1];
      if (!last) continue;
      output.push({
        label: last.date.slice(5),
        sessions: rows.reduce((total, row) => total + row.sessions, 0),
        pageViews: rows.reduce((total, row) => total + row.pageViews, 0),
        aiResults: rows.reduce((total, row) => total + row.aiResults, 0),
      });
    }
    return output;
  }, [bucketSize, summary.daily]);
  const maxValue = Math.max(1, ...bars.map((bar) => bar.pageViews));

  return (
    <View>
      <View style={styles.chartLegend}>
        <View style={styles.legendItem}><View style={styles.legendPageViews} /><Text style={styles.legendText}>페이지 조회</Text></View>
        <View style={styles.legendItem}><View style={styles.legendSessions} /><Text style={styles.legendText}>세션</Text></View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chartScroll}>
        {bars.map((bar) => (
          <View key={bar.label} accessible accessibilityLabel={`${bar.label}, 페이지 조회 ${bar.pageViews}회, 세션 ${bar.sessions}개, 판정 완료 ${bar.aiResults}건`} style={styles.barColumn}>
            <View style={styles.barPlot}>
              <View style={[styles.pageViewBar, { height: `${Math.max(bar.pageViews ? 5 : 0, (bar.pageViews / maxValue) * 100)}%` }]} />
              <View style={[styles.sessionsBar, { height: `${Math.max(bar.sessions ? 5 : 0, (bar.sessions / maxValue) * 100)}%` }]} />
            </View>
            <Text style={styles.barLabel}>{bar.label}</Text>
          </View>
        ))}
      </ScrollView>
      <Text style={styles.chartNote}>{rangeDays === 90 ? '90일 조회는 주간 합계입니다.' : '조회수와 세션을 날짜별로 표시합니다.'}</Text>
    </View>
  );
}

function PagesTable({ pages }: { pages: AnalyticsSummary['pages'] }) {
  if (!pages.length) return <Text style={styles.emptyText}>아직 페이지 방문 기록이 없습니다.</Text>;
  return (
    <View>
      <View style={styles.tableHeader}><Text style={[styles.tableHeaderText, styles.tableName]}>페이지</Text><Text style={styles.tableHeaderText}>조회</Text><Text style={styles.tableHeaderText}>세션</Text></View>
      {pages.map((page) => (
        <View key={page.path} style={styles.tableRow}>
          <View style={styles.tableName}><Text style={styles.tablePrimary}>{pageNames[page.path] ?? page.path}</Text><Text style={styles.tableSecondary}>{page.path}</Text></View>
          <Text style={styles.tableValue}>{page.views.toLocaleString('ko-KR')}</Text>
          <Text style={styles.tableValue}>{page.sessions.toLocaleString('ko-KR')}</Text>
        </View>
      ))}
    </View>
  );
}

function FunnelView({ steps }: { steps: FunnelStep[] }) {
  const first = steps[0]?.sessions ?? 0;
  return (
    <View style={styles.funnelList}>
      {steps.map((step, index) => {
        const previous = index === 0 ? step.sessions : steps[index - 1]?.sessions ?? 0;
        const width = first ? `${Math.max(step.sessions ? 3 : 0, (step.sessions / first) * 100)}%` : '0%';
        return (
          <View key={step.label} style={styles.funnelRow}>
            <View style={styles.funnelRowHeader}>
              <Text style={styles.funnelLabel}>{String(index + 1).padStart(2, '0')} · {step.label}</Text>
              <Text style={styles.funnelValue}>{step.sessions.toLocaleString('ko-KR')} 세션</Text>
            </View>
            <View style={styles.funnelTrack}>
              <View style={[styles.funnelFill, { width }]} />
            </View>
            <Text style={styles.funnelMeta}>
              {index === 0 ? '시작 단계' : `이전 단계 대비 ${step.fromPreviousPercent}% · ${Math.max(0, previous - step.sessions)}세션 이탈`}
              {index > 0 ? ` · 시작 대비 ${step.fromStartPercent}%` : ''}
            </Text>
          </View>
        );
      })}
      {!first ? <Text style={styles.emptyText}>이 기간에는 계측된 세션이 없습니다.</Text> : null}
    </View>
  );
}

function CountList({ rows, labels, empty }: { rows: { key: string; count: number }[]; labels: Record<string, string>; empty: string }) {
  if (!rows.length) return <Text style={styles.emptyText}>{empty}</Text>;
  return (
    <View style={styles.countList}>
      {rows.map((row) => (
        <View key={row.key} style={styles.countRow}>
          <Text style={styles.countLabel}>{labels[row.key] ?? row.key}</Text>
          <Text style={styles.countValue}>{row.count.toLocaleString('ko-KR')}</Text>
        </View>
      ))}
    </View>
  );
}

function ResultDistribution({ title, rows }: { title: string; rows: { key: string; count: number }[] }) {
  const labels: Record<string, string> = { allowed: '가능', prohibited: '불가', unknown: '확인 필요' };
  return (
    <View style={styles.resultDistribution}>
      <Text style={styles.distributionTitle}>{title}</Text>
      <CountList rows={rows} labels={labels} empty="기록 없음" />
    </View>
  );
}

const styles = StyleSheet.create({
  pageTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 25, marginBottom: 20 },
  pageTitle: { marginTop: 6, color: colors.ink, fontSize: 27, fontWeight: '900', letterSpacing: -0.7 },
  pageSubtitle: { marginTop: 6, color: colors.muted, fontSize: 12, lineHeight: 18 },
  signOutButton: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 13, borderWidth: 1, borderColor: colors.border, borderRadius: 11, backgroundColor: colors.surface },
  signOutText: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  authPanel: { maxWidth: 530, alignSelf: 'center', width: '100%', gap: 13, marginTop: 28, padding: 24, borderRadius: 20, backgroundColor: colors.surface },
  authMark: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: colors.blueSoft },
  authMarkText: { color: colors.blueDark, fontSize: 11, fontWeight: '900' },
  panelTitle: { color: colors.ink, fontSize: 20, fontWeight: '900' },
  panelBody: { color: colors.muted, fontSize: 13, lineHeight: 20 },
  adminEmailBox: { padding: 5, borderRadius: 12, backgroundColor: colors.surfaceSoft },
  adminEmailLabel: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  emailInputHost: { width: '100%' },
  emailInput: { height: 46, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: colors.border, borderRadius: 9, backgroundColor: colors.surface },
  emailInputText: { color: colors.ink, fontSize: 14 },
  primaryButton: { minHeight: 49, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, borderRadius: 12, backgroundColor: colors.blue },
  primaryButtonText: { color: colors.white, fontSize: 13, fontWeight: '900' },
  successText: { color: colors.blueDark, fontSize: 12, lineHeight: 18, fontWeight: '700' },
  errorText: { color: colors.coral, fontSize: 12, lineHeight: 18, fontWeight: '700' },
  authFootnote: { color: colors.muted, fontSize: 10, lineHeight: 16 },
  disabled: { opacity: 0.55 },
  filters: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  filterLabel: { color: colors.muted, fontSize: 12, fontWeight: '800' },
  rangeButtons: { flexDirection: 'row', gap: 5 },
  rangeButton: { minHeight: 38, justifyContent: 'center', paddingHorizontal: 13, borderRadius: 10, backgroundColor: colors.surface },
  rangeButtonActive: { backgroundColor: colors.blue },
  rangeText: { color: colors.muted, fontSize: 12, fontWeight: '800' },
  rangeTextActive: { color: colors.white },
  errorPanel: { padding: 14, marginBottom: 14, borderRadius: 12, backgroundColor: colors.coralSoft },
  warningText: { marginBottom: 12, color: colors.amber, fontSize: 11, lineHeight: 17 },
  metricGrid: { gap: 9, marginBottom: 22 },
  metricGridWide: { flexDirection: 'row' },
  metric: { flex: 1, minHeight: 108, justifyContent: 'center', padding: 15, borderRadius: 15, backgroundColor: colors.surface },
  metricLabel: { color: colors.muted, fontSize: 11, fontWeight: '800' },
  metricValue: { marginTop: 6, color: colors.ink, fontSize: 27, fontWeight: '900', fontVariant: ['tabular-nums'] },
  metricDetail: { marginTop: 4, color: colors.blueDark, fontSize: 10, fontWeight: '700' },
  sectionGrid: { gap: 18, marginBottom: 22 },
  sectionGridWide: { flexDirection: 'row', alignItems: 'flex-start' },
  sectionBlock: { flex: 1, gap: 14, marginBottom: 22, padding: 18, borderRadius: 17, backgroundColor: colors.surface },
  sectionHeading: { gap: 5 },
  sectionTitle: { color: colors.ink, fontSize: 16, fontWeight: '900' },
  sectionDescription: { color: colors.muted, fontSize: 10, lineHeight: 15 },
  chartLegend: { flexDirection: 'row', gap: 16, marginBottom: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendPageViews: { width: 8, height: 8, borderRadius: 2, backgroundColor: colors.blue },
  legendSessions: { width: 8, height: 8, borderRadius: 2, backgroundColor: colors.blueLight },
  legendText: { color: colors.muted, fontSize: 10 },
  chartScroll: { alignItems: 'flex-end', gap: 7, paddingTop: 8 },
  barColumn: { width: 27, alignItems: 'center', gap: 6 },
  barPlot: { height: 112, width: 22, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 3, paddingTop: 4 },
  pageViewBar: { flex: 1, maxWidth: 8, minHeight: 0, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: colors.blue },
  sessionsBar: { flex: 1, maxWidth: 6, minHeight: 0, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: colors.blueLight },
  barLabel: { color: colors.muted, fontSize: 8, fontVariant: ['tabular-nums'] },
  chartNote: { marginTop: 8, color: colors.muted, fontSize: 9 },
  tableHeader: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  tableHeaderText: { width: 52, color: colors.muted, textAlign: 'right', fontSize: 9, fontWeight: '800' },
  tableName: { flex: 1, width: undefined, textAlign: 'left' },
  tableRow: { minHeight: 47, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.surfaceSoft },
  tablePrimary: { color: colors.ink, fontSize: 11, fontWeight: '800' },
  tableSecondary: { marginTop: 2, color: colors.muted, fontSize: 9 },
  tableValue: { width: 52, color: colors.ink, textAlign: 'right', fontSize: 11, fontWeight: '800', fontVariant: ['tabular-nums'] },
  emptyText: { color: colors.muted, fontSize: 11, lineHeight: 17 },
  funnelHeader: { gap: 12 },
  funnelOptions: { flexDirection: 'row', gap: 6 },
  funnelOption: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10, backgroundColor: colors.surfaceSoft },
  funnelOptionActive: { backgroundColor: colors.blue },
  funnelOptionText: { color: colors.muted, fontSize: 11, fontWeight: '800' },
  funnelOptionTextActive: { color: colors.white },
  funnelList: { gap: 14 },
  funnelRow: { gap: 6 },
  funnelRowHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  funnelLabel: { flex: 1, color: colors.ink, fontSize: 12, fontWeight: '800' },
  funnelValue: { color: colors.ink, fontSize: 11, fontWeight: '900', fontVariant: ['tabular-nums'] },
  funnelTrack: { height: 9, overflow: 'hidden', borderRadius: 8, backgroundColor: colors.surfaceSoft },
  funnelFill: { height: 9, borderRadius: 8, backgroundColor: colors.blue },
  funnelMeta: { color: colors.muted, fontSize: 9 },
  countList: { gap: 8 },
  countRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  countLabel: { color: colors.muted, fontSize: 11 },
  countValue: { color: colors.ink, fontSize: 11, fontWeight: '900', fontVariant: ['tabular-nums'] },
  resultDistribution: { gap: 7 },
  distributionTitle: { color: colors.ink, fontSize: 11, fontWeight: '800' },
  dataNote: { gap: 7, marginTop: 4, padding: 15, borderRadius: 14, backgroundColor: colors.surfaceSoft },
  dataNoteTitle: { color: colors.blueDark, fontSize: 11, fontWeight: '900' },
  dataNoteText: { color: colors.muted, fontSize: 10, lineHeight: 16 },
  loadingPanel: { minHeight: 180, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 20, borderRadius: 16, backgroundColor: colors.surface },
});
