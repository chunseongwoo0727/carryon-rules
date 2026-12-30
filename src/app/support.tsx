import { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AirlinePicker } from '@/components/airline-picker';
import { CatalogNotice } from '@/components/catalog-notice';
import { Notice, Screen, SectionTitle, Surface } from '@/components/screen';
import { useCatalog } from '@/hooks/use-catalog';
import { rankFaqs } from '@/lib/faq-search';
import { trackUsageEvent } from '@/lib/analytics';
import { colors } from '@/theme';

function openLink(url: string) {
  Linking.openURL(url).catch(() => undefined);
}

export default function SupportScreen() {
  const catalog = useCatalog();
  const [selectedCode, setSelectedCode] = useState('KE');
  const [query, setQuery] = useState('');
  const airline = catalog.airlines.find((item) => item.code === selectedCode) ?? null;
  const faqs = useMemo(() => {
    if (!airline) return [];
    const airlineFaqs = catalog.faqs.filter((item) => item.airline_id === airline?.id);
    const limit = query.trim() ? 1 : airlineFaqs.length;
    return rankFaqs(query, airlineFaqs).slice(0, limit).map(({ faq }) => faq);
  }, [airline, catalog.faqs, query]);
  const searching = query.trim().length > 0;

  useEffect(() => {
    if (query.trim().length < 2) return undefined;
    const timeout = setTimeout(() => {
      trackUsageEvent('faq_search', '/support', {
        airlineCode: airline?.code,
        outcome: faqs.length ? 'found' : 'not_found',
      });
    }, 700);
    return () => clearTimeout(timeout);
  }, [airline?.code, faqs.length, query]);

  return (
    <Screen title="상담 / 자주 하는 질문" subtitle="항공사 공식 상담 채널과 자주 묻는 질문을 확인하세요.">
      <CatalogNotice catalog={catalog} />
      <AirlinePicker
        airlines={catalog.airlines}
        selected={airline}
        onSelect={(item) => {
          if (item) trackUsageEvent('airline_selected', '/support', { airlineCode: item.code });
          setSelectedCode(item?.code ?? '');
        }}
      />
      {airline ? (
        <>
          {airline.status_note ? <Notice tone="warning">{airline.status_note}</Notice> : null}
          <View style={styles.supportLinks}>
            <Pressable accessibilityRole="link" onPress={() => { trackUsageEvent('consultation_click', '/support', { airlineCode: airline.code }); openLink(airline.support_url); }} style={({ pressed }) => [styles.supportCard, pressed && styles.pressed]}>
              <Text style={styles.supportLabel}>항공사 공식 상담</Text>
              <Text style={styles.supportTitle}>{airline.name_ko} 고객센터 열기</Text>
              <Text style={styles.supportHint}>공식 사이트로 이동합니다.</Text>
            </Pressable>
            <Pressable accessibilityRole="link" onPress={() => { trackUsageEvent('official_faq_click', '/support', { airlineCode: airline.code }); openLink(airline.faq_url); }} style={({ pressed }) => [styles.supportCard, styles.faqLinkCard, pressed && styles.pressed]}>
              <Text style={[styles.supportLabel, styles.supportLabelDark]}>공식 FAQ</Text>
              <Text style={[styles.supportTitle, styles.supportTitleDark]}>항공사 자주 묻는 질문</Text>
              <Text style={[styles.supportHint, styles.supportHintDark]}>최신 안내를 공식 페이지에서 확인하세요.</Text>
            </Pressable>
          </View>
        </>
      ) : (
        <Notice tone="warning">등록된 항공사가 아닙니다. 공식 상담 사이트와 FAQ를 연결할 수 없으니 항공사 이름을 확인해 주세요.</Notice>
      )}

      {airline ? <View>
        <SectionTitle>질문 검색</SectionTitle>
        <TextInput
          accessibilityLabel="자주 묻는 질문 검색"
          value={query}
          onChangeText={setQuery}
          placeholder="예: 보조배터리는 어디에 넣나요?"
          placeholderTextColor={colors.mutedHint}
          returnKeyType="search"
          style={styles.searchInput}
        />
        <Text style={styles.searchHint}>질문을 입력하면 가장 가까운 FAQ 1개와 등록된 답변을 보여드립니다.</Text>
      </View> : null}

      {airline ? <View>
        <SectionTitle trailing={searching ? (faqs.length ? '1개 결과' : '일치 없음') : `${faqs.length}개`}>
          {searching ? '검색 결과' : '자주 묻는 질문'}
        </SectionTitle>
        {faqs.length ? (
          <View style={styles.faqList}>
            {faqs.map((faq) => (
              <Surface key={faq.id} style={styles.faqCard}>
                <Text style={styles.question}>{faq.question}</Text>
                <Text style={styles.answer}>{faq.answer}</Text>
                <Text style={styles.verified}>확인 기준 · {faq.verified_on}</Text>
                <Pressable accessibilityRole="link" onPress={() => { trackUsageEvent('official_faq_click', '/support', { airlineCode: airline.code }); openLink(faq.source_url); }} hitSlop={6}>
                  <Text style={styles.faqSource}>공식 안내 보기</Text>
                </Pressable>
              </Surface>
            ))}
          </View>
        ) : (
          <Surface>
            <Text style={styles.empty}>
              {searching
                ? '가까운 FAQ를 찾지 못했습니다. 질문을 다르게 입력하거나 항공사 공식 상담·FAQ를 확인해 주세요.'
                : '등록된 질문이 없습니다. 항공사 공식 FAQ 페이지에서 확인해 주세요.'}
            </Text>
          </Surface>
        )}
      </View> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  supportLinks: { flexDirection: 'row', gap: 10 },
  supportCard: { flex: 1, minHeight: 132, padding: 15, borderRadius: 16, backgroundColor: colors.blue, justifyContent: 'center' },
  faqLinkCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  supportLabel: { color: colors.blueOnTint, fontSize: 11, fontWeight: '700' },
  supportLabelDark: { color: colors.blue },
  supportTitle: { marginTop: 8, color: colors.white, fontSize: 15, fontWeight: '800', lineHeight: 21 },
  supportTitleDark: { color: colors.ink },
  supportHint: { marginTop: 6, color: colors.blueOnTint, fontSize: 11, lineHeight: 16 },
  supportHintDark: { color: colors.muted },
  searchInput: { minHeight: 52, paddingHorizontal: 15, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, color: colors.ink, fontSize: 14 },
  searchHint: { color: colors.muted, fontSize: 12, marginTop: 7 },
  faqList: { gap: 10 },
  faqCard: { padding: 15, borderRadius: 15 },
  question: { color: colors.ink, fontSize: 15, fontWeight: '700', lineHeight: 22 },
  answer: { marginTop: 8, color: colors.muted, fontSize: 13, lineHeight: 20 },
  verified: { marginTop: 10, color: colors.muted, fontSize: 11 },
  faqSource: { marginTop: 10, color: colors.blue, fontSize: 12, fontWeight: '700' },
  empty: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  pressed: { opacity: 0.78 },
});
