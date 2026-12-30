import { useMemo, useState } from 'react';
import { Image, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import type { Airline } from '@/lib/types';
import { colors } from '@/theme';
import airBusanLogo from '../../assets/airlines/BX.png';
import airSeoulLogo from '../../assets/airlines/RS.png';
import eastarJetLogo from '../../assets/airlines/ZE.png';
import jejuAirLogo from '../../assets/airlines/7C.png';
import jinAirLogo from '../../assets/airlines/LJ.png';
import koreanAirLogo from '../../assets/airlines/KE.png';
import twayAirLogo from '../../assets/airlines/TW.png';

const bundledLogos: Record<string, ImageSourcePropType> = {
  KE: koreanAirLogo,
  '7C': jejuAirLogo,
  LJ: jinAirLogo,
  TW: twayAirLogo,
  BX: airBusanLogo,
  RS: airSeoulLogo,
  ZE: eastarJetLogo,
};

function AirlineLogo({ airline, size = 38 }: { airline: Airline; size?: number }) {
  const [failed, setFailed] = useState(false);
  const source = bundledLogos[airline.code] ?? {
    uri: `https://www.gstatic.com/flights/airline_logos/70px/${encodeURIComponent(airline.code)}.png`,
  };

  return (
    <View style={[styles.logoFrame, { width: size + 10, height: size + 10 }]}>
      {failed ? (
        <Text style={[styles.logoFallback, { fontSize: Math.max(10, size / 3.2) }]}>{airline.code}</Text>
      ) : (
        <Image
          accessible={false}
          source={source}
          resizeMode="contain"
          onError={() => setFailed(true)}
          style={{ width: size, height: size }}
        />
      )}
    </View>
  );
}

export function AirlinePicker({
  airlines,
  selected,
  onSelect,
  label = '이용 항공사',
}: {
  airlines: Airline[];
  selected: Airline | null;
  onSelect: (airline: Airline | null) => void;
  label?: string;
}) {
  const [searchText, setSearchText] = useState<string | null>(null);
  const visibleSearchText = searchText ?? (selected ? `${selected.name_ko} · ${selected.code}` : '');
  const normalizedQuery = visibleSearchText.trim().toLocaleLowerCase('ko-KR');
  const matches = useMemo(() => {
    if (!normalizedQuery) return airlines;
    return airlines.filter((airline) =>
      [airline.name_ko, airline.name_en, airline.code]
        .some((value) => value.toLocaleLowerCase('ko-KR').includes(normalizedQuery)),
    );
  }, [airlines, normalizedQuery]);
  const showAllChoices = Boolean(selected) || !normalizedQuery;
  const showMatches = !selected && Boolean(normalizedQuery);

  const choose = (airline: Airline) => {
    setSearchText(`${airline.name_ko} · ${airline.code}`);
    Keyboard.dismiss();
    onSelect(airline);
  };

  return (
    <View style={styles.selector}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={`${label} 이름 또는 코드`}
        value={visibleSearchText}
        onChangeText={(value) => {
          setSearchText(value);
          onSelect(null);
        }}
        placeholder="항공사 이름 또는 코드 입력"
        placeholderTextColor={colors.mutedHint}
        autoCorrect={false}
        returnKeyType="search"
        style={styles.input}
      />

      {showAllChoices ? (
        <View style={styles.airlineGrid}>
          {airlines.map((airline) => (
            <Pressable
              key={airline.code}
              accessibilityRole="button"
              accessibilityLabel={`${airline.name_ko} 선택`}
              accessibilityState={{ selected: selected?.id === airline.id }}
              onPress={() => choose(airline)}
              style={({ pressed }) => [
                styles.airlineOption,
                selected?.id === airline.id && styles.airlineOptionSelected,
                pressed && styles.airlineOptionPressed,
              ]}
            >
              {selected?.id === airline.id ? <Text style={styles.selectionMark}>✓</Text> : null}
              <AirlineLogo airline={airline} />
              <Text numberOfLines={1} style={[styles.airlineName, selected?.id === airline.id && styles.airlineNameSelected]}>
                {airline.name_ko}
              </Text>
              <Text style={styles.airlineCode}>{airline.code}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {showMatches ? (
        <View style={styles.matches}>
          {matches.length ? matches.slice(0, 12).map((airline, index) => (
            <Pressable
              key={airline.code}
              accessibilityRole="button"
              accessibilityLabel={`${airline.name_ko} 선택`}
              onPress={() => choose(airline)}
              style={({ pressed }) => [
                styles.match,
                index < matches.length - 1 && styles.matchBorder,
                pressed && styles.matchPressed,
              ]}
            >
              <AirlineLogo airline={airline} size={34} />
              <View style={styles.matchCopy}>
                <Text style={styles.matchName}>{airline.name_ko}</Text>
                <Text style={styles.matchEnglish}>{airline.name_en}</Text>
              </View>
              <Text style={styles.matchCode}>{airline.code}</Text>
            </Pressable>
          )) : (
            <Text style={styles.unsupported}>
              등록된 항공사가 아닙니다. 이 앱에 규정 자료가 없어 판정할 수 있으니 항공사 이름을 확인하거나 공식 안내를 이용해 주세요.
            </Text>
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  selector: {
    padding: 15,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    gap: 12,
  },
  label: { fontSize: 12, color: colors.muted, fontWeight: '700' },
  input: {
    minHeight: 48,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    backgroundColor: colors.white,
    color: colors.ink,
    fontSize: 14,
  },
  airlineGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  airlineOption: {
    width: '31%',
    minWidth: 82,
    minHeight: 94,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 5,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 15,
    backgroundColor: colors.surface,
  },
  airlineOptionSelected: { borderColor: colors.blue, backgroundColor: colors.blueSoft },
  airlineOptionPressed: { opacity: 0.78, transform: [{ scale: 0.985 }] },
  logoFrame: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.white,
  },
  logoFallback: { color: colors.blueDark, fontWeight: '900', letterSpacing: -0.5 },
  selectionMark: { position: 'absolute', top: 4, right: 7, color: colors.blueDark, fontSize: 11, fontWeight: '900' },
  airlineName: { maxWidth: '100%', color: colors.ink, fontSize: 10, fontWeight: '700' },
  airlineNameSelected: { color: colors.blueDark, fontWeight: '900' },
  airlineCode: { color: colors.muted, fontSize: 9, fontWeight: '600', letterSpacing: 0.4 },
  matches: { overflow: 'hidden', borderWidth: 1, borderColor: colors.border, borderRadius: 14 },
  match: {
    minHeight: 62,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: colors.white,
  },
  matchBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  matchPressed: { backgroundColor: colors.surfaceSoft },
  matchCopy: { flex: 1, gap: 2 },
  matchName: { color: colors.ink, fontSize: 13, fontWeight: '700' },
  matchEnglish: { color: colors.muted, fontSize: 10 },
  matchCode: { color: colors.blueDark, fontSize: 11, fontWeight: '800' },
  unsupported: { padding: 12, color: colors.amber, fontSize: 12, lineHeight: 18 },
});
