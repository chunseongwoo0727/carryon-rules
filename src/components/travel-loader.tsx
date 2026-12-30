import { StyleSheet, Text, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { colors } from '@/theme';

const dotPulse = {
  from: { opacity: 0.3, transform: [{ translateY: 0 }] },
  to: { opacity: 1, transform: [{ translateY: -3 }] },
};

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
        <Text style={styles.luggageSmall}>🧳</Text>
        <Text style={styles.backpack}>🎒</Text>
        <Text style={styles.luggageSmall}>🧳</Text>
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
  luggageRow: { height: 61, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 7 },
  luggageSmall: { fontSize: 35, lineHeight: 45 },
  backpack: { fontSize: 45, lineHeight: 58 },
  messageRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  title: { color: colors.blueDark, fontSize: 14, fontWeight: '800', textAlign: 'center' },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: 3 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.blue },
  description: { color: colors.muted, fontSize: 11, lineHeight: 17, textAlign: 'center' },
});
