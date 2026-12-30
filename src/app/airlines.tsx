import { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AirlinePicker } from '@/components/airline-picker';
import { CatalogNotice } from '@/components/catalog-notice';
import { Notice, Screen, SectionTitle, Surface } from '@/components/screen';
import { useCatalog } from '@/hooks/use-catalog';
import { trackUsageEvent } from '@/lib/analytics';
import { colors } from '@/theme';
import type { Airline, BaggageRule, RuleCategory } from '@/lib/types';

const groups: { category: RuleCategory; title: string }[] = [
  { category: 'carry_on', title: '기내 수하물' },
  { category: 'checked', title: '위탁 수하물' },
  { category: 'restricted', title: '제한 품목' },
];

const quickFilters = [
  { id: 'battery', label: '보조배터리', terms: ['보조배터리', '배터리'] },
  { id: 'liquid', label: '액체·화장품', terms: ['액체', '화장품', '100ml'] },
  { id: 'spray', label: '스프레이', terms: ['스프레이', '에어로졸'] },
  { id: 'sharp', label: '칼·공구', terms: ['칼', '공구', '날카로운'] },
] as const;

function openSource(url: string, airlineCode: string) {
  trackUsageEvent('rule_source_click', '/airlines', { airlineCode });
  Linking.openURL(url).catch(() => undefined);
}

function RuleCard({ rule, airlineCode }: { rule: BaggageRule; airlineCode: string }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Surface style={styles.ruleCard}>
      <Text style={styles.ruleTitle}>{rule.title}</Text>
      <Text style={styles.ruleSummary}>{rule.summary}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((value) => !value)}
        style={({ pressed }) => [styles.ruleDisclosure, pressed && styles.pressed]}
      >
        <Text style={styles.disclosureText}>{expanded ? '세부 규정 접기' : '세부 규정 보기'}</Text>
        <Text style={styles.disclosureIcon}>{expanded ? '−' : '+'}</Text>
      </Pressable>
      {expanded ? (
        <>
          {rule.details ? <Text style={styles.ruleDetails}>{rule.details}</Text> : null}
          <View style={styles.ruleFooter}>
            <Text style={styles.sourceLabel}>공식 기준 · {rule.verified_on}</Text>
            <Pressable accessibilityRole="link" onPress={() => openSource(rule.source_url, airlineCode)} hitSlop={6}>
              <Text style={styles.sourceLink}>출처 확인</Text>
            </Pressable>
          </View>
        </>
      ) : null}
    </Surface>
  );
}

function FinalCheckCard({ airline }: { airline: Airline }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Surface style={styles.finalCheckCard}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((value) => !value)}
        style={({ pressed }) => [styles.finalCheckToggle, pressed && styles.pressed]}
      >
        <View style={styles.finalCheckCopy}>
          <Text style={styles.finalCheckTitle}>공항에서 최종 확인이 필요해요</Text>
          <Text style={styles.finalCheckSummary}>현장 보안검색과 항공사 판단을 따릅니다.</Text>
        </View>
        <Text style={styles.disclosureIcon}>{expanded ? '−' : '+'}</Text>
      </Pressable>
      {expanded ? (
        <View style={styles.finalCheckDetails}>
          <Text style={styles.finalCheckBody}>
            운임·노선·공동운항과 출발 공항의 보안 기준에 따라 달라질 수 있습니다. 실제 반입 여부는 현장 보안요원과 탑승 항공사의 안내를 확인해 주세요.
          </Text>
          <Pressable accessibilityRole="link" onPress={() => openSource(airline.baggage_url, airline.code)} style={styles.finalCheckLink}>
            <Text style={styles.sourceLink}>{airline.name_ko} 공식 수하물 기준 열기</Text>
          </Pressable>
        </View>
      ) : null}
    </Surface>
  );
}

export default function AirlinesScreen() {
  const catalog = useCatalog();
  const [selectedCode, setSelectedCode] = useState('KE');
  const [ruleQuery, setRuleQuery] = useState('');
  const [selectedQuickFilter, setSelectedQuickFilter] = useState<string | null>('all');
  const airline = catalog.airlines.find((item) => item.code === selectedCode) ?? null;
  const airlineRules = useMemo(
    () => airline ? catalog.rules.filter((rule) => rule.airline_id === airline.id) : [],
    [catalog.rules, airline],
  );
  const filteredRules = useMemo(() => {
    const quickFilter = quickFilters.find((item) => item.id === selectedQuickFilter);
    const terms = quickFilter?.terms ?? (selectedQuickFilter === 'all' ? [] : ruleQuery.trim() ? [ruleQuery.trim()] : []);
    if (!terms.length) return airlineRules;

    const normalizedTerms = terms.map((term) => term.toLocaleLowerCase('ko-KR').replace(/\s+/g, ''));
    return airlineRules.filter((rule) => {
      const searchable = `${rule.title} ${rule.summary} ${rule.details}`.toLocaleLowerCase('ko-KR').replace(/\s+/g, '');
      return normalizedTerms.some((term) => searchable.includes(term));
    });
  }, [airlineRules, ruleQuery, selectedQuickFilter]);
  const airlineCode = airline?.code;

  useEffect(() => {
    if (airlineCode) trackUsageEvent('rule_view', '/airlines', { airlineCode });
  }, [airlineCode]);

  const setQuickFilter = (filterId: string) => {
    setRuleQuery('');
    setSelectedQuickFilter(filterId);
  };

  return (
    <Screen title="항공사별 규정" subtitle="필요한 물품 기준을 빠르게 검색하세요.">
      <CatalogNotice catalog={catalog} />
      <AirlinePicker
        airlines={catalog.airlines}
        selected={airline}
        onSelect={(item) => {
          if (item) trackUsageEvent('airline_selected', '/airlines', { airlineCode: item.code });
          setSelectedCode(item?.code ?? '');
        }}
      />
      {airline ? (
        <>
          {airline.status_note ? <Notice tone="warning">{airline.status_note}</Notice> : null}
          <Surface style={styles.searchPanel}>
            <Text style={styles.searchHeading}>물품·규정 찾기</Text>
            <TextInput
              accessibilityLabel="물품 또는 규정 검색"
              value={ruleQuery}
              onChangeText={(value) => {
                setRuleQuery(value);
                setSelectedQuickFilter(null);
              }}
              placeholder="예: 보조배터리, 100mL, 노트북"
              placeholderTextColor={colors.mutedHint}
              returnKeyType="search"
              style={styles.searchInput}
            />
            <Text style={styles.quickLabel}>자주 찾는 품목</Text>
            <View style={styles.quickFilters}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: selectedQuickFilter === 'all' }}
                onPress={() => setQuickFilter('all')}
                style={({ pressed }) => [styles.quickChip, selectedQuickFilter === 'all' && styles.quickChipSelected, pressed && styles.pressed]}
              >
                <Text style={[styles.quickChipText, selectedQuickFilter === 'all' && styles.quickChipTextSelected]}>전체</Text>
              </Pressable>
              {quickFilters.map((filter) => (
                <Pressable
                  key={filter.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: selectedQuickFilter === filter.id }}
                  onPress={() => setQuickFilter(filter.id)}
                  style={({ pressed }) => [styles.quickChip, selectedQuickFilter === filter.id && styles.quickChipSelected, pressed && styles.pressed]}
                >
                  <Text style={[styles.quickChipText, selectedQuickFilter === filter.id && styles.quickChipTextSelected]}>{filter.label}</Text>
                </Pressable>
              ))}
            </View>
          </Surface>

          {groups.map((group) => {
            const rules = filteredRules.filter((rule) => rule.category === group.category);
            if (!rules.length) return null;
            return (
              <View key={group.category}>
                <SectionTitle trailing={`${rules.length}개 항목`}>{group.title}</SectionTitle>
                <View style={styles.ruleList}>
                  {rules.map((rule) => <RuleCard key={rule.id} rule={rule} airlineCode={airline.code} />)}
                </View>
              </View>
            );
          })}
          {!filteredRules.length ? (
            <Surface style={styles.noResults}>
              <Text style={styles.noResultsTitle}>일치하는 규정이 없습니다.</Text>
              <Text style={styles.noResultsBody}>다른 물품명으로 검색하거나 항공사 공식 안내를 확인해 주세요.</Text>
            </Surface>
          ) : null}
          <FinalCheckCard airline={airline} />
        </>
      ) : (
        <Notice tone="warning">등록되지 않은 항공사입니다. 이 앱에서는 해당 항공사 규정을 조회할 수 없습니다. 항공사 공식 안내를 확인해 주세요.</Notice>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchPanel: { gap: 10, borderRadius: 18, backgroundColor: colors.blueSoft, borderColor: colors.blueBorder },
  searchHeading: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  searchInput: { minHeight: 46, paddingHorizontal: 13, borderWidth: 1, borderColor: colors.border, borderRadius: 12, backgroundColor: colors.surface, color: colors.ink, fontSize: 13 },
  quickLabel: { color: colors.muted, fontSize: 11, fontWeight: '700', marginTop: 2 },
  quickFilters: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  quickChip: { minHeight: 35, justifyContent: 'center', paddingHorizontal: 11, borderWidth: 1, borderColor: colors.border, borderRadius: 999, backgroundColor: colors.surface },
  quickChipSelected: { borderColor: colors.blue, backgroundColor: colors.blue },
  quickChipText: { color: colors.blueDark, fontSize: 11, fontWeight: '700' },
  quickChipTextSelected: { color: colors.white },
  ruleList: { gap: 10 },
  ruleCard: { padding: 15, borderRadius: 16, gap: 8 },
  ruleTitle: { fontSize: 14, fontWeight: '800', color: colors.ink },
  ruleSummary: { color: colors.ink, fontSize: 14, fontWeight: '700', lineHeight: 21 },
  ruleDisclosure: { minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: colors.border, marginTop: 2, paddingTop: 4 },
  disclosureText: { color: colors.blueDark, fontSize: 12, fontWeight: '800' },
  disclosureIcon: { color: colors.blueDark, fontSize: 17, fontWeight: '700' },
  ruleDetails: { color: colors.muted, fontSize: 12, lineHeight: 19 },
  ruleFooter: { paddingTop: 9, borderTopWidth: 1, borderTopColor: colors.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sourceLabel: { color: colors.muted, fontSize: 10 },
  sourceLink: { color: colors.blue, fontSize: 12, fontWeight: '800' },
  finalCheckCard: { padding: 0, overflow: 'hidden', borderRadius: 16 },
  finalCheckToggle: { minHeight: 70, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  finalCheckCopy: { flex: 1, gap: 3 },
  finalCheckTitle: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  finalCheckSummary: { color: colors.muted, fontSize: 11 },
  finalCheckDetails: { gap: 10, paddingHorizontal: 15, paddingBottom: 15, paddingTop: 3, borderTopWidth: 1, borderTopColor: colors.border },
  finalCheckBody: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  finalCheckLink: { alignSelf: 'flex-start', minHeight: 32, justifyContent: 'center' },
  noResults: { gap: 5, borderRadius: 16 },
  noResultsTitle: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  noResultsBody: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  pressed: { opacity: 0.72 },
});
