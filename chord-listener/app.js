{const $=i=>document.getElementById(i),LS='chord-listener-1';
let S={home:0,pat:'pop80',bpm:92,st:'beat',bt:4};try{const o=JSON.parse(localStorage.getItem(LS)||'{}');S={...S,...o};if(!PATS.some(p=>p.id===S.pat))S.pat='pop80'}catch{}
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch{}};
let cs=[],cI=0,on=false,timer,due=0;const pat=()=>PATS.find(p=>p.id===S.pat);

/* sound */
let ac,out,bus;
function wake(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}if(!ac){ac=new (window.AudioContext||webkitAudioContext)();out=ac.createDynamicsCompressor();out.connect(ac.destination)}if(ac.state!=='running')ac.resume();if(!bus){bus=ac.createGain();bus.gain.value=.5;bus.connect(out)}}
function hush(){if(bus){bus.gain.setTargetAtTime(0,ac.currentTime,.03);bus=null}}
function note(m,t,len,v=1){const f=440*2**((m-69)/12);[[1,.3],[2,.11],[3,.05],[4,.02]].forEach(([h,a],j)=>{const o=ac.createOscillator(),g=ac.createGain();a*=v;o.frequency.value=f*h;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.008);g.gain.exponentialRampToValueAtTime(a*.35,t+.45/(j+1)+.1);g.gain.setTargetAtTime(0,t+Math.max(len,.12),.06);o.connect(g);g.connect(bus);o.start(t);o.stop(t+Math.max(len,.6)+.5)})}
function bar(c,t,q,n){                                       // one chord: q seconds a beat, n beats
 if(S.st==='held'){note(c.lh,t,q*n*.97);c.rh.forEach(m=>note(m,t,q*n*.97))}
 else if(S.st==='beat'){for(let b=0;b<n;b+=2)note(c.lh,t+b*q,q*1.9);for(let b=0;b<n;b++)c.rh.forEach(m=>note(m,t+b*q,q*.8,b?.7:.95))}
 else{note(c.lh,t,q*n*.97);const r=c.rh,seq=r.length>3?[0,1,2,3]:[0,1,2,1];for(let b=0;b<n*2;b++)note(r[seq[b%4]],t+b*q/2,q*.95,b%4?.8:1)}}
function step(){const q=60/S.bpm;if(due<ac.currentTime)due=ac.currentTime+.06;const t=due;bar(cs[cI],t,q,S.bt);draw();due+=q*S.bt;
 timer=setTimeout(()=>{cI=(cI+1)%cs.length;step()},Math.max(0,(due-ac.currentTime-.05)*1000))}
function start(){wake();on=true;cI=0;due=0;$('play').textContent='Stop';step()}
function stop(){on=false;clearTimeout(timer);hush();$('play').textContent='Play the pattern'}
$('play').onclick=()=>on?stop():start();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&on)stop()});

/* keyboard */
function keys(c,keep){const W=22,H=96,name=Object.fromEntries(c.ns.map(n=>[n.p,nm(n)]));let x=0,w='',b='';for(let m=LO;m<=HI;m++){const pc=m%12,black=[1,3,6,8,10].includes(pc),lit=c.rh.includes(m),k=keep.includes(m),col=lit?(k?'#0e8b7a':'#25cdb6'):black?'#210a11':'#fff';
 const lab=lit?`<text x="${black?x:x+W/2}" y="${black?52:H-9}" text-anchor="middle" font-size="11" font-weight="700" fill="${k?'#fff':'#04231f'}">${name[pc]}</text>`:'';
 if(black)b+=`<g data-m="${m}"><rect x="${x-7}" y="0" width="14" height="60" rx="2" fill="${col}" stroke="#210a11"/>${lab}</g>`;else{w+=`<g data-m="${m}"><rect x="${x+.5}" y="-4" width="${W-1}" height="${H+3}" rx="3" fill="${col}" stroke="#bda3a9" stroke-width=".7"/>${lab}</g>`;x+=W}}
 return`<svg class="kb" viewBox="0 0 ${x} ${H}" role="img" aria-label="Piano keyboard with ${c.ns.map(nm).join(', ')} lit"><rect width="${x}" height="${H}" fill="#fff"/>${w}${b}<rect width="${x}" height="3" fill="#25cdb6"/></svg>`}
$('kb').addEventListener('pointerdown',e=>{const g=e.target.closest('[data-m]');if(!g)return;wake();note(+g.dataset.m,ac.currentTime+.02,.9)});
const and=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
function draw(){const c=cs[cI],p=cs[mod(cI-1,cs.length)],first=cI===0&&!on,same=p.name===c.name,keep=first?[]:c.rh.filter(m=>p.rh.includes(m)),st=c.ns.filter(n=>keep.some(m=>m%12===n.p)).map(nm);
 $('kb').innerHTML=keys(c,keep);[...$('chords').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===cI));
 $('stay').textContent=`Left hand plays ${nm(c.b)}. `+(first?'Tap any chord to hear it on its own.':same?'Same chord again.':st.length?`From ${p.name}, ${and(st)} ${st.length>1?'stay':'stays'} put.`:`From ${p.name}, every note moves.`)}
function load(){const p=pat();cs=build(S.home,p);cI=0;
 $('home').innerHTML=(p.minor?MHOMES:HOMES).map((h,i)=>`<option value="${i}">${nm(N(h))}${p.minor?'m':''}</option>`).join('');$('home').value=S.home;
 $('chords').innerHTML=cs.map((c,i)=>`<button data-c="${i}" aria-pressed="false"${c.name.length>4?' class="long"':''}>${c.name}<small>${c.num}</small></button>`).join('');
 $('name').textContent=p.name;$('about').textContent=p.about;$('bpm').value=S.bpm;$('bpmv').textContent=S.bpm+' beats a minute';draw()}
$('chords').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(on)stop();cI=+b.dataset.c;draw();wake();const t=ac.currentTime+.04;note(cs[cI].lh,t,1.6);cs[cI].rh.forEach(m=>note(m,t,1.6))};
const change=()=>{const was=on;if(on)stop();save();load();if(was)start()};
$('pat').innerHTML=GROUPS.map(([g,l])=>`<optgroup label="${g}">${l.map(([id,n])=>`<option value="${id}">${n}</option>`).join('')}</optgroup>`).join('');
$('pat').value=S.pat;$('pat').onchange=e=>{S.pat=e.target.value;S.bpm=pat().bpm;change()};$('home').onchange=e=>{S.home=+e.target.value;change()};
$('bpm').oninput=e=>{S.bpm=+e.target.value;$('bpmv').textContent=S.bpm+' beats a minute';save()};
for(const r of document.querySelectorAll('[name=st]')){r.checked=r.value===S.st;r.onchange=()=>{S.st=r.value;save()}}
for(const r of document.querySelectorAll('[name=bt]')){r.checked=+r.value===S.bt;r.onchange=()=>{S.bt=+r.value;save()}}
load();}
