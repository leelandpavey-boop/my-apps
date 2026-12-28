const {test}=require('node:test'),a=require('node:assert/strict'),T=require('../theory.js');
const n=(t,k,m='major')=>T.chord(t,k,m).notes.map(x=>x.name).join(' ');
const nm=(t,k,m='major')=>T.chord(t,k,m).name;
test('triads spelled for the key',()=>{
  a.equal(n('ii','C'),'D F A');a.equal(n('V','D'),'A C# E');a.equal(n('vii°','F#'),'E# G# B');
  a.equal(n('IV','Db'),'Gb Bb Db');a.equal(n('iv','Db'),'Gb Bbb Db')});
test('sevenths',()=>{
  a.equal(n('V7','D'),'A C# E G');a.equal(n('viiø7','C'),'B D F A');a.equal(n('IVmaj7','F'),'Bb D F A');
  a.equal(nm('Imaj7','C'),'Cmaj7');a.equal(nm('viiø7','C'),'Bm7b5');a.equal(nm('vi7','G'),'Em7')});
test('minor keys, double sharp and borrowed chords',()=>{
  a.equal(n('V','G#','minor'),'D# F## A#');a.equal(n('VI','A','minor'),'F A C');
  a.equal(n('v','A','minor'),'E G B');a.equal(n('bVII','C'),'Bb D F')});
test('every chord in every key fits the drawn keyboard and is well formed',()=>{
  for(const m of['major','minor'])for(const k of T.KEYS[m])for(const s of[false,true])for(const t of T.numerals(m,s)){
    const c=T.chord(t,k,m);a.equal(c.notes.length,s?4:3);
    a.equal(new Set(c.notes.map(x=>x.name[0])).size,c.notes.length);
    for(const x of c.notes){a.ok(x.midi>=60&&x.midi<=83);a.equal(T.pc(x.name),x.midi%12)}}});
test('diatonic chords use only scale notes, except V in minor',()=>{
  for(const m of['major','minor'])for(const k of T.KEYS[m]){const sc=T.scale(k,m);
    for(const t of T.numerals(m,true))if(!(m==='minor'&&t==='V7'))for(const x of T.chord(t,k,m).notes)a.ok(sc.includes(x.name),`${k} ${m} ${t}`)}});
test('patterns all parse in every key',()=>{
  for(const p of T.PATTERNS)for(const k of T.KEYS[p.mode])for(const t of p.seq)a.ok(T.chord(t,k,p.mode).name)});
test('switching mode keeps the tonic pitch',()=>{
  a.equal(T.sameTonic('Db','minor'),'C#');a.equal(T.sameTonic('D#','major'),'Eb');a.equal(T.sameTonic('C','minor'),'C')});
test('questions: four different options, one right',()=>{
  for(const type of['name','notes','ear'])for(const m of['major','minor'])for(const k of T.KEYS[m])
  for(const tok of T.numerals(m,false).concat(type==='ear'?[]:T.numerals(m,true))){
    const q=T.question({type,key:k,mode:m,tok});
    a.equal(q.options.length,4);a.equal(new Set(q.options).size,4);a.ok(q.options.includes(q.answer))}});
test('bad numerals are rejected',()=>{for(const t of['','H','iiV','IIII'])a.throws(()=>T.chord(t,'C','major'))});
