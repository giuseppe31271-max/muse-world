const cv=document.getElementById('c'),x=cv.getContext('2d'),beat=document.getElementById('beat');
const scenes={
 fulmine:{dur:2.6,file:'assets/fulmine-anime2.ogg',color:'#ffe45e',beats:[[0,'manica · respiro'],[.46,'SILENZIO'],[.55,'CRACK — impatto'],[.95,'detriti'],[1.6,'eco arena']]},
 taglio:{dur:3.4,file:'assets/taglio-anime2.ogg',color:'#bfe7ff',beats:[[0,'passi · vestiti'],[.95,'respiro'],[1.22,'SILENZIO'],[1.35,'contatto'],[1.55,'solco nella pietra'],[2.75,'avversario arretra']]},
 muro:{dur:5.6,file:'assets/muro-anime2.ogg',color:'#54c8ff',beats:[[0,'pressione lenta'],[1,'acqua sale'],[2.2,'cresta — splash'],[2.7,'seconda onda'],[3.6,'colpo assorbito'],[4.4,'gocce · dissoluzione']]}
};
let audio=null,raf=0,start=0,cur=null;
function stop(){if(audio){audio.pause();audio.currentTime=0}cancelAnimationFrame(raf);beat.textContent='Stop';draw(0)}
document.getElementById('stop').onclick=stop;
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
function draw(t){
 x.clearRect(0,0,960,540);const g=x.createLinearGradient(0,0,0,540);g.addColorStop(0,'#26335f');g.addColorStop(.65,'#6b4a63');g.addColorStop(1,'#201827');x.fillStyle=g;x.fillRect(0,0,960,540);
 x.fillStyle='#3a2d3d';x.beginPath();x.ellipse(480,455,430,70,0,0,7);x.fill();
 // mage left, opponent right: simple silhouettes, arm/recoil by beat
 const recoil=cur==='taglio'&&t>1.35?Math.min(45,(t-1.35)*70):cur==='muro'&&t>3.6?18:0;
 function mage(px,col,arm){x.fillStyle=col;x.beginPath();x.arc(px,285,34,0,7);x.fill();x.fillRect(px-24,315,48,125);x.strokeStyle=col;x.lineWidth=18;x.beginPath();x.moveTo(px,345);x.lineTo(px+arm,300-arm*.35);x.stroke()}
 mage(210,'#f3e6cf',cur==='muro'?55:85);mage(750+recoil,'#263b7a',-55);
 if(!cur)return;
 x.strokeStyle=scenes[cur].color;x.fillStyle=scenes[cur].color;x.lineWidth=8;x.globalAlpha=.95;
 if(cur==='fulmine'&&t>=.55&&t<1.25){x.beginPath();let px=690;x.moveTo(px,40);for(let i=1;i<8;i++){px+=(i%2?55:-45);x.lineTo(px,40+i*48)}x.stroke();x.beginPath();x.arc(710,410,55+Math.sin(t*30)*12,0,7);x.stroke()}
 if(cur==='taglio'&&t>=1.08&&t<2.7){const p=Math.min(1,(t-1.08)/.27);x.beginPath();x.moveTo(300,330);x.quadraticCurveTo(480,170,300+430*p,390);x.stroke();if(t>1.55){x.lineWidth=13;x.strokeStyle='#17120f';x.beginPath();x.moveTo(500,462);x.lineTo(500+230*Math.min(1,(t-1.55)/1.05),478);x.stroke()}}
 if(cur==='muro'&&t>=.8){const h=Math.min(300,(t-.8)*190),w=70+Math.min(90,(t-.8)*55);x.globalAlpha=.72;x.fillRect(560-w/2,455-h,w,h);x.globalAlpha=.95;x.beginPath();x.ellipse(560,455-h,w*.62,28,0,0,7);x.fill();if(t>3.6&&t<4.2){x.strokeStyle='#fff';x.beginPath();x.arc(610,330,45+(t-3.6)*90,0,7);x.stroke()}}
 x.globalAlpha=1;
}
function loop(){
 const t=(performance.now()-start)/1000,s=scenes[cur];draw(t);
 let label='';for(const [bt,tx] of s.beats)if(t>=bt)label=tx;beat.textContent=label;
 if(t<s.dur)raf=requestAnimationFrame(loop);else beat.textContent='Fine — che sensazione ti ha dato?';
}
document.querySelectorAll('[data-s]').forEach(btn=>btn.onclick=()=>{
 stop();cur=btn.dataset.s;audio=new Audio(scenes[cur].file);audio.play();start=performance.now();raf=requestAnimationFrame(loop);
});
draw(0);
