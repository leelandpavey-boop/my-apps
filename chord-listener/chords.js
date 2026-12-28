/* Patterns are written as numerals; every chord is worked out from the home chord. b before a numeral = flattened, b after = first inversion. */
const GROUPS=[
['50s and earlier',[
 ['blues','12-bar blues','I7 I7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7','Twelve bars, three chords, all of them 7ths. It is the form behind Hound Dog.',100],
 ['doowop','50s doo-wop','I vi IV V','Your lesson notes call it the 50s progression. Stand By Me runs on it.',112],
 ['bebop','50s bebop','ii7 V7 Imaj7 Imaj7','Better known as the 2 5 1, the basic move of bebop and most jazz since. Autumn Leaves opens with one.',126],
 ['rhythm','Bebop turnaround','Imaj7 vi7 ii7 V7','The opening of “rhythm changes”, named after I Got Rhythm. Bebop players wrote new tunes over it.',132],
 ['chain','Dominant chain','VI7 ii7 V7 Imaj7','Each chord is “5 of” the next, as in your 11 December lesson.',96]]],
['60s',[
 ['twist','60s rock and roll','I IV V V','The three-chord trick. Twist and Shout goes round it.',124],
 ['soul60','60s slow soul','I ii ii I','Two chords a step apart: Rather Go Blind, and later Tennessee Whiskey.',58],
 ['ska','Ska and rocksteady','I I IV V','A Message To You Rudy, and The Tide Is High.',104],
 ['andal','Andalusian cadence','i bVII bVI V','Four chords stepping down, borrowed from flamenco. Hit the Road Jack uses it.',100]]],
['70s',[
 ['classic','Classic rock','I bVII IV I','The ♭VII gives it the swagger. Sympathy for the Devil is built on it.',112],
 ['soul70','70s soul','I iii IV V','Let’s Get It On. The bass climbs 1 3 4 5.',84],
 ['prog','70s prog lift','I bVI bVII I','Two borrowed chords climbing back home. Your workbook calls it The Lift.',76],
 ['dorian','70s dorian groove','i7 IV7 i7 IV7','A minor chord with a bright IV. Think of Breathe, or the solo in Great Gig in the Sky.',64]]],
['80s',[
 ['pop80','80s pop','vi IV I V','The four chords, starting on the minor one. The chorus of Africa does this.',92],
 ['ballad80','80s power ballad','I V vi IV','The four chord song. Don’t Stop Believin’ opens with it, and Let It Be used it before that.',118],
 ['royal','80s dance pop','IVmaj7 V iii vi','Known in Japan as the Royal Road. Never Gonna Give You Up is the famous one here.',114]]],
['90s to now',[
 ['alt90','90s alternative','I III IV iv','A major III, then IV turning minor. Creep loops it.',92],
 ['pop00','2000s pop','IV I V vi','Your lesson notes call it the 2000s cliché.',104],
 ['wedding','2010s love song','I Ib IV V','Thinking Out Loud. Only the bass moves for the second chord.',80],
 ['film20','2020s film ballad','I iii IVmaj7 IVmaj7','What Was I Made For. Note 3 of the key sits in every chord.',78]]],
['Any era',[
 ['canon','Pachelbel’s canon','I V vi iii IV I IV V','From the 1600s, and in pop songs ever since.',72],
 ['iii','Softer four chords','I iii vi IV','The four chord song with iii in place of V, from your 11 December lesson.',88],
 ['norah','Late-night jazz pop','Imaj7 I7 IVmaj7 III7 vi7 II7 V7sus4 V7sus4','The progression from Don’t Know Why.',88],
 ['amen','Amen ending','IV I IV I','The plagal cadence, from the end of a hymn.',66]]]];
const PATS=GROUPS.flatMap(g=>g[1].map(([id,name,p,about,bpm])=>({id,name,p:p.split(' '),about,bpm,minor:/^i7? /.test(p)})));
const LET='CDEFGAB',NAT=[0,2,4,5,7,9,11],mod=(a,n)=>((a%n)+n)%n;
const N=s=>{const l=LET.indexOf(s[0]);let p=NAT[l];for(const c of s.slice(1))p+=c==='b'?-1:1;return{l,p:mod(p,12)}};
const off=n=>mod(n.p-NAT[n.l]+6,12)-6;
const simple=(n,root)=>{const d=off(n);if(Math.abs(d)>1||(root&&d&&[1,3,8,10].indexOf(n.p)<0&&n.p!==6)){return N(['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][n.p])}return n};
const nm=n=>{const d=off(n);return LET[n.l]+(d<0?'♭'.repeat(-d):'♯'.repeat(d))};
const up=(n,s,x)=>({l:mod(n.l+s,7),p:mod(n.p+x,12)});
const TY={'':[[0,0],[2,4],[4,7]],m:[[0,0],[2,3],[4,7]],maj7:[[0,0],[2,4],[4,7],[6,11]],7:[[0,0],[2,4],[4,7],[6,10]],m7:[[0,0],[2,3],[4,7],[6,10]],'7sus4':[[0,0],[3,5],[4,7],[6,10]]};
const RN=['i','ii','iii','iv','v','vi','vii'];
const HOMES=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'],MHOMES=['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B'];
function chord(home,num){const m=num.match(/^(b?)([iv]+|[IV]+)(maj7|7sus4|7|b)?$/),d=RN.indexOf(m[2].toLowerCase()),min=m[2]===m[2].toLowerCase(),s=m[3]||'';
 const r=simple(up(home,d,NAT[d]-(m[1]?1:0)),true),t=min?(s==='7'?'m7':'m'):s==='b'?'':s,ns=TY[t].map(([a,x])=>simple(up(r,a,x)));
 return{r,t,ns,b:s==='b'?ns[1]:r,name:nm(r)+t+(s==='b'?'/'+nm(ns[1]):''),num:num.replace(/^b/,'♭')}}
/* right hand: the closest shape to the one before, kept on the drawn keys (F3 to G5) */
const near=(p,lo)=>lo+mod(p-lo,12),LO=53,HI=79;
function shapes(ns){const out=[],ps=ns.map(n=>n.p);for(let b=LO;b<=HI;b++)if(ps.includes(b%12)){const v=[b,...ps.filter(p=>p!==b%12).map(p=>near(p,b+1))].sort((x,y)=>x-y);if(v[v.length-1]<=HI)out.push(v)}return out}
function voice(cs){let v;return cs.map(c=>{if(!v){const f=near(c.ns[0].p,56);v=shapes(c.ns).find(s=>s[0]===f)}else{const cost=s=>s.reduce((a,x)=>a+Math.min(...v.map(y=>Math.abs(x-y))),0)+v.reduce((a,y)=>a+Math.min(...s.map(x=>Math.abs(x-y))),0)+Math.abs(s[0]+s[s.length-1]-132)*.06;v=shapes(c.ns).reduce((a,b)=>cost(b)<cost(a)?b:a)}return{...c,rh:v,lh:near(c.b.p,40)}})}
const build=(hi,pat)=>{const h=N((pat.minor?MHOMES:HOMES)[hi]);return voice(pat.p.map(x=>chord(h,x)))};
