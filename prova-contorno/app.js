const cv=document.getElementById('c'),x=cv.getContext('2d'),beat=document.getElementById('beat');
const scenes={
 fulmine:{dur:4.8,file:'assets/fulmine-contorno.ogg',color:'#ffe45e',signs:[.25,.5,.75],beats:[[0,'prato · musica · uccelli'],[.25,'segno 1'],[.5,'segno 2'],[.75,'segno 3 — pronta'],[1.05,'carica elettrica'],[1.53,'il mondo trattiene il fiato'],[1.65,'FULMINE'],[1.85,'detriti a cascata'],[2.9,'uccelli tornano'],[3.7,'passi su terreno bruciato']]},
 taglio:{dur:5.6,file:'assets/taglio-contorno.ogg',color:'#bfe7ff',signs:[.25,.55,.85],beats:[[0,'prato · musica · uccelli'],[.25,'segno 1'],[.55,'segno 2'],[.85,'segno 3 — pronta'],[1.25,'lama d\'aria si forma'],[2.02,'silenzio'],[2.32,'CONTATTO'],[2.45,'solco nella pietra'],[2.7,'pietra si spacca · detriti'],[3.9,'avversario arretra'],[5,'round']]},
 muro:{dur:7.2,file:'assets/muro-contorno.ogg',color:'#54c8ff',signs:[.25,.55,.85],beats:[[0,'prato · musica · uccelli'],[.25,'segno 1'],[.55,'segno 2'],[.85,'segno 3 — pronta'],[1.25,'acqua si raccoglie'],[1.7,'muro sale'],[3.35,'CRESTA'],[4.3,'colpo assorbito'],[5.05,'secondo colpo assorbito'],[5.7,'dissoluzione · pioggia'],[6.55,'passo sul bagnato']]}
};
let audio=null,raf=0,start=0,cur=null;
function stop(){if(audio){audio.pause();audio.currentTime=0}cancelAnimationFrame(raf);beat.textContent='Stop';draw(0)}
document.getElementById('stop').onclick=stop;
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
function draw(t){
 x.clearRect(0,0,960,540);const g=x.createLinearGradient(0,0,0,540);g.addColorStop(0,'#2b3a6e');g.addColorStop(.6,'#8a5a6b');g.addColorStop(1,'#2e4a2e');x.fillStyle=g;x.fillRect(0,0,960,540);
 x.fillStyle='#3f6b35';x.beginPath();x.ellipse(480,470,460,75,0,0,7);x.fill();
 x.fillStyle='#5a4632';x.fillRect(735,300,26,160);x.fillStyle='#6b5540';x.fillRect(700,270,96,36); // stone pillar target
 const recoil=cur==='taglio'&&t>2.32?Math.min(45,(t-2.32)*60):0;
 function mage(px,col,arm){x.fillStyle=col;x.beginPath();x.arc(px,285,34,0,7);x.fill();x.fillRect(px-24,315,48,125);x.strokeStyle=col;x.lineWidth=18;x.beginPath();x.moveTo(px,345);x.lineTo(px+arm,300-arm*.35);x.stroke()}
 mage(210,'#f3e6cf',85);mage(640+recoil,'#263b7a',-55);
 if(!cur)return;
 // sign UI top
 scenes[cur].signs.forEach((st,i)=>{x.beginPath();x.arc(420+i*60,55,22,0,7);x.fillStyle=t>=st?scenes[cur].color:'rgba(255,255,255,.18)';x.fill();x.fillStyle='#17120a';x.font='bold 20px system-ui';x.fillText(String(i+1),414+i*60,62)});
 x.strokeStyle=scenes[cur].color;x.fillStyle=scenes[cur].color;x.lineWidth=8;x.globalAlpha=.95;
 if(cur==='fulmine'&&t>=1.65&&t<2.4){x.beginPath();let px=720;x.moveTo(px,40);for(let i=1;i<8;i++){px+=(i%2?55:-45);x.lineTo(px,40+i*48)}x.stroke();x.beginPath();x.arc(735,430,60,0,7);x.stroke()}
 if(cur==='fulmine'&&t>=2.4){x.fillStyle='#241a12';x.beginPath();x.ellipse(735,465,120,22,0,0,7);x.fill()}
 if(cur==='taglio'&&t>=2.05&&t<3.6){const p=Math.min(1,(t-2.05)/.27);x.beginPath();x.moveTo(300,330);x.quadraticCurveTo(480,170,300+440*p,390);x.stroke();if(t>2.45){x.lineWidth=13;x.strokeStyle='#17120f';x.beginPath();x.moveTo(500,462);x.lineTo(500+240*Math.min(1,(t-2.45)/1.1),478);x.stroke()}}
 if(cur==='muro'&&t>=1.7){const h=Math.min(300,(t-1.7)*170),w=70+Math.min(90,(t-1.7)*50);x.globalAlpha=t>5.7?.35:.72;x.fillRect(560-w/2,455-h,w,h);x.globalAlpha=.95;x.beginPath();x.ellipse(560,455-h,w*.62,28,0,0,7);x.fill();if((t>4.3&&t<4.9)||(t>5.05&&t<5.6)){x.strokeStyle='#fff';x.beginPath();x.arc(615,330,45,0,7);x.stroke()}}
 x.globalAlpha=1;
}
function loop(){
 const t=(performance.now()-start)/1000,s=scenes[cur];draw(t);
 let label='';for(const [bt,tx] of s.beats)if(t>=bt)label=tx;beat.textContent=label;
 if(t<s.dur)raf=requestAnimationFrame(loop);else beat.textContent='Fine — ora sembra un mondo o ancora un effetto?';
}
document.querySelectorAll('[data-s]').forEach(btn=>btn.onclick=()=>{
 stop();cur=btn.dataset.s;audio=new Audio(scenes[cur].file);audio.play();start=performance.now();raf=requestAnimationFrame(loop);
});
draw(0);
