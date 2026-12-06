import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, Text, View, ScrollView, useWindowDimensions } from 'react-native';

// V3.3 isolated centerward motion test. Place in src/app/(customer)/buffet-center-test.tsx.
const A = {
  background: require('../../../assets/buffet/environment/background.png'),
  table: require('../../../assets/buffet/environment/table-surface.webp'),
  pot: require('../../../assets/buffet/pots/pot-base.png'),
  rim: require('../../../assets/buffet/pots/pot-rim.png'),
  fill: require('../../../assets/buffet/food/dhal/dhal-fill.png'),
  rice: require('../../../assets/buffet/food/white-rice/rice-portion.png'),
  dhal: require('../../../assets/buffet/food/dhal/dhal-portion.png'),
  sprite: require('../../../assets/buffet/animation/v3/reach/center-cycle.png'),
};
type Frame = { index: number; durationMs: number; plateCenter: { x:number; y:number }; spoonCenter: { x:number; y:number }; carrying: boolean; reveal: boolean };
const meta = require('../../../assets/buffet/animation/v3/reach/center-cycle.json') as { frameWidth:number; frameHeight:number; columns:number; rows:number; frames:Frame[] };
const frames = meta.frames;
const SPEED = 1.15;
const starts = frames.map((_,i) => frames.slice(0,i).reduce((s,f)=>s+f.durationMs*SPEED,0));
const total = frames.reduce((s,f)=>s+f.durationMs*SPEED,0);
const revealIndex = frames.findIndex(f=>f.reveal);
const revealAt = starts[revealIndex];
// Preserve the approved pose timing and pot geometry; animate only the food transfer.
const dropMs = 115;
const landAt = revealAt + dropMs;
const pourFrame = frames[revealIndex];
const lastLoadedFrame = frames[revealIndex - 1];
const SW = 360, CW = 360, CH = CW * meta.frameHeight/meta.frameWidth, CY = 15;
const sx = CW / meta.frameWidth, sy = CH / meta.frameHeight;
const CX = 42; // centerward test: character and all anchors shift together
const scoop = frames.find(f=>f.carrying) ?? frames[2];
// Keep the idle ladle clear of the rim while leaving the scoop inside the opening.
const POT_OFFSET_X = 0;
const POT_OFFSET_Y = 8; // Move the pot and table down together in scene units.
const STAGE_H = 380;
const FRONT_RIM_Y = 32; // Keep only the lower (front-facing) rim above the hand.
const potX = CX + scoop.spoonCenter.x*sx + POT_OFFSET_X;
const potY = CY + scoop.spoonCenter.y*sy - 33.5 + POT_OFFSET_Y;
// Contact hand + ladle cutout from the existing sprite; no external asset required.
const SCOOP_PATCH = require('../../../assets/buffet/animation/v3/reach/center-scoop-patch.png');
const SCOOP_FRAME = scoop.index;
const SCOOP_RECT = { x: CX+58*sx, y: CY+157*sy, w:96*sx, h:97*sy };

export default function BuffetMotionTest() {
  const {width} = useWindowDimensions();
  const k = Math.min(width-24,480)/SW;
  const [progress] = useState(() => new Animated.Value(0));
  const running = useRef<Animated.CompositeAnimation|null>(null);
  const lock = useRef(false);
  const [ready,setReady] = useState(false);
  const [busy,setBusy] = useState(false);
  const [served,setServed] = useState(false);
  const [error,setError] = useState(false);
  useEffect(()=>()=>{ running.current?.stop(); lock.current=false; },[]);
  const b = (x:number,y:number,w:number,h:number) => ({position:'absolute' as const,left:x*k,top:y*k,width:w*k,height:h*k});
  function step(values:number[]) {
    const inputRange=[0],outputRange=[values[0]];
    for(let i=1;i<values.length;i++){
      inputRange.push(starts[i]-0.001,starts[i]);
      outputRange.push(values[i-1],values[i]);
    }
    inputRange.push(total);outputRange.push(values[values.length-1]);
    return progress.interpolate({inputRange,outputRange,extrapolate:'clamp'});
  }
  const spriteX = step(frames.map(f=>-(f.index%meta.columns)*CW*k));
  const spriteY = step(frames.map(f=>-Math.floor(f.index/meta.columns)*CH*k));
  function follow(which:'plateCenter'|'spoonCenter',dx:number,dy:number){
    return [{translateX:step(frames.map(f=>(CX+f[which].x*sx+dx)*k))},{translateY:step(frames.map(f=>(f[which].y*sy+CY+dy)*k))}];
  }
  // Native-driver interpolation, no per-frame React state updates.
  const dropProgress = progress.interpolate({
    inputRange:[0,revealAt,landAt,total],
    outputRange:[0,0,1,1],extrapolate:'clamp',
  });
  const dropOpacity = progress.interpolate({
    inputRange:[0,revealAt-0.01,revealAt,landAt-12,landAt,total],
    outputRange:[0,0,1,1,0,0],extrapolate:'clamp',
  });
  const dropX = dropProgress.interpolate({inputRange:[0,1],outputRange:[
    (CX+lastLoadedFrame.spoonCenter.x*sx-9)*k,
    (CX+pourFrame.plateCenter.x*sx-35+4.5)*k,
  ]});
  const dropY = dropProgress.interpolate({inputRange:[0,1],outputRange:[
    (CY+lastLoadedFrame.spoonCenter.y*sy-6)*k,
    (CY+pourFrame.plateCenter.y*sy-7+3)*k,
  ]});
  const portionOpacity = progress.interpolate({
    inputRange:[0,landAt-24,landAt+65,total],outputRange:[0,0,1,1],extrapolate:'clamp',
  });
  const portionScale = progress.interpolate({
    inputRange:[0,landAt-24,landAt+65,landAt+135,total],
    outputRange:[0.72,0.72,1.05,1,1],extrapolate:'clamp',
  });
  function play(){
    if(lock.current || !ready || served || error) return;
    lock.current=true;setBusy(true);progress.setValue(0);
    const animation=Animated.timing(progress,{toValue:total,duration:Math.round(total),easing:Easing.linear,useNativeDriver:true,isInteraction:false});
    running.current=animation;
    animation.start(({finished})=>{lock.current=false;setBusy(false);if(finished)setServed(true);});
  }
  function reset(){if(lock.current)return;progress.setValue(0);setServed(false);}
  return <ScrollView style={{flex:1,backgroundColor:'#FFF7E8'}} contentContainerStyle={{padding:12,paddingTop:44}}>
    <Text style={{fontSize:24,fontWeight:'800',color:'#315C38'}}>bath kokka.</Text>
    <Text style={{fontSize:23,fontWeight:'700',color:'#302319'}}>V3.3 centerward motion test</Text>
    <Text style={{color:'#6D6052',marginBottom:12}}>Tap the dhal pot. Watch the shoulder, wrist and ladle.</Text>
    <View style={{alignSelf:'center',width:SW*k,height:STAGE_H*k,borderRadius:12,overflow:'hidden',backgroundColor:'#6B412A'}}>
      <Image source={A.background} resizeMode="cover" style={b(0,0,360,STAGE_H)} />
      <View pointerEvents="none" style={[b(CX,CY,CW,CH),{overflow:'hidden'}]}>
        <Animated.View style={{width:CW*k*meta.columns,height:CH*k*meta.rows,transform:[{translateX:spriteX},{translateY:spriteY}]}}>
          <Image source={A.sprite} resizeMode="stretch" resizeMethod="scale" fadeDuration={0} onLoad={()=>setReady(true)} onError={()=>setError(true)} style={{width:CW*k*meta.columns,height:CH*k*meta.rows}} />
        </Animated.View>
      </View>
      <Animated.View pointerEvents="none" style={[b(0,0,49,25),{transform:follow('plateCenter',-5,-17)}]}><Image source={A.rice} resizeMode="contain" style={{width:'100%',height:'100%'}} /></Animated.View>
      <Animated.View pointerEvents="none" style={[b(0,0,27,18),{opacity:portionOpacity,transform:[...follow('plateCenter',-35,-7),{scale:portionScale}]}]}><Image source={A.dhal} resizeMode="contain" style={{width:'100%',height:'100%'}} /></Animated.View>
      <Image source={A.table} resizeMode="stretch" style={b(0,potY+74,360,STAGE_H-potY-74)} />
      <Pressable onPress={play} disabled={!ready||busy||served||error} accessibilityRole="button" accessibilityLabel="Serve dhal" style={b(potX-56,potY,112,145)}>
        <Image source={A.pot} resizeMode="stretch" style={b(-16.5,0,145,116)} />
        <Image source={A.fill} resizeMode="stretch" style={b(11,15,90,37)} />
        <Image source={A.rim} resizeMode="stretch" style={b(-16.5,0,145,116)} />
        {/* Contact: opaque hand and ladle in front of food and the rear rim. */}
        <Animated.View pointerEvents="none" style={[b(SCOOP_RECT.x-(potX-56),SCOOP_RECT.y-potY,SCOOP_RECT.w,SCOOP_RECT.h),{opacity:step(frames.map(f=>f.index===SCOOP_FRAME?1:0))}]}>
          <Image source={SCOOP_PATCH} resizeMode="stretch" fadeDuration={0} style={{width:'100%',height:'100%'}} />
        </Animated.View>
        <Animated.View pointerEvents="none" style={[b(CX+scoop.spoonCenter.x*sx-16-(potX-56),CY+scoop.spoonCenter.y*sy-13-potY,32,18),{opacity:step(frames.map(f=>f.index===SCOOP_FRAME?1:0))}]}><Image source={A.dhal} resizeMode="contain" style={{width:'100%',height:'100%'}} /></Animated.View>
        {/* Front rim alone occludes the bowl. The rear rim must not hide the wrist. */}
        <View pointerEvents="none" style={[b(-16.5,FRONT_RIM_Y,145,116-FRONT_RIM_Y),{overflow:'hidden'}]}>
          <Image source={A.rim} resizeMode="stretch" style={b(0,-FRONT_RIM_Y,145,116)} />
        </View>
        <Text style={{position:'absolute',top:115*k,left:0,right:0,textAlign:'center',color:'#302319',backgroundColor:'#FFF7E8',padding:3,borderRadius:6,fontWeight:'700'}}>Dhal</Text>
      </Pressable>
      <Animated.View pointerEvents="none" style={[b(0,0,22,12),{opacity:step(frames.map(f=>f.carrying && f.index!==SCOOP_FRAME?1:0)),transform:follow('spoonCenter',-11,-9)}]}><Image source={A.dhal} resizeMode="contain" style={{width:'100%',height:'100%'}} /></Animated.View>
      {/* Short falling food layer, separate from the opaque hand/spoon and pot rim. */}
      <Animated.View pointerEvents="none" style={[b(0,0,18,12),{opacity:dropOpacity,transform:[{translateX:dropX},{translateY:dropY}]}]}>
        <Image source={A.dhal} resizeMode="contain" fadeDuration={0} style={{width:'100%',height:'100%'}} />
      </Animated.View>
    </View>
    <Text style={{color:'#302319',marginVertical:14}}>{error?'Sprite image failed to load.':!ready?'Loading sprite…':busy?'Serving…':served?'Motion complete. Reset to repeat.':'Ready — tap Dhal.'}</Text>
    <Pressable onPress={reset} disabled={busy} style={{padding:15,borderRadius:10,backgroundColor:busy?'#A89B86':'#B94B23'}}><Text style={{color:'#fff',fontWeight:'700',textAlign:'center'}}>Reset test</Text></Pressable>
    <Text style={{marginTop:12,color:'#6D6052'}}>Motion QA: new centerward poses, native food drop and plate reveal. One pot; preloaded rice. Not final animation.</Text>
  </ScrollView>;
}
