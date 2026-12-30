import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme';

type WorldHeritageBackdropProps = {
  featured?: boolean;
};

function EiffelTower() {
  return (
    <View style={styles.eiffel}>
      <View style={styles.eiffelPeak} />
      <View style={styles.eiffelLegLeft} />
      <View style={styles.eiffelLegRight} />
      <View style={styles.eiffelTowerStem} />
      <View style={styles.eiffelPlatformTop} />
      <View style={styles.eiffelPlatformBottom} />
      <View style={styles.eiffelBase} />
    </View>
  );
}

function Pyramid() {
  return (
    <View style={styles.pyramid}>
      <View style={styles.pyramidBack} />
      <View style={styles.pyramidFront} />
      <View style={styles.pyramidSeam} />
    </View>
  );
}

function TajMahal() {
  return (
    <View style={styles.taj}>
      <View style={[styles.tajMinaret, styles.tajMinaretLeft]} />
      <View style={[styles.tajMinaret, styles.tajMinaretRight]} />
      <View style={styles.tajDome} />
      <View style={styles.tajFinial} />
      <View style={styles.tajBody}>
        <View style={styles.tajArch} />
        <View style={styles.tajWindowLeft} />
        <View style={styles.tajWindowRight} />
      </View>
      <View style={styles.tajBase} />
    </View>
  );
}

function Colosseum() {
  return (
    <View style={styles.colosseum}>
      <View style={styles.colosseumRoof} />
      <View style={styles.colosseumBody}>
        <View style={styles.colosseumRow}>
          <View style={styles.colosseumArch} />
          <View style={styles.colosseumArch} />
          <View style={styles.colosseumArch} />
          <View style={styles.colosseumArch} />
        </View>
        <View style={styles.colosseumRow}>
          <View style={styles.colosseumArch} />
          <View style={styles.colosseumArch} />
          <View style={styles.colosseumArch} />
          <View style={styles.colosseumArch} />
        </View>
      </View>
      <View style={styles.colosseumGround} />
    </View>
  );
}

function Pagoda() {
  return (
    <View style={styles.pagoda}>
      <View style={styles.pagodaFinial} />
      <View style={[styles.pagodaRoof, styles.pagodaRoofTop]} />
      <View style={[styles.pagodaFloor, styles.pagodaFloorTop]} />
      <View style={[styles.pagodaRoof, styles.pagodaRoofMiddle]} />
      <View style={[styles.pagodaFloor, styles.pagodaFloorMiddle]} />
      <View style={[styles.pagodaRoof, styles.pagodaRoofBottom]} />
      <View style={[styles.pagodaFloor, styles.pagodaFloorBottom]} />
      <View style={styles.pagodaBase} />
    </View>
  );
}

function GreatWall() {
  return (
    <View style={styles.greatWall}>
      <View style={[styles.wallSegment, styles.wallSegmentLeft]} />
      <View style={[styles.wallSegment, styles.wallSegmentMiddle]} />
      <View style={[styles.wallSegment, styles.wallSegmentRight]} />
      <View style={[styles.wallTower, styles.wallTowerLeft]} />
      <View style={[styles.wallTower, styles.wallTowerRight]} />
    </View>
  );
}

export function WorldHeritageBackdrop({ featured = false }: WorldHeritageBackdropProps) {
  return (
    <View
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.canvas}
    >
      <View style={[styles.skyWash, featured && styles.skyWashFeatured]} />
      <View style={[styles.postcard, styles.postcardEurope, featured && styles.postcardFeatured]}>
        <EiffelTower />
      </View>
      <View style={[styles.postcard, styles.postcardEgypt, featured && styles.postcardFeatured]}>
        <Pyramid />
      </View>
      <View style={[styles.postcard, styles.postcardIndia, featured && styles.postcardFeatured]}>
        <TajMahal />
      </View>
      <View style={[styles.postcard, styles.postcardRome, featured && styles.postcardFeatured]}>
        <Colosseum />
      </View>
      <View style={[styles.postcard, styles.postcardEastAsia, featured && styles.postcardFeatured]}>
        <Pagoda />
      </View>
      <View style={[styles.postcard, styles.postcardChina, featured && styles.postcardFeatured]}>
        <GreatWall />
      </View>
      <View style={[styles.orbit, styles.orbitOne]} />
      <View style={[styles.orbit, styles.orbitTwo]} />
      <View style={[styles.sparkle, styles.sparkleOne]} />
      <View style={[styles.sparkle, styles.sparkleTwo]} />
      <View style={[styles.sparkle, styles.sparkleThree]} />
    </View>
  );
}

const line = colors.blueDark;
const styles = StyleSheet.create({
  canvas: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  skyWash: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(224, 239, 248, 0.17)' },
  skyWashFeatured: { backgroundColor: 'rgba(222, 239, 249, 0.26)' },
  postcard: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    opacity: 0.33,
  },
  postcardFeatured: { opacity: 0.56 },
  postcardEurope: { top: '6%', right: '-6%', width: 150, height: 184, transform: [{ rotate: '7deg' }] },
  postcardEgypt: { top: '30%', left: '-8%', width: 158, height: 158, transform: [{ rotate: '-8deg' }] },
  postcardIndia: { top: '41%', right: '-9%', width: 174, height: 170, transform: [{ rotate: '5deg' }] },
  postcardRome: { bottom: '10%', right: '27%', width: 146, height: 132, transform: [{ rotate: '-4deg' }] },
  postcardEastAsia: { bottom: '4%', left: '4%', width: 152, height: 172, transform: [{ rotate: '5deg' }] },
  postcardChina: { top: '8%', left: '23%', width: 150, height: 128, transform: [{ rotate: '-4deg' }] },
  orbit: { position: 'absolute', borderWidth: 1, borderColor: 'rgba(25, 118, 184, 0.09)', borderRadius: 999 },
  orbitOne: { width: 250, height: 250, top: '26%', right: '-24%' },
  orbitTwo: { width: 190, height: 190, bottom: '17%', left: '-27%' },
  sparkle: { position: 'absolute', width: 7, height: 7, borderRadius: 5, backgroundColor: 'rgba(244, 198, 109, 0.45)' },
  sparkleOne: { top: '20%', right: '33%' },
  sparkleTwo: { top: '56%', left: '53%', width: 5, height: 5 },
  sparkleThree: { bottom: '18%', right: '17%', width: 9, height: 9 },

  eiffel: { width: 88, height: 127, alignItems: 'center', justifyContent: 'flex-end' },
  eiffelPeak: { position: 'absolute', top: 0, width: 4, height: 31, borderRadius: 3, backgroundColor: line },
  eiffelLegLeft: { position: 'absolute', left: 20, top: 32, width: 4, height: 82, borderRadius: 3, backgroundColor: '#D59B76', transform: [{ rotate: '15deg' }] },
  eiffelLegRight: { position: 'absolute', right: 20, top: 32, width: 4, height: 82, borderRadius: 3, backgroundColor: '#D59B76', transform: [{ rotate: '-15deg' }] },
  eiffelTowerStem: { position: 'absolute', top: 25, width: 5, height: 58, borderRadius: 3, backgroundColor: line },
  eiffelPlatformTop: { position: 'absolute', top: 48, width: 36, height: 5, borderRadius: 4, backgroundColor: '#D59B76' },
  eiffelPlatformBottom: { position: 'absolute', top: 82, width: 57, height: 6, borderRadius: 4, backgroundColor: '#D59B76' },
  eiffelBase: { width: 69, height: 5, borderRadius: 4, backgroundColor: line },

  pyramid: { width: 116, height: 82, alignItems: 'center', justifyContent: 'flex-end' },
  pyramidBack: { position: 'absolute', left: 1, bottom: 0, width: 0, height: 0, borderLeftWidth: 58, borderRightWidth: 58, borderBottomWidth: 80, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: '#E7C98B' },
  pyramidFront: { position: 'absolute', left: 58, bottom: 0, width: 0, height: 0, borderLeftWidth: 0, borderRightWidth: 57, borderBottomWidth: 80, borderRightColor: 'transparent', borderBottomColor: '#DDB66F' },
  pyramidSeam: { position: 'absolute', bottom: 0, left: 57, width: 2, height: 77, backgroundColor: 'rgba(140, 100, 26, 0.45)', transform: [{ rotate: '-35deg' }] },

  taj: { width: 140, height: 116, alignItems: 'center', justifyContent: 'flex-end' },
  tajMinaret: { position: 'absolute', bottom: 17, width: 9, height: 79, borderWidth: 1.5, borderColor: line, borderTopLeftRadius: 7, borderTopRightRadius: 7, backgroundColor: '#D6EBE7' },
  tajMinaretLeft: { left: 7 },
  tajMinaretRight: { right: 7 },
  tajDome: { position: 'absolute', top: 17, width: 52, height: 49, borderWidth: 1.5, borderColor: line, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderBottomLeftRadius: 10, borderBottomRightRadius: 10, backgroundColor: '#D5E9F4' },
  tajFinial: { position: 'absolute', top: 8, width: 3, height: 15, borderRadius: 2, backgroundColor: '#D59B76' },
  tajBody: { width: 92, height: 51, alignItems: 'center', justifyContent: 'flex-end', borderWidth: 1.5, borderColor: line, borderTopLeftRadius: 8, borderTopRightRadius: 8, backgroundColor: '#F8F4E8' },
  tajArch: { width: 24, height: 33, borderWidth: 1.5, borderBottomWidth: 0, borderColor: '#D59B76', borderTopLeftRadius: 14, borderTopRightRadius: 14, backgroundColor: 'rgba(255, 255, 255, 0.28)' },
  tajWindowLeft: { position: 'absolute', left: 16, bottom: 19, width: 11, height: 16, borderWidth: 1, borderColor: line, borderTopLeftRadius: 7, borderTopRightRadius: 7 },
  tajWindowRight: { position: 'absolute', right: 16, bottom: 19, width: 11, height: 16, borderWidth: 1, borderColor: line, borderTopLeftRadius: 7, borderTopRightRadius: 7 },
  tajBase: { width: 126, height: 10, borderWidth: 1.5, borderColor: line, borderRadius: 3, backgroundColor: '#D6EBE7' },

  colosseum: { width: 122, height: 84, alignItems: 'center', justifyContent: 'flex-end' },
  colosseumRoof: { position: 'absolute', top: 15, width: 116, height: 15, borderWidth: 1.5, borderColor: line, borderTopLeftRadius: 55, borderTopRightRadius: 55, backgroundColor: '#EBCFA6' },
  colosseumBody: { width: 110, height: 52, justifyContent: 'space-evenly', paddingHorizontal: 7, borderWidth: 1.5, borderColor: line, borderTopWidth: 0, borderBottomLeftRadius: 8, borderBottomRightRadius: 8, backgroundColor: '#F4E4C8' },
  colosseumRow: { flexDirection: 'row', justifyContent: 'space-around' },
  colosseumArch: { width: 13, height: 17, borderWidth: 1, borderColor: '#B68762', borderTopLeftRadius: 8, borderTopRightRadius: 8, backgroundColor: 'rgba(255, 255, 255, 0.42)' },
  colosseumGround: { width: 126, height: 5, borderRadius: 4, backgroundColor: line },

  pagoda: { width: 112, height: 134, alignItems: 'center', justifyContent: 'flex-end' },
  pagodaFinial: { position: 'absolute', top: 1, width: 4, height: 15, borderRadius: 3, backgroundColor: '#D59B76' },
  pagodaRoof: { position: 'absolute', height: 10, borderWidth: 1.5, borderColor: line, borderTopLeftRadius: 20, borderTopRightRadius: 20, borderBottomLeftRadius: 7, borderBottomRightRadius: 7, backgroundColor: '#D88669' },
  pagodaRoofTop: { top: 14, width: 51 },
  pagodaRoofMiddle: { top: 51, width: 78 },
  pagodaRoofBottom: { top: 89, width: 105 },
  pagodaFloor: { position: 'absolute', borderWidth: 1.5, borderColor: line, backgroundColor: '#F7EAD3' },
  pagodaFloorTop: { top: 23, width: 32, height: 30 },
  pagodaFloorMiddle: { top: 60, width: 52, height: 30 },
  pagodaFloorBottom: { top: 98, width: 71, height: 28 },
  pagodaBase: { position: 'absolute', bottom: 0, width: 112, height: 5, borderRadius: 4, backgroundColor: line },

  greatWall: { width: 126, height: 77 },
  wallSegment: { position: 'absolute', height: 6, borderRadius: 4, backgroundColor: '#D59B76', transform: [{ rotate: '-8deg' }] },
  wallSegmentLeft: { bottom: 16, left: 0, width: 45 },
  wallSegmentMiddle: { bottom: 23, left: 38, width: 48, transform: [{ rotate: '8deg' }] },
  wallSegmentRight: { bottom: 15, right: 0, width: 47, transform: [{ rotate: '-8deg' }] },
  wallTower: { position: 'absolute', width: 19, height: 31, borderWidth: 1.5, borderColor: line, backgroundColor: '#EAD5B6' },
  wallTowerLeft: { left: 19, bottom: 22 },
  wallTowerRight: { right: 18, bottom: 20 },
});
