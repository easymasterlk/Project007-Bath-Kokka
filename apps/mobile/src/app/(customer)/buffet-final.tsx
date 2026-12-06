import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, Image, Pressable, Text, View, ScrollView, SafeAreaView, Platform, StatusBar, useWindowDimensions, type ImageSourcePropType } from 'react-native';

// Bath Kokka V3.8 — two-direction UI-only buffet prototype with fixed head and neck baked into every character frame. No backend or order writes.
const A = {
  background: require('../../../assets/buffet/environment/background.png'),
  table: require('../../../assets/buffet/environment/table-surface.webp'),
  pot: require('../../../assets/buffet/pots/pot-base.png'),
  rim: require('../../../assets/buffet/pots/pot-rim.png'),
};
type Direction = 'left'|'center';
type Frame = { index:number; durationMs:number; plateCenter:{x:number;y:number}; spoonCenter:{x:number;y:number}; carrying:boolean; reveal:boolean };
type Meta = {frameWidth:number;frameHeight:number;columns:number;rows:number;frames:Frame[]};
const SW=360, CW=360, STAGE_H=380, POT_OFFSET_Y=8, FRONT_RIM_Y=32, PITCH=112, POT_H=145, SPEED=1.15;
const LEFT_META = require('../../../assets/buffet/animation/v3/reach/left-cycle.json') as Meta;
const CENTER_META = require('../../../assets/buffet/animation/v3/reach/center-cycle.json') as Meta;
const POT_Y=15+(LEFT_META.frames.find(f=>f.carrying)!.spoonCenter.y*CW/LEFT_META.frameWidth)-33.5+POT_OFFSET_Y;
function makeCycle(meta:Meta,sprite:ImageSourcePropType,patch:ImageSourcePropType,cx:number,rect:[number,number,number,number]) {
  const frames=meta.frames, sx=CW/meta.frameWidth, sy=sx, ch=meta.frameHeight*sy;
  const scoop=frames.find(f=>f.carrying)!;
  const cy=POT_Y-scoop.spoonCenter.y*sy+33.5-POT_OFFSET_Y;
  const starts=frames.map((_,i)=>frames.slice(0,i).reduce((sum,f)=>sum+f.durationMs*SPEED,0));
  const total=frames.reduce((sum,f)=>sum+f.durationMs*SPEED,0);
  const revealIndex=frames.findIndex(f=>f.reveal), revealAt=starts[revealIndex], landAt=revealAt+115;
  return {meta,sprite,patch,frames,sx,sy,ch,cx,cy,scoop,starts,total,revealAt,landAt,pourFrame:frames[revealIndex],lastLoadedFrame:frames[revealIndex-1],potX:cx+scoop.spoonCenter.x*sx,rect:{x:cx+rect[0]*sx,y:cy+rect[1]*sy,w:rect[2]*sx,h:rect[3]*sy}};
}
const CYCLES={
 left:makeCycle(LEFT_META,require('../../../assets/buffet/animation/v3/reach/left-cycle-fixed.png'),require('../../../assets/buffet/animation/v3/reach/left-scoop-patch.png'),0,[16,184,107,85]),
 center:makeCycle(CENTER_META,require('../../../assets/buffet/animation/v3/reach/center-cycle-fixed.png'),require('../../../assets/buffet/animation/v3/reach/center-scoop-patch.png'),42,[58,157,96,97]),
};
const DIRECTIONS:Direction[]=['left','center'];
 // Baked character frames have 140 transparent/character pixels above original body origin.
const HEAD_ROOM=125, FRAME_TOP_PAD=140;
const C={cream:'#FFF1D8',muted:'#E7C6A0',dark:'#28180F',panel:'#56331F',border:'#A7734B',gold:'#F5C34F',orange:'#C94D21',green:'#436E37'};
const SERIF=Platform.select({ios:'Georgia',android:'serif',default:'serif'});
const PAD_LEFT=CYCLES.left.potX-PITCH/2;
const PAD_RIGHT=SW-CYCLES.left.potX-PITCH/2;
type Food = { id:string; name:string; kind:'rice'|'curry'|'protein'; fill:ImageSourcePropType; portion:ImageSourcePropType };
const MENU: Food[] = [
  {id:'rice',name:'White rice',kind:'rice',fill:require('../../../assets/buffet/food/white-rice/rice-fill.png'),portion:require('../../../assets/buffet/food/white-rice/rice-portion.png')},
  {id:'dhal',name:'Dhal',kind:'curry',fill:require('../../../assets/buffet/food/dhal/dhal-fill.png'),portion:require('../../../assets/buffet/food/dhal/dhal-portion.png')},
  {id:'beans',name:'Beans',kind:'curry',fill:require('../../../assets/buffet/food/beans/beans-fill.png'),portion:require('../../../assets/buffet/food/beans/beans-portion.png')},
  {id:'sambol',name:'Sambol',kind:'curry',fill:require('../../../assets/buffet/food/sambol/sambol-fill.png'),portion:require('../../../assets/buffet/food/sambol/sambol-portion.png')},
  {id:'potato',name:'Potato',kind:'curry',fill:require('../../../assets/buffet/food/potato/potato-fill.png'),portion:require('../../../assets/buffet/food/potato/potato-portion.png')},
  {id:'chicken',name:'Chicken',kind:'protein',fill:require('../../../assets/buffet/food/chicken/chicken-fill.png'),portion:require('../../../assets/buffet/food/chicken/chicken-portion.png')},
 ];
type Slot = 'rice'|'c1'|'c2'|'c3'|'c4'|'protein';
const CURRIES: Slot[] = ['c1','c2','c3','c4'];
const ZONES: Record<Slot, [number,number,number,number]> = {
  rice: [-17,-18,42,24], c1: [-37,-10,25,16], c2: [15,-10,25,16],
  c3: [-31,2,23,13], c4: [11,2,23,13], protein: [-10,4,20,12],
};
type Draft = Partial<Record<Slot,Food>>;

export default function BuffetFinal() {
  const {width} = useWindowDimensions();
  const k = Math.max(0.1,Math.min(width,480)/SW);
  const [progress] = useState(() => new Animated.Value(0));
  const running = useRef<Animated.CompositeAnimation|null>(null);
  const row = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const settle = useRef<ReturnType<typeof setTimeout>|null>(null);
  const lock = useRef(false);
  const mounted = useRef(true);
  const [loaded,setLoaded] = useState<Partial<Record<Direction,boolean>>>({});
  const ready=DIRECTIONS.every(d=>loaded[d]);
  const [direction,setDirection]=useState<Direction>('left');
  const scrollX=useRef(0);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState(false);
  const [veg,setVeg] = useState(true);
  const [cartCount,setCartCount] = useState(0);
  const [draft,setDraft] = useState<Draft>({});
  const [active,setActive] = useState<{food:Food;slot:Slot}|null>(null);
  const [message,setMessage] = useState('Swipe the buffet and tap the rice pot first.');
  const menu = MENU.filter(f=>!veg || f.kind!=='protein');
  const cycle=CYCLES[direction];
  const {meta,frames,sx,sy,cx:CX,cy:CY,ch:CH,scoop,starts,total,revealAt,landAt,pourFrame,lastLoadedFrame,potX,rect:SCOOP_RECT}=cycle;
  const SCOOP_FRAME=scoop.index, SCOOP_PATCH=cycle.patch, potY=POT_Y;
  useEffect(()=>{mounted.current=true;return ()=>{mounted.current=false;if(settle.current!==null)clearTimeout(settle.current);running.current?.stop();lock.current=false;}},[]);
  const b = (x:number,y:number,w:number,h:number) => ({position:'absolute' as const,left:x*k,top:y*k,width:w*k,height:h*k});
  function step(values:number[]) {
    const inputRange=[0],outputRange=[values[0]];
    for(let i=1;i<values.length;i++){
      inputRange.push(starts[i]-0.001,starts[i]);outputRange.push(values[i-1],values[i]);
    }
    inputRange.push(total);outputRange.push(values[values.length-1]);
    return progress.interpolate({inputRange,outputRange,extrapolate:'clamp'});
  }
  const spriteX=step(frames.map(f=>-(f.index%meta.columns)*CW*k));
  const spriteY=step(frames.map(f=>-Math.floor(f.index/meta.columns)*(CH+FRAME_TOP_PAD*sy)*k));
  function follow(which:'plateCenter'|'spoonCenter',dx:number,dy:number){
    return [{translateX:step(frames.map(f=>(CX+f[which].x*sx+dx)*k))},{translateY:step(frames.map(f=>(f[which].y*sy+CY+dy)*k))}];
  }
  const zone=ZONES[active?.slot??'c1'];
  const [zx,zy,zw,zh]=zone;
  const dropProgress=progress.interpolate({inputRange:[0,revealAt,landAt,total],outputRange:[0,0,1,1],extrapolate:'clamp'});
  const dropOpacity=progress.interpolate({inputRange:[0,revealAt-0.01,revealAt,landAt-12,landAt,total],outputRange:[0,0,1,1,0,0],extrapolate:'clamp'});
  const dropX=dropProgress.interpolate({inputRange:[0,1],outputRange:[(CX+lastLoadedFrame.spoonCenter.x*sx-9)*k,(CX+pourFrame.plateCenter.x*sx+zx+zw/2-9)*k]});
  const dropY=dropProgress.interpolate({inputRange:[0,1],outputRange:[(CY+lastLoadedFrame.spoonCenter.y*sy-6)*k,(CY+pourFrame.plateCenter.y*sy+zy+zh/2-6)*k]});
  const portionOpacity=progress.interpolate({inputRange:[0,landAt-24,landAt+65,total],outputRange:[0,0,1,1],extrapolate:'clamp'});
  const portionScale=progress.interpolate({inputRange:[0,landAt-24,landAt+65,landAt+135,total],outputRange:[0.72,0.72,1.05,1,1],extrapolate:'clamp'});
  const contactOpacity=step(frames.map(f=>f.index===SCOOP_FRAME?1:0));
  function pick(food:Food,index:number){
    if(lock.current||!ready||error)return;
    const existing=(Object.keys(draft) as Slot[]).find(s=>draft[s]?.id===food.id);
    if(existing){
      if(existing==='rice'){setMessage('Rice is already served. Reset the plate to start over.');return;}
      setDraft(prev=>{const next={...prev};delete next[existing];return next;});setMessage(food.name+' removed.');return;
    }
    if(food.kind!=='rice'&&!draft.rice){setMessage('Serve rice first.');return;}
    const slot:Slot|undefined=food.kind==='rice'?'rice':food.kind==='protein'?'protein':CURRIES.find(s=>!draft[s]);
    if(!slot){setMessage('Choose up to four curries. Tap a selected curry to remove it.');return;}
    // Choose the reachable station nearest to the selected physical pot, never swap food images.
    const center=PAD_LEFT+index*PITCH+PITCH/2;
    const maxScroll=Math.max(0,PAD_LEFT+menu.length*PITCH+PAD_RIGHT-SW);
    const candidates=DIRECTIONS.map(d=>({d,x:center-CYCLES[d].potX})).filter(c=>c.x>=-0.01&&c.x<=maxScroll+0.01);
    candidates.sort((a,b)=>Math.abs(a.x-scrollX.current)-Math.abs(b.x-scrollX.current));
    const visibleX=center-scrollX.current;
    const preferred:Direction=visibleX<(CYCLES.left.potX+CYCLES.center.potX)/2?'left':'center';
    const target=candidates.find(c=>c.d===preferred)??candidates[0]??{d:'left' as Direction,x:index*PITCH};
    const targetX=Math.max(0,Math.min(maxScroll,target.x));
    const playTotal=CYCLES[target.d].total;
    lock.current=true;setBusy(true);setMessage('Serving '+food.name+'…');
    progress.setValue(0);setDirection(target.d);setActive({food,slot});
    row.current?.scrollTo({x:targetX*k,animated:true});
    settle.current=setTimeout(()=>{
      settle.current=null;if(!mounted.current)return;
      row.current?.scrollTo({x:targetX*k,animated:false}); scrollX.current=targetX;
      const animation=Animated.timing(progress,{toValue:playTotal,duration:Math.round(playTotal),easing:Easing.linear,useNativeDriver:true,isInteraction:false});
      running.current=animation;
      animation.start(({finished})=>{
        if(!mounted.current)return;
        if(finished){setDraft(prev=>({...prev,[slot]:food}));setMessage(food.name+' served.');}
        else setMessage('Serving interrupted. Tap the pot again.');
        setActive(null);setBusy(false);lock.current=false;
      });
    },350);
  }
  function reset(){if(lock.current)return;progress.setValue(0);setDraft({});setActive(null);setDirection('left');scrollX.current=0;row.current?.scrollTo({x:0,animated:false});setMessage('Serve rice first.');}
  function changeMode(){if(lock.current)return;setVeg(!veg);if(!veg)setDraft(prev=>{const next={...prev};delete next.protein;return next;});scrollX.current=0;row.current?.scrollTo({x:0,animated:false});}
  const count=CURRIES.filter(s=>draft[s]).length;
  const renderPortion=(slot:Slot,food:Food,pending=false)=>{
    const [x,y,w,h]=ZONES[slot];
    return <Animated.View key={slot+(pending?'-pending':'')} pointerEvents="none" style={[b(0,0,w,h),{opacity:pending?portionOpacity:1,transform:[...follow('plateCenter',x,y),{scale:pending?portionScale:1}]}]}><Image source={food.portion} resizeMode="contain" fadeDuration={0} style={{width:'100%',height:'100%'}}/></Animated.View>;
  };
  const canAdd=!busy&&ready&&!error&&!!draft.rice&&count>0;
  function addPreview(){
    if(!canAdd||lock.current)return;
    setCartCount(n=>n+1);
    setMessage('Plate added to the local preview cart. No order submitted.');
  }
  function removeSlot(slot:Slot){
    if(lock.current||slot==='rice'||!draft[slot])return;
    const name=draft[slot]!.name;
    setDraft(prev=>{const next={...prev};delete next[slot];return next;});
    setMessage(name+' removed.');
  }
  return <SafeAreaView style={{flex:1,backgroundColor:C.dark}}>
    <StatusBar barStyle="light-content" />
    <View style={{flex:1,backgroundColor:C.dark}}>
      <Image source={A.background} resizeMode="cover" style={{position:'absolute',width:'100%',height:'100%',opacity:0.38}}/>
      <View pointerEvents="none" style={{position:'absolute',top:0,bottom:0,left:0,right:0,backgroundColor:'#1B0E08A6'}}/>
      <ScrollView showsVerticalScrollIndicator={false} style={{flex:1}} contentContainerStyle={{alignItems:'center',paddingTop:Platform.OS==='android'?Math.max(12,StatusBar.currentHeight??0):8,paddingBottom:18}}>
        <View style={{width:SW*k}}>
          <View style={{paddingHorizontal:17*k,paddingBottom:12*k,backgroundColor:'#28180FDD'}}>
            <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:12*k}}>
              <Text accessibilityRole="header" style={{color:C.cream,fontSize:24*k,fontWeight:'900',letterSpacing:-0.7}}>bath kokka.<Text style={{color:'#8DA952'}}> ❧</Text></Text>
              <Pressable accessibilityRole="button" accessibilityLabel={'Preview cart, '+cartCount+' plates'} onPress={()=>Alert.alert('Preview cart',cartCount+' plate(s) added locally. Ordering is not connected.')} style={{minWidth:48*k,height:43*k,paddingHorizontal:10*k,borderRadius:24*k,backgroundColor:'#79503288',borderWidth:1,borderColor:'#AC785666',alignItems:'center',justifyContent:'center'}}>
                <Text style={{fontSize:20*k,color:C.cream}}>🛒</Text>
                {cartCount>0&&<View style={{position:'absolute',right:-3,top:-4,minWidth:19,height:19,borderRadius:10,backgroundColor:C.orange,alignItems:'center',justifyContent:'center'}}><Text style={{color:'#fff',fontSize:11,fontWeight:'700'}}>{cartCount}</Text></View>}
              </Pressable>
            </View>
            <Text style={{fontFamily:SERIF,fontWeight:'700',fontSize:31*k,letterSpacing:-0.6,color:C.cream}}>Build your plate</Text>
            <View style={{width:76*k,height:3*k,borderRadius:2,backgroundColor:C.gold,marginTop:6*k,marginBottom:8*k}}/>
            <Text style={{color:C.cream,fontSize:14*k,lineHeight:19*k}}>Choose rice and up to 4 curries{`\n`}from our village buffet.</Text>
          </View>
          {/* Continuous background; existing buffet geometry is translated together. */}
          <View style={{width:SW*k,height:(STAGE_H+HEAD_ROOM)*k,overflow:'hidden',backgroundColor:'#6B412A'}}>
            <Image source={A.background} resizeMode="cover" style={b(0,0,SW,STAGE_H+HEAD_ROOM)}/>
            <View style={{position:'absolute',left:0,top:HEAD_ROOM*k,width:SW*k,height:STAGE_H*k,overflow:'visible'}}>
      {DIRECTIONS.map(d=>{
        const c=CYCLES[d], visible=d===direction;
        return <View key={d} pointerEvents="none" style={[b(c.cx,c.cy-FRAME_TOP_PAD*c.sy,CW,c.ch+FRAME_TOP_PAD*c.sy),{overflow:'hidden',opacity:visible?1:0}]}>
          <Animated.View style={{width:CW*k*c.meta.columns,height:(c.ch+FRAME_TOP_PAD*c.sy)*k*c.meta.rows,transform:[{translateX:visible?spriteX:0},{translateY:visible?spriteY:0}]}}>
            <Image source={c.sprite} resizeMode="stretch" resizeMethod="scale" fadeDuration={0} onLoad={()=>setLoaded(prev=>prev[d]?prev:{...prev,[d]:true})} onError={()=>setError(true)} style={{width:CW*k*c.meta.columns,height:(c.ch+FRAME_TOP_PAD*c.sy)*k*c.meta.rows}}/>
          </Animated.View>
        </View>;
      })}
      {(['rice',...CURRIES,'protein'] as Slot[]).map(slot=>draft[slot]&&renderPortion(slot,draft[slot]!))}
      {active&&renderPortion(active.slot,active.food,true)}
      <Image source={A.table} resizeMode="stretch" style={b(0,potY+74,360,STAGE_H-potY-74)}/>
      <ScrollView ref={row} horizontal onScroll={e=>{scrollX.current=e.nativeEvent.contentOffset.x/k;}} scrollEventThrottle={16} showsHorizontalScrollIndicator={false} scrollEnabled={!busy} decelerationRate="fast" bounces={false} overScrollMode="never" style={b(0,potY,SW,POT_H)} contentContainerStyle={{paddingLeft:PAD_LEFT*k,paddingRight:PAD_RIGHT*k}}>
        {menu.map((food,index)=>{
          const selected=Object.values(draft).some(f=>f?.id===food.id);
          return <Pressable key={food.id} onPress={()=>pick(food,index)} disabled={busy||!ready||error} accessibilityRole="button" accessibilityLabel={'Serve '+food.name} accessibilityState={{selected,disabled:busy||!ready||error}} style={{width:PITCH*k,height:POT_H*k}}>
            <Image source={A.pot} resizeMode="stretch" style={b(-16.5,0,145,116)}/>
            <Image source={food.fill} resizeMode="stretch" style={b(11,15,90,37)}/>
            <Image source={A.rim} resizeMode="stretch" style={b(-16.5,0,145,116)}/>
            {selected&&<View pointerEvents="none" style={{position:'absolute',left:11*k,right:11*k,top:91*k,height:23*k,borderRadius:18*k,borderWidth:2*k,borderColor:C.gold,backgroundColor:'#F5C34F22'}}/>}
            <Text numberOfLines={1} style={{position:'absolute',top:115*k,left:3*k,right:3*k,textAlign:'center',color:'#302319',backgroundColor:selected?C.gold:'#F4DDB4',paddingVertical:4*k,paddingHorizontal:2*k,borderRadius:5*k,borderWidth:selected?1.5:0,borderColor:'#FFF5D8',fontFamily:SERIF,fontStyle:'italic',fontSize:Math.max(11,13*k),fontWeight:'700'}}>{food.name}{selected?' ✓':''}</Text>
          </Pressable>;
        })}
      </ScrollView>
      {active&&<>
        {/* Approved V3 occlusion: opaque hand above rear rim, front rim in front. */}
        <Animated.View pointerEvents="none" style={[b(SCOOP_RECT.x,SCOOP_RECT.y,SCOOP_RECT.w,SCOOP_RECT.h),{opacity:contactOpacity}]}><Image source={SCOOP_PATCH} resizeMode="stretch" fadeDuration={0} style={{width:'100%',height:'100%'}}/></Animated.View>
        <Animated.View pointerEvents="none" style={[b(CX+scoop.spoonCenter.x*sx-16,CY+scoop.spoonCenter.y*sy-13,32,18),{opacity:contactOpacity}]}><Image source={active.food.portion} resizeMode="contain" fadeDuration={0} style={{width:'100%',height:'100%'}}/></Animated.View>
        <Animated.View pointerEvents="none" style={[b(potX-72.5,potY+FRONT_RIM_Y,145,116-FRONT_RIM_Y),{overflow:'hidden',opacity:contactOpacity}]}><Image source={A.rim} resizeMode="stretch" style={b(0,-FRONT_RIM_Y,145,116)}/></Animated.View>
        <Animated.View pointerEvents="none" style={[b(0,0,22,12),{opacity:step(frames.map(f=>f.carrying&&f.index!==SCOOP_FRAME?1:0)),transform:follow('spoonCenter',-11,-9)}]}><Image source={active.food.portion} resizeMode="contain" fadeDuration={0} style={{width:'100%',height:'100%'}}/></Animated.View>
        <Animated.View pointerEvents="none" style={[b(0,0,18,12),{opacity:dropOpacity,transform:[{translateX:dropX},{translateY:dropY}]}]}><Image source={active.food.portion} resizeMode="contain" fadeDuration={0} style={{width:'100%',height:'100%'}}/></Animated.View>
      </>}
            </View>
          </View>
          <View style={{paddingHorizontal:12*k,paddingTop:8*k,backgroundColor:'#28180FE6'}}>
            <Text style={{textAlign:'center',color:C.cream,fontSize:13*k,marginBottom:10*k}}>‹   Swipe to explore more curries   ›</Text>
            <View style={{flexDirection:'row',alignItems:'center',backgroundColor:C.panel,borderWidth:1,borderColor:C.border,borderRadius:15*k,paddingHorizontal:10*k,paddingVertical:12*k,gap:7*k}}>
              <View style={{flexDirection:'row',alignItems:'center',gap:5*k}}>
                <View style={{width:41*k,height:41*k,borderRadius:23*k,borderWidth:1,borderColor:C.border,alignItems:'center',justifyContent:'center',backgroundColor:'#46602C'}}>
                  {draft.rice?<Image source={draft.rice.portion} resizeMode="contain" style={{width:38*k,height:31*k}}/>:<Text style={{color:C.muted,fontSize:19*k}}>–</Text>}
                </View>
                <Text style={{color:C.cream,fontSize:13*k,fontWeight:'600'}}>Rice{draft.rice?' ✓':''}</Text>
              </View>
              <View style={{height:33*k,width:1,backgroundColor:C.border}}/>
              <View style={{alignItems:'center',paddingHorizontal:2*k}}><Text style={{fontSize:11*k,color:C.muted}}>Curries</Text><Text style={{fontSize:17*k,color:C.cream,fontWeight:'700'}}>{count} / 4</Text></View>
              <View style={{flex:1,flexDirection:'row',justifyContent:'space-between',gap:3*k}}>
                {CURRIES.map(slot=>{const food=draft[slot];return <Pressable key={slot} accessibilityRole="button" accessibilityLabel={food?'Remove '+food.name:'Empty curry slot'} disabled={busy||!food} onPress={()=>removeSlot(slot)} style={{width:29*k,height:29*k,borderRadius:16*k,borderWidth:1.5,borderColor:food?C.gold:C.border,borderStyle:food?'solid':'dashed',backgroundColor:food?'#8B562B':'#402416',alignItems:'center',justifyContent:'center'}}>{food&&<Image source={food.portion} resizeMode="contain" style={{width:26*k,height:25*k}}/>}</Pressable>})}
              </View>
            </View>
            {draft.protein&&<Pressable disabled={busy} onPress={()=>removeSlot('protein')} style={{alignSelf:'flex-start',paddingTop:7*k}}><Text style={{color:C.muted,fontSize:12*k}}>Protein: {draft.protein.name}  ×</Text></Pressable>}
            <Text accessibilityLiveRegion="polite" style={{color:C.muted,fontSize:12*k,lineHeight:17*k,marginTop:9*k,minHeight:18*k}}>{error?'Sprite image failed to load.':!ready?'Loading buffet…':message}</Text>
            <View style={{flexDirection:'row',gap:8*k,marginTop:8*k,marginBottom:10*k}}>
              <Pressable accessibilityRole="button" disabled={busy} onPress={changeMode} style={{flex:1,padding:9*k,borderRadius:20*k,backgroundColor:veg?'#365631':'#754128',borderWidth:1,borderColor:veg?'#739B5A':C.border,opacity:busy?0.6:1}}><Text style={{color:C.cream,fontWeight:'600',fontSize:12*k,textAlign:'center'}}>{veg?'Vegetarian':'Non-veg'}</Text></Pressable>
              <Pressable accessibilityRole="button" disabled={busy} onPress={reset} style={{flex:1,padding:9*k,borderRadius:20*k,borderWidth:1,borderColor:C.border,backgroundColor:'#3B2317',opacity:busy?0.6:1}}><Text style={{color:C.cream,fontWeight:'600',fontSize:12*k,textAlign:'center'}}>↺  Reset plate</Text></Pressable>
            </View>
            <Pressable accessibilityRole="button" accessibilityState={{disabled:!canAdd}} disabled={!canAdd} onPress={addPreview} style={{paddingVertical:15*k,borderRadius:15*k,backgroundColor:C.orange,borderWidth:1,borderColor:'#F28C54',opacity:canAdd?1:0.5}}><Text style={{color:'#fff',fontWeight:'800',fontSize:19*k,textAlign:'center'}}>🛒  Add to cart</Text></Pressable>
            <Text style={{color:C.muted,fontSize:10*k,textAlign:'center',marginTop:7*k}}>UI preview · No orders submitted</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  </SafeAreaView>;
}
