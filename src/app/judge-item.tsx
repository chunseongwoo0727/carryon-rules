import { useEffect, useRef, useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Image, Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AirlinePicker } from '@/components/airline-picker';
import { CatalogNotice } from '@/components/catalog-notice';
import { Notice, Screen, SectionTitle, Surface } from '@/components/screen';
import { TravelLoader } from '@/components/travel-loader';
import { useCatalog } from '@/hooks/use-catalog';
import { trackUsageEvent } from '@/lib/analytics';
import { judgeProduct } from '@/lib/judge';
import { productCategories } from '@/lib/product-categories';
import {
  getGeminiDataConsent,
  getPreferredAirlineCode,
  savePreferredAirlineCode,
} from '@/lib/judge-preferences';
import type { BatterySpecs, Judgment, ProductCategory, SearchMethod, Verdict } from '@/lib/types';
import { colors } from '@/theme';

type PickedImage = { uri: string; base64?: string | null; mimeType?: string | null };
type JudgeRunOptions = {
  images?: PickedImage[];
  method?: SearchMethod;
  query?: string;
  consent?: boolean;
};

type DisplayVerdict = Verdict | 'conditional';

const verdictCopy: Record<DisplayVerdict, string> = {
  allowed: '허용',
  conditional: '조건부',
  prohibited: '불가',
  unknown: '확인 필요',
};

function getDisplayVerdict(verdict: Verdict, reason: string): DisplayVerdict {
  if (verdict !== 'allowed') return verdict;
  const explicitConditions = /(?:조건부|단\s*[,，]|다만|승인|허가|\d+(?:\.\d+)?\s*(?:mL|ml|㎖|Wh|mAh|V|kg|cm)\s*(?:이하|초과|이상|미만)|용기당|개당|1인당|총량|수량|단락\s*방지|밀봉|분리|포장|봉투)/i;
  return explicitConditions.test(reason) ? 'conditional' : 'allowed';
}

function collectKeyLimits(result: Judgment) {
  const limits: string[] = [];
  const energyWh = result.battery_specs?.energy_wh;
  if (energyWh !== null && energyWh !== undefined) {
    limits.push(`배터리 ${energyWh.toLocaleString('ko-KR')}Wh`);
  }

  const regulationText = [
    result.cabin_reason,
    result.checked_reason,
    ...result.rule_summaries.map((rule) => `${rule.title} ${rule.summary}`),
  ].join(' ');
  if (/100\s*mL/i.test(regulationText)) limits.push('액체 용기 100mL 기준');
  if (/100\s*Wh/i.test(regulationText) && /승인/i.test(regulationText)) limits.push('100Wh 초과 승인 필요');
  if (/160\s*Wh/i.test(regulationText)) limits.push('160Wh 배터리 기준');

  const evidenceMetrics = result.spec_evidence.match(/\d+(?:[.,]\d+)?\s?(?:mL|ml|㎖|Wh|mAh|V|cm|kg)/gi) ?? [];
  for (const metric of evidenceMetrics) {
    const chip = `표기 ${metric.replace(/\s+/g, '')}`;
    if (!limits.some((limit) => limit.toLocaleLowerCase('ko-KR').includes(metric.replace(/\s+/g, '').toLocaleLowerCase('ko-KR')))) {
      limits.push(chip);
    }
  }
  return [...new Set(limits)].slice(0, 3);
}

function verdictColor(verdict: DisplayVerdict) {
  if (verdict === 'allowed') return colors.success;
  if (verdict === 'conditional') return colors.amber;
  if (verdict === 'prohibited') return colors.coral;
  return colors.muted;
}

function openLink(url: string) {
  Linking.openURL(url).catch(() => undefined);
}

function formatNumber(value: number | null, suffix: string) {
  return value === null ? '확인되지 않음' : `${value.toLocaleString('ko-KR')} ${suffix}`;
}

function BatterySpecsCard({ specs }: { specs: BatterySpecs }) {
  return (
    <Surface style={styles.specsCard}>
      <Text style={styles.specsTitle}>배터리 라벨에서 확인한 값</Text>
      <View style={styles.specsGrid}>
        <View style={styles.specItem}>
          <Text style={styles.specLabel}>배터리 용량</Text>
          <Text style={styles.specValue}>{formatNumber(specs.capacity_mah, 'mAh')}</Text>
        </View>
        <View style={styles.specItem}>
          <Text style={styles.specLabel}>배터리 전압</Text>
          <Text style={styles.specValue}>{formatNumber(specs.voltage_v, 'V')}</Text>
        </View>
        <View style={styles.specItem}>
          <Text style={styles.specLabel}>환산 에너지</Text>
          <Text style={styles.specValue}>{formatNumber(specs.energy_wh, 'Wh')}</Text>
        </View>
        <View style={styles.specItem}>
          <Text style={styles.specLabel}>충전 입력</Text>
          <Text style={styles.specValue}>{specs.charging_input ?? '표기 확인 안 됨'}</Text>
        </View>
      </View>
      <Text style={styles.specsFootnote}>충전 입력 전압은 배터리 정격 전압과 구분해 계산합니다.</Text>
    </Surface>
  );
}

function VerdictCard({ title, verdict, reason }: { title: string; verdict: Verdict; reason: string }) {
  const displayedVerdict = getDisplayVerdict(verdict, reason);
  const toneStyle = displayedVerdict === 'allowed'
    ? styles.verdictAllowed
    : displayedVerdict === 'conditional'
      ? styles.verdictConditional
      : displayedVerdict === 'prohibited'
        ? styles.verdictDanger
        : styles.verdictUnknown;
  const badgeStyle = displayedVerdict === 'allowed'
    ? styles.verdictBadgeAllowed
    : displayedVerdict === 'conditional'
      ? styles.verdictBadgeConditional
      : displayedVerdict === 'prohibited'
        ? styles.verdictBadgeDanger
        : styles.verdictBadgeUnknown;
  return (
    <View style={[styles.verdictCard, toneStyle]}>
      <View style={styles.verdictHeader}>
        <Text style={styles.verdictLabel}>{title}</Text>
        <View style={[styles.verdictBadge, badgeStyle]}>
          <Text style={[styles.verdictValue, { color: verdictColor(displayedVerdict) }]}>{verdictCopy[displayedVerdict]}</Text>
        </View>
      </View>
      <Text numberOfLines={4} style={styles.verdictReason}>{reason}</Text>
    </View>
  );
}

function ResultPanel({
  result,
  categoryTitle,
  showPhotoFollowup,
  imageCount,
  query,
  onQueryChange,
  onAddPhoto,
  onRunWithDetails,
}: {
  result: Judgment;
  categoryTitle: string | null;
  showPhotoFollowup: boolean;
  imageCount: number;
  query: string;
  onQueryChange: (value: string) => void;
  onAddPhoto: (kind: 'camera' | 'gallery') => void;
  onRunWithDetails: () => void;
}) {
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const hasUnknown = result.cabin_result === 'unknown' || result.checked_result === 'unknown';
  if ((result.needs_measurement || hasUnknown) && showPhotoFollowup) {
    const reasons = [...new Set([result.cabin_reason, result.checked_reason].filter(Boolean))];
    const canAddPhoto = imageCount < 2;
    const photoHint = imageCount === 0
      ? '제품 사진이나 용량 표기가 선명한 라벨 사진을 첨부하거나 확인한 용량·규격을 입력해 주세요.'
      : canAddPhoto
        ? '현재 사진은 유지됩니다. 용량 표기가 잘 보이는 라벨 사진을 추가하거나 확인한 용량·규격을 입력해 주세요. 추가 사진은 기존 사진과 함께 확인합니다.'
        : '첨부한 두 장에서 필요한 값을 확인하지 못했습니다. 용량·규격을 직접 입력하거나 라벨 사진을 다시 선택해 주세요.';
    const cameraLabel = imageCount === 0 ? '사진 촬영' : canAddPhoto ? '라벨 사진 추가 촬영' : '라벨 사진 다시 촬영';
    const galleryLabel = imageCount === 0 ? '앨범에서 사진 선택' : canAddPhoto ? '앨범에서 사진 추가' : '추가 사진 교체';
    const placeholder = '예: 제품 라벨에 적힌 용량·전압·크기';

    return (
      <View style={styles.resultStack}>
        <Surface style={styles.followupCard}>
          <Text style={styles.resultEyebrow}>추가 정보 필요{categoryTitle ? ` · ${categoryTitle}` : ''}</Text>
          <Text style={styles.followupTitle}>정보가 확인될 때까지 판정을 보류합니다</Text>
          {reasons.map((reason) => <Text key={reason} style={styles.followupReason}>{reason}</Text>)}
          <Text style={styles.followupHint}>{photoHint}</Text>
          <View style={styles.followupActions}>
            <Pressable accessibilityRole="button" onPress={() => onAddPhoto('camera')} style={({ pressed }) => [styles.followupButton, pressed && styles.pressed]}>
              <Text style={styles.followupButtonText}>{cameraLabel}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => onAddPhoto('gallery')} style={({ pressed }) => [styles.followupButton, styles.followupButtonSecondary, pressed && styles.pressed]}>
              <Text style={styles.followupButtonSecondaryText}>{galleryLabel}</Text>
            </Pressable>
          </View>
          <TextInput
            accessibilityLabel="부족한 제품 정보 입력"
            value={query}
            onChangeText={onQueryChange}
            placeholder={placeholder}
            placeholderTextColor={colors.mutedHint}
            style={styles.input}
          />
          <Pressable
            accessibilityRole="button"
            disabled={!query.trim()}
            onPress={onRunWithDetails}
            style={({ pressed }) => [styles.submitButton, pressed && styles.pressed, !query.trim() && styles.disabled]}
          >
            <Text style={styles.submitText}>입력한 정보로 다시 판독</Text>
          </Pressable>
        </Surface>
      </View>
    );
  }

  const cabinVerdict = getDisplayVerdict(result.cabin_result, result.cabin_reason);
  const checkedVerdict = getDisplayVerdict(result.checked_result, result.checked_reason);
  const verdictCounts: Record<DisplayVerdict, number> = {
    allowed: [cabinVerdict, checkedVerdict].filter((verdict) => verdict === 'allowed').length,
    conditional: [cabinVerdict, checkedVerdict].filter((verdict) => verdict === 'conditional').length,
    prohibited: [cabinVerdict, checkedVerdict].filter((verdict) => verdict === 'prohibited').length,
    unknown: [cabinVerdict, checkedVerdict].filter((verdict) => verdict === 'unknown').length,
  };
  const verdictSummary = (Object.keys(verdictCopy) as DisplayVerdict[])
    .filter((verdict) => verdictCounts[verdict] > 0)
    .map((verdict) => `${verdictCopy[verdict]} ${verdictCounts[verdict]}`)
    .join(' · ');
  const keyLimits = collectKeyLimits(result);

  return (
    <View style={styles.resultStack}>
      <Surface style={styles.resultCard}>
        <Text style={styles.resultEyebrow}>3초 요약 · 가방별 판정</Text>
        <Text style={styles.productName}>{result.product_name || categoryTitle || '확인한 품목'}</Text>
        <View style={styles.verdictRow}>
          <VerdictCard title="기내 가방" verdict={result.cabin_result} reason={result.cabin_reason} />
          <VerdictCard title="위탁 가방" verdict={result.checked_result} reason={result.checked_reason} />
        </View>
        <View style={styles.passSummary}>
          <View style={styles.passSummaryHeader}>
              <Text style={styles.passSummaryTitle}>가방별 결과 분포</Text>
              <Text style={styles.passSummaryCount}>2개 결과</Text>
          </View>
          <View style={styles.passTrack}>
            {[cabinVerdict, checkedVerdict].map((verdict, index) => (
              <View key={index} style={[styles.passSegment, { backgroundColor: verdictColor(verdict) }]} />
            ))}
          </View>
            <Text style={styles.passSummaryHint}>
              {verdictSummary}
              {verdictCounts.conditional || verdictCounts.unknown ? ' · 조건부·확인 필요는 세부 제한을 확인하세요.' : ''}
            </Text>
        </View>
        {keyLimits.length ? (
          <View style={styles.keyLimitSection}>
            <Text style={styles.keyLimitHeading}>핵심 제한</Text>
            <View style={styles.keyLimitRow}>
              {keyLimits.map((limit) => (
                <View key={limit} style={styles.keyLimitChip}>
                  <Text style={styles.keyLimitText}>{limit}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </Surface>

      <Surface style={styles.detailsDisclosure}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: detailsExpanded }}
          onPress={() => setDetailsExpanded((value) => !value)}
          style={({ pressed }) => [styles.detailsToggle, pressed && styles.pressed]}
        >
          <View style={styles.detailsToggleCopy}>
            <Text style={styles.detailsToggleTitle}>{detailsExpanded ? '세부 규정 접기' : '세부 규정·판정 근거 보기'}</Text>
            <Text style={styles.detailsToggleHint}>확인한 정보, 공식 출처, 현장 확인 안내</Text>
          </View>
          <Text style={styles.detailsToggleMark}>{detailsExpanded ? '−' : '+'}</Text>
        </Pressable>
        {detailsExpanded ? (
          <View style={styles.detailsContent}>
            {result.spec_evidence ? (
              <Surface style={styles.readEvidence}>
                <Text style={styles.specsTitle}>AI가 읽은 라벨·입력 정보</Text>
                <Text style={styles.readEvidenceText}>{result.spec_evidence}</Text>
              </Surface>
            ) : null}
            {result.battery_specs ? <BatterySpecsCard specs={result.battery_specs} /> : null}

            {result.rule_summaries.length ? (
              <View>
                <SectionTitle>판정에 사용한 항공사 규정</SectionTitle>
                <View style={styles.evidenceStack}>
                  {result.rule_summaries.slice(0, 2).map((rule, index) => (
                    <Surface key={rule.id} style={styles.evidenceCard}>
                      <Text style={styles.evidenceNumber}>0{index + 1}</Text>
                      <View style={styles.evidenceText}>
                        <Text style={styles.evidenceTitle}>{rule.title}</Text>
                        <Text style={styles.evidenceSummary}>{rule.summary}</Text>
                        <Pressable accessibilityRole="link" onPress={() => openLink(rule.source_url)} hitSlop={6}>
                          <Text style={styles.evidenceLink}>공식 규정 보기</Text>
                        </Pressable>
                      </View>
                    </Surface>
                  ))}
                </View>
              </View>
            ) : null}

            {result.product_sources.length ? (
              <View style={styles.productSourceBlock}>
                <Text style={styles.specsTitle}>제품 정보 출처</Text>
                {result.product_sources.map((source) => (
                  <Pressable key={source.url} accessibilityRole="link" onPress={() => openLink(source.url)} hitSlop={6}>
                    <Text style={styles.evidenceLink}>{source.title}</Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
            <Notice tone="warning">앱 결과는 참고용입니다. 최종 보안검색은 현장 보안요원과 탑승 항공사의 안내를 따르세요.</Notice>
          </View>
        ) : null}
      </Surface>
    </View>
  );
}

function needsAdditionalProductInfo(result: Judgment) {
  const unknownReasons = [
    result.cabin_result === 'unknown' ? result.cabin_reason : '',
    result.checked_result === 'unknown' ? result.checked_reason : '',
  ].filter(Boolean);
  const incomplete = result.needs_measurement || unknownReasons.length > 0;
  if (!incomplete) return false;

  const approvalOnly = result.product_specs_found && unknownReasons.length > 0
    && unknownReasons.every((reason) => /승인/.test(reason)
      && !/(?:정보|규격|용량|전압|치수|크기|무게|표기|수치|구성|확인하지 못|읽지 못)/.test(reason));
  if (approvalOnly) return false;

  return !result.product_specs_found || result.needs_measurement
    || /(?:정보|규격|용량|전압|치수|크기|무게|표기|수치|구성).{0,12}(?:필요|부족|확인|입력)|(?:필요|부족|확인|입력).{0,12}(?:정보|규격|용량|전압|치수|크기|무게|표기|수치|구성)|확인하지 못|읽지 못|알 수 없/.test(unknownReasons.join(' '));
}

export default function JudgeItemScreen() {
  const catalog = useCatalog();
  const [selectedCode, setSelectedCode] = useState('KE');
  const [searchMethod, setSearchMethod] = useState<SearchMethod>('photo');
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [manualCategoryId, setManualCategoryId] = useState<ProductCategory | null>(null);
  const [query, setQuery] = useState('');
  const [images, setImages] = useState<PickedImage[]>([]);
  const [result, setResult] = useState<Judgment | null>(null);
  const [manualInputNeedsDetails, setManualInputNeedsDetails] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [dataConsent, setDataConsent] = useState(false);
  const [preferencesReady, setPreferencesReady] = useState(false);
  const [photoNeedsRerun, setPhotoNeedsRerun] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const userSelectedAirline = useRef(false);
  const airline = catalog.airlines.find((item) => item.code === selectedCode) ?? null;
  const manualCategory = productCategories.find((item) => item.id === manualCategoryId) ?? null;
  const manualMissingReason = manualInputNeedsDetails && result
    ? [...new Set([
      result.cabin_result === 'unknown' ? result.cabin_reason : '',
      result.checked_result === 'unknown' ? result.checked_reason : '',
    ].filter(Boolean))].join(' ')
    : '';

  useEffect(() => {
    let active = true;
    void Promise.all([getGeminiDataConsent(), getPreferredAirlineCode()])
      .then(([accepted, preferredCode]) => {
        if (!active) return;
        setDataConsent(accepted);
        if (!userSelectedAirline.current && preferredCode && catalog.airlines.some((item) => item.code === preferredCode)) {
          setSelectedCode(preferredCode);
        }
        setPreferencesReady(true);
      })
      .catch(() => {
        if (!active) return;
        setDataConsent(false);
        setPreferencesReady(true);
      });
    return () => { active = false; };
  }, [catalog.airlines]);

  const openManualCategoryPicker = () => {
    setSearchMethod('text');
    setShowCategoryPicker(true);
    setManualCategoryId(null);
    setQuery('');
    setImages([]);
    setResult(null);
    setManualInputNeedsDetails(false);
    setMessage('');
    setPhotoNeedsRerun(false);
    setPhotoFailed(false);
  };

  const chooseManualCategory = (categoryId: ProductCategory) => {
    trackUsageEvent('category_selected', '/judge-item', { productCategory: categoryId });
    setSearchMethod('text');
    setShowCategoryPicker(false);
    setManualCategoryId(categoryId);
    setQuery('');
    setResult(null);
    setManualInputNeedsDetails(false);
    setMessage('');
    setPhotoNeedsRerun(false);
    setPhotoFailed(false);
  };

  const changeMethod = (method: SearchMethod) => {
    setSearchMethod(method);
    setShowCategoryPicker(false);
    setManualCategoryId(null);
    setResult(null);
    setManualInputNeedsDetails(false);
    setMessage('');
    setPhotoNeedsRerun(false);
    setPhotoFailed(false);
    if (method === 'text') openManualCategoryPicker();
    else {
      setQuery('');
      setImages([]);
    }
  };

  const run = async (options: JudgeRunOptions = {}) => {
    const method = options.method ?? searchMethod;
    const input = options.query ?? query;
    const selectedImages = options.images ?? images;
    const consentGranted = options.consent ?? dataConsent;
    const requestCategory = method === 'text' ? manualCategory : null;
    const requestQuery = input.trim() || requestCategory?.title || '';
    if (!preferencesReady) {
      setMessage('저장된 설정을 불러오는 중입니다. 잠시 후 다시 시도해 주세요.');
      return;
    }
    if (!airline) {
      setMessage('등록된 항공사를 선택해 주세요.');
      return;
    }
    if (!consentGranted) {
      setMessage('AI 판별 이용 동의가 필요합니다. 홈에서 AI 상품 반입 판별을 다시 누르면 동의 안내가 열립니다.');
      return;
    }
    if (method === 'text' && !requestCategory) {
      setMessage('먼저 물품 종류를 선택해 주세요.');
      return;
    }
    if (method === 'photo' && !selectedImages.length) {
      setMessage('제품 라벨 사진을 촬영하거나 앨범에서 선택해 주세요.');
      return;
    }
    if (method === 'photo' && selectedImages.some((selectedImage) => !selectedImage.base64)) {
      setMessage('사진 분석 데이터를 불러오지 못했습니다. 다시 선택해 주세요.');
      return;
    }
    setBusy(true);
    setMessage('');
    setResult(null);
    setManualInputNeedsDetails(false);
    setPhotoFailed(false);
    trackUsageEvent('ai_judgment_started', '/judge-item', {
      airlineCode: airline.code,
      productCategory: requestCategory?.id,
      searchMethod: method,
    });
    try {
      const judgment = await judgeProduct({
        airlineId: airline.id,
        productCategory: requestCategory?.id ?? 'other',
        searchMethod: method,
        query: requestQuery,
        images: method === 'photo' ? selectedImages.map((selectedImage) => ({
          imageBase64: selectedImage.base64!,
          mimeType: selectedImage.mimeType ?? 'image/jpeg',
        })) : undefined,
        dataConsent: consentGranted,
      });
      setResult(judgment);
      const outcome = judgment.cabin_result === 'prohibited' || judgment.checked_result === 'prohibited'
        ? 'prohibited'
        : judgment.cabin_result === 'unknown' || judgment.checked_result === 'unknown'
          ? 'unknown'
          : 'allowed';
      trackUsageEvent('ai_judgment_completed', '/judge-item', {
        airlineCode: airline.code,
        productCategory: requestCategory?.id,
        searchMethod: method,
        outcome,
      });
      setManualInputNeedsDetails(method === 'text' && needsAdditionalProductInfo(judgment));
      setPhotoNeedsRerun(false);
    } catch (error) {
      trackUsageEvent('ai_judgment_failed', '/judge-item', {
        airlineCode: airline.code,
        productCategory: requestCategory?.id,
        searchMethod: method,
        outcome: 'error',
      });
      setMessage(error instanceof Error ? error.message : '판별을 완료하지 못했습니다. 항공사 공식 안내를 확인해 주세요.');
      if (method === 'photo' && selectedImages.length) setPhotoFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const pickImage = async (kind: 'camera' | 'gallery', append = false) => {
    if (!preferencesReady || busy) return;
    setMessage('');
    try {
      if (kind === 'camera' && process.env.EXPO_OS !== 'web') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setMessage('카메라 권한을 허용하거나 앨범에서 사진을 선택해 주세요.');
          return;
        }
      }
      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.55,
        base64: true,
        preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
      };
      const response = kind === 'camera'
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);
      if (response.canceled || !response.assets?.[0]) return;
      const pickedImage = response.assets[0];
      const nextImages = append
        ? images.length >= 2 ? [images[0], pickedImage] : [...images, pickedImage]
        : [pickedImage];
      setSearchMethod('photo');
      setShowCategoryPicker(false);
      setManualCategoryId(null);
      setQuery('');
      setImages(nextImages);
      setResult(null);
      setManualInputNeedsDetails(false);
      setPhotoNeedsRerun(false);
      setPhotoFailed(false);
      if (dataConsent) {
        await run({ images: nextImages, method: 'photo', query, consent: true });
      } else {
        setMessage('AI 판별 동의가 없어 사진을 판독하지 않았습니다. 홈에서 AI 상품 반입 판별을 다시 눌러 동의해 주세요.');
      }
    } catch {
      setMessage('사진을 불러오지 못했습니다. 다시 시도하거나 규격을 직접 입력해 주세요.');
    }
  };

  return (
    <Screen title="AI 상품 반입 판별" subtitle="사진을 찍거나 앨범에서 선택하면 바로 판별합니다. 사진을 쓸 수 없다면 제품 정보를 직접 입력하세요.">
      <CatalogNotice catalog={catalog} />
      <AirlinePicker
        airlines={catalog.airlines}
        selected={airline}
        onSelect={(item) => {
          if (item) trackUsageEvent('airline_selected', '/judge-item', { airlineCode: item.code });
          userSelectedAirline.current = true;
          setSelectedCode(item?.code ?? '');
          setResult(null);
          setManualInputNeedsDetails(false);
          setMessage('');
          setPhotoNeedsRerun(false);
          setPhotoFailed(false);
          if (item) void savePreferredAirlineCode(item.code).catch(() => undefined);
        }}
      />

      <Surface style={styles.formCard}>
        {!showCategoryPicker && searchMethod === 'photo' ? (
          <Notice tone="warning">
            <Text style={styles.photoInstruction}>상품의 정보를 알 수 있는 사진을 첨부하세요. 예: 라벨 사진</Text>
          </Notice>
        ) : null}

        {showCategoryPicker ? (
          <View style={styles.categorySection}>
            <SectionTitle>무엇을 가져가시나요?</SectionTitle>
            <View style={styles.categoryGrid}>
              {productCategories.map((category) => (
                <Pressable
                  key={category.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${category.title}, ${category.hint}`}
                  disabled={busy || !preferencesReady}
                  onPress={() => chooseManualCategory(category.id)}
                  style={({ pressed }) => [styles.categoryCard, pressed && styles.categoryCardPressed, (busy || !preferencesReady) && styles.disabled]}
                >
                  <Text style={styles.categoryTitle}>{category.title}</Text>
                  <Text style={styles.categoryHint}>{category.hint}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable
              accessibilityRole="button"
              disabled={busy || !preferencesReady}
              onPress={() => changeMethod('photo')}
              style={({ pressed }) => [styles.manualEntryButton, pressed && styles.pressed, (busy || !preferencesReady) && styles.disabled]}
            >
              <Text style={styles.manualEntryText}>사진으로 판별하기</Text>
            </Pressable>
          </View>
        ) : searchMethod === 'text' && manualCategory ? (
          <View style={styles.textModeBlock}>
            <Surface style={styles.categoryBanner}>
              <View style={styles.categoryBannerText}>
                <Text style={styles.categoryEyebrow}>선택한 물품 종류</Text>
                <Text style={styles.categoryTitle}>{manualCategory.title}</Text>
                <Text style={styles.categoryHint}>{manualCategory.hint}</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                disabled={busy || !preferencesReady}
                onPress={openManualCategoryPicker}
                style={({ pressed }) => [styles.changeCategoryButton, pressed && styles.pressed, (busy || !preferencesReady) && styles.disabled]}
              >
                <Text style={styles.changeCategoryText}>종류 변경</Text>
              </Pressable>
            </Surface>
            <Text style={styles.inputLabel}>상품명 또는 아는 규격 (선택)</Text>
            {manualInputNeedsDetails ? (
              <View style={styles.inputFeedback}>
                <Text style={styles.inputErrorText}>상품 정보가 부족합니다. 상품명 또는 아는 규격 (선택) 창에 다시 입력해 주세요.</Text>
                {manualMissingReason ? <Text style={styles.inputErrorDetail}>AI 확인: {manualMissingReason}</Text> : null}
                <Text style={styles.inputErrorDetail}>필요한 정보: {manualCategory.importantInfo}</Text>
                <Text style={styles.inputErrorExample}>예: {manualCategory.example}</Text>
              </View>
            ) : (
              <View style={styles.categoryGuidance}>
                <Text style={styles.categoryGuidanceTitle}>판정에 필요한 정보</Text>
                <Text style={styles.categoryGuidanceText}>{manualCategory.importantInfo}</Text>
                <Text style={styles.categoryGuidanceExample}>예: {manualCategory.example}</Text>
              </View>
            )}
            <TextInput
              accessibilityLabel="상품명 또는 아는 규격 (선택)"
              value={query}
              onChangeText={(value) => { setQuery(value); if (!manualInputNeedsDetails) setResult(null); }}
              placeholder={manualCategory.simpleExample}
              placeholderTextColor={colors.mutedHint}
              multiline
              textAlignVertical="top"
              style={[styles.input, styles.multilineInput, manualInputNeedsDetails && styles.inputError]}
            />
            <Pressable
              accessibilityRole="button"
              disabled={busy || !preferencesReady}
              onPress={() => changeMethod('photo')}
              style={({ pressed }) => [styles.manualEntryButton, pressed && styles.pressed, (busy || !preferencesReady) && styles.disabled]}
            >
              <Text style={styles.manualEntryText}>사진으로 판별하기</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.photoBlock}>
            <Text style={styles.photoHint}>제품이나 라벨을 바로 촬영하거나 앨범에서 고르세요. 사진을 선택하면 자동으로 판별합니다. 필요한 표기가 흐리면 첫 사진을 유지한 채 라벨 사진을 추가할 수 있습니다.</Text>
            <View style={styles.photoActions}>
              <Pressable accessibilityRole="button" disabled={!preferencesReady || busy || !airline} onPress={() => pickImage('camera')} style={({ pressed }) => [styles.photoButton, styles.photoButtonPrimary, pressed && styles.pressed, (!preferencesReady || busy || !airline) && styles.disabled]}>
                <Text style={styles.photoButtonPrimaryText}>카메라 촬영</Text>
              </Pressable>
              <Pressable accessibilityRole="button" disabled={!preferencesReady || busy || !airline} onPress={() => pickImage('gallery')} style={({ pressed }) => [styles.photoButton, styles.photoButtonSecondary, pressed && styles.pressed, (!preferencesReady || busy || !airline) && styles.disabled]}>
                <Text style={styles.photoButtonSecondaryText}>앨범에서 선택</Text>
              </Pressable>
            </View>
            <Pressable
              accessibilityRole="button"
              disabled={busy || !preferencesReady}
              onPress={() => changeMethod('text')}
              style={({ pressed }) => [styles.manualEntryButton, pressed && styles.pressed, (busy || !preferencesReady) && styles.disabled]}
            >
              <Text style={styles.manualEntryText}>사진 없이 직접 입력하기</Text>
            </Pressable>
            {images.length ? (
              <View style={styles.previewList}>
                {images.map((selectedImage, index) => (
                  <View key={`${index}-${selectedImage.uri}`} style={styles.previewWrap}>
                    <Text style={styles.previewLabel}>{index === 0 ? '제품 사진' : '추가 라벨 사진'}</Text>
                    <Image source={{ uri: selectedImage.uri }} style={styles.preview} resizeMode="cover" />
                    <Pressable accessibilityRole="button" onPress={() => { setImages(images.filter((_, imageIndex) => imageIndex !== index)); setResult(null); setPhotoNeedsRerun(false); setPhotoFailed(false); }} style={styles.removePhoto}>
                      <Text style={styles.removePhotoText}>사진 삭제</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        )}

        {message ? <Notice tone="warning">{message}</Notice> : null}
        {!airline ? <Notice tone="warning">지원 항공사를 선택해야 판별을 진행할 수 있습니다.</Notice> : null}
        {busy ? (
          <TravelLoader
            compact
            title="상품의 기내·위탁 가능 여부를 살펴보고 있어요"
            description="항공사 규정과 제품 정보를 확인하는 중입니다."
          />
        ) : !showCategoryPicker && (searchMethod === 'text' || photoNeedsRerun || photoFailed) ? (
          <Pressable
            disabled={!airline || !preferencesReady}
            accessibilityRole="button"
            accessibilityLabel="반입 여부 판별하기"
            accessibilityState={{ disabled: !airline || !preferencesReady }}
            onPress={() => { void run({ method: searchMethod, images: searchMethod === 'photo' ? images : [] }); }}
            style={({ pressed }) => [styles.submitButton, pressed && styles.pressed, (!airline || !preferencesReady) && styles.disabled]}
          >
            <Text style={styles.submitText}>{searchMethod === 'text' ? '기내·위탁 판별하기' : photoNeedsRerun ? '추가 정보로 다시 판별하기' : '다시 판별하기'}</Text>
          </Pressable>
        ) : null}
      </Surface>

      {result && !manualInputNeedsDetails ? (
        <ResultPanel
          result={result}
          categoryTitle={searchMethod === 'text' ? manualCategory?.title ?? null : null}
          showPhotoFollowup={searchMethod === 'photo'}
          imageCount={images.length}
          query={query}
          onQueryChange={setQuery}
          onAddPhoto={(kind) => { void pickImage(kind, true); }}
          onRunWithDetails={() => { void run({ method: searchMethod, images: searchMethod === 'photo' ? images : [], query, consent: dataConsent }); }}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  formCard: { padding: 15, gap: 14 },
  textModeBlock: { gap: 10 },
  categorySection: { gap: 10 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  categoryCard: { width: '48%', minHeight: 88, justifyContent: 'center', padding: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 14, backgroundColor: colors.surface },
  categoryCardPressed: { borderColor: colors.blue, backgroundColor: colors.blueSoft },
  categoryTitle: { color: colors.ink, fontSize: 13, fontWeight: '800', lineHeight: 19 },
  categoryHint: { color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: 5 },
  categoryBanner: { padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, backgroundColor: colors.blueSoft, borderColor: colors.blueBorder },
  categoryBannerText: { flex: 1 },
  categoryEyebrow: { color: colors.blueDark, fontSize: 11, fontWeight: '700' },
  changeCategoryButton: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 8 },
  changeCategoryText: { color: colors.blueDark, fontSize: 12, fontWeight: '700' },
  categoryGuidance: { gap: 3, padding: 11, borderRadius: 11, backgroundColor: colors.surfaceSoft },
  categoryGuidanceTitle: { color: colors.blueDark, fontSize: 11, fontWeight: '800' },
  categoryGuidanceText: { color: colors.muted, fontSize: 11, lineHeight: 16 },
  categoryGuidanceExample: { color: colors.ink, fontSize: 11, lineHeight: 16 },
  inputFeedback: { gap: 3, padding: 11, borderWidth: 1, borderColor: colors.coralBorder, borderRadius: 11, backgroundColor: colors.coralSoft },
  inputErrorDetail: { color: colors.ink, fontSize: 11, lineHeight: 16 },
  inputErrorExample: { color: colors.ink, fontSize: 11, lineHeight: 16, fontWeight: '700' },
  input: { minHeight: 50, paddingHorizontal: 13, paddingVertical: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 12, backgroundColor: colors.white, color: colors.ink, fontSize: 14 },
  inputError: { borderColor: colors.coral, backgroundColor: colors.coralSoft, borderWidth: 1.5 },
  inputErrorText: { color: colors.coral, fontSize: 12, fontWeight: '800', lineHeight: 18 },
  multilineInput: { minHeight: 96 },
  photoBlock: { gap: 11 },
  photoInstruction: { color: colors.amber, fontSize: 13, lineHeight: 20, fontWeight: '800' },
  inputLabel: { color: colors.muted, fontSize: 12, fontWeight: '800' },
  photoHint: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  manualEntryButton: { minHeight: 36, alignSelf: 'flex-start', justifyContent: 'center', paddingHorizontal: 4 },
  manualEntryText: { color: colors.blueDark, fontSize: 12, fontWeight: '700', textDecorationLine: 'underline' },
  photoActions: { flexDirection: 'row', gap: 9 },
  photoButton: { flex: 1, minHeight: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 12, paddingHorizontal: 8 },
  photoButtonPrimary: { backgroundColor: colors.blue },
  photoButtonSecondary: { backgroundColor: colors.surfaceSoft },
  photoButtonPrimaryText: { color: colors.white, fontSize: 13, fontWeight: '700' },
  photoButtonSecondaryText: { color: colors.blueDark, fontSize: 13, fontWeight: '700' },
  previewList: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  previewWrap: { alignItems: 'flex-start', gap: 6 },
  previewLabel: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  preview: { width: 124, height: 124, borderRadius: 14, backgroundColor: colors.surfaceSoft },
  removePhoto: { minHeight: 28, justifyContent: 'center', paddingRight: 8 },
  removePhotoText: { color: colors.coral, fontSize: 12, fontWeight: '700' },
  submitButton: { minHeight: 50, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.blue, borderRadius: 13 },
  submitText: { color: colors.white, fontSize: 15, fontWeight: '800' },
  disabled: { opacity: 0.58 },
  pressed: { opacity: 0.78 },
  resultStack: { gap: 14 },
  followupCard: { padding: 16, gap: 11, backgroundColor: colors.amberSoft, borderColor: colors.amberBorder },
  followupTitle: { color: colors.amber, fontSize: 17, fontWeight: '800', lineHeight: 23 },
  followupReason: { color: colors.ink, fontSize: 13, lineHeight: 20 },
  followupHint: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  followupActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  followupButton: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 13, borderRadius: 11, backgroundColor: colors.blue },
  followupButtonSecondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  followupButtonText: { color: colors.white, fontSize: 12, fontWeight: '700' },
  followupButtonSecondaryText: { color: colors.blueDark, fontSize: 12, fontWeight: '700' },
  resultCard: { gap: 11, borderRadius: 18 },
  resultEyebrow: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  productName: { color: colors.ink, fontSize: 19, fontWeight: '800', marginTop: 2, marginBottom: 8 },
  verdictRow: { flexDirection: 'row', gap: 9 },
  verdictCard: { flex: 1, minHeight: 126, borderRadius: 14, padding: 11, borderWidth: 1 },
  verdictAllowed: { backgroundColor: colors.successSoft, borderColor: colors.successBorder },
  verdictConditional: { backgroundColor: colors.amberSoft, borderColor: colors.amberBorder },
  verdictDanger: { backgroundColor: colors.coralSoft, borderColor: colors.coralBorder },
  verdictUnknown: { backgroundColor: colors.surfaceSoft, borderColor: colors.border },
  verdictHeader: { minHeight: 31, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 5 },
  verdictLabel: { flex: 1, color: colors.ink, fontSize: 11, fontWeight: '800' },
  verdictBadge: { minHeight: 27, justifyContent: 'center', paddingHorizontal: 8, borderRadius: 999 },
  verdictBadgeAllowed: { backgroundColor: colors.successSoft },
  verdictBadgeConditional: { backgroundColor: colors.amberSoft },
  verdictBadgeDanger: { backgroundColor: colors.coralSoft },
  verdictBadgeUnknown: { backgroundColor: colors.surfaceSoft },
  verdictValue: { fontSize: 11, fontWeight: '900' },
  verdictReason: { color: colors.ink, fontSize: 11, lineHeight: 17, marginTop: 6 },
  passSummary: { gap: 7, padding: 11, borderRadius: 12, backgroundColor: colors.surfaceSoft },
  passSummaryHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  passSummaryTitle: { color: colors.ink, fontSize: 11, fontWeight: '800' },
  passSummaryCount: { color: colors.blueDark, fontSize: 11, fontWeight: '900', fontVariant: ['tabular-nums'] },
  passTrack: { flexDirection: 'row', gap: 5 },
  passSegment: { flex: 1, height: 7, borderRadius: 4 },
  passSummaryHint: { color: colors.muted, fontSize: 10, lineHeight: 15 },
  keyLimitSection: { gap: 7 },
  keyLimitHeading: { color: colors.ink, fontSize: 11, fontWeight: '800' },
  keyLimitRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  keyLimitChip: { minHeight: 31, justifyContent: 'center', paddingHorizontal: 9, borderWidth: 1, borderColor: colors.amberBorder, borderRadius: 999, backgroundColor: colors.amberSoft },
  keyLimitText: { color: colors.amber, fontSize: 10, fontWeight: '800' },
  detailsDisclosure: { padding: 0, overflow: 'hidden', borderRadius: 16 },
  detailsToggle: { minHeight: 65, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  detailsToggleCopy: { flex: 1, gap: 3 },
  detailsToggleTitle: { color: colors.blueDark, fontSize: 13, fontWeight: '800' },
  detailsToggleHint: { color: colors.muted, fontSize: 10 },
  detailsToggleMark: { color: colors.blueDark, fontSize: 18, fontWeight: '700' },
  detailsContent: { gap: 12, padding: 14, borderTopWidth: 1, borderTopColor: colors.border },
  productSourceBlock: { gap: 7, padding: 13, borderWidth: 1, borderColor: colors.border, borderRadius: 14, backgroundColor: colors.surface },
  specsCard: { padding: 14, gap: 10 },
  specsTitle: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  specsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  specItem: { width: '48%', padding: 9, borderRadius: 11, backgroundColor: colors.surfaceSoft },
  specLabel: { color: colors.muted, fontSize: 10, fontWeight: '600' },
  specValue: { color: colors.ink, fontSize: 12, fontWeight: '700', marginTop: 4 },
  specsFootnote: { color: colors.muted, fontSize: 10, lineHeight: 15 },
  readEvidence: { padding: 14, gap: 7 },
  readEvidenceText: { color: colors.ink, fontSize: 13, lineHeight: 20 },
  evidenceStack: { gap: 8 },
  evidenceCard: { padding: 13, borderRadius: 14, flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
  evidenceNumber: { color: colors.blue, fontSize: 12, fontWeight: '800', paddingTop: 2 },
  evidenceText: { flex: 1, gap: 5 },
  evidenceTitle: { color: colors.ink, fontSize: 13, fontWeight: '700' },
  evidenceSummary: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  evidenceLink: { color: colors.blue, fontSize: 11, fontWeight: '700', marginTop: 2 },
});
