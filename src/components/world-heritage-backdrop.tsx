import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

type WorldHeritageBackdropProps = { featured?: boolean };

const ink = '#31556A';
const inkSoft = '#527386';
const marble = '#FFFDF5';
const gold = '#E0B86D';

function EiffelTower({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${scale})`}>
      <Path d="M91 307 Q107 270 117 225 L126 118 L130 53 L139 53 L143 118 L152 225 Q163 270 180 307 Z" fill="#F3C99C" stroke={ink} strokeWidth={4} strokeLinejoin="round" />
      <Path d="M122 228 H150 M115 258 H158 M104 286 H169 M124 184 H147 M126 144 H144 M128 108 H142" stroke={ink} strokeWidth={4} strokeLinecap="round" />
      <Path d="M115 258 L158 228 M158 258 L115 228 M105 286 L169 258 M169 286 L105 258 M122 228 L151 184 M151 228 L122 184 M126 184 L146 144 M146 184 L126 144" stroke={inkSoft} strokeWidth={2.6} />
      <Path d="M126 53 L130 31 L134 8 L139 31 L143 53" fill="#DFA982" stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
      <Rect x={114} y={305} width={43} height={10} rx={3} fill="#DDAA7E" stroke={ink} strokeWidth={3} />
      <Path d="M83 319 H188 M99 305 Q135 285 171 305" stroke={ink} strokeWidth={3.5} strokeLinecap="round" />
      <Circle cx={135} cy={42} r={5} fill={gold} stroke={ink} strokeWidth={2} />
    </G>
  );
}

function HimejiCastle({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${scale})`}>
      <Path d="M18 245 L55 224 L278 224 L315 245 L302 258 H31 Z" fill="#A9B4AF" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M55 224 V184 H274 V224 M78 184 V137 H250 V184 M105 137 V89 H223 V137 M126 89 V54 H202 V89" fill={marble} stroke={ink} strokeWidth={3} />
      <Path d="M31 185 Q86 151 166 172 Q247 151 298 185 L283 196 H46 Z" fill="#7191A0" stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
      <Path d="M66 139 Q113 108 166 126 Q220 108 265 139 L251 149 H80 Z" fill="#6A8B9A" stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
      <Path d="M96 91 Q132 64 166 78 Q199 64 235 91 L219 101 H112 Z" fill="#6A8B9A" stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
      <Path d="M119 55 Q143 37 165 46 Q187 37 210 55 L198 63 H131 Z" fill="#6A8B9A" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M45 184 H283 M80 138 H252 M111 91 H220 M132 55 H198" stroke="#F3F1E8" strokeWidth={2} />
      <Rect x={104} y={195} width={15} height={20} rx={7} fill="#A8C1C5" stroke={ink} strokeWidth={2} />
      <Rect x={151} y={191} width={31} height={33} rx={15} fill="#A8C1C5" stroke={ink} strokeWidth={2.5} />
      <Rect x={212} y={195} width={15} height={20} rx={7} fill="#A8C1C5" stroke={ink} strokeWidth={2} />
      <Rect x={123} y={149} width={12} height={18} rx={6} fill="#A8C1C5" stroke={ink} strokeWidth={2} />
      <Rect x={194} y={149} width={12} height={18} rx={6} fill="#A8C1C5" stroke={ink} strokeWidth={2} />
      <Rect x={144} y={103} width={12} height={17} rx={6} fill="#A8C1C5" stroke={ink} strokeWidth={2} />
      <Rect x={178} y={103} width={12} height={17} rx={6} fill="#A8C1C5" stroke={ink} strokeWidth={2} />
      <Path d="M159 38 L166 24 L173 38 M37 258 H296" fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" />
      <Path d="M50 239 H282 M69 229 H264" stroke="#748E94" strokeWidth={2} />
    </G>
  );
}

function WallTower({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${scale})`}>
      <Path d="M0 26 L7 18 H40 L47 26 V67 H0 Z" fill="#E6C99A" stroke="#856B50" strokeWidth={3} strokeLinejoin="round" />
      <Path d="M-5 20 L5 13 L7 5 H13 V12 H20 V5 H27 V12 H35 V5 H41 V14 L53 20 L47 25 H0 Z" fill="#D4AE79" stroke="#856B50" strokeWidth={3} strokeLinejoin="round" />
      <Path d="M16 67 V48 Q23 37 31 48 V67" fill="#A5B9B6" stroke="#856B50" strokeWidth={2.5} />
      <Line x1={1} y1={34} x2={46} y2={34} stroke="#F7E5C7" strokeWidth={2} />
    </G>
  );
}

function GreatWall({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${scale})`}>
      <Path d="M0 183 Q102 126 201 150 Q316 176 432 94 Q512 38 640 55 V225 H0 Z" fill="#C5D5C1" />
      <Path d="M0 201 Q109 145 208 170 Q329 198 435 112 Q514 68 640 77 V225 H0 Z" fill="#A5C3A9" />
      <Path d="M0 171 Q91 131 183 151 Q301 180 418 101 Q508 43 640 62" fill="none" stroke="#8D7557" strokeWidth={22} strokeLinecap="round" />
      <Path d="M0 164 Q91 124 183 144 Q301 173 418 94 Q508 36 640 55" fill="none" stroke="#E2C591" strokeWidth={15} strokeLinecap="round" />
      <Path d="M12 159 L12 151 M28 151 L28 143 M45 145 L45 137 M63 139 L63 132 M81 136 L81 129 M100 135 L100 128 M119 137 L119 130 M138 140 L138 133 M157 144 L157 137 M176 146 L176 139 M197 148 L197 141 M219 149 L219 142 M242 146 L242 139 M264 139 L264 132 M286 129 L286 122 M308 119 L308 112 M330 108 L330 101 M352 99 L352 92 M374 89 L374 82 M396 82 L396 75 M419 77 L419 70 M444 68 L444 61 M467 59 L467 52 M490 53 L490 46 M513 51 L513 44 M536 52 L536 45 M559 55 L559 48 M582 58 L582 51 M605 60 L605 53" stroke="#856B50" strokeWidth={3} strokeLinecap="round" />
      <WallTower x={78} y={111} scale={0.9} />
      <WallTower x={316} y={100} scale={0.85} />
      <WallTower x={526} y={40} scale={0.92} />
      <Path d="M34 214 Q132 188 211 203 M339 194 Q410 159 473 172 M532 150 Q585 133 633 145" fill="none" stroke="#789B7C" strokeWidth={5} strokeLinecap="round" />
    </G>
  );
}

function MachuPicchu({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${scale})`}>
      <Path d="M0 274 L68 145 L133 203 L224 40 L317 183 L384 103 L474 274 Z" fill="#A6C4B2" stroke="#6F978E" strokeWidth={3} strokeLinejoin="round" />
      <Path d="M80 275 L222 42 L349 275 Z" fill="#BCD1BB" stroke="#789B91" strokeWidth={3} strokeLinejoin="round" />
      <Path d="M0 245 Q95 224 167 233 Q270 247 474 207 V299 H0 Z" fill="#8FAE8D" stroke="#648775" strokeWidth={3} />
      <Path d="M10 249 Q116 240 196 255 M13 264 Q120 256 210 271 M23 280 Q128 272 219 286 M232 242 Q340 232 465 217 M245 259 Q356 248 468 234 M259 276 Q364 265 470 252" fill="none" stroke="#668A76" strokeWidth={4} strokeLinecap="round" />
      <Path d="M191 229 V173 L224 153 L259 173 V225 M259 225 V186 L286 166 L314 182 V219 M113 234 V194 L143 174 L173 195 V232" fill="#EEE5CF" stroke="#526F6B" strokeWidth={3} strokeLinejoin="round" />
      <Path d="M181 176 L224 145 L267 176 M250 188 L286 157 L322 188 M103 197 L143 166 L182 198" fill="#78998D" stroke="#526F6B" strokeWidth={3} strokeLinejoin="round" />
      <Path d="M211 229 V198 Q225 181 239 198 V229 M278 218 V194 Q287 182 296 194 V218 M132 230 V207 Q143 194 154 207 V230" fill="#9DB7AA" stroke="#526F6B" strokeWidth={2.5} />
      <Path d="M19 225 Q46 210 72 220 M356 209 Q389 190 423 201" fill="none" stroke="#4D887B" strokeWidth={5} strokeLinecap="round" />
    </G>
  );
}

function Colosseum({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  const archXs = [39, 83, 127, 171, 215, 259];
  return (
    <G transform={`translate(${x} ${y}) scale(${scale})`}>
      <Path d="M10 199 V104 Q25 32 170 25 Q315 32 330 104 V199 Z" fill="#E5BD88" stroke="#936C4E" strokeWidth={4} strokeLinejoin="round" />
      <Path d="M12 103 Q56 77 170 75 Q284 77 328 103" fill="none" stroke="#A67C59" strokeWidth={8} />
      <Path d="M12 148 Q71 126 170 126 Q269 126 328 148" fill="none" stroke="#A67C59" strokeWidth={8} />
      <Path d="M12 198 Q80 180 170 181 Q260 180 328 198" fill="none" stroke="#A67C59" strokeWidth={8} />
      {archXs.map((archX) => (
        <Path key={`upper-${archX}`} d={`M${archX} 101 V78 A12 17 0 0 1 ${archX + 24} 78 V101`} fill="#F3E1BF" stroke="#9A7250" strokeWidth={3} />
      ))}
      {archXs.map((archX) => (
        <Path key={`lower-${archX}`} d={`M${archX - 5} 151 V122 A13 20 0 0 1 ${archX + 21} 122 V151`} fill="#F4E5C9" stroke="#9A7250" strokeWidth={3} />
      ))}
      {archXs.slice(0, 5).map((archX) => (
        <Path key={`ground-${archX}`} d={`M${archX + 3} 198 V164 A14 23 0 0 1 ${archX + 31} 164 V198`} fill="#F4E5C9" stroke="#9A7250" strokeWidth={3} />
      ))}
      <Path d="M23 89 L36 50 L46 89 M74 78 L87 39 L97 78 M127 74 L139 34 L149 74 M194 74 L205 34 L217 78 M245 78 L257 39 L268 89 M295 91 L306 51 L317 95" fill="#D9AE7B" stroke="#936C4E" strokeWidth={2.5} strokeLinejoin="round" />
      <Path d="M0 205 Q170 219 340 205" fill="none" stroke="#6D8F79" strokeWidth={6} strokeLinecap="round" />
    </G>
  );
}

function GizaPyramids({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${scale})`}>
      <Circle cx={479} cy={50} r={36} fill="#F3D98F" opacity={0.72} />
      <Path d="M0 265 Q100 236 190 253 Q315 276 434 245 Q512 226 600 249 V300 H0 Z" fill="#EBD8AE" />
      <Path d="M20 266 L144 57 L271 266 Z" fill="#E9C783" stroke="#927552" strokeWidth={4} strokeLinejoin="round" />
      <Path d="M144 57 L271 266 H156 Z" fill="#DAB36F" stroke="#927552" strokeWidth={3} strokeLinejoin="round" />
      <Path d="M241 267 L352 96 L460 267 Z" fill="#F0D496" stroke="#927552" strokeWidth={4} strokeLinejoin="round" />
      <Path d="M352 96 L460 267 H359 Z" fill="#DDBA78" stroke="#927552" strokeWidth={3} strokeLinejoin="round" />
      <Path d="M420 268 L488 158 L560 268 Z" fill="#E8C987" stroke="#927552" strokeWidth={3} strokeLinejoin="round" />
      <Path d="M142 73 L156 260 M352 111 L364 260 M488 171 L498 260" stroke="#F6E0AA" strokeWidth={3} />
      <Path d="M54 209 H236 M72 180 H219 M90 151 H201 M107 122 H183 M280 218 H430 M297 193 H415 M314 168 H399 M442 232 H542 M453 211 H527" fill="none" stroke="#B08B58" strokeWidth={2} opacity={0.72} />
      <Path d="M102 271 Q127 250 155 265 Q179 248 204 270 L204 279 H102 Z" fill="#D6B77F" stroke="#927552" strokeWidth={3} />
      <Path d="M111 269 Q132 252 155 268 Q177 254 194 269" fill="none" stroke="#927552" strokeWidth={3} />
      <Path d="M0 295 Q140 279 278 296 M368 292 Q476 279 600 294" fill="none" stroke="#CBA96D" strokeWidth={3} />
    </G>
  );
}

function TajMahal({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${scale})`}>
      <Path d="M0 285 H350 L322 306 H28 Z" fill="#B7D2D4" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M68 244 H282 V284 H68 Z" fill="#E8E4D5" stroke={ink} strokeWidth={3} />
      <Path d="M99 163 H251 V244 H99 Z" fill={marble} stroke={ink} strokeWidth={3.5} />
      <Path d="M83 165 Q175 128 267 165 L254 178 H96 Z" fill="#D8E7E2" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M129 133 C129 91 148 56 175 51 C202 56 221 91 221 133 Z" fill="#F8F5E8" stroke={ink} strokeWidth={3.5} />
      <Path d="M143 91 Q175 62 207 91 M153 70 Q175 57 197 70" fill="none" stroke="#C9A879" strokeWidth={2.5} />
      <Path d="M171 51 V37 M175 37 L181 29 M175 37 L169 29" fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" />
      <Path d="M150 244 V197 Q175 163 200 197 V244 Z" fill="#D8E7E2" stroke="#A87A5D" strokeWidth={3} />
      <Path d="M106 198 V182 Q119 166 132 182 V198 M218 198 V182 Q231 166 244 182 V198" fill="#D8E7E2" stroke={ink} strokeWidth={2.5} />
      <Path d="M40 256 V104 Q40 88 51 88 Q62 88 62 104 V256 Z M288 256 V104 Q288 88 299 88 Q310 88 310 104 V256 Z" fill="#F8F5E8" stroke={ink} strokeWidth={3} />
      <Path d="M36 105 Q51 79 66 105 M284 105 Q299 79 314 105 M44 132 H58 M292 132 H306 M44 194 H58 M292 194 H306" fill="none" stroke="#B68A66" strokeWidth={2.5} />
      <Path d="M31 256 H70 M280 256 H319" stroke={ink} strokeWidth={4} />
      <Path d="M144 306 V337 M206 306 V337 M145 337 H205" fill="none" stroke="#70AAB3" strokeWidth={4} strokeLinecap="round" />
      <Path d="M91 250 V239 M259 250 V239" stroke="#C9A879" strokeWidth={3} />
    </G>
  );
}

function PortraitWorld() {
  return (
    <>
      <Circle cx={745} cy={405} r={105} fill="#F6DBA1" opacity={0.5} />
      <Path d="M0 390 Q130 280 275 357 T565 324 T900 345 V680 H0 Z" fill="#D8E8E1" opacity={0.76} />
      <Path d="M0 780 Q148 664 298 737 T606 701 T900 689 V1148 H0 Z" fill="#C8DCCF" opacity={0.72} />
      <Path d="M0 1110 Q154 1037 298 1104 T590 1071 T900 1038 V1600 H0 Z" fill="#E9DEC7" opacity={0.6} />
      <Path d="M34 574 C170 477 249 566 341 527 S480 465 554 490" fill="none" stroke="#83AFA7" strokeWidth={4} strokeDasharray="5 12" strokeLinecap="round" />
      <Path d="M410 944 C501 895 568 950 658 900 S786 840 865 872" fill="none" stroke="#D7A87E" strokeWidth={4} strokeDasharray="5 12" strokeLinecap="round" />
      <G fill="#FFF9EC" opacity={0.83}>
        <Ellipse cx={418} cy={143} rx={46} ry={17} />
        <Circle cx={390} cy={137} r={20} />
        <Circle cx={432} cy={127} r={25} />
        <Ellipse cx={432} cy={174} rx={33} ry={12} />
        <Ellipse cx={789} cy={678} rx={39} ry={14} />
        <Circle cx={766} cy={670} r={18} />
        <Circle cx={800} cy={660} r={20} />
      </G>
      <EiffelTower x={2} y={67} scale={0.94} />
      <HimejiCastle x={585} y={87} scale={0.88} />
      <GreatWall x={-108} y={441} scale={0.82} />
      <MachuPicchu x={470} y={486} scale={0.84} />
      <Colosseum x={16} y={934} scale={0.9} />
      <GizaPyramids x={16} y={1263} scale={0.92} />
      <TajMahal x={544} y={1105} scale={0.82} />
      <Path d="M41 897 l7 11 12 2-9 8 2 12-12-6-11 6 2-12-9-8 12-2z" fill="#E3B85F" stroke="#A7834E" strokeWidth={2} />
      <Path d="M825 1045 l6 9 10 2-8 7 2 10-10-5-9 5 2-10-8-7 10-2z" fill="#E3B85F" stroke="#A7834E" strokeWidth={2} />
    </>
  );
}

function LandscapeWorld() {
  return (
    <>
      <Circle cx={1440} cy={180} r={112} fill="#F6DBA1" opacity={0.54} />
      <Path d="M0 506 Q160 370 318 475 T631 429 T936 451 T1240 380 T1600 424 V900 H0 Z" fill="#D8E8E1" opacity={0.83} />
      <Path d="M0 668 Q208 548 398 648 T760 602 T1138 650 T1600 553 V900 H0 Z" fill="#C5DCCF" opacity={0.84} />
      <Path d="M0 790 Q212 715 405 784 T806 740 T1210 773 T1600 699 V900 H0 Z" fill="#EBDEC4" opacity={0.68} />
      <EiffelTower x={5} y={82} scale={0.86} />
      <HimejiCastle x={1290} y={75} scale={0.83} />
      <GreatWall x={18} y={583} scale={0.9} />
      <MachuPicchu x={386} y={475} scale={0.87} />
      <Colosseum x={788} y={597} scale={0.75} />
      <GizaPyramids x={560} y={564} scale={0.78} />
      <TajMahal x={1156} y={510} scale={0.94} />
      <Path d="M295 188 C421 105 521 183 620 144 S805 93 902 123" fill="none" stroke="#83AFA7" strokeWidth={4} strokeDasharray="5 13" strokeLinecap="round" />
      <Path d="M977 367 C1060 326 1136 357 1215 320" fill="none" stroke="#D7A87E" strokeWidth={4} strokeDasharray="5 13" strokeLinecap="round" />
    </>
  );
}

export function WorldHeritageBackdrop({ featured = false }: WorldHeritageBackdropProps) {
  const { width, height } = useWindowDimensions();
  const landscape = width > height * 1.15;

  return (
    <View
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.canvas}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox={landscape ? '0 0 1600 900' : '0 0 900 1600'}
        preserveAspectRatio="xMidYMid slice"
        style={styles.svg}
      >
        <G opacity={featured ? 1 : 0.27}>
          {landscape ? <LandscapeWorld /> : <PortraitWorld />}
        </G>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  svg: { ...StyleSheet.absoluteFill },
});
