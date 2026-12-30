import { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { AirlinePicker } from '@/components/airline-picker';
import { CatalogNotice } from '@/components/catalog-notice';
import { Notice, Screen, SectionTitle, Surface } from '@/components/screen';
import { useCatalog } from '@/hooks/use-catalog';
import { trackUsageEvent } from '@/lib/analytics';
import { colors } from '@/theme';
import type { BaggageRule, RuleCategory } from '@/lib/types';

const groups: { category: RuleCategory; title: string }[] = [
  { category: 'carry_on', title: '기내 수하물' },
  { category: 'checked', title: '위탁 수하물' },
  { category: 'restricted', title: '제한 품목' },
];

function openSource(url: string, airlineCode: string) {
  trackUsageEvent('rule_source_click', '/airlines', { airlineCode });
  Linking.openURL(url).catch(() => undefined);
}

function RuleCard({ rule, airlineCode }: { rule: BaggageRule; airlineCode: string }) {
  return (
    <Surface style={styles.ruleCard}>
      <Text style={styles.ruleTitle}>{rule.title}</Text>
      <Text style={styles.ruleSummary}>{rule.summary}</Text>
      {rule.details ? <Text style={styles.ruleDetails}>{rule.details}</Text> : null}
      <View style={styles.ruleFooter}>
        <Text style={styles.sourceLabel}>공식 기준 · {rule.verified_on}</Text>
        <Pressable accessibilityRole="link" onPress={() => openSource(rule.source_url, airlineCode)} hitSlop={6}>
          <Text style={styles.sourceLink}>규정 보기</Text>
        </Pressable>
      </View>
    </Surface>
  );
}

export default function AirlinesScreen() {
  const catalog = useCatalog();
  const [selectedCode, setSelectedCode] = useState('KE');
  const airline = catalog.airlines.find((item) => item.code === selectedCode) ?? null;
  const airlineRules = useMemo(
    () => airline ? catalog.rules.filter((rule) => rule.airline_id === airline.id) : [],
    [catalog.rules, airline],
  );
  const airlineCode = airline?.code;

  useEffect(() => {
    if (airlineCode) trackUsageEvent('rule_view', '/airlines', { airlineCode });
  }, [airlineCode]);

  return (
    <Screen title="항공사별 규정" subtitle="이용 항공사를 선택하고 기내·위탁 기준을 확인하세요.">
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
          {airline.status_note ? <Text style={styles.statusNote}>{airline.status_note}</Text> : null}
          <Text style={styles.routeNote}>운임·노선·공동운항 여부에 따라 달라질 수 있습니다. 탑승권과 항공사 공식 안내를 최종 기준으로 확인하세요.</Text>
          {groups.map((group) => {
            const rules = airlineRules.filter((rule) => rule.category === group.category);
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
          {!airlineRules.length ? (
            <Surface><Text style={styles.empty}>현재 등록된 규정이 없습니다. 항공사 공식 안내를 확인해 주세요.</Text></Surface>
          ) : null}
          <Pressable accessibilityRole="link" onPress={() => openSource(airline.baggage_url, airline.code)} style={styles.officialButton}>
            <Text style={styles.officialButtonText}>{airline.name_ko} 공식 수하물 페이지 열기</Text>
          </Pressable>
        </>
      ) : (
        <Notice tone="warning">등록되지 않은 항공사입니다. 이 앱에서는 해당 항공사 규정을 조회할 수 없습니다. 항공사 공식 안내를 확인해 주세요.</Notice>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  ruleList: { gap: 10 },
  ruleCard: { padding: 15, borderRadius: 15 },
  ruleTitle: { fontSize: 14, fontWeight: '700', color: colors.ink },
  ruleSummary: { marginTop: 7, color: colors.ink, fontSize: 15, fontWeight: '600', lineHeight: 22 },
  ruleDetails: { marginTop: 6, color: colors.muted, fontSize: 13, lineHeight: 20 },
  ruleFooter: { marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sourceLabel: { color: colors.muted, fontSize: 11 },
  sourceLink: { color: colors.blue, fontSize: 12, fontWeight: '700' },
  statusNote: { color: colors.amber, fontSize: 13, lineHeight: 19, paddingHorizontal: 2 },
  routeNote: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: -8 },
  officialButton: { alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, backgroundColor: colors.blue, borderRadius: 14 },
  officialButtonText: { color: colors.white, fontSize: 14, fontWeight: '700' },
  empty: { color: colors.muted, fontSize: 14, lineHeight: 21 },
});
