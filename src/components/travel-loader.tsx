import { StyleSheet, Text, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { colors } from '@/theme';

const dotPulse = {
  from: { opacity: 0.3, transform: [{ translateY: 0 }] },
  to: { opacity: 1, transform: [{ translateY: -3 }] },
};

function SuitcaseIllustration({ secondary = false, large = false }: { secondary?: boolean; large?: boolean }) {
  return (
    <View style={[styles.suitcase, large && styles.suitcaseLarge]}>
      <View style={[styles.suitcaseHandle, secondary && styles.suitcaseHandleSecondary]} />
      <View style={[styles.suitcaseBody, large && styles.suitcaseBodyLarge, secondary ? styles.suitcaseBodyPink : styles.suitcaseBodyBlue]}>
        <View style={[styles.suitcaseRidge, styles.suitcaseRidgeLeft]} />
        <View style={[styles.suitcaseRidge, styles.suitcaseRidgeRight]} />
        <View style={[styles.suitcaseSticker, secondary && styles.suitcaseStickerBlue]} />
      </View>
      <View style={styles.suitcaseWheels}>
        <View style={styles.suitcaseWheel} />
        <View style={styles.suitcaseWheel} />
      </View>
    </View>
  );
}

function BackpackIllustration() {
  return (
    <View style={styles.backpack}>
      <View style={styles.backpackHandle} />
      <View style={styles.backpackBody}>
        <View style={styles.backpackPocket}>
          <View style={styles.backpackPocketFlap} />
          <View style={styles.backpackTag} />
        </View>
      </View>
      <View style={styles.backpackStrapLeft} />
      <View style={styles.backpackStrapRight} />
    </View>
  );
}

export function TravelLoader({
  title = '여행 짐을 살펴보고 있어요',
  description = '잠시만 기다려 주세요.',
  compact = false,
}: {
  title?: string;
  description?: string;
  compact?: boolean;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <View style={[styles.panel, compact && styles.panelCompact]}>
      <View style={styles.luggageRow}>
        <SuitcaseIllustration secondary />
        <BackpackIllustration />
        <SuitcaseIllustration large />
      </View>
      <View style={styles.messageRow}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.dots}>
          {[0, 140, 280].map((delay) => (
            <Animated.View
              key={delay}
              style={[
                styles.dot,
                !reduceMotion && {
                  animationName: dotPulse,
                  animationDuration: '560ms',
                  animationDelay: `${delay}ms`,
                  animationIterationCount: 'infinite',
                  animationDirection: 'alternate',
                  animationTimingFunction: 'ease-in-out',
                },
              ]}
            />
          ))}
        </View>
      </View>
      {description ? <Text style={styles.description}>{description}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    width: '100%',
    maxWidth: 380,
    alignSelf: 'center',
    minHeight: 170,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingHorizontal: 20,
    paddingVertical: 17,
    borderWidth: 1,
    borderColor: colors.blueBorder,
    borderRadius: 20,
    backgroundColor: colors.blueSoft,
  },
  panelCompact: { minHeight: 148, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 16 },
  luggageRow: { height: 76, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 8 },
  suitcase: { width: 39, height: 62, alignItems: 'center', justifyContent: 'flex-end' },
  suitcaseLarge: { width: 45, height: 71 },
  suitcaseHandle: { width: 17, height: 9, marginBottom: -1, borderTopWidth: 3, borderLeftWidth: 3, borderRightWidth: 3, borderColor: colors.blueDark, borderTopLeftRadius: 5, borderTopRightRadius: 5 },
  suitcaseHandleSecondary: { borderColor: colors.coral },
  suitcaseBody: { width: 36, height: 46, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderRadius: 9 },
  suitcaseBodyLarge: { width: 42, height: 53, borderRadius: 10 },
  suitcaseBodyBlue: { backgroundColor: colors.blueLight, borderColor: colors.blueDark },
  suitcaseBodyPink: { backgroundColor: colors.luggagePink, borderColor: colors.coral },
  suitcaseRidge: { position: 'absolute', top: 4, bottom: 4, width: 2, borderRadius: 2, backgroundColor: colors.blueOnTint },
  suitcaseRidgeLeft: { left: 9 },
  suitcaseRidgeRight: { right: 9 },
  suitcaseSticker: { width: 10, height: 8, borderWidth: 1, borderColor: colors.blueDark, borderRadius: 3, backgroundColor: colors.sunshine, transform: [{ rotate: '-12deg' }] },
  suitcaseStickerBlue: { borderColor: colors.blueDark, backgroundColor: colors.blueSoft },
  suitcaseWheels: { width: 23, flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
  suitcaseWheel: { width: 6, height: 6, borderRadius: 4, backgroundColor: colors.ink },
  backpack: { width: 45, height: 56, alignItems: 'center', justifyContent: 'flex-end' },
  backpackHandle: { width: 15, height: 10, marginBottom: -2, borderWidth: 2, borderBottomWidth: 0, borderColor: colors.blueDark, borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  backpackBody: { width: 43, height: 44, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 5, borderWidth: 2, borderColor: colors.blueDark, borderRadius: 15, backgroundColor: colors.blueSoft },
  backpackPocket: { width: 27, height: 20, alignItems: 'center', borderWidth: 1.5, borderColor: colors.blueDark, borderRadius: 8, backgroundColor: colors.blueLight },
  backpackPocketFlap: { width: 15, height: 5, marginTop: -1, borderWidth: 1, borderColor: colors.blueDark, borderRadius: 5, backgroundColor: colors.sunshine },
  backpackTag: { width: 3, height: 5, marginTop: 3, borderRadius: 2, backgroundColor: colors.white },
  backpackStrapLeft: { position: 'absolute', left: 3, bottom: 2, width: 5, height: 28, borderRadius: 4, backgroundColor: colors.blueDark, opacity: 0.18 },
  backpackStrapRight: { position: 'absolute', right: 3, bottom: 2, width: 5, height: 28, borderRadius: 4, backgroundColor: colors.blueDark, opacity: 0.18 },
  messageRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  title: { color: colors.blueDark, fontSize: 14, fontWeight: '800', textAlign: 'center' },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: 3 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.blue },
  description: { color: colors.muted, fontSize: 11, lineHeight: 17, textAlign: 'center' },
});
