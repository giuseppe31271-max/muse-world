const canvas=document.querySelector('#c'),ctx=canvas.getContext('2d');
let mode='B',start=performance.now(),audioOn=false,actx=null,master=null,buffers={},active=[];
const imgs={};['spark-06','light-01','magic-03'].forEach(n=>{imgs[n]=new Image();imgs[n].src=`assets/kenney-${n}-256.png`});
const W=1280,H=720,target={x:900,y:560},caster={x:330,y:560};
function rand(seed){let x=seed;return()=>((x=(x*1664525+1013904223)>>>0)/4294967296)}
const particles=(()=>{const r=rand(42);return Array.from({length:90},()=>({a:r()*Math.PI*2,d:20+r()*210,s:.35+r()*1.4,z:r()}))})();
function mage(x,flip,color){ctx.save();ctx.translate(x,560);ctx.scale(flip,1);ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-34,0);ctx.lineTo(-20,-118);ctx.lineTo(8,-150);ctx.lineTo(38,-105);ctx.lineTo(48,0);ctx.closePath();ctx.fill();ctx.fillStyle='#f2c49b';ctx.beginPath();ctx.arc(8,-168,24,0,7);ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=17;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(18,-118);ctx.lineTo(82,-142);ctx.stroke();ctx.restore()}
function scene(t){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2b1747');g.addColorStop(.55,'#8e3b63');g.addColorStop(1,'#f59b4b');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
ctx.fillStyle='#ffffff22';for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(180+i*230,105+((i*37)%55),150,34,0,0,7);ctx.fill()}
ctx.fillStyle='#4a2545';ctx.beginPath();ctx.moveTo(0,520);ctx.lineTo(240,390);ctx.lineTo(500,520);ctx.lineTo(780,405);ctx.lineTo(1040,520);ctx.lineTo(1280,430);ctx.lineTo(1280,720);ctx.lineTo(0,720);ctx.fill();
ctx.fillStyle='#6b3b4d';ctx.beginPath();ctx.ellipse(640,600,560,92,0,0,7);ctx.fill();ctx.strokeStyle='#ffd28a88';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(640,600,455,68,0,0,7);ctx.stroke();
mage(caster.x,1,'#263b7a');mage(target.x,-1,'#5b2a86');
const charge=Math.min(1,t/.9),impact=t>=.9&&t<1.45,residual=Math.max(0,1-(t-.9)/1.9);
ctx.save();ctx.globalCompositeOperation='lighter';
if(t<.9){for(let i=0;i<3;i++){ctx.strokeStyle=`rgba(110,225,255,${.25+charge*.55})`;ctx.lineWidth=3+i*2;ctx.beginPath();ctx.ellipse(target.x,118,55+charge*75+i*24,18+charge*24,0,0,7);ctx.stroke()}
 if(mode==='B'&&imgs['magic-03'].complete){ctx.globalAlpha=.25+charge*.55;ctx.filter='hue-rotate(145deg) saturate(1.6)';ctx.drawImage(imgs['magic-03'],target.x-120,0,240,240);ctx.filter='none';ctx.globalAlpha=1}}
if(t>=.9&&t<1.75){const fade=1-(t-.9)/.85,r=rand(7);for(let layer=0;layer<4;layer++){ctx.strokeStyle=layer===0?'rgba(255,255,255,.98)':`rgba(${90+layer*35},210,255,${fade*(.75-layer*.13)})`;ctx.lineWidth=13-layer*3;ctx.lineJoin='round';ctx.beginPath();let x=target.x;ctx.moveTo(x,70);for(let y=130;y<=560;y+=58){x=target.x+(r()-.5)*(layer?95:48);ctx.lineTo(x,y)}ctx.stroke()}
 if(mode==='B'){ctx.globalAlpha=fade*.75;ctx.filter='hue-rotate(145deg) saturate(1.8)';if(imgs['light-01'].complete)ctx.drawImage(imgs['light-01'],target.x-190,330,380,380);if(imgs['spark-06'].complete)ctx.drawImage(imgs['spark-06'],target.x-150,410,300,300);ctx.filter='none';ctx.globalAlpha=1}}
if(t>=.9){particles.forEach((p,i)=>{const age=Math.min(1,(t-.9)*p.s),x=target.x+Math.cos(p.a)*p.d*age,y=560+Math.sin(p.a)*p.d*.34*age-age*age*95,alpha=residual*(1-age*.55);
 if(mode==='B'&&i%15===0&&imgs['spark-06'].complete){ctx.globalAlpha=alpha*.8;ctx.filter='hue-rotate(145deg) saturate(1.7)';const s=54+p.z*70;ctx.drawImage(imgs['spark-06'],x-s/2,y-s/2,s,s);ctx.filter='none'}
 else{ctx.globalAlpha=alpha;ctx.fillStyle=i%4?'#8ee9ff':'#d9b6ff';ctx.beginPath();ctx.arc(x,y,2+p.z*5,0,7);ctx.fill()}});ctx.globalAlpha=1;
 ctx.strokeStyle=`rgba(150,235,255,${residual*.8})`;ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(target.x,590,70+(t-.9)*260,18+(t-.9)*58,0,0,7);ctx.stroke()}
ctx.restore();
ctx.fillStyle='#fff7e8';ctx.font='700 30px system-ui';ctx.fillText(mode==='A'?'A · procedurale':'B · texture/audio legali',34,48);
ctx.font='22px system-ui';ctx.fillText(t<.9?'Carica sopra il bersaglio':t<1.45?'Impatto verticale':'Archi residui / detriti',34,82);}
function frame(now){scene(((now-start)/1000)%3.4);requestAnimationFrame(frame)}requestAnimationFrame(frame);
async function ensureAudio(){if(actx)return;actx=new(window.AudioContext||window.webkitAudioContext)();master=actx.createGain();master.gain.value=.8;const comp=actx.createDynamicsCompressor();master.connect(comp).connect(actx.destination);
 for(const [k,url] of Object.entries({mining:'assets/kenney-impact-mining-000.ogg',smite:'assets/freesound-magic-smite-preview.mp3'})){try{buffers[k]=await actx.decodeAudioData(await(await fetch(url)).arrayBuffer())}catch(e){console.warn(k,e)}}}
function stopAudio(){active.forEach(s=>{try{s.stop()}catch{}});active=[]}
function tone(freq0,freq1,dur,gain,type='sine',delay=0,pan=0){if(!audioOn||!actx)return;const t=actx.currentTime+delay,o=actx.createOscillator(),g=actx.createGain(),p=actx.createStereoPanner();o.type=type;o.frequency.setValueAtTime(freq0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,freq1),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+dur);p.pan.value=pan;o.connect(g).connect(p).connect(master);o.start(t);o.stop(t+dur+.05);active.push(o)}
function noise(dur,gain,delay=0,pan=0,filterFreq=1800){if(!audioOn||!actx)return;const t=actx.currentTime+delay,len=actx.sampleRate*dur,buf=actx.createBuffer(1,len,actx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);const s=actx.createBufferSource(),f=actx.createBiquadFilter(),g=actx.createGain(),p=actx.createStereoPanner();s.buffer=buf;f.type='bandpass';f.frequency.value=filterFreq;g.gain.value=gain;p.pan.value=pan;s.connect(f).connect(g).connect(p).connect(master);s.start(t);active.push(s)}
function sample(name,delay,gain,pan,offset=0,dur=undefined){if(!audioOn||!actx||!buffers[name])return;const s=actx.createBufferSource(),g=actx.createGain(),p=actx.createStereoPanner();s.buffer=buffers[name];g.gain.value=gain;p.pan.value=pan;s.connect(g).connect(p).connect(master);s.start(actx.currentTime+delay,offset,dur);active.push(s)}
function play(){stopAudio();start=performance.now();if(!audioOn)return;actx.resume();
 tone(180,920,.85,.055,'sawtooth',0,.35);noise(.8,.025,0,.35,3200);
 if(mode==='B')sample('smite',0,.10,.35,.72,.9);
 noise(.16,.34,.9,.55,4200);tone(120,38,.55,.30,'sine',.9,.55);noise(1.15,.16,1.08,.45,260);
 if(mode==='B')sample('mining',.9,.42,.55,0,1.2);}
function setMode(m){mode=m;document.querySelector('#a').classList.toggle('active',m==='A');document.querySelector('#b').classList.toggle('active',m==='B');play()}
document.querySelector('#a').onclick=()=>setMode('A');document.querySelector('#b').onclick=()=>setMode('B');document.querySelector('#play').onclick=play;
document.querySelector('#audio').onclick=async e=>{await ensureAudio();audioOn=!audioOn;e.target.textContent=`Audio: ${audioOn?'on':'off'}`;if(audioOn)play();else stopAudio()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAudio()});
