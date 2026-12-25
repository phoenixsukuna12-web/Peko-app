(()=>{
S={pomo:{mode:'Classic',custom:[25,5,15,4],auto:true,notify:false},amb:{env:'none',vol:.4},fx:{level:2,reduce:false},...S};
const M={Classic:[25,5,15,4],'Deep Focus':[50,10,20,4],'Long Study':[90,20,30,2],'Short Sprint':[15,5,15,4],Custom:null};
const conf=m=>M[m]||S.pomo.custom;
const still=()=>S.fx.reduce||!+S.fx.level||matchMedia('(prefers-reduced-motion:reduce)').matches;
const phase=f=>!f?'Ready':f.brk?(f.long?'Long break':'Short break'):'Focus';
let zen=false,lock;
function make(brk,round,mode,long){const c=conf(mode),min=brk?c[long?2:1]:c[0];return {brk,round,mode,long,min,end:Date.now()+min*6e4}}
const hold=f=>({...f,left:f.end-Date.now(),end:8e15});
const LINES={Classic:'One tomato at a time.','Deep Focus':'Diving deep with you.','Long Study':'I brought my big book.','Short Sprint':'Ready, set, sprint!',Custom:'Your rhythm, your rules.'};
function begin(f,m,t){S.focus=f;react(m,t)}
acts.start=()=>begin(make(false,1,S.pomo.mode),'focused',LINES[S.pomo.mode]);
acts.pause=()=>{const f=S.focus;if(!f)return;if(f.left!=null){f.end=Date.now()+f.left;delete f.left;react(f.brk?'relaxed':'focused','Here we go.')}else{S.focus=hold(f);react('relaxed','Paused. I’ll keep your place.')}};
acts.stop=()=>{S.focus=null;react('relaxed','We can try again any time.')};
acts.skip=()=>next(false);
function next(finished){const f=S.focus;if(!f)return;const mode=f.mode||S.pomo.mode,r=f.round||1,c=conf(mode);
if(!f.brk&&finished){S.sessions.push({day:key(),min:f.min,mode});S.xp+=20}
const long=!f.brk&&r%c[3]==0,n=f.brk?make(false,f.long?1:r+1,mode):make(true,r,mode,long);
S.focus=S.pomo.auto||!finished?n:hold(n);save();
const t=!f.brk?(finished?'Focus session done! +20 XP':'Skipped to your break.'):'Break’s over. Back to it.';
react(!f.brk&&finished?'excited':n.brk?'relaxed':'focused',t);
if(finished){if(f.brk)chime();if(S.pomo.notify&&window.Notification?.permission=='granted')navigator.serviceWorker.ready.then(x=>x.showNotification('PEKO',{body:t,icon:'icon-192.png'}))}
render()}
const left=()=>{const f=S.focus;return f?f.left??Math.max(0,f.end-Date.now()):conf(S.pomo.mode)[0]*6e4};
clock=()=>{const f=S.focus;if(f&&f.left==null&&Date.now()>=f.end)return next(true);const e=$('#clock');if(!e)return;const s=Math.ceil(left()/1000);e.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');$('#arc').style.strokeDashoffset=f?100-left()/(f.min*6e4)*100:0};
views.Focus=()=>{const f=S.focus,p=S.pomo,c=conf(p.mode);return `<h1>Focus</h1><div class="modes">${Object.keys(M).map(m=>`<button data-a="mode" data-id="${m}" class="${(f?.mode||p.mode)==m?'main':''}" ${f?'disabled':''}>${m}</button>`).join('')}</div>
${p.mode=='Custom'&&!f?`<div class="card modes">${['Work','Break','Long break','Rounds'].map((t,i)=>`<label>${t} <input type="number" min="1" max="${i<3?180:12}" value="${c[i]}" data-c="${i}"></label>`).join('')}</div>`:''}
<div class="ring ${f?.brk?'rest':''}"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.9"/><circle id="arc" cx="18" cy="18" r="15.9" pathLength="100"/></svg><div><div class="big" id="clock" role="timer"></div>${phase(f)}${f?`, round ${f.round||1} of ${conf(f.mode||p.mode)[3]}`:''}</div></div>
<div class="modes">${f?`<button class="main" data-a="pause">${f.left!=null?'Resume':'Pause'}</button><button data-a="skip">Skip</button><button data-a="stop">Stop</button>`:'<button class="main" data-a="start">Start focus</button>'}<button data-a="zen">${zen?'Exit full screen':'Full screen'}</button></div>
${stage()}<div class="card modes"><select id="env" aria-label="Environment">${envs()}</select><button data-a="sound">${ac?'Stop sound':'Play sound'}</button></div>
<div class="card extra"><label><input type="checkbox" data-p="auto" ${p.auto?'checked':''}> Start next phase automatically</label><br><label><input type="checkbox" data-p="notify" ${p.notify?'checked':''}> Timer notifications</label></div>
<div class="card extra"><h2>Recent sessions</h2>${S.sessions.slice(-8).reverse().map(s=>`<p>${esc(s.day)}: ${+s.min} min ${esc(s.mode||'')}</p>`).join('')||'Your finished sessions will appear here.'}<p>Today: ${S.sessions.filter(s=>s.day==key()).reduce((a,s)=>a+s.min,0)} minutes</p></div>`};
acts.mode=m=>S.pomo.mode=m;
function setZen(v){zen=v;document.body.classList.toggle('zen',v);if(v){document.documentElement.requestFullscreen?.().catch(()=>{});navigator.wakeLock?.request('screen').then(l=>lock=l).catch(()=>{})}else{if(document.fullscreenElement)document.exitFullscreen();lock?.release();lock=null}}
acts.zen=()=>setZen(!zen);
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&zen){setZen(false);render()}});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&zen){setZen(false);render()}});
const E={none:['Time of day','#c9bde6'],rain:['Rain','#6c8fb0'],forest:['Forest','#6f9a75'],ocean:['Ocean','#4f9fb5'],library:['Library','#b08a62'],fire:['Fireplace','#e2814f'],night:['Night sky','#4b579a']};
const envs=()=>Object.entries(E).map(([k,v])=>`<option value="${k}" ${k==S.amb.env?'selected':''}>${v[0]}</option>`).join('');
let ac,gain,tick;
function sound(){clearInterval(tick);ac?.close();ac=null}
function play(){sound();const env=S.amb.env;ac=new AudioContext();gain=ac.createGain();gain.gain.value=S.amb.vol;gain.connect(ac.destination);
const buf=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=buf.getChannelData(0);let b=0;const brown=!['rain','forest'].includes(env);
for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=(b+.02*w)/1.02;d[i]=brown?b*3:w*.3}
const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=buf;n.loop=true;f.frequency.value={rain:3500,forest:600,ocean:700,library:250,fire:400,night:200,none:500}[env];g.gain.value={library:.25,night:.2,forest:.35}[env]||.7;n.connect(f).connect(g).connect(gain);n.start();
if(env=='ocean'){const o=ac.createOscillator(),a=ac.createGain();o.frequency.value=.12;a.gain.value=.5;o.connect(a).connect(g.gain);o.start()}
const blip=(hz,len,vol,type='sine')=>{const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*1.3,t+len);a.gain.setValueAtTime(vol,t);a.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(a).connect(gain);o.start();o.stop(t+len)};
tick=setInterval(()=>{const r=Math.random();if(env=='forest'&&r<.06)blip(2000+r*9000,.15,.05);if(env=='fire'&&r<.4)blip(100+r*900,.03,.2,'square');if(env=='night'&&r<.5)blip(4200,.06,.03);if(env=='library'&&r<.02)blip(900,.08,.04,'triangle')},180)}
function chime(){if(!S.sound)return;const c=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.frequency.value=660;g.gain.value=.08;o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+.5);o.onended=()=>c.close()}
acts.sound=()=>ac?sound():play();
views.World=()=>`<h1>Ambient world</h1><div class="modes">${Object.entries(E).map(([k,v])=>`<button class="world" data-a="env" data-id="${k}" style="--w:${v[1]}" aria-pressed="${k==S.amb.env}">${v[0]}</button>`).join('')}</div><div class="card"><button class="main" data-a="sound">${ac?'Stop sound':'Play sound'}</button><p><label>Volume <input type="range" id="vol" min="0" max="1" step=".05" value="${+S.amb.vol}"></label></p></div>${stage()}`;
acts.env=k=>{S.amb.env=k;if(ac)play();react('curious',{rain:'Pitter, patter.',forest:'I hear birds.',ocean:'Waves, in and out.',library:'Shh. Cosy.',fire:'Warm paws.',night:'So many stars.',none:'Back to our own sky.'}[k])};
const settings=views.Settings;views.Settings=()=>settings()+`<div class="card"><label>Animation <select id="level">${['Off','Calm','Full'].map((t,i)=>`<option value="${i}" ${i==S.fx.level?'selected':''}>${t}</option>`).join('')}</select></label><br><label><input type="checkbox" id="reduce" ${S.fx.reduce?'checked':''}> Reduce motion</label></div>`;
const more=views.More;views.More=()=>more()+'<button class="card wide" data-a="go" data-id="World">Ambient world</button>';
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(t.id=='env')acts.env(t.value);else if(t.id=='level')S.fx.level=+t.value;else if(t.id=='reduce')S.fx.reduce=t.checked;else if(d.p){S.pomo[d.p]=t.checked;if(d.p=='notify'&&t.checked)window.Notification?.requestPermission()}else if(d.c){S.pomo.custom[+d.c]=Math.round(Math.min(+t.max,Math.max(1,+t.value||1)))}else if(t.id!='vol')return;save();render()});
document.addEventListener('input',e=>{if(e.target.id=='vol'){S.amb.vol=+e.target.value;if(gain)gain.gain.value=S.amb.vol}});
const paint0=paint;paint=()=>{const f=S.focus;if(f&&mood=='focused'&&(f.brk||f.left!=null))mood=f.long?'sleepy':'relaxed';paint0()};
let shown;const render0=render;render=()=>{if(tab!='Focus'&&zen)setZen(false);render0();const b=document.body;b.classList.toggle('still',still());b.dataset.m=S.focus&&!S.focus.brk?S.focus.mode:'';if(innerWidth>=700)$('#nav').insertAdjacentHTML('beforeend',`<button class="${tab=='World'?'on':''}" data-a="go" data-id="World">World</button>`);if(shown!=tab){shown=tab;const a=$('#app');a.classList.remove('enter');a.offsetWidth;a.classList.add('enter')}clock()};
setInterval(()=>{const f=S.focus;if(!f||!f.brk||f.left!=null||document.hidden||!S.random)return;const a=[['playful','Break game: catch!'],['sleepy','A tiny break nap.'],['happy','Stretch with me!'],['curious','Look at something far away.'],['relaxed','Time for a sip of water?']];react(...a[Math.random()*a.length|0])},40000);
const cv=document.body.appendChild(document.createElement('canvas'));cv.id='sky';const x=cv.getContext('2d');let ps=[],px=0;
const spawn=()=>({x:Math.random(),y:Math.random(),r:Math.random()*2+1,s:Math.random()+.4});
function draw(){if(document.hidden)return;const w=cv.width=innerWidth,h=cv.height=innerHeight,env=S.amb.env,quiet=still(),hr=new Date().getHours();
const col=env!='none'?E[env][1]:hr<6||hr>=20?'#5b63a8':hr<11?'#f3c58f':hr<17?'#8fc3b0':'#d79bb4';
const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,col+'55');g.addColorStop(1,col+'11');x.fillStyle=g;x.fillRect(0,0,w,h);
const n=!+S.fx.level?0:(S.fx.level==1||quiet?20:55);while(ps.length<n)ps.push(spawn());ps.length=n;x.fillStyle=x.strokeStyle=col;
for(const p of ps){if(!quiet){const v={rain:.03,fire:-.006,night:0,ocean:.0005}[env]??.0015;p.y=(p.y+v*p.s+1)%1;p.x=(p.x+Math.sin(p.y*20)*.0006+1)%1}
const X=p.x*w+px*p.r*5,Y=p.y*h;x.globalAlpha=env=='night'&&!quiet?.3+.6*Math.abs(Math.sin(Date.now()/900*p.s)):.6;x.beginPath();if(env=='rain'){x.moveTo(X,Y);x.lineTo(X-2,Y+14);x.stroke()}else{x.arc(X,Y,env=='forest'?p.r*2:p.r*1.4,0,7);x.fill()}}x.globalAlpha=1}
setInterval(draw,50);
addEventListener('pointermove',e=>px=still()?0:e.clientX/innerWidth-.5);
addEventListener('pointerdown',e=>{if(still()||!e.target.closest('button'))return;for(let i=0;i<S.fx.level*4;i++){const s=document.body.appendChild(document.createElement('i'));s.className='spark';s.style.cssText=`left:${e.clientX}px;top:${e.clientY}px;--x:${Math.random()*80-40}px;--y:${Math.random()*80-50}px`;setTimeout(()=>s.remove(),700)}});
if(db)render();
})();
