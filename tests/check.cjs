// Run from the repo with Node 22+ using node tests/check.cjs
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const src=['languages','icons','time','qr','app'].map(x=>read('js/'+x+'.js')).join('\n');
new Function(src);
const setup=src.slice(0,src.indexOf('document.addEventListener(\'click\''));
const storage=new Map();
const mock={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
function run(){
 const dummy={documentElement:{classList:{toggle(){}}},getElementById:()=>({}),createElement:()=>({})};
 return new Function('window','document','navigator','location','localStorage',setup+
  '\nreturn {trans:translations,local,zones,supported,resolveWall,possible,moment,occurrence,lastOccurrence,resetAt,entry,state,uid,cleanState,groupData,calendarURL,linkFor,shareData,interpolate,setTime,ET,MT,CT,UTC,PT,locale,language:()=>language,qrMarkup,esc,persist,storageOK};')(
  {addEventListener(){}},dummy,{languages:['en']},new URL('https://example.org/repository/?open=events'),mock);
}
const a=run(),{local,ET,MT,CT,UTC,resolveWall,occurrence,moment}=a;
const date=Date.parse;
const e={n:'Test & #1',date:'2027-03-07',hm:'18:00',z:ET,alias:'',repeat:'weekly',fold:0,until:'',duration:60,place:'Two & three',notes:'秘密',alert:15,g:a.state.defaultId,id:a.uid()};
a.state.events.push(e);
a.state.groups[0].items.push({...a.entry('UTC+5:45'),server:true,n:'<sample>',reset:'weekly',hm:'12:00'});
a.state.templates.push({id:a.uid(),n:'Game night',msg:'{title}\n{times}'});
a.persist();
const again=run();
assert.equal(again.storageOK,true);
assert.deepEqual(again.state,a.state);
assert.deepEqual(a.cleanState(JSON.parse(JSON.stringify(a.state))),a.state);
assert.throws(()=>a.cleanState({...a.state,home:'Fake/Zone'}));
assert.throws(()=>a.cleanState({...a.state,groups:[]}));
assert.throws(()=>a.cleanState({...a.state,events:[{...e,date:'2027-02-29'}]}));
assert.throws(()=>a.cleanState({...a.state,templates:[{n:'One',msg:'ok',id:'"><script>'}]}));
assert.throws(()=>a.cleanState({...a.state,events:[{...e,repeat:'nonsense'}]}));
assert.throws(()=>a.groupData({...a.state.groups[0],items:[{...a.entry(ET),hm:'24:00'}]}));
assert.equal(a.esc('<script>'), '&lt;script&gt;');
assert.equal(a.interpolate('A {title} {utc}',{title:'{utc}',utc:'3'}),'A {utc} 3');
assert.equal(Object.keys(a.trans).length,15);
for(const key in a.trans){
 assert.deepEqual(Object.keys(a.trans[key]).sort(),Object.keys(a.trans.en).sort());
 assert(Object.values(a.trans[key]).every(v=>typeof v==='string'&&v.trim()));
 a.state.lang=key;a.locale();assert.equal(a.language(),key);
 assert(local(ET,Date.now()).time);
}
a.state.lang='en';a.locale();
assert.equal(a.possible({...e,hm:'02:30',date:'2027-03-14'}).length,0);
const repeated={...e,date:'2027-11-07',hm:'01:30'};
assert.deepEqual(a.possible(repeated),['2027-11-07T05:30Z','2027-11-07T06:30Z'].map(date));
assert.equal(moment({...repeated,fold:1}),date('2027-11-07T06:30Z'));
assert.equal(occurrence(e,date('2027-03-07T23:20Z')),date('2027-03-07T23:00Z'));
assert.equal(occurrence(e,date('2027-03-08T16:00Z')),date('2027-03-14T22:00Z'));
assert.equal(occurrence({...e,z:UTC},date('2027-03-08T16:00Z')),date('2027-03-14T18:00Z'));
assert.equal(occurrence({...e,z:'UTC+5:45'},date('2027-03-08T16:00Z')),date('2027-03-14T12:15Z'));
assert.equal(occurrence({...e,hm:'02:30'},date('2027-03-08T16:00Z')),date('2027-03-21T06:30Z'));
assert.equal(occurrence({...e,repeat:'weekdays',date:'2027-03-05'},date('2027-03-06T14:05Z')),date('2027-03-08T23:00Z'));
assert.equal(occurrence({...e,repeat:'daily'},date('2027-03-08T16:00Z')),date('2027-03-08T23:00Z'));
assert.equal(occurrence({...e,until:'2027-03-13'},date('2027-03-08T16:00Z')),null);
assert.equal(a.lastOccurrence({...e,until:'2027-03-19'}),date('2027-03-14T22:00Z'));
assert.equal(a.resetAt({...a.entry(UTC),reset:'daily'},date('2027-03-01T23:59Z')),date('2027-03-02T00:00Z'));
assert.equal(a.resetAt({...a.entry(ET),reset:'weekly',wd:0,hm:'18:00'},date('2027-03-09T00:00Z')),date('2027-03-14T22:00Z'));
const query=new URL(a.calendarURL(e,moment(e))).searchParams;
assert.equal(query.get('dates'),'20270307T230000Z/20270308T000000Z');
assert.equal(query.get('location'),e.place);
assert.equal(query.get('text'),e.n);
assert.equal(query.get('details'),'秘密\n\nhttps://example.org/repository/#at=2027-03-07T23:00:00.000Z');
assert(!a.linkFor(moment(e)).includes(e.n));
assert(a.qrMarkup(a.linkFor(moment(e))).includes('<path'));
assert(a.shareData(e,moment(e)).times.startsWith('UTC · '));
for (const when of ['2027-01-12','2027-07-12']){
 for(const [zone,hour] of [[MT,17],[CT,16]])assert.equal(local(ET,moment({...e,date:when,hm:'15:00',z:zone})).h,hour);
}
let checked=0;
for(const id of a.zones.keys())if(a.supported(id))for(const instant of [Date.UTC(2027,0,1),Date.UTC(2027,6,1)]){
 const d=local(id,instant);
 assert(resolveWall(id,date(d.ymd+'T'+d.hm+'Z')).includes(instant),id);checked++;
}
const manifest=JSON.parse(read('manifest.webmanifest'));
assert.equal(manifest.scope,'./');
const sw=read('sw.js');
for(const icon of manifest.icons)assert(sw.includes(icon.src.slice(2)));
for(const file of JSON.parse(sw.match(/const files=(\[.*\])/)[1].replaceAll("'",'"')))assert(read(file).length>0);
console.log('PASS — '+checked+' time conversions, DST and recurrence, 15 languages, calendars, sharing, backups, cache files and manifest.');
