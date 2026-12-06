import React, { useState, useEffect, useRef } from 'react';
import {
  AccessibilityInfo, Alert, Animated, Easing, Image, Platform, Pressable, ScrollView, StatusBar,
  StyleSheet, Text, View, useWindowDimensions,
  type ImageSourcePropType,
} from 'react-native';

// UI-only prototype. Assets are local; no API, database or cart writes.
type Food = {
  id: string;
  name: string;
  kind: 'rice' | 'curry' | 'protein';
  fill: ImageSourcePropType;
  portion: ImageSourcePropType;
};
const A = {
  background: require('../../../assets/buffet/environment/background.png'),
  table: require('../../../assets/buffet/environment/table-surface.webp'),
  body: require('../../../assets/buffet/character/girl-body.png'),
  arm: require('../../../assets/buffet/animation/arm-idle.png'),
  pot: require('../../../assets/buffet/pots/pot-base.png'),
  rim: require('../../../assets/buffet/pots/pot-rim.png'),
};
const MENU: Food[] = [
  { id: 'rice', name: 'White rice', kind: 'rice', fill: require('../../../assets/buffet/food/white-rice/rice-fill.png'), portion: require('../../../assets/buffet/food/white-rice/rice-portion.png') },
  { id: 'dhal', name: 'Dhal', kind: 'curry', fill: require('../../../assets/buffet/food/dhal/dhal-fill.png'), portion: require('../../../assets/buffet/food/dhal/dhal-portion.png') },
  { id: 'beans', name: 'Beans', kind: 'curry', fill: require('../../../assets/buffet/food/beans/beans-fill.png'), portion: require('../../../assets/buffet/food/beans/beans-portion.png') },
  { id: 'sambol', name: 'Sambol', kind: 'curry', fill: require('../../../assets/buffet/food/sambol/sambol-fill.png'), portion: require('../../../assets/buffet/food/sambol/sambol-portion.png') },
  { id: 'potato', name: 'Potato', kind: 'curry', fill: require('../../../assets/buffet/food/potato/potato-fill.png'), portion: require('../../../assets/buffet/food/potato/potato-portion.png') },
  { id: 'chicken', name: 'Chicken', kind: 'protein', fill: require('../../../assets/buffet/food/chicken/chicken-fill.png'), portion: require('../../../assets/buffet/food/chicken/chicken-portion.png') },
];
type Frame = { x: number; y: number; angle: number };
type Reach = 'left' | 'center' | 'right';
type Destination = 'rice' | 'c1' | 'c2' | 'c3' | 'c4';
const REACH_FRAMES: Record<Reach, Frame[]> = {
  left: [
    { x: 0.32031, y: 0.90256, angle: 0.0 },
    { x: 0.31458, y: 0.90356, angle: 0.99 },
    { x: 0.29926, y: 0.90559, angle: 3.59 },
    { x: 0.27716, y: 0.90696, angle: 7.28 },
    { x: 0.25126, y: 0.90634, angle: 11.5 },
    { x: 0.22491, y: 0.90333, angle: 15.72 },
    { x: 0.20166, y: 0.89875, angle: 19.41 },
    { x: 0.18511, y: 0.89439, angle: 22.01 },
    { x: 0.17883, y: 0.8925, angle: 23.0 },
  ],
  center: [
    { x: 0.32031, y: 0.90256, angle: -0.0 },
    { x: 0.32792, y: 0.90131, angle: -0.64 },
    { x: 0.3479, y: 0.89742, angle: -2.34 },
    { x: 0.37586, y: 0.89048, angle: -4.75 },
    { x: 0.40742, y: 0.88048, angle: -7.5 },
    { x: 0.43833, y: 0.86836, angle: -10.25 },
    { x: 0.46465, y: 0.85608, angle: -12.66 },
    { x: 0.48286, y: 0.84647, angle: -14.36 },
    { x: 0.48967, y: 0.84262, angle: -15.0 },
  ],
  right: [
    { x: 0.32031, y: 0.90256, angle: -0.0 },
    { x: 0.33114, y: 0.90514, angle: -0.64 },
    { x: 0.36046, y: 0.91043, angle: -2.34 },
    { x: 0.40351, y: 0.91396, angle: -4.75 },
    { x: 0.45456, y: 0.91195, angle: -7.5 },
    { x: 0.50659, y: 0.90313, angle: -10.25 },
    { x: 0.55209, y: 0.8897, angle: -12.66 },
    { x: 0.58398, y: 0.87693, angle: -14.36 },
    { x: 0.59596, y: 0.87139, angle: -15.0 },
  ],
};
const SERVE_FRAMES: Record<Destination, Frame[]> = {
  rice: [
    { x: 0.32031, y: 0.90256, angle: -0.0 },
    { x: 0.33905, y: 0.89727, angle: -1.97 },
    { x: 0.38732, y: 0.88001, angle: -7.18 },
    { x: 0.45219, y: 0.84781, angle: -14.54 },
    { x: 0.52052, y: 0.80048, angle: -22.97 },
    { x: 0.5811, y: 0.74324, angle: -31.41 },
    { x: 0.62671, y: 0.68634, angle: -38.76 },
    { x: 0.65452, y: 0.64279, angle: -43.97 },
    { x: 0.66406, y: 0.62564, angle: -45.94 },
    { x: 0.66406, y: 0.63248, angle: -45.39 },
    { x: 0.66406, y: 0.63932, angle: -44.84 },
  ],
  c1: [
    { x: 0.32031, y: 0.90256, angle: -0.0 },
    { x: 0.33573, y: 0.89313, angle: -1.72 },
    { x: 0.37427, y: 0.8661, angle: -6.24 },
    { x: 0.42328, y: 0.82313, angle: -12.64 },
    { x: 0.47105, y: 0.76828, angle: -19.98 },
    { x: 0.50944, y: 0.70907, angle: -27.32 },
    { x: 0.5351, y: 0.65518, angle: -33.72 },
    { x: 0.54885, y: 0.61644, angle: -38.24 },
    { x: 0.55312, y: 0.60171, angle: -39.96 },
    { x: 0.55312, y: 0.60855, angle: -39.33 },
    { x: 0.55312, y: 0.61538, angle: -38.71 },
  ],
  c2: [
    { x: 0.32031, y: 0.90256, angle: -0.0 },
    { x: 0.34283, y: 0.90023, angle: -2.3 },
    { x: 0.40198, y: 0.88924, angle: -8.35 },
    { x: 0.48401, y: 0.86179, angle: -16.9 },
    { x: 0.57345, y: 0.81349, angle: -26.71 },
    { x: 0.65523, y: 0.74813, angle: -36.52 },
    { x: 0.71815, y: 0.67831, angle: -45.07 },
    { x: 0.75696, y: 0.62246, angle: -51.13 },
    { x: 0.77031, y: 0.6, angle: -53.42 },
    { x: 0.77031, y: 0.60684, angle: -52.9 },
    { x: 0.77031, y: 0.61368, angle: -52.38 },
  ],
  c3: [
    { x: 0.32031, y: 0.90256, angle: -0.0 },
    { x: 0.33363, y: 0.89655, angle: -1.44 },
    { x: 0.36768, y: 0.87905, angle: -5.25 },
    { x: 0.41299, y: 0.85048, angle: -10.62 },
    { x: 0.46046, y: 0.81275, angle: -16.79 },
    { x: 0.50274, y: 0.77041, angle: -22.95 },
    { x: 0.53512, y: 0.73032, angle: -28.33 },
    { x: 0.55539, y: 0.70048, angle: -32.13 },
    { x: 0.5625, y: 0.68889, angle: -33.57 },
    { x: 0.5625, y: 0.69573, angle: -33.08 },
    { x: 0.5625, y: 0.70256, angle: -32.59 },
  ],
  c4: [
    { x: 0.32031, y: 0.90256, angle: -0.0 },
    { x: 0.34091, y: 0.90267, angle: -2.06 },
    { x: 0.39575, y: 0.8989, angle: -7.49 },
    { x: 0.47374, y: 0.88326, angle: -15.16 },
    { x: 0.56195, y: 0.85023, angle: -23.95 },
    { x: 0.64652, y: 0.80111, angle: -32.75 },
    { x: 0.71539, y: 0.74549, angle: -40.42 },
    { x: 0.76042, y: 0.69929, angle: -45.85 },
    { x: 0.77656, y: 0.68034, angle: -47.91 },
    { x: 0.77656, y: 0.68718, angle: -47.45 },
    { x: 0.77656, y: 0.69402, angle: -46.99 },
  ],
};
type MotionStep = { frame: Frame; sheet: 'reach' | 'serve'; index: number; carrying: boolean; reveal?: boolean };
const REACH_SHEETS: Record<Reach, ImageSourcePropType> = {
  left: require('../../../assets/buffet/animation/sheets/reach-left.png'),
  center: require('../../../assets/buffet/animation/sheets/reach-center.png'),
  right: require('../../../assets/buffet/animation/sheets/reach-right.png'),
};
const SERVE_SHEETS: Record<Destination, ImageSourcePropType> = {
  rice: require('../../../assets/buffet/animation/sheets/serve-rice.png'),
  c1: require('../../../assets/buffet/animation/sheets/serve-c1.png'),
  c2: require('../../../assets/buffet/animation/sheets/serve-c2.png'),
  c3: require('../../../assets/buffet/animation/sheets/serve-c3.png'),
  c4: require('../../../assets/buffet/animation/sheets/serve-c4.png'),
};
type Motion = { direction: Reach; destination: Destination; food: Food; steps: MotionStep[]; commit: () => void; finish: () => void };
// V2 tuning: slow the existing photographic frames without changing assets.
const FRAME_MS = 42;
const SCOOP_HOLD_FRAMES = 2;
const POUR_HOLD_FRAMES = 2;
const ARM_HEIGHT = 329;
// Move the entire character assembly slightly farther back. All food and
// spoon coordinates share this transform so the plate and arm stay aligned.
const CHARACTER_SCALE = 0.94;
const CHARACTER_X = (360 - 360 * CHARACTER_SCALE) / 2;
const CHARACTER_Y = 5;
const POT_WIDTH = 112;
const POT_PADDING = 8;

const getFood = (id: string | null) => MENU.find(f => f.id === id);
type Box = [number, number, number, number];
const RICE: Box = [208, 184, 71, 38];
const CURRIES: Box[] = [[170, 184, 36, 27], [277, 183, 36, 27], [186, 207, 37, 24], [267, 207, 36, 24]];
const PROTEIN: Box = [226, 212, 40, 24];
const box = ([x, y, w, h]: Box, k: number) => ({ position: 'absolute' as const, left: x*k, top: y*k, width: w*k, height: h*k });
const characterBox = ([x,y,w,h]: Box, k: number) => box([
  CHARACTER_X + x * CHARACTER_SCALE,
  CHARACTER_Y + y * CHARACTER_SCALE,
  w * CHARACTER_SCALE, h * CHARACTER_SCALE,
], k);

function ClayPot({ food, selected, disabled, k, onPress }: {food: Food; selected: boolean; disabled: boolean; k: number; onPress: () => void}) {
  // Full pot and rim have the same source canvas: 1402 x 1122.
  // The food-fill PNG has a transparent edge; position it inside the rim.
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={food.name}
      accessibilityState={{ selected, disabled }} disabled={disabled} onPress={onPress}
      style={{ width: 112*k, height: 145*k, alignItems: 'center', opacity: disabled ? 0.65 : 1 }}>
      <View pointerEvents="none" style={{ width: 112*k, height: 116*k }}>
        <Image source={A.pot} resizeMode="stretch" style={box([-16.5,0,145,116],k)} />
        <Image source={food.fill} resizeMode="stretch" style={box([11,15,90,37],k)} />
        <Image source={A.rim} resizeMode="stretch" style={box([-16.5,0,145,116],k)} />
        {selected && <View style={[styles.check, { right: 2*k, top: 2*k }]}><Text style={styles.checkText}>✓</Text></View>}
      </View>
      <View style={[styles.potLabel, selected && styles.potLabelSelected]}>
        <Text numberOfLines={1} style={[styles.potText, selected && styles.potTextSelected]}>{food.name}</Text>
      </View>
    </Pressable>
  );
}

// One native timeline drives both texture offsets and the food. No React
// setState calls or image-source replacements on individual frames.
function SpriteMotion({ motion, k: stageK }: { motion: Motion; k: number }) {
  const k = stageK * CHARACTER_SCALE;
  const [progress] = useState(() => new Animated.Value(0));
  const [loaded, setLoaded] = useState({ reach: false, serve: false, food: false });
  const [started, setStarted] = useState(false);
  const ready = loaded.reach && loaded.serve && loaded.food;
  const failed = useRef(false);
  const completed = useRef(false);
  const running = useRef<Animated.CompositeAnimation | null>(null);
  const { steps } = motion;
  const mark = (name: keyof typeof loaded) => setLoaded(prev => prev[name] ? prev : { ...prev, [name]: true });
  const fallback = () => {
    if (completed.current || failed.current) return;
    failed.current = true;
    running.current?.stop();
    motion.commit();
    motion.finish();
  };
  useEffect(() => {
    if (ready) return;
    const timeout = setTimeout(fallback, 3500);
    return () => clearTimeout(timeout);
  // The motion object stays fixed for this mounted sequence.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
  useEffect(() => {
    if (!ready || failed.current) return;
    let alive = true;
    setStarted(true);
    progress.setValue(0);
    const end = steps.length - 1;
    const pour = steps.findIndex(step => step.reveal);
    const split = pour < 0 ? end : pour;
    const play = (to: number, from: number, done: () => void) => {
      const animation = Animated.timing(progress, {
        toValue: to, duration: Math.max(1, (to - from) * FRAME_MS),
        easing: Easing.linear, useNativeDriver: true, isInteraction: false,
      });
      running.current = animation;
      animation.start(({ finished }) => { if (alive && finished && !failed.current) done(); });
    };
    play(split, 0, () => {
      motion.commit();
      const finish = () => { completed.current = true; motion.finish(); };
      if (split < end) play(end, split, finish); else finish();
    });
    return () => { alive = false; running.current?.stop(); };
  }, [ready, motion, progress, steps]);

  // Hold each atlas cell until the next whole frame. The tiny boundary
  // interval avoids sweeping across adjacent cells during interpolation.
  function discrete(values: number[]) {
    const inputRange: number[] = [0];
    const outputRange: number[] = [values[0]];
    for (let i = 1; i < values.length; i++) {
      inputRange.push(i - 0.0001, i);
      outputRange.push(values[i - 1], values[i]);
    }
    return progress.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });
  }
  const timeline = steps.map((_, i) => i);
  const smooth = (values: number[]) => progress.interpolate({ inputRange: timeline, outputRange: values, extrapolate: 'clamp' });
  const rotation = progress.interpolate({ inputRange: timeline, outputRange: steps.map(s => `${s.frame.angle}deg`), extrapolate: 'clamp' });
  const w = 360 * k, h = ARM_HEIGHT * k;
  return (
    <View pointerEvents="none" style={{ position:'absolute', left:CHARACTER_X*stageK, top:CHARACTER_Y*stageK, width:w, height:h, overflow:'hidden' }}>
      {!started && <Image source={A.arm} fadeDuration={0} resizeMode="stretch" style={box([0,0,360,ARM_HEIGHT],k)} />}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, {opacity: started ? 1 : 0}]}>
        {(['reach','serve'] as const).map(sheet => {
          const source = sheet === 'reach' ? REACH_SHEETS[motion.direction] : SERVE_SHEETS[motion.destination];
          const x = discrete(steps.map(s => s.sheet === sheet ? -(s.index % 4) * w : 0));
          const y = discrete(steps.map(s => s.sheet === sheet ? -Math.floor(s.index / 4) * h : 0));
          return <Animated.View key={sheet} style={{ position:'absolute', left:0, top:0, width:w*4, height:h*3,
            opacity: discrete(steps.map(s => s.sheet === sheet ? 1 : 0)), transform:[{translateX:x},{translateY:y}] }}>
            <Image source={source} fadeDuration={0} resizeMode="stretch" resizeMethod="scale"
              onLoad={() => mark(sheet)} onError={fallback} style={{width:w*4,height:h*3}} />
          </Animated.View>;
        })}
        <Animated.View style={{position:'absolute', left:0, top:0, width:28*k, height:20*k,
          opacity:discrete(steps.map(s => s.carrying ? 1 : 0)),
          transform:[{translateX:smooth(steps.map(s => (s.frame.x*360-14)*k))},
            {translateY:smooth(steps.map(s => (s.frame.y*ARM_HEIGHT-12)*k))},{rotate:rotation}]}}>
          <Image source={motion.food.portion} fadeDuration={0} resizeMode="contain"
            onLoad={() => mark('food')} onError={fallback} style={{width:28*k,height:20*k}} />
        </Animated.View>
      </View>
    </View>
  );
}

export default function BuildPlateScreen() {
  const { width } = useWindowDimensions();
  const sceneWidth = Math.max(1, Math.min(width - 24, 480));
  const k = sceneWidth / 360;
  const [rice, setRice] = useState<string | null>(null);
  const [curries, setCurries] = useState<(string | null)[]>([null,null,null,null]);
  const [protein, setProtein] = useState<string | null>(null);
  const [veg, setVeg] = useState(true);
  const count = curries.filter(Boolean).length;
  const [message, setMessage] = useState('Tap the rice pot first.');
  const [motion, setMotion] = useState<Motion | null>(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const scrollX = useRef(0);
  const reduceMotion = useRef(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then(v => { if (alive) reduceMotion.current = v; }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', v => { reduceMotion.current = v; });
    return () => { alive = false; sub.remove(); if (timer.current) clearTimeout(timer.current); busyRef.current = false; };
  }, []);

  function serve(food: Food, destination: Destination, commit: () => void) {
    if (busyRef.current) return;
    if (reduceMotion.current) { commit(); return; }
    busyRef.current = true;
    setBusy(true);
    setMessage('Serving ' + food.name + '…');

    // Use the real tapped pot index and current scroll offset. If necessary,
    // pan that same pot to the nearest reachable position before serving.
    const index = MENU.findIndex(item => item.id === food.id);
    const center = POT_PADDING + index * POT_WIDTH + POT_WIDTH / 2;
    const current = center - scrollX.current / k;
    const maxOffset = Math.max(0, POT_PADDING + MENU.length * POT_WIDTH + 184 - 360);
    const candidates = (['left','center','right'] as Reach[]).map(direction => {
      const frames = REACH_FRAMES[direction];
      const x = CHARACTER_X + frames[frames.length - 1].x * 360 * CHARACTER_SCALE;
      const offset = Math.max(0, Math.min(maxOffset, center - x));
      const miss = Math.abs(center - offset - x);
      return { direction, offset, score: miss * 1000 + Math.abs(current - x) };
    }).sort((a,b) => a.score - b.score);
    const chosen = candidates[0];
    const travel = Math.abs(chosen.offset * k - scrollX.current);
    if (travel > 1) scroll.current?.scrollTo({ x: chosen.offset*k, animated: true });
    const reach = REACH_FRAMES[chosen.direction];
    const pour = SERVE_FRAMES[destination];
    const scoop: MotionStep = { frame: reach[reach.length - 1], sheet: 'reach', index: reach.length - 1, carrying: false };
    const poured: MotionStep = { frame: pour[pour.length - 1], sheet: 'serve', index: pour.length - 1, carrying: false };
    const steps: MotionStep[] = [
      ...reach.map((frame,index) => ({ frame, sheet:'reach' as const, index, carrying:false })),
      ...Array.from({length: SCOOP_HOLD_FRAMES}, () => ({ ...scoop })),
      { ...scoop, carrying: true },
      ...reach.slice(0,-1).map((frame,index) => ({ frame, sheet:'reach' as const, index, carrying:true })).reverse(),
      ...pour.slice(1).map((frame,i) => ({ frame, sheet:'serve' as const, index:i+1, carrying:i !== pour.length-2, reveal:i === pour.length-2 })),
      ...Array.from({length: POUR_HOLD_FRAMES}, () => ({ ...poured })),
      ...pour.slice(0,-1).map((frame,index) => ({ frame, sheet:'serve' as const, index, carrying:false })).reverse(),
    ];
    let revealed = false;
    const once = () => { if (!revealed) { revealed = true; commit(); } };
    const finish = () => { once(); setMotion(null); setBusy(false); busyRef.current = false; };
    timer.current = setTimeout(() => {
      timer.current = null;
      if (travel > 1) scroll.current?.scrollTo({ x: chosen.offset*k, animated:false });
      setMotion({ direction:chosen.direction, destination, food, steps, commit:once, finish });
    }, travel > 1 ? 300 : 0);
  }

  function pick(food: Food) {
    if (busyRef.current) return;
    if (food.kind === 'rice') {
      if (rice === food.id) return;
      serve(food, 'rice', () => { setRice(food.id); setMessage('Rice added. Choose up to four curries.'); }); return;
    }
    if (!rice) { setMessage('Choose rice first.'); return; }
    if (food.kind === 'protein') {
      if (veg) { setMessage('Choose Non-veg to add chicken.'); return; }
      if (protein === food.id) { setProtein(null); setMessage('Chicken removed.'); return; }
      serve(food, 'rice', () => { setProtein(food.id); setMessage('Chicken added.'); }); return;
    }
    const old = curries.indexOf(food.id);
    if (old >= 0) { setCurries(prev => prev.map(x => x === food.id ? null : x)); setMessage(food.name + ' removed.'); return; }
    if (count >= 4) { setMessage('Choose up to four curries. Remove one first.'); return; }
    const free = curries.indexOf(null);
    if (free < 0) return;
    const destination = (['c1','c2','c3','c4'] as const)[free];
    serve(food, destination, () => {
      setCurries(prev => { const next = [...prev]; next[free] = food.id; return next; });
      setMessage(food.name + ' added.');
    });
  }
  const selected = (food: Food) => rice === food.id || protein === food.id || curries.includes(food.id);
  const renderPortion = (id: string | null, rect: Box, key: string) => {
    const f = getFood(id); return f ? <Image key={key} source={f.portion} resizeMode="contain" style={characterBox(rect,k)} /> : null;
  };
  const valid = Boolean(rice && count >= 1); // Protein is optional for this UI test.
  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, {paddingTop: 16 + (Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 12)}]}>
      <StatusBar barStyle="dark-content" />
      <View style={{ width: sceneWidth, alignSelf: 'center' }}>
        <Text style={styles.brand}>bath kokka.</Text>
        <Text style={styles.title}>Build your plate</Text>
        <Text style={styles.subtitle}>Choose from our village buffet.</Text>
        <View style={[styles.stage, { width: sceneWidth, height: 400*k }]}>
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Image source={A.background} resizeMode="cover" style={box([0,0,360,400],k)} />
            <Image source={A.body} resizeMode="stretch" style={characterBox([0,0,360,ARM_HEIGHT],k)} />
            {renderPortion(rice,RICE,'rice')}
            {curries.map((id,i) => renderPortion(id,CURRIES[i],`c${i}`))}
            {renderPortion(protein,PROTEIN,'protein')}
            <Image source={A.table} resizeMode="stretch" style={box([0,324,360,76],k)} />
          </View>
          <View style={box([0,250,360,150],k)}>
            <ScrollView ref={scroll} horizontal showsHorizontalScrollIndicator={false}
              scrollEnabled={!busy} scrollEventThrottle={16}
              onScroll={e => { scrollX.current = e.nativeEvent.contentOffset.x; }}
              contentContainerStyle={{ paddingLeft: POT_PADDING*k, paddingRight: 184*k }}>
              {MENU.map(food => <ClayPot key={food.id} food={food} k={k} selected={selected(food)} disabled={food.kind === 'protein' && veg} onPress={() => pick(food)} />)}
            </ScrollView>
          </View>
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {motion ? <SpriteMotion motion={motion} k={k} /> :
              <Image source={A.arm} fadeDuration={0} resizeMode="stretch" style={characterBox([0,0,360,ARM_HEIGHT],k)} />}
          </View>
        </View>
        <Text style={styles.swipe}>‹  Swipe to explore the buffet  ›</Text>
        <View style={styles.typeRow}>
          <Pressable disabled={busy} onPress={() => {setVeg(true);setProtein(null);setMessage('Vegetarian selected.');}} style={[styles.typeButton, veg && styles.typeActive]}><Text style={[styles.typeText,veg && styles.activeText]}>Vegetarian</Text></Pressable>
          <Pressable disabled={busy} onPress={() => {setVeg(false);setMessage('Non-veg selected.');}} style={[styles.typeButton, !veg && styles.typeActive]}><Text style={[styles.typeText,!veg && styles.activeText]}>Non-veg</Text></Pressable>
        </View>
        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>Rice: {rice ? '✓ Added' : 'Not selected'}  |  Curries: {count}/4</Text>
          <Text style={styles.summaryText}>{[...curries,protein].filter(Boolean).map(id => getFood(id)?.name).join(', ') || 'No curries selected'}</Text>
          <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>
        </View>
        <Pressable disabled={!valid || busy} style={[styles.cta, (!valid || busy) && styles.ctaDisabled]} onPress={() => Alert.alert('UI test successful', 'Selection is ready. No order was placed.')}><Text style={styles.ctaText}>Test add to cart</Text></Pressable>
        <Pressable disabled={busy} style={styles.reset} onPress={() => {setRice(null);setCurries([null,null,null,null]);setProtein(null);setVeg(true);setMessage('Tap the rice pot first.');}}><Text style={styles.resetText}>Reset plate</Text></Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: '#FFF7E8'}, content: {paddingHorizontal: 12, paddingBottom: 24},
  brand: {fontSize: 23, fontWeight: '800', color: '#315C38'}, title: {fontSize: 30, fontWeight: '800', color: '#302319', marginTop: 8},
  subtitle: {fontSize: 14, color: '#6D6052', marginBottom: 12}, stage: {borderRadius: 16, overflow: 'hidden', backgroundColor: '#69401E'},
  check: {width: 22,height: 22,borderRadius: 11,backgroundColor: '#315C38',alignItems:'center',justifyContent:'center'}, checkText: {color:'#fff',fontWeight:'700'},
  potLabel: {backgroundColor: '#FFF7E8', borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3, maxWidth:'100%'}, potLabelSelected: {backgroundColor:'#E9AE36'}, potText: {fontSize: 11,color:'#302319',fontWeight:'600'},potTextSelected:{fontWeight:'800'},
  swipe: {fontSize: 13,color:'#6D6052',textAlign:'center',marginVertical:10}, typeRow: {flexDirection:'row',gap:8}, typeButton:{flex:1, minHeight:48, alignItems:'center',justifyContent:'center',borderColor:'#6D6052',borderWidth:1,borderRadius:10},typeActive:{backgroundColor:'#315C38',borderColor:'#315C38'},typeText:{color:'#302319',fontWeight:'600'},activeText:{color:'#fff'},
  summary:{backgroundColor:'#fff',padding:12,borderRadius:10,marginTop:12},summaryTitle:{color:'#302319',fontWeight:'700'},summaryText:{color:'#6D6052',marginTop:5},message:{color:'#315C38',marginTop:6,fontSize:12},
  cta:{minHeight:50,borderRadius:10,backgroundColor:'#B94B23',alignItems:'center',justifyContent:'center',marginTop:12},ctaDisabled:{backgroundColor:'#78695C'},ctaText:{color:'#fff',fontSize:16,fontWeight:'700'},reset:{alignItems:'center',padding:12},resetText:{color:'#315C38',fontWeight:'600'},
});
