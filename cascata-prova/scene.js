/* Cascata realistica — prova separata Muse World. Solo cascata/lago ovest.
   Robot, live, backend, Capodanno: non toccati. */
(function(){
const prima = new URLSearchParams(location.search).has('prima');
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12;
document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0x9db8c8,38,95);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,220);
let yaw=0,pitch=.06,dist=21;
function cam(){const cx=-41+Math.cos(yaw)*dist, cz=19+Math.sin(yaw)*dist;
 camera.position.set(cx,4.6+pitch*14,cz); camera.lookAt(-48.5,3.6,19);}
cam();
const sun=new THREE.DirectionalLight(0xffd9a8,2.5);
sun.position.set(-18,26,42); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-30;sun.shadow.camera.right=30;sun.shadow.camera.top=30;sun.shadow.camera.bottom=-30;
sun.shadow.bias=-0.0004; scene.add(sun);
scene.add(new THREE.HemisphereLight(0xbdd8ee,0x2e4034,.85));
const fill=new THREE.DirectionalLight(0x9fc4e8,.35); fill.position.set(-60,14,-20); scene.add(fill);

function tex(key,rx,ry,srgb){const t=new THREE.TextureLoader().load(window.CASCATA_TEX[key]);
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);
 if(srgb)t.encoding=THREE.sRGBEncoding; t.anisotropy=8; return t;}
const rockMat = prima? new THREE.MeshStandardMaterial({color:0x333d59,roughness:.8,flatShading:true})
 : new THREE.MeshStandardMaterial({map:tex('rock',3,2,true),normalMap:tex('rockN',3,2),roughnessMap:tex('rockR',3,2),
   aoMap:tex('rockAO',3,2),roughness:1,vertexColors:true});
const darkRockMat = prima? rockMat
 : new THREE.MeshStandardMaterial({map:tex('rock',2,2,true),normalMap:tex('rockN',2,2),roughness:.55,color:0x8a97a3,vertexColors:true});
const groundMat = prima? new THREE.MeshStandardMaterial({color:0x244f3a,roughness:1})
 : new THREE.MeshStandardMaterial({map:tex('forest',8,8,true),normalMap:tex('forestN',8,8),roughness:1});
const woodMat = prima? new THREE.MeshStandardMaterial({color:0x8a5a3a,roughness:.9})
 : new THREE.MeshStandardMaterial({map:tex('wood',.22,.4,true),normalMap:tex('woodN',.22,.4),roughness:.85});

/* deterministic value noise */
function hash(x,y){let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);}
function noise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;
 const u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 return hash(xi,yi)*(1-u)*(1-v)+hash(xi+1,yi)*u*(1-v)+hash(xi,yi+1)*(1-u)*v+hash(xi+1,yi+1)*u*v;}
function fbm(x,y){return noise(x,y)*.55+noise(x*2.1,y*2.1)*.28+noise(x*4.3,y*4.3)*.17;}

/* sky dome gradient + sun glow */
const sky=new THREE.Mesh(new THREE.SphereGeometry(160,24,14),new THREE.ShaderMaterial({
 side:THREE.BackSide,depthWrite:false,
 vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 vP;void main(){float h=normalize(vP).y;
  vec3 c=mix(vec3(.98,.72,.48),vec3(.45,.65,.85),smoothstep(-.05,.55,h));
  c=mix(vec3(.75,.82,.88),c,smoothstep(-.25,.02,h));
  gl_FragColor=vec4(c,1.);}`}));
sky.position.set(-41,0,19);scene.add(sky);

/* ground / shore */
const ground=new THREE.Mesh(new THREE.CircleGeometry(34,40),groundMat);
ground.rotation.x=-Math.PI/2;ground.position.set(-41,-.04,19);ground.receiveShadow=true;scene.add(ground);

/* cliff: displaced wall with a channel notch where the falls pour */
function cliff(){
 const W=30,H=13,SX=prima?10:110,SY=prima?6:56;
 const g=new THREE.PlaneGeometry(W,H,SX,SY);
 const p=g.attributes.position, colors=[];
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i); // x along z-world after rotation, y up
  const v=(y+H/2)/H; // 0 bottom 1 top
  const channel=Math.exp(-Math.pow(x/2.6,2)); // notch at centre
  let d=fbm(x*.32+9,y*.32)*2.6+fbm(x*.9,y*.9)*.8;
  d-=channel*(1.5+2.2*v);           // recessed wet channel behind falls
  d+=Math.pow(Math.abs(x)/(W/2),2)*3.2; // sides wrap forward
  d-=Math.pow(1-v,2)*1.1;           // base talus forward
  if(prima)d=Math.round(d*1.4)/1.4;
  p.setZ(i,d);
  const wet=channel*(1-v*.55);
  const moss=prima?0:Math.max(0,fbm(x*.5+40,y*.5)-.58)*1.6*(1-channel);
  const shade=.62+fbm(x*1.4,y*1.4)*.5;
  colors.push(shade*(1-wet*.45)*(1-moss*.55),shade*(1-wet*.38)*(1-moss*.15),shade*(1-wet*.25)*(1-moss*.6));
 }
 g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 g.computeVertexNormals();
 const m=new THREE.Mesh(g,rockMat);
 m.rotation.y=Math.PI/2; m.position.set(-52.5,H/2-.4,19);
 m.castShadow=m.receiveShadow=true; scene.add(m);
 /* upper plateau + stream feeding the lip */
 const top=new THREE.Mesh(new THREE.PlaneGeometry(16,W,24,24),groundMat);
 const tp=top.geometry.attributes.position;
 for(let i=0;i<tp.count;i++){const x=tp.getX(i),y=tp.getY(i);
  tp.setZ(i,fbm(x*.4+3,y*.4)*.7-Math.exp(-Math.pow(y/2.4,2))*.55);}
 top.geometry.computeVertexNormals();
 top.rotation.x=-Math.PI/2;top.rotation.z=Math.PI/2;
 top.position.set(-58,H-.55,19);top.receiveShadow=true;scene.add(top);
}
cliff();

/* boulders: displaced icosahedra, wet at waterline */
function boulder(x,y,z,r,seed){
 const g=new THREE.IcosahedronGeometry(r,prima?0:4);
 const p=g.attributes.position,colors=[],v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);
  const n=prima?1:.78+fbm(v.x*1.3+seed,v.y*1.3+v.z)*.55;
  v.multiplyScalar(n);p.setXYZ(i,v.x,v.y*.82,v.z);
  const wet=THREE.MathUtils.clamp(1-(y+v.y)/1.4,0,1);
  const s=.7+fbm(v.x*2+seed,v.z*2)*.45;
  colors.push(s*(1-wet*.5),s*(1-wet*.42),s*(1-wet*.3));}
 g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 g.computeVertexNormals();
 const m=new THREE.Mesh(g,darkRockMat);
 m.position.set(x,y,z);m.rotation.set(seed,seed*2.3,seed*.7);
 m.castShadow=m.receiveShadow=true;scene.add(m);return m;
}
[[-48.6,.2,13.6,1.9],[-48.2,.1,24.6,2.2],[-47.4,-.2,15.4,1.2],[-47.2,-.2,22.8,1.35],
 [-49.4,1.4,11.8,2.6],[-49.6,1.6,26.4,2.8],[-46.2,-.5,18.2,.8],[-46.4,-.5,20.4,.7],
 [-50.5,4.6,12.6,2.2],[-50.5,4.8,25.6,2.3],[-44.8,-.6,13.2,.9],[-44.6,-.6,25,.95]
].forEach((b,i)=>boulder(b[0],b[1],b[2],b[3],i*1.7+2));

/* foliage: displaced dark blobs with grass texture, only on cliff shoulders */
if(!prima){
 const leafMat=new THREE.MeshStandardMaterial({map:tex('grass',3,3,true),color:0x46603f,roughness:1});
 [[-50,11.6,10.5,3.2],[-50.5,12.2,27.5,3.5],[-52,12.6,15,2.6],[-52,12.6,23.5,2.7],
  [-47.5,1.8,10.8,1.7],[-47.5,1.9,27.4,1.8],[-54,12.8,19,3.4]].forEach((b,i)=>{
  const g=new THREE.SphereGeometry(b[3],36,24),p=g.attributes.position,v=new THREE.Vector3();
  for(let j=0;j<p.count;j++){v.fromBufferAttribute(p,j);
   v.multiplyScalar(.8+fbm(v.x*1.6+i*7,v.y*1.6+v.z)*.5);p.setXYZ(j,v.x,v.y*.72,v.z);}
  g.computeVertexNormals();
  const m=new THREE.Mesh(g,leafMat);m.position.set(b[0],b[1],b[2]);
  m.castShadow=m.receiveShadow=true;scene.add(m);});
}

/* waterfall shader ribbons */
const fallUniforms=[];
function ribbon(width,height,x,y,z,curve,seed,opacity){
 const g=new THREE.PlaneGeometry(width,height,10,40),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const px=p.getX(i),py=p.getY(i);
  const t=(height/2-py)/height;
  p.setX(i,px*(0.68+0.62*t));
  p.setZ(i,curve*t*t+Math.sin(px*2.4+seed)*.05*t);}
 g.computeVertexNormals();
 let mat;
 if(prima){mat=new THREE.MeshBasicMaterial({color:0x9fd4f5,transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide});}
 else{
  const u={uTime:{value:0},uSeed:{value:seed},uOpacity:{value:opacity}};
  fallUniforms.push(u);
  mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:u,
   vertexShader:`varying vec2 vUv;varying vec3 vN;varying vec3 vW;
    void main(){vUv=uv;vN=normalMatrix*normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`varying vec2 vUv;varying vec3 vN;varying vec3 vW;
    uniform float uTime,uSeed,uOpacity;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){return noise(p)*.55+noise(p*2.13)*.28+noise(p*4.41)*.17;}
    void main(){
     float fall=1.-vUv.y;                       /* 0 lip, 1 impact */
     vec2 flow=vec2(vUv.x*7.+uSeed, vUv.y*3.2+uTime*1.55);
     float streak=fbm(flow*vec2(1.,.55));
     float detail=fbm(vec2(vUv.x*26.+uSeed, vUv.y*9.+uTime*2.6));
     float body=smoothstep(.32,.78,streak*.72+detail*.42);
     float edge=smoothstep(0.,.16,vUv.x)*smoothstep(1.,.84,vUv.x);
     float lip=smoothstep(0.,.05,fall);
     float foam=smoothstep(.8,1.,fall)*smoothstep(.35,.85,fbm(vec2(vUv.x*18.,vUv.y*22.-uTime*3.)));
     vec3 deep=vec3(.36,.58,.72), pale=vec3(.88,.96,1.);
     vec3 col=mix(deep,pale,body*.75+foam*.6);
     col+=vec3(1.,.82,.55)*pow(body,3.)*.35;      /* sunset glint */
     float a=(.34+body*.62)*edge*lip*uOpacity;
     a=max(a,foam*edge*.95*uOpacity);
     gl_FragColor=vec4(col,a);}`});
 }
 const m=new THREE.Mesh(g,mat);
 m.position.set(x,y,z);m.rotation.y=Math.PI/2;m.renderOrder=4;scene.add(m);return m;
}
/* main fall + two side threads, lip at y≈11.4, impact y≈0 */
ribbon(4.6,11.6,-48.9,5.7,19,2.5,3.1,.96);
ribbon(1.5,10.4,-49.3,5.1,16.1,2.1,7.7,.8);
ribbon(1.3,9.6,-49.5,4.7,21.9,1.9,12.3,.75);
ribbon(2.6,11.6,-48.55,5.7,19,2.7,21.9,.5); /* front veil */

/* upper stream to the lip */
if(!prima){
 const u={uTime:{value:0}};fallUniforms.push(u);
 const stream=new THREE.Mesh(new THREE.PlaneGeometry(9,3.4,1,1),new THREE.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:u,
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 vUv;uniform float uTime;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
   void main(){float n=noise(vec2(vUv.x*14.-uTime*2.2,vUv.y*5.));
    float e=smoothstep(0.,.22,vUv.y)*smoothstep(1.,.78,vUv.y);
    gl_FragColor=vec4(mix(vec3(.3,.52,.68),vec3(.9,.97,1.),n),e*.9);}`}));
 stream.rotation.x=-Math.PI/2;stream.rotation.z=Math.PI/2;
 stream.position.set(-53.6,11.62,19);stream.renderOrder=3;scene.add(stream);
}

/* lake pool with ripples + foam at impact */
const poolUniforms={uTime:{value:0}};
const pool=new THREE.Mesh(new THREE.CircleGeometry(15,44),
 prima? new THREE.MeshStandardMaterial({color:0x125a8a,roughness:.15})
 : new THREE.ShaderMaterial({transparent:true,uniforms:poolUniforms,
  vertexShader:'varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`varying vec2 vUv;varying vec3 vW;uniform float uTime;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
   void main(){
    vec2 p=vW.xz;
    float rip=noise(p*1.6+vec2(uTime*.35,uTime*.22))*.6+noise(p*4.2-vec2(uTime*.5,0.))*.4;
    float d=length((p-vec2(-46.2,19.))*vec2(1.,.62));       /* impact ellipse */
    float rings=sin(d*7.-uTime*4.5)*exp(-d*.55);
    float foam=smoothstep(3.4,.4,d)*smoothstep(.42,.8,noise(p*5.5+uTime*.8)+rings*.35);
    vec3 deep=vec3(.03,.16,.28), sky=vec3(.38,.55,.70);
    vec3 col=mix(deep,sky,rip*.55+.18);
    col+=vec3(1.,.75,.45)*pow(max(rip-.62,0.)*2.4,2.)*.5;   /* sun glitter */
    col=mix(col,vec3(.95,.99,1.),clamp(foam,0.,1.));
    gl_FragColor=vec4(col,.97);}`}));
pool.rotation.x=-Math.PI/2;pool.position.set(-38,.06,19);pool.scale.set(1.15,.78,1);
pool.receiveShadow=true;pool.renderOrder=2;scene.add(pool);

/* mist sprites + spray particles */
function glowTex(){const c=document.createElement('canvas');c.width=c.height=128;
 const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,2,64,64,64);
 gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(.5,'rgba(235,246,255,.32)');
 gr.addColorStop(1,'rgba(235,246,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);
 return new THREE.CanvasTexture(c);}
const mistTex=glowTex(),mists=[];
if(!prima)for(let i=0;i<42;i++){
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:mistTex,transparent:true,
  opacity:.16+Math.random()*.20,depthWrite:false}));
 const a=Math.random()*Math.PI*2,r=Math.random()*2.6;
 s.position.set(-46.3+Math.cos(a)*r*.7,.5+Math.random()*2.6,19+Math.sin(a)*r*1.15);
 const sc=2+Math.random()*3.6;s.scale.set(sc,sc*.62,1);s.renderOrder=6;
 s.userData={ph:Math.random()*9,baseY:s.position.y,baseO:s.material.opacity};
 scene.add(s);mists.push(s);}
let spray=null,sprayData=null;
if(!prima){
 const N=1100,pos=new Float32Array(N*3);sprayData=[];
 for(let i=0;i<N;i++){sprayData.push({t:Math.random(),z:19+(Math.random()-.5)*4.6,
  vx:.6+Math.random()*1.7,vy:1.2+Math.random()*2.6});}
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 spray=new THREE.Points(g,new THREE.PointsMaterial({map:mistTex,size:.34,transparent:true,
  opacity:.75,depthWrite:false,color:0xeaf6ff}));
 spray.renderOrder=7;scene.add(spray);
}

/* wooden pier foreground (existing pontile, safe path) */
for(let i=0;i<12;i++){
 const plank=new THREE.Mesh(new THREE.BoxGeometry(.62,.13,2.1),woodMat);
 plank.position.set(-31.5-i*.64,.32,19);plank.castShadow=plank.receiveShadow=true;scene.add(plank);}
for(const side of[-.95,.95]){
 const rail=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,7.6,7),woodMat);
 rail.rotation.z=Math.PI/2;rail.position.set(-35,1.15,19+side);rail.castShadow=true;scene.add(rail);
 for(let i=0;i<6;i++){const post=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,1.5,7),woodMat);
  post.position.set(-31.8-i*1.35,.45,19+side);post.castShadow=true;scene.add(post);}}

/* audio: generated waterfall noise, only after tap */
let audioOn=false;
const btn=document.getElementById('suono');
btn.addEventListener('click',()=>{
 if(audioOn)return;audioOn=true;btn.textContent='🔊 Cascata attiva';
 const ctx=new (window.AudioContext||window.webkitAudioContext)();
 const len=ctx.sampleRate*3,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
 let last=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+.035*w)/1.035;d[i]=last*3.2+w*.16;}
 const src=ctx.createBufferSource();src.buffer=buf;src.loop=true;
 const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;
 const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=180;
 const gain=ctx.createGain();gain.gain.value=.16;
 const lfo=ctx.createOscillator();lfo.frequency.value=.13;
 const lfoG=ctx.createGain();lfoG.gain.value=.035;
 lfo.connect(lfoG);lfoG.connect(gain.gain);
 src.connect(lp);lp.connect(hp);hp.connect(gain);gain.connect(ctx.destination);
 src.start();lfo.start();
});

/* drag orbit + pinch/wheel zoom */
let drag=null,pinch=0;
const el=renderer.domElement;
el.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId);});
el.addEventListener('pointermove',e=>{if(!drag)return;
 yaw=THREE.MathUtils.clamp(yaw-(e.clientX-drag.x)*.0035,-.85,.85);
 pitch=THREE.MathUtils.clamp(pitch+(e.clientY-drag.y)*.002,-.12,.5);
 drag={x:e.clientX,y:e.clientY};cam();});
el.addEventListener('pointerup',()=>drag=null);
el.addEventListener('wheel',e=>{dist=THREE.MathUtils.clamp(dist+e.deltaY*.02,12,30);cam();},{passive:true});
el.addEventListener('touchmove',e=>{if(e.touches.length===2){
 const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
 if(pinch)dist=THREE.MathUtils.clamp(dist-(d-pinch)*.05,12,30);
 pinch=d;cam();}},{passive:true});
el.addEventListener('touchend',()=>pinch=0);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);});

const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 const t=clock.getElapsedTime();
 fallUniforms.forEach(u=>u.uTime.value=t);
 poolUniforms.uTime.value=t;
 mists.forEach(s=>{s.position.y=s.userData.baseY+Math.sin(t*.5+s.userData.ph)*.35;
  s.material.opacity=s.userData.baseO*(.75+.25*Math.sin(t*.7+s.userData.ph));});
 if(spray){const p=spray.geometry.attributes.position;
  sprayData.forEach((s,i)=>{s.t+=.011;if(s.t>1)s.t=0;
   const tt=s.t*1.15;
   p.setXYZ(i,-46.4+s.vx*tt,Math.max(.12,s.vy*tt-3.4*tt*tt),s.z+Math.sin(i)*tt*.3);});
  p.needsUpdate=true;}
 renderer.render(scene,camera);
 window.__cascata={ready:true,prima,drawCalls:renderer.info.render.calls,
  triangles:renderer.info.render.triangles};
}
animate();
})();
