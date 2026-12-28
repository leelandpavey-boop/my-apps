{const $=i=>document.getElementById(i),LS='piano-quiz-1',LATEST=L1;
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fresh=()=>({items:{},days:{},len:10,ear:true,reset:0});
let S=fresh(),R=null,put=null;                                // S progress, R current round, put saves to the account
try{S={...S,...JSON.parse(localStorage.getItem(LS)||'{}')}}catch{}
try{R=JSON.parse(localStorage.getItem(LS+'-round')||'null')}catch{}

/* sound */
let ac,bus;
function play(seq,gap=.95){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
 try{ac=ac||new (window.AudioContext||webkitAudioContext)();ac.resume();hush();bus=ac.createGain();bus.gain.value=.5;const c=ac.createDynamicsCompressor();bus.connect(c);c.connect(ac.destination);
 const t0=ac.currentTime+.06;seq.forEach((ch,i)=>ch.forEach(m=>{const f=440*2**((m-69)/12),t=t0+i*gap,len=i===seq.length-1?2.2:gap+.12;
  [[1,.3],[2,.11],[3,.05],[4,.02]].forEach(([h,v],j)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*h;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(v*.25,t+.5/(j+1)+.1);g.gain.exponentialRampToValueAtTime(.0004,t+len);o.connect(g);g.connect(bus);o.start(t);o.stop(t+len+.02)})}))}catch{}}
function hush(){if(bus){try{bus.gain.setTargetAtTime(0,ac.currentTime,.02)}catch{}bus=null}}

/* keyboard: F3 to G5, on = midi numbers lit, keep = pitch classes that stayed */
const PC=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
function keys(on,names={},keep=[]){const W=22,H=96;let x=0,w='',b='';for(let m=53;m<=79;m++){const pc=m%12,black=[1,3,6,8,10].includes(pc),lit=on.includes(m),col=lit?(keep.includes(pc)?'#0e8b7a':'#25cdb6'):black?'#210a11':'#fff';
  const lab=lit?`<text x="${black?x:x+W/2}" y="${black?52:H-9}" text-anchor="middle" font-size="11" font-weight="700" fill="${keep.includes(pc)?'#fff':'#04231f'}">${names[pc]||PC[pc]}</text>`:'';
  if(black)b+=`<g data-m="${m}"><rect x="${x-7}" y="0" width="14" height="60" rx="2" fill="${col}" stroke="#210a11"/>${lab}</g>`;else{w+=`<g data-m="${m}"><rect x="${x+.5}" y="-4" width="${W-1}" height="${H+3}" rx="3" fill="${col}" stroke="#bda3a9" stroke-width=".7"/>${lab}</g>`;x+=W}}
 const lit=on.map(m=>names[m%12]||PC[m%12]).join(', ');
 return`<svg class="kb" viewBox="0 0 ${x} ${H}" role="img" aria-label="Piano keyboard${lit?' with '+lit+' lit':''}"><rect width="${x}" height="${H}" fill="#fff"/>${w}${b}<rect width="${x}" height="3" fill="#25cdb6"/></svg>`}
document.addEventListener('pointerdown',e=>{const g=e.target.closest?.('[data-m]');if(g&&!e.target.closest('[data-quiet]'))play([[+g.dataset.m]])});
const nameMap=ns=>Object.fromEntries(ns.map(n=>[n.p,nm(n)]));

/* home: today's key */
let kI=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)%KEYS.length,cI=0;
function drawKey(){const k=KEYS[kI],cs=prog(k,[1,5,6,4]),v=voice(cs),c=cs[cI],ns=cnotes(c),now=v[cI].slice(1),old=cI?v[cI-1].slice(1):[],keep=cI?now.filter(m=>old.includes(m)).map(m=>m%12):[];
 $('keyname').textContent=`${nm(k)} major`;$('homekb').innerHTML=keys(now,nameMap(ns),keep);
 $('chords').innerHTML=cs.map((x,i)=>`<button data-c="${i}" aria-pressed="${i===cI}">${cname(x)}<small>${['I','V','vi','IV'][i]}</small></button>`).join('');
 const st=ns.filter(n=>keep.includes(n.p)).map(nm);
 $('stay').textContent=cI?`From ${cname(cs[cI-1])}: ${st.length?and(st)+(st.length>1?' stay':' stays')+' put, the rest take the nearest note.':'nothing stays, the whole hand moves.'}`:'Tap each chord to hear it and see which notes stay put.'}
$('chords').onclick=e=>{const b=e.target.closest('button');if(!b)return;cI=+b.dataset.c;drawKey();play([voice(prog(KEYS[kI],[1,5,6,4]))[cI]]);$('chords').children[cI].focus({preventScroll:true})};
$('nextkey').onclick=()=>{const c=['C','G','D','A','E','A♭','E♭','B♭','F'],n=c[(c.indexOf(nm(KEYS[kI]))+1)%9];kI=KEYS.findIndex(k=>nm(k)===n);cI=0;drawKey()};

/* progress */
const box=i=>S.items[i.id]?.b??-1,wrongs=()=>ITEMS.filter(i=>S.items[i.id]&&S.items[i.id].b===0&&(S.ear||!i.ear));
const live=()=>R&&R.i<R.qs.length&&Date.now()-R.t<432e5;
function home(){show('home');drawKey();$('start').textContent=`Start ${S.len} questions`;$('len'+S.len).checked=true;$('ear').checked=S.ear;
 const w=wrongs().length;$('fix').disabled=!w;$('fixn').textContent=w?`${w} to put right`:'None yet';
 $('resume').hidden=!live();if(live())$('resn').textContent=`Question ${R.i+1} of ${R.qs.length}`;
 let n=0,d=new Date(),f=()=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(!S.days[f()])d.setDate(d.getDate()-1);while(S.days[f()]){n++;d.setDate(d.getDate()-1)}
 const td=S.days[today()]||0;$('streak').textContent=(td?td+' answered today':'')+(n>1?(td?', ':'')+n+' days running':'');
 $('topics').innerHTML=Object.entries(TOPICS).map(([t,name])=>{const a=ITEMS.filter(i=>i.t===t),ok=a.filter(i=>box(i)>=2).length;return`<button class="topic" data-t="${t}"><div><b>${name}</b><span class="small soft">${ok} of ${a.length} secure</span></div><i><u style="width:${100*ok/a.length}%"></u></i></button>`}).join('')}
function show(s){for(const x of['home','quiz','done'])$(x).hidden=x!==s;scrollTo(0,0)}

/* rounds */
function ask(it){const m=it.make(),o=shuf(m.o.map((x,i)=>[x,i]));return{id:it.id,t:it.t,s:it.s,q:m.q,o:o.map(x=>x[0]),a:o.findIndex(x=>x[1]===m.a),ex:m.ex,snd:m.snd||null,qsnd:m.qsnd||null,kb:m.kb||null,keep:m.keep||[],qkb:m.qkb||null,ns:m.ns?Object.fromEntries(m.ns.map(n=>[n.p,nm(n)])):{},got:null}}
function choose(pool,n){pool=pool.filter(i=>S.ear||!i.ear);const w=i=>{const b=box(i);return b<0?3:b===0?6:b===1?2:b===2?1:.4},out=[];let left=[...pool];
 while(out.length<n&&pool.length){if(!left.length){left=pool.filter(i=>i.id.startsWith('g_'));if(!left.length)break}let r=Math.random()*left.reduce((s,i)=>s+w(i),0),j=0;while(j<left.length-1&&(r-=w(left[j]))>0)j++;out.push(left.splice(j,1)[0])}return shuf(out)}
function round(pool,n=S.len,kind='mix'){const seen=new Set(),its=choose(pool,n);if(!its.length)return;const qs=its.map(it=>{let q,k=0;do q=ask(it);while(seen.has(q.q+q.o[q.a])&&k++<12);seen.add(q.q+q.o[q.a]);return q});R={qs,i:0,t:Date.now(),kind};go()}
function go(){show('quiz');draw(true)}
function draw(auto){const q=R.qs[R.i];$('prog').style.width=100*(R.i+(q.got!=null))/R.qs.length+'%';$('count').textContent=`${R.i+1} of ${R.qs.length}`;$('tag').textContent=TOPICS[q.t];$('q').textContent=q.q;
 const said=q.got!=null;$('qkb').innerHTML=q.qkb?keys(q.qkb,q.ns):'';$('hear').hidden=!q.qsnd||said;$('dock').hidden=$('fb').hidden=!said;
 $('opts').innerHTML='';q.o.forEach((o,i)=>{const b=document.createElement('button'),t=document.createElement('span');t.textContent=o;b.append(t);b.dataset.i=i;if(said){b.disabled=true;const c=i===q.a?'ok':i===q.got?'no':'off';b.className=c;if(c!=='off'){const s=document.createElement('small');s.textContent=c==='ok'?'Right answer':'Your answer';b.append(s)}}$('opts').append(b)});
 if(said){$('verdict').textContent=q.got===q.a?'Yes, that’s it':'Not this time';$('ex').textContent=q.ex;$('akb').innerHTML=q.kb&&!q.qkb?keys(q.kb,q.ns,q.keep):'';$('ahear').hidden=!(q.snd||q.qsnd);$('src').textContent=q.s;$('next').textContent=R.i+1<R.qs.length?'Next question':'See my score'}
 else if(auto){$('q').focus({preventScroll:true});if(q.qsnd)play(q.qsnd);else hush()}
 keepRound()}
$('opts').onclick=e=>{const b=e.target.closest('button'),q=R.qs[R.i];if(!b||q.got!=null)return;q.got=+b.dataset.i;const ok=q.got===q.a,o=S.items[q.id]||{b:0,r:0,w:0};S.items[q.id]={b:ok?Math.min(5,o.b+1):0,r:o.r+(ok?1:0),w:o.w+(ok?0:1),t:Date.now()};S.days[today()]=(S.days[today()]||0)+1;save();draw();$('next').focus({preventScroll:true});
 const f=$('fb').getBoundingClientRect();if(f.bottom>innerHeight)scrollBy({top:Math.min(f.bottom-innerHeight,f.top-90),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
$('hear').onclick=()=>play(R.qs[R.i].qsnd);$('ahear').onclick=()=>{const q=R.qs[R.i];play(q.snd||q.qsnd)};
$('next').onclick=()=>{hush();R.i++;if(R.i<R.qs.length){scrollTo(0,0);draw(true)}else end()};
$('quit').onclick=()=>{hush();home()};
function end(){keepRound();show('done');const n=R.qs.length,ok=R.qs.filter(q=>q.got===q.a).length,m=R.qs.filter(q=>q.got!==q.a);$('score').textContent=`${ok} of ${n}`;$('say').textContent=m.length?'The ones you missed will come round more often.':'Every one right. Try a longer round or a new topic.';
 $('retry').hidden=!m.length;$('retry').lastElementChild.textContent=m.length;$('mh').hidden=!m.length;$('missed').innerHTML='';for(const q of m){const d=document.createElement('div');d.className='miss';const b=document.createElement('b'),p=document.createElement('p'),e=document.createElement('p');b.textContent=q.q;p.textContent=q.o[q.a];e.textContent=q.ex;e.className='small soft';d.append(b,p,e);$('missed').append(d)}}
$('retry').onclick=()=>{const ids=new Set(R.qs.filter(q=>q.got!==q.a).map(q=>q.id));const its=ITEMS.filter(i=>ids.has(i.id));round(its,its.length)};
const latest=()=>ITEMS.filter(i=>i.s===LATEST);
$('again').onclick=()=>round(R.kind==='latest'?latest():TOPICS[R.kind]?ITEMS.filter(i=>i.t===R.kind):ITEMS,S.len,R.kind);
$('back').onclick=home;$('start').onclick=()=>round(ITEMS);$('latest').onclick=()=>round(latest(),S.len,'latest');$('fix').onclick=()=>{const w=wrongs();round(w,Math.min(S.len,w.length))};$('resume').onclick=()=>{if(R.qs[R.i].got!=null&&R.i+1>=R.qs.length)end();else go()};
$('topics').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=ITEMS.filter(i=>i.t===b.dataset.t);if(b.dataset.t==='ear'&&!S.ear){S.ear=true;save()}round(p,S.len,b.dataset.t)};
for(const n of[5,10,20])$('len'+n).onchange=()=>{S.len=n;save();$('start').textContent=`Start ${n} questions`};
$('ear').onchange=e=>{S.ear=e.target.checked;save();home()};
let armed;$('reset').onclick=()=>{if(!armed){armed=setTimeout(()=>{armed=0;$('reset').textContent='Clear my progress'},4000);$('reset').textContent='Tap again to clear everything';return}clearTimeout(armed);armed=0;$('reset').textContent='Clear my progress';S={...fresh(),len:S.len,ear:S.ear,reset:Date.now()};R=null;keepRound();save();home()};

/* saving: this phone at once, the account when it answers */
const local=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch{}};
function keepRound(){try{localStorage.setItem(LS+'-round',JSON.stringify(R))}catch{}}
function save(){local();put?.()}
function merge(a,b){const reset=Math.max(a.reset||0,b.reset||0),items={};for(const x of[a,b])for(const[k,v]of Object.entries(x.items||{}))if(v.t>reset&&(!items[k]||items[k].t<v.t))items[k]={...v};
 const days={};for(const x of[a,b])if((x.reset||0)===reset)for(const[d,n]of Object.entries(x.days||{}))days[d]=Math.max(days[d]||0,n);return{...a,items,days,reset}}
$('saved').textContent='Progress is saved on this device.';
(async()=>{try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);const id=await user?.id();if(!db||!id)return;const ref=db.doc('data/users/'+id+'/progress');const snap=await ref.get();if(!snap.exists&&snap.metadata?.fromCache)return;
 if(snap.exists)S=merge(S,snap.data());local();let busy=false,again=false;put=async()=>{if(busy){again=true;return}busy=true;try{await ref.set(JSON.parse(JSON.stringify(S)))}catch{$('saved').textContent='Progress is saved on this device only just now.'}busy=false;if(again){again=false;put()}};
 $('saved').textContent='Progress is saved to your Claude account.';if(Object.keys(S.items).length&&JSON.stringify(S)!==JSON.stringify(snap.exists?snap.data():0))put();if(!$('home').hidden)home()}catch{}})();
const boot=d=>{if(d?.R){R=d.R;if(d.v==='quiz'&&R.i<R.qs.length)return go()}home()};
self.claude?.hot?.snapshot?.(()=>({R,v:$('quiz').hidden?'home':'quiz'}));
self.claude?.hot?.ready?self.claude.hot.ready(boot):boot({});}
