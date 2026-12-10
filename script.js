const cv=document.getElementById('c'),g=cv.getContext('2d'),W=960,H=540;
const LV=[
{name:'Level 1 · Calm Waters',storm:16,fric:8,rigs:[{x:480,s:1.3}],
 plats:[[0,500,960,40],[120,420,150,14],[320,350,150,14],[520,420,140,14],[690,340,140,14],[820,260,140,14]],
 cells:[[195,395],[395,325],[590,395],[760,315]],exit:[900,215]},
{name:'Level 2 · Split Lanes',storm:27,fric:5.5,rigs:[{x:240,s:2.0},{x:720,s:2.5}],
 plats:[[0,500,960,40],[90,430,110,14],[250,370,100,14],[420,430,100,14],[480,300,90,14],[610,380,100,14],[760,320,100,14],[880,240,80,14],[330,260,100,14]],
 cells:[[145,405],[300,345],[370,235],[470,405],[525,275],[660,355],[810,295]],exit:[920,195]},
{name:'Level 3 · Glasswater Drift',storm:30,fric:4.8,rigs:[{x:300,s:2.7},{x:700,s:3.0}],
 plats:[[0,500,960,40],[70,430,120,14],[220,360,110,14],[365,420,110,14],[500,330,110,14],[650,400,110,14],[790,300,110,14],[865,225,90,14]],
 cells:[[125,405],[275,335],[415,395],[555,305],[705,375],[845,275],[900,200]],exit:[920,175]},
{name:'Level 4 · Declination Storm',storm:34,fric:4.0,rigs:[{x:210,s:3.1},{x:745,s:3.5}],
 plats:[[0,500,960,40],[55,435,105,14],[205,360,105,14],[355,285,105,14],[505,375,105,14],[655,300,105,14],[805,225,105,14],[870,155,90,14]],
 cells:[[105,410],[255,335],[405,260],[555,350],[705,275],[855,200],[910,130]],exit:[930,110]},
{name:'Level 5 · True North',storm:38,fric:3.4,rigs:[{x:185,s:3.7},{x:735,s:4.0}],
 plats:[[0,500,960,40],[45,435,110,14],[190,355,105,14],[335,420,105,14],[480,335,105,14],[625,405,105,14],[770,320,105,14],[855,235,95,14]],
 cells:[[95,410],[240,330],[385,395],[530,310],[675,380],[820,295],[900,210],[905,130]],exit:[930,100]}];
let L,lv=0,rigs,P,cells,stormX,fric,fricT,state,keys={},t=0,flash=0;
/* ===== Sound + encouragement ===== */
let AC,muted=false,prev='play',msg='',msgT=0;
function ac_init(){try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();}catch(e){}}
function tone(f,d,type='sine',v=.15,t0=0,f2){if(!AC||muted)return;const o=AC.createOscillator(),gn=AC.createGain(),s=AC.currentTime+t0;
 o.type=type;o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);
 gn.gain.setValueAtTime(v,s);gn.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(gn).connect(AC.destination);o.start(s);o.stop(s+d+.02);}
function sfx(k){switch(k){
 case'jump':tone(300,.15,'square',.07,0,650);break;
 case'flip':tone(880,.06,'triangle',.15);tone(1320,.1,'triangle',.12,.05);break;
 case'bad':tone(180,.22,'sawtooth',.09,0,100);break;
 case'coin':tone(988,.08,'square',.08);tone(1319,.2,'square',.08,.08);break;
 case'shift':tone(220,.35,'sine',.15,0,440);tone(440,.35,'sine',.1,.18,220);break;
 case'warn':tone(660,.1,'square',.06);tone(660,.1,'square',.06,.15);break;
 case'win':[523,659,784,1047,1319].forEach((f,i)=>tone(f,.3,'triangle',.14,i*.12));break;
 case'lose':[392,330,262,196].forEach((f,i)=>tone(f,.35,'sawtooth',.09,i*.18));break;}}
const pick=a=>a[Math.random()*a.length|0];
const GOOD=['Perfect flip! ⚡','Great timing! 👏','Current flowing! 🔥','Nice one! Keep going!','Super flip! 💪'];
const CELL=['Super! 🔋','Awesome! ⭐','Nice catch! 👍','Great catch! ✨'];
const LOSE=['Almost there! Try again 💪','No worries, you can do it next time!','Don\'t give up — you got this! 🔥','Close one! Press R and go again'];
function say(t,d=1.8){msg=t;msgT=d;}
function drawMsg(){if(msgT<=0||!msg)return;g.save();g.globalAlpha=Math.min(1,msgT*3);g.font='bold 20px Georgia';g.textAlign='center';
 const w=g.measureText(msg).width+36;g.fillStyle='#2b2418e6';g.beginPath();g.roundRect(W/2-w/2,H-78,w,36,18);g.fill();
 g.fillStyle='#fff3c4';g.fillText(msg,W/2,H-54);g.restore();}
function load(n){lv=n;L=LV[n];rigs=L.rigs.map(r=>({x:r.x,y:95,s:r.s,a:Math.random()*0.5,pol:1,pw:60,cd:0,fl:0}));
P={x:40,y:460,w:20,h:28,vx:0,vy:0,on:false,face:1};cells=L.cells.map(c=>({x:c[0],y:c[1],got:false}));
stormX=-80;fric=false;fricT=L.fric;state='play';prev='play';say('Go go! Keep the needle green 💪',2.5);}
function flip(i){const r=rigs[i];if(!r||state!=='play'||r.cd>0)return;const good=r.q<=0;r.pol*=-1;r.cd=.12;r.fl=.25;if(good){sfx('flip');say(pick(GOOD),1.2);}else{sfx('bad');say('Oops! Flip only when the needle is red',1.6);}}
addEventListener('keydown',e=>{keys[e.code]=1;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
 ac_init();if(e.code==='KeyM'){muted=!muted;say(muted?'Sound off 🔇':'Sound on 🔊',1.2);}
 if(e.code==='KeyR')load(lv);
 if(e.code==='KeyF')flip(0);if(e.code==='KeyJ')flip(rigs.length-1);
 if(e.code==='Enter'&&state==='win'){load(lv<LV.length-1?lv+1:0);}});
addEventListener('keyup',e=>keys[e.code]=0);
cv.addEventListener('pointerdown',e=>{ac_init();const b=cv.getBoundingClientRect(),mx=(e.clientX-b.left)*W/b.width,my=(e.clientY-b.top)*H/b.height;
 if(state==='win'){load(lv<LV.length-1?lv+1:0);return;}if(state==='lose'){load(lv);return;}
 rigs.forEach((r,i)=>{if(Math.hypot(mx-r.x,my-r.y)<60)flip(i);});});
const hit=(a,b)=>a.x<b[0]+b[2]&&a.x+a.w>b[0]&&a.y<b[1]+b[3]&&a.y+a.h>b[1];
function update(dt){
 if(state!=='play')return;
 rigs.forEach(r=>{r.a+=r.s*dt;r.cd-=dt;r.fl-=dt;const q=Math.cos(r.a)*r.pol;
  r.q=q;r.pw+=(q>0?12*q:20*q)*dt;r.pw=Math.min(100,r.pw);if(r.pw<=0){r.pw=0;state='lose';}r.wt=(r.wt||0)-dt;if(r.pw<30&&r.pw>0&&r.wt<=0){r.wt=1.4;sfx('warn');say('Power low! Flip the brushes! ⚡',1.2);}});
 fricT-=dt;if(fricT<=0){fric=!fric;fricT=L.fric;flash=1.2;sfx('shift');say(fric?'Ice floor! Slide carefully ❄':'Sticky floor! Easy control 👍',2);}
 stormX+=L.storm*dt;if(P.x<stormX)state='lose';
 const d=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(d)P.face=d;
 if(!fric){const tg=d*150;P.vx+=(tg-P.vx)*Math.min(1,dt*14);}
 else{P.vx+=d*420*dt;P.vx=Math.max(-250,Math.min(250,P.vx));}
 if((keys.ArrowUp||keys.KeyW||keys.Space)&&P.on){P.vy=-540;P.on=false;sfx('jump');}
 P.vy+=1400*dt;
 P.x+=P.vx*dt;for(const p of L.plats)if(hit(P,p)){if(P.vx>0)P.x=p[0]-P.w;else if(P.vx<0)P.x=p[0]+p[2];P.vx=0;}
 if(P.x<0){P.x=0;P.vx=0;}if(P.x>W-P.w){P.x=W-P.w;P.vx=0;}
 P.y+=P.vy*dt;P.on=false;
 for(const p of L.plats)if(hit(P,p)){if(P.vy>0){P.y=p[1]-P.h;P.on=true;}else P.y=p[1]+p[3];P.vy=0;}
 if(P.y<0){P.y=0;P.vy=0;}
 cells.forEach(c=>{if(!c.got&&Math.hypot(P.x+10-c.x,P.y+14-c.y)<24){c.got=true;rigs.forEach(r=>r.pw=Math.min(100,r.pw+15));sfx('coin');const left=cells.filter(x=>!x.got).length;say(left?pick(CELL)+' '+left+' left':'All cells collected! Reach the flag! 🏁',2);}});
 const ex={x:L.exit[0]-14,y:L.exit[1]-30,w:28,h:60};
 if(cells.every(c=>c.got)&&P.x<ex.x+ex.w&&P.x+P.w>ex.x&&P.y<ex.y+ex.h&&P.y+P.h>ex.y)state='win';
}
function drawRig(r,i){
 const ok=r.q>0;g.save();g.translate(r.x,r.y);
 g.fillStyle='#d8c08a';g.strokeStyle='#4a3a20';g.lineWidth=3;g.beginPath();g.arc(0,0,48,0,7);g.fill();g.stroke();
 // commutator split ring
 g.lineWidth=8;g.strokeStyle='#b5651d';g.beginPath();g.arc(0,0,26,r.a+.15,r.a+Math.PI-.15);g.stroke();
 g.strokeStyle='#7a4a1a';g.beginPath();g.arc(0,0,26,r.a+Math.PI+.15,r.a+2*Math.PI-.15);g.stroke();
 // brushes
 g.fillStyle=r.pol>0?'#c0392b':'#2c6fb3';g.fillRect(-52,-6,12,12);
 g.fillStyle=r.pol>0?'#2c6fb3':'#c0392b';g.fillRect(40,-6,12,12);
 // azimuth needle
 g.rotate(r.a);g.fillStyle=ok?'#1f9d55':'#d62828';g.beginPath();g.moveTo(34,0);g.lineTo(-8,-5);g.lineTo(-8,5);g.fill();
 g.restore();
 if(r.fl>0){g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(r.x,r.y,54,0,7);g.stroke();}
 // power bar
 g.fillStyle='#0004';g.fillRect(r.x-50,r.y+56,100,10);g.fillStyle=r.pw>30?'#1f9d55':'#d62828';g.fillRect(r.x-50,r.y+56,r.pw,10);
 g.strokeStyle='#4a3a20';g.lineWidth=2;g.strokeRect(r.x-50,r.y+56,100,10);
 g.fillStyle='#2b2418';g.font='13px Georgia';g.textAlign='center';
 g.fillText((rigs.length>1?(i?'RIG B [J]':'RIG A [F]'):'RIG [F]')+(ok?' ⚡ flowing':' ✖ FLIP!'),r.x,r.y+84);
}
function draw(){
 g.fillStyle=fric?'#cfe6ee':'#e6d3a3';g.fillRect(0,0,W,H);
 g.strokeStyle='#0002';g.lineWidth=1;for(let x=0;x<W;x+=60){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke();}
 for(let y=0;y<H;y+=60){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();}
 g.strokeStyle='#2c6fb355';g.lineWidth=2;for(let k=0;k<6;k++){g.beginPath();for(let x=0;x<=W;x+=20)g.lineTo(x,440+k*14+Math.sin(x/40+t*1.5+k)*4);g.stroke();}
 if(rigs.length>1){g.setLineDash([8,8]);g.strokeStyle='#4a3a20';g.beginPath();g.moveTo(W/2,0);g.lineTo(W/2,H);g.stroke();g.setLineDash([]);}
 L.plats.forEach(p=>{g.fillStyle=fric?'#9ccfe0':'#a8794a';g.fillRect(...p);g.strokeStyle='#4a3a20';g.lineWidth=2;g.strokeRect(...p);});
 rigs.forEach(drawRig);
 cells.forEach(c=>{if(c.got)return;g.fillStyle='#f4c430';g.strokeStyle='#4a3a20';g.beginPath();g.arc(c.x,c.y+Math.sin(t*4+c.x)*3,10,0,7);g.fill();g.stroke();g.fillStyle='#4a3a20';g.font='bold 12px Georgia';g.textAlign='center';g.fillText('+',c.x,c.y+4+Math.sin(t*4+c.x)*3);});
 const open=cells.every(c=>c.got),[ex,ey]=L.exit;
 g.fillStyle='#4a3a20';g.fillRect(ex-2,ey-30,4,60);g.fillStyle=open?'#1f9d55':'#888';g.beginPath();g.moveTo(ex+2,ey-30);g.lineTo(ex+28,ey-20);g.lineTo(ex+2,ey-10);g.fill();
 // player
 g.fillStyle='#2c3e50';g.fillRect(P.x,P.y+8,P.w,P.h-8);g.fillStyle='#e8b98a';g.beginPath();g.arc(P.x+10,P.y+7,8,0,7);g.fill();
 g.fillStyle='#8b1a1a';g.fillRect(P.x+1,P.y-2,18,5);g.fillStyle='#fff';g.fillRect(P.x+(P.face>0?12:4),P.y+5,3,3);
 // storm
 const gr=g.createLinearGradient(stormX-200,0,stormX,0);gr.addColorStop(0,'#3b2f6600');gr.addColorStop(1,'#3b2f66ee');
 g.fillStyle=gr;g.fillRect(stormX-200,0,200,H);g.fillStyle='#3b2f66';g.fillRect(stormX-400,0,200,H);
 g.fillStyle='#fff8';g.font='13px Georgia';g.textAlign='right';g.fillText('declination storm →',Math.max(120,stormX-8),H-10);
 // HUD
 g.fillStyle='#2b2418';g.textAlign='left';g.font='bold 16px Georgia';g.fillText(L.name,12,22);
 g.font='14px Georgia';g.fillText('Cells '+cells.filter(c=>c.got).length+'/'+cells.length+'   Room: '+(fric?'ZERO-FRICTION (slides!)':'HIGH-FRICTION (sticky)')+'   shift in '+Math.max(0,fricT).toFixed(1)+'s',12,42);
 if(flash>0){g.fillStyle='#000a';g.textAlign='center';g.font='bold 22px Georgia';g.fillStyle='#2b2418';g.fillText(fric?'Room shift: ZERO FRICTION':'Room shift: HIGH FRICTION',W/2,H/2);}
 if(state!=='play'){g.fillStyle='#000b';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.textAlign='center';g.font='bold 40px Georgia';
  if(state==='win'){g.fillText(lv===LV.length-1?'True North secured! You win!':`Level ${lv+1} complete!`,W/2,H/2-10);g.font='20px Georgia';g.fillText(lv===LV.length-1?'Click or press Enter to play all levels again':'Click or press Enter for Level '+(lv+2),W/2,H/2+30);}
  else{g.fillText('Circuit lost',W/2,H/2-10);g.font='20px Georgia';g.fillText('Click or press R to restart instantly',W/2,H/2+30);}}
}
let last=performance.now();
function loop(n){const dt=Math.min(.033,(n-last)/1000);last=n;t+=dt;flash=Math.max(0,flash-dt);update(dt);if(state!==prev){prev=state;if(state==='win'){sfx('win');say(lv<LV.length-1?'Well done! On to Level '+(lv+2)+'! 🔥':'Superb! You conquered all five levels! 🏆',99);}else if(state==='lose'){sfx('lose');say(pick(LOSE),99);}}msgT-=dt;draw();drawMsg();requestAnimationFrame(loop);}
load(0);requestAnimationFrame(loop);
