/* global THREE */
window.createBattlefield = function createBattlefield(canvas) {
  const T = THREE;
  const renderer = new T.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36,2,.1,100);
  scene.add(new T.HemisphereLight(0xa7cce0,0x75604b,2.05));
  const moon = new T.DirectionalLight(0xc6e2ff,2.2);
  moon.position.set(-4,10,-7);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024,1024);
  Object.assign(moon.shadow.camera,{left:-11,right:11,top:10,bottom:-10,far:35});
  moon.shadow.normalBias=.025;
  scene.add(moon);
  const fill = new T.DirectionalLight(0xffc192,1.15);
  fill.position.set(2,4,7);
  scene.add(fill);

  let seed = 73;
  function rand() {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return seed/4294967296;
  }
  function finish(color, roughness=.7, metalness=0, map=null) {
    return new T.MeshStandardMaterial({color,roughness,metalness,map});
  }
  function grain() {
    const paper = document.createElement('canvas');
    paper.width=128; paper.height=256;
    const brush=paper.getContext('2d');
    brush.fillStyle='#a99278';
    brush.fillRect(0,0,128,256);
    for(let i=0;i<420;i++){
      brush.strokeStyle=i%4?'rgba(35,22,17,.13)':'rgba(243,211,168,.20)';
      const u=rand()*128,v=rand()*256;
      brush.beginPath();
      brush.moveTo(u,v);
      brush.bezierCurveTo(u+rand()*6,v+16,u-rand()*5,v+60,u+rand()*3,v+90);
      brush.stroke();
    }
    const texture=new T.CanvasTexture(paper);
    texture.colorSpace=T.SRGBColorSpace;
    return texture;
  }
  const timberTexture=grain();
  const boards=[0x65574d,0x796755,0x5d524b,0x827161].map(c=>finish(c,.53,.1,timberTexture));
  const wood=finish(0x4e392f,.63,.05,timberTexture);
  const iron=finish(0x263035,.38,.66);
  const steel=finish(0xccd6d8,.21,.82);
  const edge=finish(0xe5eef1,.17,.65);
  const gilt=finish(0xb89355,.33,.64);
  const rope=finish(0xb8a47c,.95);
  const skin=finish(0xa77e63,.8);
  const reed=finish(0x666b49,.94);
  const rock=finish(0x455856,.94);
  const ground=finish(0x495448,.89);
  const cloth=finish(0x722d35,.85);
  const dark=finish(0x252c32,.91);
  const lacquer=[finish(0x31556a,.39,.38),finish(0x763a33,.43,.32)];
  const braid=[finish(0xb6c4c5,.7),finish(0xd9aa75,.72)];
  const warm=new T.MeshBasicMaterial({color:0xffc174});
  const mark=new T.MeshBasicMaterial({color:0xe7cc9a});
  const cube=new T.BoxGeometry(1,1,1);
  const sphere=new T.SphereGeometry(1,12,9);
  const cylinder=new T.CylinderGeometry(1,1,1,10);
  const tapered=new T.CylinderGeometry(.62,1,1,9);
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();
    g.position.set(x,y,z);
    parent.add(g);
    return g;
  }
  function mesh(parent, geo, material, x,y,z, sx,sy,sz, shadows=true) {
    const m=new T.Mesh(geo,material);
    m.position.set(x,y,z);
    m.scale.set(sx,sy,sz);
    m.castShadow=shadows;
    m.receiveShadow=true;
    parent.add(m);
    return m;
  }
  const box=(p,m,x,y,z,w,h,d,s)=>mesh(p,cube,m,x,y,z,w,h,d,s);
  const oval=(p,m,x,y,z,w,h,d,s)=>mesh(p,sphere,m,x,y,z,w,h,d,s);
  function beam(p,m,a,b,w,d=w,round=false) {
    const start=new T.Vector3(...a),end=new T.Vector3(...b);
    const v=end.clone().sub(start),mid=start.addScaledVector(v,.5);
    const object=mesh(p,round?cylinder:cube,m,mid.x,mid.y,mid.z,w,v.length(),d);
    object.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
    return object;
  }

  function samurai(enemy) {
    const n=enemy?1:0;
    const plate=lacquer[n], cord=braid[n];
    const root=group(scene);
    const torso=group(root,0,.92,0);
    for(const sign of [-1,1]){
      const leg=group(root,sign*.17,.83,0);
      leg.rotation.z=sign*.14;
      beam(leg,dark,[0,0,0],[0,-.42,sign*.08],.24,.24);
      beam(leg,iron,[0,-.39,sign*.08],[0,-.77,sign*.12],.15,.17);
      for(let row=0;row<3;row++) box(leg,plate,0,-.49-row*.095,.10+sign*.09,.145,.072,.074);
      oval(leg,dark,0,-.80,.075+sign*.12,.11,.075,.19);
    }
    box(torso,dark,0,.06,0,.53,.22,.35);
    for(const side of [-1,1]){
      for(let row=0;row<4;row++){
        const hem=box(torso,plate,side*(.142+row*.017),.02-row*.079,.17,.235+row*.017,.079,.062);
        hem.rotation.z=side*.14;
        box(torso,cord,side*(.142+row*.017),.035-row*.079,.207,.145,.012,.012,false);
      }
      for(let row=0;row<3;row++) box(torso,plate,side*.29,.04-row*.083,-.02,.058,.082,.28);
    }
    oval(torso,dark,0,.34,0,.32,.34,.2);
    for(let row=0;row<6;row++){
      box(torso,plate,0,.17+row*.071,.16,.49+row*.022,.068,.14);
      for(let col=-2;col<=2;col++) box(torso,cord,col*.092,.19+row*.071,.234,.041,.013,.013,false);
    }
    box(torso,gilt,0,.59,.204,.21,.034,.034);
    box(torso,wood,0,.065,.188,.58,.084,.106);
    box(torso,gilt,0,.065,.25,.09,.069,.026);
    const head=group(torso,0,.73,0);
    oval(head,skin,0,.045,.043,.185,.224,.17);
    oval(head,iron,0,.192,-.023,.24,.176,.228);
    for(let i=0;i<4;i++){
      const r=mesh(head,tapered,plate,0,.13-i*.046,-.045,.23+i*.019,.064,.222+i*.026);
      r.rotation.x=.24;
    }
    oval(head,skin,0,.06,.149,.159,.125,.085);
    box(head,iron,0,.024,.196,.25,.084,.071);
    box(head,dark,0,.092,.219,.22,.021,.012);
    for(const sign of [-1,1]){
      box(head,cord,sign*.065,.093,.226,.041,.009,.008,false);
      const crest=beam(head,gilt,[0,.203,.199],[sign*(enemy?.237:.117),enemy?.397:.319,.206],.038,.035);
      crest.castShadow=false;
    }
    oval(head,gilt,0,.228,.218,.05,.056,.022,false);
    const arms=[];
    for(const sign of [-1,1]){
      const shoulder=group(torso,sign*.33,.52,.01);
      beam(shoulder,dark,[0,0,0],[sign*.09,-.26,0],.19,.2);
      for(let i=0;i<4;i++){
        box(shoulder,plate,sign*(.06+i*.022),.013-i*.071,.039,.245,.061,.257);
        box(shoulder,cord,sign*(.06+i*.022),.02-i*.071,.171,.145,.012,.01,false);
      }
      const elbow=group(shoulder,sign*.09,-.25,0);
      beam(elbow,iron,[0,0,0],[0,-.26,.025],.13,.16);
      for(let i=0;i<3;i++) box(elbow,plate,0,-.06-i*.061,.079,.117,.048,.028);
      oval(elbow,skin,0,-.265,.039,.075,.073,.067);
      arms.push({shoulder,elbow,sign});
    }
    const sword=group(root);
    const blade=group(sword,0,.22,0);
    const bladeMaterial=steel.clone();
    const cross=new T.Shape();
    cross.moveTo(-.021,0);cross.lineTo(.034,0);cross.lineTo(.065,.76);
    cross.lineTo(.048,1.04);cross.lineTo(.016,1.18);cross.lineTo(.008,.89);cross.lineTo(-.021,0);
    const bladeGeo = new T.ExtrudeGeometry(cross,{depth:.022,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.006,bevelThickness:.005});
    mesh(blade,bladeGeo,bladeMaterial,0,0,0,1,1,1);
    beam(blade,edge,[.031,.018,.03],[.064,.766,.03],.009,.005);
    mesh(sword,cylinder,gilt,0,.19,0,.105,.045,.065);
    mesh(sword,cylinder,dark,0,.013,0,.04,.32,.038);
    for(let i=0;i<6;i++){
      const wrap=box(sword,cord,0,-.099+i*.046,.038,.038,.024,.013,false);
      wrap.rotation.z=Math.PI/4;
    }
    const scabbard=beam(torso,plate,[-.38,.06,-.11],[-.84,-.28,-.36],.057,.061);
    scabbard.castShadow=false;
    return {root,torso,arms,sword,bladeMaterial};
  }
  const player=samurai(false), enemy=samurai(true);
  function lantern(parent,x,y,z) {
    const lamp=group(parent,x,y,z);
    box(lamp,warm,0,0,0,.24,.31,.24);
    for(const x of [-.14,.14]) for(const z of [-.14,.14]) box(lamp,wood,x,0,z,.035,.41,.035);
    box(lamp,wood,0,.19,0,.34,.052,.34);
    box(lamp,wood,0,-.19,0,.31,.05,.31);
    const roof=mesh(lamp,tapered,iron,0,.24,0,.232,.11,.232);
    roof.rotation.y=Math.PI/4;
    const glow=new T.PointLight(0xffab58,5,6,2);
    glow.position.y=.06;
    lamp.add(glow);
    return glow;
  }
  const flags=[];
  function banner(parent,x,y,z,angle) {
    const unit=group(parent,x,y,z);
    unit.rotation.y=angle;
    beam(unit,wood,[0,0,0],[0,3,0],.045,.045,true);
    beam(unit,wood,[0,2.95,0],[.91,2.95,0],.038,.038,true);
    const geo=new T.PlaneGeometry(.82,1.46,12,18);
    const flag=mesh(unit,geo,cloth.clone(),.46,2.17,0,1,1,1);
    flag.material.side=T.DoubleSide;
    const emblem=mesh(unit,new T.RingGeometry(.137,.165,24),mark,.46,2.27,.026,1,1,1,false);
    const diamond=box(unit,mark,.46,2.27,.03,.099,.099,.009,false);
    diamond.rotation.z=Math.PI/4;
    flags.push({flag,emblem,diamond,phase:rand()*6});
  }
  function reeds(parent,x,z,radius,count) {
    for(let i=0;i<count;i++){
      const u=x+(rand()-.5)*radius,v=z+(rand()-.5)*radius,h=.28+rand()*.73;
      beam(parent,reed,[u,-.14,v],[u+(rand()-.66)*.6,h,v+.16],.016,.021);
      oval(parent,rope,u-.055,h,v+.16,.024,.078,.022,false);
    }
  }
  const shore=group(scene);
  const far=group(scene);
  for(let i=0;i<17;i++){
    const x=-26+i*3.3;
    const height=1.8+rand()*4.5;
    const peak=mesh(far,new T.ConeGeometry(1,1,6),finish(i%2?0x3a5057:0x506263),x,-.5+height*.39,-13-rand()*12,5+rand()*4,height,5,false);
    peak.rotation.y=rand()*6;
  }
  for(let i=0;i<26;i++){
    const x=-16+i*1.2,z=-8-rand()*2.5,h=1.5+rand()*3.8;
    const tree=group(shore,x,-.52,z);
    beam(tree,wood,[0,0,0],[.05,h,0],.1,.1,true);
    for(let tier=0;tier<3;tier++){
      mesh(tree,new T.ConeGeometry(1,1,7),ground,.05,h*(.64+tier*.18),0,h*(.26-tier*.048),h*.51,h*(.18-tier*.034),false);
    }
  }
  for(let i=0;i<22;i++) oval(shore,rock,-14+i*1.4,-.35,-6.2+rand(),.9+rand(),.3+rand()*.45,.65+rand(),false);
  const gatehouse=group(shore,-5.4,-.1,-5.4);
  box(gatehouse,wood,0,.64,0,2.35,1.65,1.55);
  for(const side of [-1,1]){
    const roof=box(gatehouse,iron,0,1.65,side*.55,2.95,.12,1.36);
    roof.rotation.x=side*.38;
    for(let i=0;i<12;i++){
      const tile=box(gatehouse,iron,-1.38+i*.25,1.7,side*.55,.06,.061,1.46);
      tile.rotation.x=side*.38;
    }
  }
  box(gatehouse,warm,-.45,.85,.79,.48,.46,.023);
  for(const x of [-.65,-.45,-.25]) box(gatehouse,wood,x,.85,.81,.032,.49,.037);
  lantern(gatehouse,.65,1.02,.96);

  const waterMat=new T.ShaderMaterial({
    uniforms:{time:{value:0},night:{value:0}},
    vertexShader:`varying vec3 surface; void main(){surface=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 surface; uniform float time; uniform float night;
      void main(){
        vec2 p=surface.xz;
        float a=sin(p.y*17.+p.x*.8+sin(p.x*1.93+time)*1.15-time*2.6);
        float b=sin(p.y*31.-p.x*2.1+time*3.1)*.42;
        float r=pow(max(0.,(a+b)*.7),6.);
        vec3 deep=mix(vec3(.037,.097,.105),vec3(.022,.047,.084),night);
        vec3 fog=mix(vec3(.27,.38,.39),vec3(.13,.21,.33),night);
        vec3 c=mix(deep,fog,clamp((-p.y+1.)*.044,0.,.88));
        c+=r*vec3(.12,.19,.22);
        c+=exp(-pow((p.x-3.9+.22*a)*1.1,2.))*r*vec3(.24,.106,.031);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
  const water=mesh(scene,new T.PlaneGeometry(125,100),waterMat,0,-.58,-13,1,1,1,false);
  water.rotation.x=-Math.PI/2;

  const bridge=group(scene);
  for(let i=0;i<33;i++){
    const x=-10+i*.405;
    const deck=box(bridge,boards[i%4],x,-.12,(rand()-.5)*.035,.389,.16,2.74);
    deck.rotation.y=(rand()-.5)*.022;
    for(const z of [-1.02,1.02]) mesh(bridge,cylinder,iron,x,.0,z,.028,.029,.028,false);
  }
  for(const z of [-1.18,1.18]){
    box(bridge,wood,-3.5,-.27,z,13.1,.25,.23);
    for(let i=0;i<7;i++){
      const x=-9+i*1.96;
      if(z>0&&i>3&&i<7) continue;
      box(bridge,wood,x,.09,z,.155,1.38,.155);
      box(bridge,iron,x,.68,z,.19,.085,.19);
      if(z<0) box(bridge,wood,x+.86,.42,z,1.71,.094,.096);
    }
  }
  banner(bridge,-4.6,-.08,-1.42,.18);
  lantern(bridge,-3.8,.85,-1.43);
  lantern(bridge,2.85,.46,-1.29);
  const mooringMaterial=rope.clone();
  const mooring=group(bridge);
  const shoreTie=group(mooring,2.92,.33,.88);
  const vesselTie=group(mooring,4.4,-.24,1.95);
  beam(shoreTie,mooringMaterial,[0,0,0],[.74,-.285,.535],.047,.047,true);
  beam(vesselTie,mooringMaterial,[0,0,0],[-.74,.285,-.535],.046,.046,true);

  function boat(parent,x,y,z,scale) {
    const vessel=group(parent,x,y,z);
    vessel.scale.setScalar(scale);
    const outline=new T.Shape();
    outline.moveTo(-4.1,0);outline.lineTo(-3.13,-.98);outline.lineTo(2.9,-.98);outline.lineTo(4.35,0);
    outline.lineTo(2.9,.98);outline.lineTo(-3.13,.98);outline.closePath();
    const base=mesh(vessel,new T.ExtrudeGeometry(outline,{depth:.14,bevelEnabled:true,bevelSegments:2,bevelSize:.08,bevelThickness:.15,steps:1}),wood,0,-.35,0,1,1,1);
    base.rotation.x=-Math.PI/2;
    for(let i=-8;i<=8;i++){
      const x=i*.42;
      box(vessel,boards[(i+8)%4],x,-.078,0,.397,.13,1.83-Math.max(0,Math.abs(i)-6)*.3);
    }
    for(const s of [-1,1]){
      beam(vessel,wood,[-4.05,.13,0],[-3.03,-.02,s*1.01],.10,.09);
      beam(vessel,wood,[-3.03,-.02,s*1.01],[2.9,-.02,s*1.01],.1,.095);
      beam(vessel,wood,[2.9,-.02,s*1.01],[4.36,.18,0],.102,.09);
    }
    lantern(vessel,-2.95,.47,-.53);
    return vessel;
  }
  const ferry=boat(bridge,5.35,-.23,2.71,.66);
  const river=group(scene);
  const raft=boat(river,0,0,0,1.18);
  const riverRope=rope.clone();
  const riverBarrier=group(river);
  const chain=group(riverBarrier);
  const riverSegments=[];
  for(let i=0;i<26;i++){
    const z=-5+i*.42,z2=z+.42;
    const part=beam(chain,riverRope,[3.97,.44+z*z*.022,z],[3.97,.44+z2*z2*.022,z2],.039,.039,true);
    riverSegments.push({part, y:part.position.y, z:part.position.z});
  }
  for(const z of [-5.2,5.9]){
    box(riverBarrier,wood,4,-.18,z,.22,2.15,.22);
    lantern(riverBarrier,4,1.05,z);
  }
  const driftLogGroup=group(river);
  const wetBark=finish(0x8e6750,.8,.02,timberTexture);
  const floatingLogs=Array.from({length:3},(_,index)=>{
    const log=group(driftLogGroup);
    const bark=beam(log,wetBark,[0,0,-.86],[0,0,.86],.22,.22,true);
    bark.scale.x*=1.25;
    for(const end of [-.87,.87]){
      beam(log,boards[3],[0,0,end-.018],[0,0,end+.018],.19,.19,true);
      beam(log,wood,[0,0,end-.021],[0,0,end+.021],.086,.086,true);
    }
    beam(log,wood,[0,.03,.15],[-.26,.27,.43],.07,.07,true);
    log.rotation.y=.48-index*.20;
    return log;
  });
  const cracks=Array.from({length:3},(_,index)=>{
    const crack=group(raft,-1.5+index*1.27,.012,0);
    for(const direction of [-1,1]){
      beam(crack,dark,[-.26,0,direction*.88],[-.08,0,direction*.61],.07,.02);
      beam(crack,dark,[-.08,0,direction*.61],[-.29,0,direction*.38],.06,.02);
      beam(crack,dark,[-.29,0,direction*.38],[-.15,0,direction*.25],.045,.02);
    }
    return crack;
  });
  const fort=group(scene);
  box(fort,ground,0,-.47,-1,24,.85,12);
  for(let i=0;i<19;i++){
    const x=-8+i*.88;
    oval(fort,rock,x,.03,-2.42,.48,.26,.32);
    const h=2.45+rand()*.62;
    box(fort,boards[i%4],x,h*.51,-2.61,.75,h,.28);
    const point=mesh(fort,new T.ConeGeometry(.48,.47,4),wood,x,h+.09,-2.61,1,1,.44);
    point.rotation.y=Math.PI/4;
  }
  box(fort,wood,0,.89,-2.38,17,.15,.22);
  box(fort,wood,0,1.89,-2.38,17,.15,.22);
  const barricade=group(fort,3.3,1.65,-1.8);
  for(let i=0;i<7;i++) box(barricade,boards[i%4],(i-3)*.32,0,0,.30,2.66,.16);
  box(barricade,iron,0,-.82,.11,2.22,.1,.09);
  const gateRope=rope.clone();
  const gateTop=group(fort,2.59,2.92,-1.73);
  const gateBottom=group(fort,3.37,.68,-1.64);
  beam(gateTop,gateRope,[0,0,0],[.39,-1.12,.045],.035,.034,true);
  beam(gateBottom,gateRope,[0,0,0],[-.39,1.12,-.045],.035,.034,true);
  banner(fort,-3.6,-.04,-1.65,.12);
  lantern(fort,2.33,1.2,-1.87);
  lantern(fort,-3.6,.81,-1.65);
  reeds(fort,-4.2,1.8,2.5,20);
  reeds(shore,-5.1,-4.7,5,32);
  reefs();
  function reefs(){
    for(let i=0;i<13;i++) oval(fort,rock,rand()*12-6,.02,rand()*2+2.0,.18+rand()*.25,.12,.17,false);
  }
  const rainGeo=new T.BufferGeometry();
  const dropCount=390;
  const drops=new Float32Array(dropCount*6);
  const seeds=Array.from({length:dropCount},()=>[rand()*22-11,rand()*11,rand()*17-9,5+rand()*4]);
  rainGeo.setAttribute('position',new T.BufferAttribute(drops,3).setUsage(T.DynamicDrawUsage));
  const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xa5bbcc,transparent:true,opacity:.23,depthWrite:false}));
  rain.frustumCulled=false;
  scene.add(rain);

  const swipeMat=new T.MeshBasicMaterial({color:0xffd398,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});
  const swipe=mesh(scene,new T.RingGeometry(.70,.77,40,1,.12,Math.PI*.79),swipeMat,0,1.35,.35,1,1,1,false);
  function crescent(length, width) {
    const shape=new T.Shape();
    shape.moveTo(-.40,-length);
    shape.quadraticCurveTo(.82,0,-.40,length);
    shape.quadraticCurveTo(.82-width,0,-.40,-length);
    return new T.ShapeGeometry(shape,28);
  }
  const wave=group(scene);
  const waveMaterial=(color)=>new T.MeshBasicMaterial({
    color,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending
  });
  const waveHalo=mesh(wave,crescent(.92,.61),waveMaterial(0x54bdfb),-.05,0,0,1,1,1,false);
  const waveCore=mesh(wave,crescent(.86,.16),waveMaterial(0xe0faff),0,0,.006,1,1,1,false);
  const waveEcho=mesh(wave,crescent(.73,.15),waveMaterial(0x75dfff),-.36,.03,-.035,1,1,1,false);
  const impactRing=mesh(scene,new T.RingGeometry(.82,1,36),waveMaterial(0xe2faff),0,0,0,1,1,1,false);
  const waveStart=new T.Vector3();
  const waveEnd=new T.Vector3();
  const aimPoint=new T.Vector3();
  const clashProjection=new T.Vector3();
  function aim(route,target,point) {
    if(route==='bridge'&&target==='left') return point.set(1.22,1.38,-.04);
    if(route==='bridge') return point.set(3.66,.10,1.415);
    if(route==='river') return point.set(3.97,.45,.23);
    return point.set(2.98,1.8,-1.685);
  }
  function renderStrike(state,t) {
    const moving=state.mode==='transition'&&state.flight<1;
    wave.visible=moving;
    const impact=state.effect==='impact';
    impactRing.visible=impact;
    if(!moving&&!impact) return;
    aim(state.route,state.target,waveEnd);
    if(moving){
      waveStart.set(-.77,1.30,.34);
      wave.position.lerpVectors(waveStart,waveEnd,state.flight);
      wave.position.y+=Math.sin(state.flight*Math.PI)*.30;
      wave.quaternion.copy(camera.quaternion);
      wave.rotateZ(-.39+state.flight*.55);
      wave.scale.setScalar(.50+Math.sin(state.flight*Math.PI)*.38);
      const strength=.84+.16*Math.sin(t*55);
      waveCore.material.opacity=strength;
      waveHalo.material.opacity=.59*strength;
      waveEcho.material.opacity=.55*strength;
    }
    if(impact){
      impactRing.position.copy(waveEnd);
      impactRing.quaternion.copy(camera.quaternion);
      impactRing.scale.setScalar(.13+.97*(1-state.intensity));
      impactRing.material.opacity=state.intensity*.74;
    }
  }
  const sparksGeo=new T.BufferGeometry();
  const sparkPos=new Float32Array(42*3);
  sparksGeo.setAttribute('position',new T.BufferAttribute(sparkPos,3).setUsage(T.DynamicDrawUsage));
  const velocities=Array.from({length:42},()=>[(rand()-.5)*7,rand()*5-1,(rand()-.5)*5]);
  const sparks=new T.Points(sparksGeo,new T.PointsMaterial({color:0xffc984,size:.055,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  sparks.frustumCulled=false;
  scene.add(sparks);
  const splashMat=new T.MeshBasicMaterial({color:0xb5e0ed,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
  const ripples=Array.from({length:3},()=> {
    const ripple=mesh(scene,new T.RingGeometry(.94,1,48),splashMat.clone(),0,-.56,0,1,1,1,false);
    ripple.rotation.x=-Math.PI/2;
    return ripple;
  });
  const debrisPos=new Float32Array(32*3);
  const debrisGeo=new T.BufferGeometry();
  debrisGeo.setAttribute('position',new T.BufferAttribute(debrisPos,3).setUsage(T.DynamicDrawUsage));
  const debris=new T.Points(debrisGeo,new T.PointsMaterial({color:0xc0d9d9,size:.047,transparent:true,depthWrite:false}));
  debris.frustumCulled=false;
  scene.add(debris);
  const debrisVelocity=Array.from({length:32},()=>[(rand()-.5)*3.9,.45+rand()*2.2,(rand()-.5)*2.3]);
  const clamp=value=>Math.max(0,Math.min(value,1));
  const smooth=value=>{ const p=clamp(value); return p*p*(3-2*p); };
  function aftermathParticles(route,cut,waterX,waterZ,waterHit,gateHit) {
    const waterImpact=route!=='fort';
    const age=cut-(waterImpact?waterHit:gateHit);
    debris.visible=age>=0 && age<.42;
    if(debris.visible){
      const elapsed=age*1.85;
      debris.material.color.set(waterImpact?0xc0d9d9:0xb99c7b);
      debris.material.opacity=1-age/.42;
      for(let i=0;i<debrisVelocity.length;i++){
        const [dx,dy,dz]=debrisVelocity[i];
        debrisPos.set([waterX+dx*elapsed,(waterImpact?-.51:.08)+dy*elapsed-2.6*elapsed*elapsed,waterZ+dz*elapsed],i*3);
      }
      debrisGeo.attributes.position.needsUpdate=true;
    }
    for(let i=0;i<ripples.length;i++){
      const ring=ripples[i],life=(age-i*.065)*1.75;
      ring.visible=waterImpact&&life>0&&life<1;
      if(ring.visible){
        ring.position.x=waterX;ring.position.z=waterZ;
        ring.scale.setScalar(.13+life*(1.3-i*.16));
        ring.material.opacity=(1-life)*(.48-i*.07);
      }
    }
  }
  let lastRoute, previousWidth=0,previousHeight=0;
  let recovered=true;
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();recovered=false;});
  canvas.addEventListener('webglcontextrestored',()=>{recovered=true;previousWidth=0;});
  const look=new T.Vector3();
  const cameraAim=new T.Vector3();
  const hand=new T.Vector3();
  const swordDirection=new T.Vector3();
  const up=new T.Vector3(0,1,0);
  function animateFighter(fighter,isEnemy,state,t) {
    const {root,torso,arms,sword,bladeMaterial}=fighter;
    const attacking=isEnemy&&state.active;
    const swing=Math.max(0,1-Math.abs((state.phase-940)/185));
    const cut=state.effect==='slash'&&!isEnemy?state.intensity:0;
    const deflect=isEnemy?state.recoil:0;
    const guard=!isEnemy&&state.borrowed ? state.recoil : 0;
    const block=Math.max(state.effect==='clash'&&!isEnemy?state.intensity:0,guard*.65);
    root.position.x=(isEnemy?1:-1)*(1.25-(attacking?swing*.4:0));
    root.position.x+=deflect*.33;
    root.position.z=isEnemy?-.19-deflect*.19:.31;
    root.position.y=state.deckY;
    root.rotation.y=(isEnemy?-1:1)*1.18+deflect*.62;
    torso.position.y=.92+Math.sin(t*3+(isEnemy?1.4:0))*.015;
    torso.rotation.x=attacking?swing*.37:cut*.26-block*.17-deflect*.27;
    torso.rotation.y=(attacking?swing:cut)*-.27+deflect*.43;
    const armLift=attacking?(-1.25-swing*.95):(-.8-block*1.08-cut*.79);
    for(const {shoulder,elbow,sign} of arms){
      shoulder.rotation.x=armLift+sign*.09+deflect*.68;
      shoulder.rotation.z=-sign*.36+deflect*(sign>0?1.14:.42);
      elbow.rotation.x=-.71-sign*.17+deflect*.91;
      elbow.rotation.y=sign*.18;
    }
    root.updateMatrixWorld(true);
    hand.set(0,-.29,.04);
    arms[1].elbow.localToWorld(hand);
    root.worldToLocal(hand);
    sword.position.copy(hand);
    swordDirection.set(attacking?-.12:.2, attacking?.91-swing*1.45:.8-cut*1.3, attacking?.18+swing:.65+block*.3).normalize();
    swordDirection.x+=deflect*.92;
    swordDirection.y-=deflect*.56;
    swordDirection.z-=deflect*1.17;
    swordDirection.normalize();
    sword.quaternion.setFromUnitVectors(up,swordDirection);
    bladeMaterial.emissive.set(state.hot&&isEnemy?0xe6a343:0x000000);
    bladeMaterial.emissiveIntensity=1.9;
  }
  function render(state){
    if(!recovered) return;
    const {route,now,borrowed,aligned,target}=state;
    const t=now/1000;
    const drift=state.drift;
    if(lastRoute!==route){
      bridge.visible=route==='bridge';
      river.visible=route==='river'||!!drift;
      riverBarrier.visible=!drift;
      driftLogGroup.visible=!!drift;
      fort.visible=route==='fort';
      shore.visible=route!=='river'&&!drift;
      const haze=drift?0x354c62:route==='river'?0x3f566d:route==='fort'?0x66726b:0x657e83;
      scene.background=new T.Color(haze);
      scene.fog=new T.FogExp2(haze,route==='river'?.065:.051);
      waterMat.uniforms.night.value=river.visible?1:0;
      lastRoute=route;
    }
    const width=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight);
    if(width!==previousWidth||height!==previousHeight){
      renderer.setSize(width,height,false);
      camera.aspect=width/height;
      camera.updateProjectionMatrix();
      previousWidth=width;previousHeight=height;
    }
    const narrow=camera.aspect<1.58;
    const result=state.mode==='won'||state.mode==='transition';
    const cut=result?state.aftermath:0;
    const bridgeCut=route==='bridge'&&target==='right'&&result;
    const riverCut=route==='river'&&result;
    const gateCut=route==='fort'&&result;
    const depart=bridgeCut?smooth((cut-.15)/.85):0;
    const advance=riverCut?smooth((cut-.23)/.77):0;
    const drop=gateCut?Math.pow(clamp(cut/.40),2):0;
    const settle=gateCut&&cut>.40?Math.sin((cut-.40)*35)*Math.exp(-(cut-.40)*23)*.09:0;
    const reveal=bridgeCut?smooth(state.progress/.31):0;
    const closeUp=state.reducedMotion||!borrowed?0:state.recoil*.48;
    const cameraFollow=depart*.86+advance*.56;
    camera.position.set(
      3.15+Math.sin(t*.13)*.21+cameraFollow+reveal*1.25,
      (narrow?3.1:3.06)+reveal*1.03,
      (narrow?9.8:7.9)-state.intensity*.11-closeUp+reveal*2.13+depart*.55
    );
    look.set((route==='bridge'?.46:.3)+cameraFollow+reveal*1.45,1.07-reveal*.45,reveal*.85+depart*.42);
    if(drift){
      camera.position.set(-9.15,narrow?12.8:11.15,.02);
      look.set(2.4,-.1,0);
    }
    cameraAim.copy(look);
    camera.lookAt(cameraAim);
    const bob=Math.sin(t*2)*.05;
    raft.position.set(advance*2.7,bob,0);
    raft.rotation.z=route==='river'&&!aligned&&!riverCut ? Math.sin(t*2.7)*.027 : Math.sin(cut*Math.PI*3)*.045*(1-cut);
    ferry.position.set(5.35+depart*1.7,-.23+Math.sin(t*2)*.025,2.54+depart*1.2);
    ferry.rotation.y=-depart*.32;
    shoreTie.rotation.z=-smooth(cut*3.1)*(bridgeCut?1.40:0);
    vesselTie.rotation.z=smooth(cut*3.5)*(bridgeCut?1.65:0);
    vesselTie.position.x=4.4+depart*1.7;
    vesselTie.position.z=1.95+depart*1.2;
    mooringMaterial.emissive.set(borrowed?0x86601c:0);
    for(const {part,y,z} of riverSegments){
      const sag=riverCut?smooth(cut*4-Math.abs(z)*.17):0;
      part.position.y=y-sag*(1.12-Math.abs(z)*.095);
      part.position.z=z+Math.sign(z)*sag*.25;
      part.rotation.x=Math.PI/2+Math.atan2(z*.044,1)+Math.sign(z)*sag*.47;
    }
    riverRope.emissive.set(aligned?0x9a681b:0);
    gateRope.emissive.set(borrowed?0x86601c:0);
    barricade.position.y=1.65-drop*.32+settle;
    gateTop.rotation.z=-smooth(cut*4)*(gateCut?.47:0);
    gateBottom.rotation.z=smooth(cut*3)*(gateCut?2.55:0);
    gateBottom.position.y=.68-drop*.31;
    const fighterState={...state,deckY:route==='river'?bob:0};
    animateFighter(player,false,fighterState,t);
    animateFighter(enemy,true,fighterState,t);
    enemy.root.visible=!drift;
    raft.scale.setScalar(drift?.78:1.18);
    cracks.forEach((crack,index)=>{crack.visible=!!drift&&index<drift.damage;});
    if(drift){
      const hit=drift.hitAge<.65 ? Math.sin(drift.hitAge*21)*(1-drift.hitAge/.65) : 0;
      const sink=drift.damage===3?smooth(drift.hitAge/1.4)*1.5:0;
      raft.position.set(-.9,bob-drift.damage*.065-sink,drift.lane*1.62);
      raft.rotation.z=hit*.09-sink*.22;
      raft.rotation.x=drift.damage*.028+hit*.095;
      player.root.position.set(-2.2,raft.position.y,raft.position.z);
      player.root.rotation.y=Math.PI/2+drift.lane*.24;
      floatingLogs.forEach((log,index)=>{
        const incoming=drift.logs[index];
        log.visible=!!incoming;
        if(incoming) log.position.set(incoming.x,-.38+Math.sin(t*4+index)*.07,incoming.lane*1.62);
      });
    }else raft.rotation.x=0;
    if(bridgeCut){
      const jump=clamp((cut-.12)/.48);
      const aboard=smooth(jump);
      player.root.position.x+=aboard*(5.42+depart*.78);
      player.root.position.z+=aboard*(1.89+depart*.75);
      player.root.position.y+=Math.sin(jump*Math.PI)*.86-aboard*.19;
      player.root.rotation.y+=aboard*.42;
    }
    if(riverCut){
      player.root.position.x+=advance*2.7;
      enemy.root.position.x+=advance*2.7;
    }
    if(route==='bridge'&&result&&target==='left'){
      const retreat=smooth(cut*1.25);
      enemy.root.rotation.z=-.32*Math.sin(retreat*Math.PI);
      enemy.root.position.x+=1.12*retreat;
      enemy.root.position.z-=.36*retreat;
    }else enemy.root.rotation.z=0;
    const hasImpact=bridgeCut||riverCut||gateCut;
    const impact=hasImpact?cut:-1;
    aftermathParticles(route,impact,gateCut?3.3:riverCut?3.97:3.86,gateCut?-1.6:riverCut?.42:1.48,.23,.40);
    for(const {flag,emblem,diamond,phase} of flags){
      if(!flag.parent.parent.visible) continue;
      const p=flag.geometry.attributes.position;
      for(let i=0;i<p.count;i++){
        const x=p.getX(i)+.41;
        p.setZ(i,Math.sin(x*6-p.getY(i)*1.8+t*3+phase)*x*.19);
      }
      p.needsUpdate=true;
      const mid=Math.sin(.41*6+t*3+phase)*.077;
      emblem.position.z=mid+.053;
      diamond.position.z=mid+.061;
    }
    waterMat.uniforms.time.value=t;
    for(let i=0;i<dropCount;i++){
      const [x,y,z,speed]=seeds[i],j=i*6;
      const fall=(y+11-(t*speed)%11)%11;
      const wind=((x-fall*.15+24)%22)-11;
      drops.set([wind,fall-.3,z,wind-.077,fall+.13,z+.025],j);
    }
    rainGeo.attributes.position.needsUpdate=true;
    swipe.position.set(0,1.28,.55);
    renderStrike(state,t);
    swipe.rotation.set(.02,.11,-.60);
    swipe.scale.setScalar(1.05+state.intensity*.38);
    swipe.visible=borrowed||state.effect==='clash';
    swipeMat.opacity=state.intensity*.67+(borrowed?.21:0);
    sparks.visible=state.effect==='clash'||state.effect==='impact';
    if(sparks.visible){
      const age=(1-state.intensity)*.47;
      const point=state.effect==='impact'?aim(route,target,aimPoint):swipe.position;
      sparks.material.color.set(state.effect==='impact'?0xc2eeff:0xffc984);
      for(let i=0;i<velocities.length;i++){
        const v=velocities[i];
        sparkPos.set([point.x+v[0]*age,point.y+v[1]*age-4*age*age,point.z+v[2]*age],i*3);
      }
      sparksGeo.attributes.position.needsUpdate=true;
      sparks.material.opacity=state.intensity;
    }
    renderer.render(scene,camera);
    if (state.clashOrigin) {
      clashProjection.copy(swipe.position).project(camera);
      return {x: (clashProjection.x+1)/2, y: (1-clashProjection.y)/2};
    }
  }
  return {render};
};
