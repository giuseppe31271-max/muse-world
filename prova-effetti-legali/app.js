const canvas=document.querySelector('#c'),ctx=canvas.getContext('2d');
const W=1280,H=720,IMPACT=1.25,DURATION=4.2,caster={x:330,y:560},target={x:900,y:560};
let spell='fulmine',mode='D',start=performance.now(),audioOn=false,actx=null,master=null,buffers={},active=[];
function rand(seed){let x=seed;return()=>((x=(x*1664525+1013904223)>>>0)/4294967296)}
const particles=(()=>{const r=rand(42);return Array.from({length:90},()=>({a:r()*Math.PI*2,d:20+r()*230,s:.35+r()*1.4,z:r()}))})();
function mage(x,flip,color){ctx.save();ctx.translate(x,560);ctx.scale(flip,1);ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-34,0);ctx.lineTo(-20,-118);ctx.lineTo(8,-150);ctx.lineTo(38,-105);ctx.lineTo(48,0);ctx.closePath();ctx.fill();ctx.fillStyle='#f2c49b';ctx.beginPath();ctx.arc(8,-168,24,0,7);ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=17;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(18,-118);ctx.lineTo(82,-142);ctx.stroke();ctx.restore()}
function scene(t){
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2b1747');g.addColorStop(.55,'#8e3b63');g.addColorStop(1,'#f59b4b');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#ffffff22';for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(180+i*230,105+((i*37)%55),150,34,0,0,7);ctx.fill()}
 ctx.fillStyle='#4a2545';ctx.beginPath();ctx.moveTo(0,520);ctx.lineTo(240,390);ctx.lineTo(500,520);ctx.lineTo(780,405);ctx.lineTo(1040,520);ctx.lineTo(1280,430);ctx.lineTo(1280,720);ctx.lineTo(0,720);ctx.fill();
 ctx.fillStyle='#6b3b4d';ctx.beginPath();ctx.ellipse(640,600,560,92,0,0,7);ctx.fill();ctx.strokeStyle='#ffd28a88';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(640,600,455,68,0,0,7);ctx.stroke();
 mage(caster.x,1,'#263b7a');mage(target.x,-1,'#5b2a86');
 const charge=Math.min(1,t/IMPACT),residual=Math.max(0,1-(t-IMPACT)/1.9),impactAge=t-IMPACT;
 ctx.save();ctx.globalCompositeOperation='lighter';
 if(spell==='fulmine'){
  if(t<IMPACT){for(let i=0;i<3;i++){ctx.strokeStyle=`rgba(110,225,255,${.25+charge*.55})`;ctx.lineWidth=3+i*2;ctx.beginPath();ctx.ellipse(target.x,118,55+charge*75+i*24,18+charge*24,0,0,7);ctx.stroke()}}
  if(t>=IMPACT&&t<IMPACT+.55){const fade=1-impactAge/.55,r=rand(7);for(let layer=0;layer<4;layer++){ctx.strokeStyle=layer===0?'rgba(255,255,255,.98)':`rgba(${90+layer*35},210,255,${fade*(.75-layer*.13)})`;ctx.lineWidth=13-layer*3;ctx.lineJoin='round';ctx.beginPath();let x=target.x;ctx.moveTo(x,70);for(let y=130;y<=560;y+=58){x=target.x+(r()-.5)*(layer?95:48);ctx.lineTo(x,y)}ctx.stroke()}}
 }else if(spell==='fuoco'){
  const travel=Math.max(0,Math.min(1,(t-.48)/.77)),x=caster.x+95+(target.x-caster.x-95)*travel,y=425-Math.sin(travel*Math.PI)*85;
  if(t<.48){const r=18+charge*48;const rg=ctx.createRadialGradient(caster.x+95,425,2,caster.x+95,425,r);rg.addColorStop(0,'#fff8d6');rg.addColorStop(.35,'#ffb347');rg.addColorStop(1,'rgba(255,80,20,0)');ctx.fillStyle=rg;ctx.beginPath();ctx.arc(caster.x+95,425,r,0,7);ctx.fill()}
  else if(t<IMPACT){const rg=ctx.createRadialGradient(x,y,2,x,y,72);rg.addColorStop(0,'#fff8d6');rg.addColorStop(.3,'#ffb347');rg.addColorStop(.65,'rgba(255,90,25,.85)');rg.addColorStop(1,'rgba(255,60,10,0)');ctx.fillStyle=rg;ctx.beginPath();ctx.arc(x,y,72,0,7);ctx.fill();ctx.strokeStyle='rgba(255,150,60,.55)';ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(x-150,y+18);ctx.quadraticCurveTo(x-70,y-28,x,y);ctx.stroke()}
  if(t>=IMPACT&&t<IMPACT+.7){const fade=1-impactAge/.7,r=rand(19);for(let i=0;i<26;i++){const a=r()*Math.PI*2,d=25+r()*150*(impactAge/.7);ctx.fillStyle=`rgba(255,${120+Math.floor(r()*100)},45,${fade*.8})`;ctx.beginPath();ctx.arc(target.x+Math.cos(a)*d,520+Math.sin(a)*d*.45,8+r()*24,0,7);ctx.fill()}}
 }else if(spell==='singolarita'){
  const cx=640,cy=430;
  if(t<IMPACT){const r=14+charge*46;const rg=ctx.createRadialGradient(cx,cy,2,cx,cy,r*2.6);rg.addColorStop(0,'#05030d');rg.addColorStop(.38,'#1b0f38');rg.addColorStop(.62,'rgba(124,58,237,.75)');rg.addColorStop(1,'rgba(124,58,237,0)');ctx.fillStyle=rg;ctx.beginPath();ctx.arc(cx,cy,r*2.6,0,7);ctx.fill();ctx.fillStyle='#05030d';ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();ctx.strokeStyle=`rgba(196,141,255,${.35+charge*.6})`;ctx.lineWidth=3+charge*4;ctx.beginPath();ctx.ellipse(cx,cy,r*2.1,r*.62,-.35,0,7);ctx.stroke();
   particles.forEach((p,i)=>{const pull=Math.max(0,Math.min(1,(t-.15)/1.05)),d=p.d*(1-pull*.88)+r,ang=p.a+t*(1.2+p.s*1.6);ctx.globalAlpha=.25+pull*.7;ctx.fillStyle=i%4?'#c48dff':'#8ee9ff';ctx.beginPath();ctx.arc(cx+Math.cos(ang)*d,cy+Math.sin(ang)*d*.55,2+p.z*4,0,7);ctx.fill()});ctx.globalAlpha=1}
  if(t>=IMPACT){const r=Math.max(6,58-impactAge*95);ctx.fillStyle='#05030d';ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();ctx.strokeStyle=`rgba(216,180,254,${Math.max(.2,residual)})`;ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(cx,cy,r*2.4+impactAge*120,r*.7+impactAge*34,-.35,0,7);ctx.stroke();
   if(impactAge<.4){ctx.strokeStyle=`rgba(255,255,255,${.85-impactAge*2})`;ctx.lineWidth=8;ctx.beginPath();ctx.ellipse(cx,590,60+impactAge*420,16+impactAge*95,0,0,7);ctx.stroke()}}
 }else if(spell==='esplosione'){
  const cx=640,cy=500;
  if(t<IMPACT){const r=10+charge*34;const rg=ctx.createRadialGradient(cx,cy,2,cx,cy,r*2.4);rg.addColorStop(0,'#fff8d6');rg.addColorStop(.35,'#ffb347');rg.addColorStop(.7,'rgba(255,90,25,.8)');rg.addColorStop(1,'rgba(255,60,10,0)');ctx.fillStyle=rg;ctx.beginPath();ctx.arc(cx,cy,r*2.4,0,7);ctx.fill();ctx.strokeStyle=`rgba(255,210,138,${.3+charge*.6})`;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx,590,50+charge*130,14+charge*34,0,0,7);ctx.stroke()}
  if(t>=IMPACT){const fade=Math.max(0,1-impactAge/1.5),r=rand(31);const core=35+impactAge*210;const rg=ctx.createRadialGradient(cx,cy,2,cx,cy,core);rg.addColorStop(0,`rgba(255,248,214,${fade})`);rg.addColorStop(.35,`rgba(255,179,71,${fade*.9})`);rg.addColorStop(.7,`rgba(255,90,25,${fade*.65})`);rg.addColorStop(1,'rgba(255,60,10,0)');ctx.fillStyle=rg;ctx.beginPath();ctx.arc(cx,cy,core,0,7);ctx.fill();
   for(let i=0;i<30;i++){const a=r()*Math.PI*2,d=30+r()*240*Math.min(1,impactAge*1.6);ctx.fillStyle=`rgba(255,${110+Math.floor(r()*110)},45,${fade*.85})`;ctx.beginPath();ctx.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d*.55,7+r()*26,0,7);ctx.fill()}
   ctx.strokeStyle=`rgba(255,225,180,${fade*.9})`;ctx.lineWidth=7;ctx.beginPath();ctx.ellipse(cx,590,60+impactAge*430,16+impactAge*105,0,0,7);ctx.stroke()}
 }else{
  if(t<IMPACT){const p=Math.max(0,Math.min(1,(t-.45)/.8));ctx.strokeStyle=`rgba(190,240,255,${.25+p*.65})`;ctx.lineWidth=5+p*8;ctx.beginPath();ctx.moveTo(caster.x+80,430);ctx.quadraticCurveTo(620,300-p*70,target.x-30,500);ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(caster.x+80,445);ctx.quadraticCurveTo(640,355,target.x-15,515);ctx.stroke()}
  if(t>=IMPACT){ctx.strokeStyle=`rgba(255,235,190,${Math.max(.25,residual)})`;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(target.x-190,610);ctx.lineTo(target.x+190,565);ctx.stroke();ctx.strokeStyle='rgba(35,18,28,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(target.x-185,612);ctx.lineTo(target.x+185,567);ctx.stroke()}
 }
 if(t>=IMPACT){particles.forEach((p,i)=>{const age=Math.min(1,impactAge*p.s),ox=(spell==='singolarita'||spell==='esplosione')?640:target.x,oy=spell==='singolarita'?430:spell==='esplosione'?500:560,x=ox+Math.cos(p.a)*p.d*age,y=oy+Math.sin(p.a)*p.d*.34*age-age*age*95;ctx.globalAlpha=residual*(1-age*.55);ctx.fillStyle=(spell==='fuoco'||spell==='esplosione')?(i%4?'#ffb347':'#ff6a2a'):spell==='taglio'?(i%4?'#d9f4ff':'#ffd28a'):spell==='singolarita'?(i%4?'#c48dff':'#8ee9ff'):(i%4?'#8ee9ff':'#d9b6ff');ctx.beginPath();ctx.arc(x,y,2+p.z*5,0,7);ctx.fill()});ctx.globalAlpha=1;ctx.strokeStyle=`rgba(255,225,180,${residual*.8})`;ctx.lineWidth=6;ctx.beginPath();ctx.ellipse((spell==='singolarita'||spell==='esplosione')?640:target.x,590,70+impactAge*260,18+impactAge*58,0,0,7);ctx.stroke()}
 ctx.restore();
 const names={fulmine:'Fulmine',fuoco:'Palla di Fuoco',taglio:'Taglio',singolarita:'Singolarità',esplosione:'Esplosione'};
 ctx.fillStyle='#fff7e8';ctx.font='700 30px system-ui';ctx.fillText(`${names[spell]} · ${mode==='A'?'A procedurale attuale':mode==='B'?'B sintesi cinematografica':mode==='D'?'D scelto da Giuseppe':'C scena anime Pixabay'}`,34,48);
 ctx.font='22px system-ui';ctx.fillText(t<IMPACT-.09?'Carica / viaggio':t<IMPACT?'Vuoto brevissimo':t<IMPACT+.55?'IMPATTO':'Detriti / coda',34,82);
}
function frame(now){scene(Math.min(DURATION,(now-start)/1000));requestAnimationFrame(frame)}requestAnimationFrame(frame);
async function ensureAudio(){
 if(actx)return;actx=new(window.AudioContext||window.webkitAudioContext)();master=actx.createGain();master.gain.value=.92;
 const comp=actx.createDynamicsCompressor();comp.threshold.value=-12;comp.knee.value=12;comp.ratio.value=12;comp.attack.value=.002;comp.release.value=.18;
 master.connect(comp).connect(actx.destination);
 for(const name of['fulmine','fuoco','taglio','singolarita','esplosione']){for(const [mode,suffix] of [['B','anime'],['C','scena'],['D','scelto']]){try{buffers[mode+name]=await actx.decodeAudioData(await(await fetch(`assets/${name}-${suffix}.ogg`)).arrayBuffer())}catch(e){console.warn(mode,name,e)}}}
}
function stopAudio(){active.forEach(s=>{try{s.stop()}catch{}});active=[]}
function track(s){active.push(s);s.onended=()=>{active=active.filter(x=>x!==s)}}
function tone(f0,f1,dur,gain,type='sine',delay=0,pan=0){if(!audioOn||!actx)return;const t=actx.currentTime+delay,o=actx.createOscillator(),g=actx.createGain(),p=actx.createStereoPanner();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+dur);p.pan.value=pan;o.connect(g).connect(p).connect(master);o.start(t);o.stop(t+dur+.05);track(o)}
function noise(dur,gain,delay=0,pan=0,type='bandpass',f0=1800,f1=f0){if(!audioOn||!actx)return;const t=actx.currentTime+delay,len=Math.floor(actx.sampleRate*dur),buf=actx.createBuffer(1,len,actx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len*.55);const s=actx.createBufferSource(),f=actx.createBiquadFilter(),g=actx.createGain(),p=actx.createStereoPanner();s.buffer=buf;f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+dur);p.pan.value=pan;s.connect(f).connect(g).connect(p).connect(master);s.start(t);track(s)}
function playA(){
 // Parametri ricavati da ambientAudio.ts/combatAudioPlan.ts correnti, compressi nella timeline prova.
 if(spell==='fulmine'){noise(1.05,.055,0,.55,'bandpass',3200,5200);tone(72,54,1.05,.025,'sine',0,.55);noise(.12,.34,IMPACT,.58,'highpass',3200,1100);tone(132,42,.58,.17,'sine',IMPACT,.58);noise(1.25,.20,IMPACT+.26,.45,'lowpass',720,150);tone(68,34,1.25,.13,'sine',IMPACT+.26,.45)}
 else if(spell==='fuoco'){noise(.85,.13,0,-.45,'bandpass',520,1450);tone(196,392,.85,.035,'triangle',0,-.45);noise(.62,.18,.55,0,'bandpass',520,1450);noise(.18,.24,IMPACT,.58,'highpass',1700,620);noise(.78,.20,IMPACT,.58,'bandpass',520,1450);tone(118,44,.62,.16,'sine',IMPACT,.58)}
 else if(spell==='singolarita'){tone(420,64,1.1,.06,'sine',0,0);noise(1.05,.07,0,0,'bandpass',2400,420);tone(58,30,.9,.20,'sine',IMPACT,0);noise(1.3,.16,IMPACT,0,'lowpass',900,180);noise(.5,.08,IMPACT+.55,.2,'bandpass',700,260)}
 else if(spell==='esplosione'){noise(.95,.09,.05,0,'bandpass',420,1800);tone(150,320,.95,.035,'triangle',.05,0);noise(.2,.3,IMPACT,0,'highpass',1400,500);tone(110,36,.85,.2,'sine',IMPACT,0);noise(1.35,.22,IMPACT+.08,0,'lowpass',850,160)}
 else{noise(.76,.055,.1,-.45,'highpass',3200,5600);tone(880,1320,.76,.045,'triangle',.1,-.45);noise(.43,.20,.82,0,'bandpass',620,3400);tone(740,1480,.43,.045,'sawtooth',.82,0);noise(.16,.26,IMPACT,.58,'highpass',2800,900);tone(1560,420,.78,.11,'triangle',IMPACT,.58);tone(96,46,.42,.08,'sine',IMPACT,.58);noise(.72,.14,IMPACT+.025,.58,'bandpass',900,300)}
}
function playFile(){const buf=buffers[mode+spell];if(!buf)return;const s=actx.createBufferSource(),g=actx.createGain();s.buffer=buf;g.gain.value=1;s.connect(g).connect(master);s.start();track(s)}
function play(){stopAudio();start=performance.now();if(!audioOn||!actx)return;actx.resume();if(mode==='A')playA();else playFile()}
const D_SPELLS=['fulmine','fuoco','singolarita','esplosione'],NO_B=['singolarita','esplosione'];
function setMode(m){if(m==='D'&&!D_SPELLS.includes(spell))m='C';if(m==='B'&&NO_B.includes(spell))m='C';mode=m;document.querySelector('#a').classList.toggle('active',m==='A');document.querySelector('#b').classList.toggle('active',m==='B');document.querySelector('#cbtn').classList.toggle('active',m==='C');document.querySelector('#dbtn').classList.toggle('active',m==='D');document.querySelector('#dbtn').disabled=!D_SPELLS.includes(spell);document.querySelector('#b').disabled=NO_B.includes(spell);play()}
function setSpell(s){spell=s;document.querySelectorAll('.spell').forEach(b=>b.classList.toggle('active',b.dataset.spell===s));if(mode==='D'&&!D_SPELLS.includes(s))mode='C';if(mode==='B'&&NO_B.includes(s))mode='D';document.querySelector('#dbtn').disabled=!D_SPELLS.includes(s);document.querySelector('#b').disabled=NO_B.includes(s);document.querySelector('#b').classList.toggle('active',mode==='B');document.querySelector('#a').classList.toggle('active',mode==='A');document.querySelector('#dbtn').classList.toggle('active',mode==='D');document.querySelector('#cbtn').classList.toggle('active',mode==='C');play()}
document.querySelectorAll('.spell').forEach(b=>b.onclick=()=>setSpell(b.dataset.spell));
document.querySelector('#a').onclick=()=>setMode('A');document.querySelector('#b').onclick=()=>setMode('B');document.querySelector('#cbtn').onclick=()=>setMode('C');document.querySelector('#dbtn').onclick=()=>setMode('D');document.querySelector('#play').onclick=play;
document.querySelector('#audio').onclick=async e=>{await ensureAudio();audioOn=!audioOn;e.target.textContent=`Audio: ${audioOn?'on':'off'}`;if(audioOn)play();else stopAudio()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAudio()});
