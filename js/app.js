'use strict';
// Local state, translation and rendering helpers
const $ = id=>document.getElementById(id), el=$('app'), modal=$('modal'), picker=$('picker');
const languages={en:'English',es:'Español',fr:'Français',de:'Deutsch',pt:'Português',it:'Italiano',pl:'Polski',tr:'Türkçe',ru:'Русский',ar:'العربية',zh:'简体中文',ja:'日本語',ko:'한국어',id:'Bahasa Indonesia',fil:'Filipino'};
const dataKey='timetogether.v1:'+location.pathname.replace(/index\.html$/,'');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>crypto.getRandomValues(new Uint32Array(3)).join('-');
const validTime=x=>typeof x==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x);
const validDate=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&x>='1970-01-01'&&x<='9998-12-31'&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().startsWith(x);
const repeatOptions=['once','daily','weekly','weekdays'];
const entry=z=>({z,n:'',server:false,reset:'none',wd:0,hm:'00:00'});
function defaults(){
 let old={};try{old=JSON.parse(localStorage.getItem('what-time-is-it.v1'))||{}}catch{}
 const home=supported(old.home)?old.home:deviceZone()||ET;
 const locations=Array.isArray(old.cities)?old.cities.filter(supported).slice(0,100):['Europe/London','Asia/Tokyo','Australia/Sydney'];
 const group={id:uid(),n:'',items:locations.map(entry)};
 return {home,lang:'auto',dark:old.dark===true,h24:old.is24===true,groups:[group],defaultId:group.id,events:[],templates:[],selected:'standard',alerts:false};
}
// Only take known fields from imports. Never interpolate imported markup.
function check(ok){if(!ok)throw Error('Invalid data')}
function str(x,max=80){check(typeof x==='string'&&x.length<=max);return x}
function bool(x){check(typeof x==='boolean');return x}
function idOf(x){check(/^[0-9-]{3,50}$/.test(str(x)));return x}
function zoneOf(x){check(supported(x));return x}
function groupData(g){
 check(Array.isArray(g.items)&&g.items.length<=100);
 return {id:idOf(g.id),n:str(g.n),items:g.items.map(x=>{
  check(['none','daily','weekly'].includes(x.reset)&&validTime(x.hm)&&Number.isInteger(x.wd)&&x.wd>=0&&x.wd<=6);
  return {n:str(x.n),z:zoneOf(x.z),server:bool(x.server),reset:x.reset,wd:x.wd,hm:x.hm};
 })};
}
function cleanState(d){
 check(Array.isArray(d.groups)&&d.groups.length&&d.groups.length<=50&&Array.isArray(d.templates)&&d.templates.length<=100&&Array.isArray(d.events)&&d.events.length<=500);
 const groups=d.groups.map(groupData),templates=d.templates.map(x=>({id:idOf(x.id),n:str(x.n),msg:str(x.msg,4000)}));
 check(groups.some(g=>g.id===d.defaultId)&&['auto',...Object.keys(languages)].includes(d.lang));
 check(['standard','compact',...templates.map(x=>x.id)].includes(d.selected));
 const events=d.events.map(x=>{
  check(validTime(x.hm)&&validDate(x.date)&&(!x.until||validDate(x.until)&&x.until>=x.date)&&repeatOptions.includes(x.repeat));
  check(Number.isInteger(x.duration)&&x.duration>0&&x.duration<=10080&&[-1,0,5,10,15,30,60,120,1440].includes(x.alert));
  check(groups.some(g=>g.id===x.g)&&[0,1].includes(x.fold));
  const e={id:idOf(x.id),n:str(x.n,120),z:zoneOf(x.z),alias:str(x.alias),date:x.date,hm:x.hm,until:x.until||'',fold:x.fold,duration:x.duration,place:str(x.place,250),notes:str(x.notes,2000),repeat:x.repeat,g:x.g,alert:x.alert};
  check(e.n.trim()&&possible(e).length&&!(e.repeat==='weekdays'&&[0,6].includes(new Date(e.date).getUTCDay())));
  return e;
 });
 for(const a of [groups,events,templates])check(new Set(a.map(x=>x.id)).size===a.length);
 return {home:zoneOf(d.home),lang:d.lang,dark:bool(d.dark),h24:bool(d.h24),alerts:bool(d.alerts),groups,defaultId:d.defaultId,events,templates,selected:d.selected};
}
let state,storageOK=true;
let stored=null;
try{stored=localStorage.getItem(dataKey);state=stored?cleanState(JSON.parse(stored)):defaults()}
catch{
 if(stored)try{localStorage.setItem(dataKey+'.recovery',stored)}catch{}
 state=defaults();storageOK=false;
}
let activeId=state.defaultId,language,regionNames,df,tf,weekdayNames;
const group=(id=activeId)=>state.groups.find(x=>x.id===id)||state.groups[0];
function locale(){
 let auto=navigator.languages?.map(s=>s.split('-')[0].replace(/^tl$/,'fil')).find(l=>languages[l]);
 language=state.lang==='auto'?auto||'en':state.lang;
 document.title='TimeTogether · '+t('tzTitle');
 document.documentElement.lang=language;document.documentElement.dir=language==='ar'?'rtl':'ltr';
 document.documentElement.classList.toggle('dark',state.dark);
 regionNames=new Intl.DisplayNames([language],{type:'region'});
 df=new Intl.DateTimeFormat(language,{timeZone:'UTC',month:'short',weekday:'short',day:'numeric',calendar:'gregory'});
 tf=new Intl.DateTimeFormat(language,{timeZone:'UTC',hour:'numeric',minute:'2-digit',hourCycle:state.h24?'h23':'h12'});
 const wf=new Intl.DateTimeFormat(language,{timeZone:'UTC',weekday:'long'});
 weekdayNames=Array.from({length:7},(_,i)=>wf.format(Date.UTC(2023,0,1+i)));
}
const t=k=>translations[language]?.[k]??translations.en[k]??k;
const groupName=g=>g.n||t('favorites');
const city=z=>zones.get(z).city;
const country=z=>z===UTC?t('utc'):zones.get(z).fixed?t('fixed'):regionNames.of(zones.get(z).cc);
const nameOf=z=>us[z]?t(us[z].toLowerCase()):city(z);
const icon=(n,size=19)=>n?'<svg width="'+size+'" height="'+size+'" aria-hidden="true" viewBox="0 0 24 24" class="ico" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+glyphs[n]+'</svg>':'';
const btn=(a,k,i='',cls='',idx='',attrs='')=>'<button type="button" class="'+cls+'" data-do="'+a+'" data-i="'+esc(idx)+'" '+attrs+'>'+icon(i)+esc(t(k))+'</button>';
const ib=(a,k,i,idx='',cls='plain',attr='')=>btn(a,'',i,cls+' ib',idx,'aria-label="'+esc(t(k))+'" title="'+esc(t(k))+'" '+attr);
const opts=(pairs,v)=>pairs.map(([x,n])=>'<option value="'+esc(x)+'" '+(String(x)===String(v)?'selected':'')+'>'+esc(n)+'</option>').join('');
function select(id,pairs,v,k,cls=''){return '<span class="select '+cls+'"><select id="'+id+'" aria-label="'+esc(t(k))+'">'+opts(pairs,v)+'</select>'+icon('ChevronDown',16)+'</span>'}
const groupPairs=()=>state.groups.map(g=>[g.id,groupName(g)]);
const groupSelect=()=>select('activeGroup',groupPairs(),activeId,'group','groupsel');
const field=(k,html)=>'<label class="field"><span>'+t(k)+'</span>'+html+'</label>';
const input=(id,value='',type='text',attr='')=>'<input id="'+id+'" type="'+type+'" value="'+esc(value)+'" '+attr+'>';
const sub=(a,b='')=>'<div class="bar"><h2>'+t(a)+'</h2>'+b+'</div>';
const info=k=>'<p class="muted">'+t(k)+'</p>';
let toastId;
function toast(k){const node=$('toast');node.textContent=t(k);node.hidden=false;clearTimeout(toastId);toastId=setTimeout(()=>node.hidden=true,3200)}
function persist(){
 try{localStorage.setItem(dataKey,JSON.stringify(state));storageOK=true}
 catch{storageOK=false;toast('storage')}
}
function show(head,body,wide=false){
 modal.setAttribute('aria-label',t(head));modal.className=wide?'wide':'';
 modal.innerHTML=sub(head,ib('close','close','X'))+body;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function end(){modal.close();modal.innerHTML=''}
let onOK;
function confirmBox(k,fn){onOK=fn;show(k,'<div class="actions">'+btn('close','cancel')+btn('yes','confirm','','primary')+'</div>')}
function problem(k){const m=$('problem');if(m){m.textContent=t(k);m.hidden=false;m.scrollIntoView({block:'nearest'})}else toast(k)}
const formEnd=()=>'<p id="problem" class="warning" role="alert" hidden></p><div class="actions end">'+btn('close','cancel')+btn('submit','save','Check','primary')+'</div>';
function local(z,stamp){
 const off=shift(z,stamp),d=new Date(stamp+off*minute),iso=d.toISOString();
 return {ymd:iso.slice(0,10),hm:iso.slice(11,16),time:tf.format(d),date:df.format(d),year:d.getUTCFullYear(),off,h:d.getUTCHours(),n:Math.floor(+d/day)};
}
function possible(x){return validDate(x.date)&&validTime(x.hm)?resolveWall(x.z,Date.parse(x.date+'T'+x.hm+'Z')):[]}
function moment(x){const p=possible(x);return p.length===1?p[0]:p[x.fold]??null}
const dateText=d=>d.date+' · '+d.year;
function warn(x){
 const p=possible(x);if(!p.length)return '<div class="warning">'+t(validDate(x.date)&&validTime(x.hm)?'gap':'invalid')+'</div>';
 if(p.length===1)return '';
 return '<div class="warning">'+t('fold')+'<div class="actions">'+p.map((v,i)=>btn('fold',t(i?'second':'first')+' · '+offset(shift(x.z,v)),'',x.fold===i?'primary':'',i)).join('')+'</div></div>';
}
// Schedule by wall date. Incrementing UTC instants would drift at daylight saving changes.
function occurrence(x,now=Date.now()){
 const first=Date.parse(x.date),span=x.duration*minute;
 if(x.repeat==='once')return moment(x);
 const localDay=local(x.z,now-span).n*day;
 const step=x.repeat==='weekly'?7:1;
 let date=first+Math.max(0,Math.floor((localDay-first)/day/step))*step*day;
 for(let j=0;j<12;j++,date+=step*day){
  if(date>=Date.UTC(9999,0,1))break;
  const d=new Date(date),ymd=d.toISOString().slice(0,10);
  if(x.until&&ymd>x.until)break;
  if(x.repeat==='weekdays'&&[0,6].includes(d.getUTCDay()))continue;
  const start=moment({...x,date:ymd});
  if(start!==null&&start+span>now)return start;
 }
 return null;
}
function lastOccurrence(e){
 if(!e.until||e.repeat==='once')return moment(e);
 const last=Date.parse(e.until),first=Date.parse(e.date),step=e.repeat==='weekly'?7:1;
 for(let d=first+Math.floor((last-first)/day/step)*step*day;d>=first;d-=step*day){
  if(e.repeat==='weekdays'&&[0,6].includes(new Date(d).getUTCDay()))continue;
  const time=moment({...e,date:new Date(d).toISOString().slice(0,10)});
  if(time!==null)return time;
 }
 return moment(e);
}
function resetAt(c,now){
 const d=local(c.z,now);
 for(let i=0;i<16;i++){
  const dayStart=new Date((d.n+i)*day);
  if(c.reset==='weekly'&&dayStart.getUTCDay()!==c.wd)continue;
  const stamp=moment({z:c.z,hm:c.hm,date:dayStart.toISOString().slice(0,10),fold:0});
  if(stamp!==null&&stamp>now)return stamp;
 }
 return null;
}
function remaining(ms){
 let v=Math.max(0,Math.ceil(ms/1000)),days=Math.floor(v/86400);
 const unit=days?new Intl.NumberFormat(language,{style:'unit',unit:'day',unitDisplay:'short'}).format(days)+' ':'';
 return unit+[Math.floor(v/3600)%24,Math.floor(v/60)%60,v%60].map(pad).join(':');
}
function calendarURL(e,start){
 const iso=date=>new Date(date).toISOString().replace(/[-:]/g,'').replace('.000','');
 const q=new URLSearchParams({action:'TEMPLATE',text:e.n,dates:iso(start)+'/'+iso(start+e.duration*minute),details:[e.notes,linkFor(start)].filter(Boolean).join('\n\n'),location:e.place});
 return 'https://calendar.google.com/calendar/r/eventedit?'+q;
}
function linkFor(stamp){
 if(location.protocol==='file:')return '';
 const url=new URL(location.href);url.search='';url.hash='at='+new Date(stamp).toISOString();return url.href;
}
locale();
let source, page='convert',shared=false,draft,submit,zoneCallback,zoneMode,zoneItems,filterText='',liveReady=false;
function setTime(z,stamp,alias=''){
 const d=local(z,stamp);source={z,date:d.ymd,hm:d.hm,alias,fold:0};
 source.fold=Math.max(0,possible(source).indexOf(Math.floor(stamp/minute)*minute));
}
function detach(){shared=false;if(location.hash||location.search)try{history.replaceState(null,'',location.pathname)}catch{}}
function sourceButton(id,x,label='from'){
 return '<div class="field"><span>'+t(label)+'</span><button type="button" class="zoneBtn" aria-label="'+esc(t(label)+' · '+(x.alias||nameOf(x.z)))+'" data-do="'+id+'">'+icon('Globe')+'<span>'+esc(x.alias||nameOf(x.z))+'</span>'+icon('ChevronDown',16)+'</button></div>';
}
const dateInput=(id,v)=>input(id,v,'date','min="1970-01-01" max="9998-12-31"');
function fields(x,p){return field('date',dateInput(p+'Date',x.date))+field('time',input(p+'Time',x.hm,'time'))}
function setHome(z){
 const follow=source.z===state.home&&!source.alias&&!shared,stamp=moment(source);
 state.home=z;
 if(follow&&stamp!==null)setTime(z,stamp);
 saveRender();
}
function saveRender(){persist();render()}
function navigate(k){page=k;render();window.scrollTo(0,0)}
const navItems=[['convert','ArrowRightLeft'],['clocks','Globe'],['events','CalendarDays'],['templates','MessageSquareText'],['settings','Settings']];
function header(){
 $('top').innerHTML='<div class="wrap topbar"><button class="logo" data-do="nav" data-i="convert"><img src="./icons/app.svg" alt=""><span>TimeTogether<small>'+esc(t('tagline'))+'</small></span></button><nav>'+navItems.map(([k,i])=>btn('nav',k,i,'tab',k,page===k?'aria-current="page"':'')).join('')+'</nav><div class="tools">'+btn('language',language.toUpperCase(),'Languages','plain')+ib('theme','theme',state.dark?'Sun':'Moon')+ib('help','help','CircleHelp')+'</div></div>';
}
const isLocal=location.protocol==='file:';
function foot(){
 $('footer').innerHTML='<div class="actions">'+btn('help','help','BookOpen','plain')+(!isLocal&&!standalone()?btn('install','install','Download','plain'):'')+(workerWaiting?btn('update','reload','RefreshCw','primary'):'')+'</div><small>'+(!storageOK?t('storage'):t('local')+(liveReady?' · '+t('offline'):''))+' · v1.7.0</small>';
}
function formatControl(){
 return '<div class="format" role="group" aria-label="'+esc(t('format'))+'">'+[12,24].map(h=>btn('hours',h+'h','','',h,'aria-pressed="'+(state.h24===(h===24))+'"')).join('')+'</div>';
}
function homeControl(){return '<button class="home" data-do="home" title="'+t('setHome')+'">'+icon('House',17)+'<span>'+t('home')+' · '+esc(nameOf(state.home))+'</span>'+icon('Pencil',14)+'</button>'}
function quick(){
 const ids=[...new Set([state.home,MT,CT,PT,UTC])];
 return ids.map(id=>btn('quick',id===state.home?'home':nameOf(id),id===state.home?'House':'','chip',id,'aria-pressed="'+(!source.alias&&source.z===id)+'"')).join('');
}
function sizeNow(){
 const now=document.querySelector('.inputs>button');
 if(now)now.parentNode.style.setProperty('--now-width',Math.ceil(now.getBoundingClientRect().width)+'px');
}
window.addEventListener('resize',sizeNow);
function converter(){
 el.innerHTML='<section class="hero"><div class="heading"><h1>'+t('tzTitle')+'</h1>'+homeControl()+'</div><div class="inputs">'+sourceButton('source',source)+fields(source,'from')+btn('now','now','Clock')+'</div><div class="quickbar"><div class="chips" id="quick">'+quick()+'</div>'+formatControl()+'</div></section><div id="notice" role="alert"></div><div class="columns"><section class="panel"><div class="bar board"><h2>'+t('converted')+'</h2><div class="actions">'+groupSelect()+btn('addCity','addCity','Plus','primary')+'</div></div><div id="answers" aria-live="polite"></div><div id="actions" class="actions bottom"></div></section><aside><div id="upNext"></div><div class="panel guide">'+subGuide()+'</div></aside></div>';
 result();upNext();sizeNow();
}
function subGuide(){return '<h2>'+icon('BookOpen',22)+t('guide')+'</h2>'+info('utcHelp')+'<div id="guide"></div>'+btn('offsets','offsets','Globe','plain blue')}
// Time-of-day illustrations are approximate, not calculated sunrise and sunset.
function scene(h){
 const night=h<6||h>=20,twilight=h<8||h>=18;
 const colors=night?['#273667','#7777ba','#4c5997','#1c2c57']:twilight?['#ffad83','#ffebbb','#ed9868','#ab5361']:['#88cdfb','#f0faff','#6cadd9','#3178ab'];
 return '<svg class="scene" aria-hidden="true" viewBox="0 0 66 48"><rect width="66" height="48" fill="'+colors[0]+'"/><path d="M0 11Q25 22 66 15V48H0Z" fill="'+colors[1]+'" opacity=".44"/>'+(night?'<path fill="#fff2ce" d="M46 6a10 10 0 1 0 10 14A11 11 0 0 1 46 6"/><path stroke="white" d="M13 9h4m-2-2v4m13 3h2m27-8h2M9 19h2"/>':'<circle cx="44" cy="'+(twilight?23:15)+'" r="9" fill="#fff3ac"/><path fill="#fff" opacity=".82" d="M4 16h28c-9-1-7-5-12-4-4-6-10-1-10 2z"/>')+'<path fill="'+colors[2]+'" d="M0 33L23 17l15 12 11-4 17 7v16H0"/><path fill="'+colors[3]+'" d="M0 30l24 8 16-6 26-10v26H0"/><path fill="#fff" opacity=".42" d="M17 22l6-5 7 6-8-2z"/></svg>';
}
function itemsFor(g,src=null){
 const list=[{...entry(state.home),home:true},...(state.home===UTC?[]:[entry(UTC)])];
 for(const [idx,c] of g.items.entries()){
  if(!c.server&&list.some(x=>!x.server&&x.z===c.z))continue;
  list.push({...c,idx});
 }
 if(src&&!list.some(c=>src.alias?c.n===src.alias&&c.z===src.z:c.z===src.z&&!c.server))list.splice(state.home===UTC?1:2,0,{...entry(src.z),n:src.alias,server:!!src.alias});
 return list;
}
const badge=(k,cls='')=>'<span class="tag '+cls+'">'+esc(t(k))+'</span>';
function row(c,stamp,base=null,src=null,manage=false){
 const d=local(c.z,stamp),delta=base?d.n-base.n:0;
 const diff=delta===1?'next':delta===-1?'prev':delta?(delta>0?'+':'')+delta:'';
 const isFrom=src&&c.z===src.z&&(src.alias?c.n===src.alias:!c.server);
 const tag=c.home?'home':isFrom?'from':'';
 const subtitle=(c.n?city(c.z):us[c.z]?city(c.z):country(c.z))+(c.z===UTC||zones.get(c.z).fixed?'':' · '+offset(d.off));
 let controls='';
 if(c.idx!=null)controls=manage?ib('editClock','edit','Pencil',c.idx)+ib('removeClock','remove','X',c.idx):ib('removeClock','remove','X',c.idx);
 let reset='';
 if(manage&&c.reset!=='none'){
  const next=resetAt(c,stamp);
  reset='<small>'+t('reset')+' · '+c.hm+' · '+(c.reset==='weekly'?weekdayNames[c.wd]:t('daily'))+' <bdi class="counter" data-count="'+next+'"></bdi></small>';
 }
 return '<div class="row '+(c.home?'homeRow':'')+'">'+scene(d.h)+'<div class="place"><div class="wrapline"><strong>'+(c.server?icon('Gamepad2',17):'')+'<bdi>'+esc(c.n||nameOf(c.z))+'</bdi></strong>'+(tag?badge(tag):'')+'</div><small>'+esc(subtitle)+'</small>'+reset+'</div><div class="clock">'+(diff?badge(diff,'change'):'')+'<div><strong dir="auto">'+d.time+'</strong><small>'+d.date+(base&&base.year!==d.year?' '+d.year:'')+'</small></div></div><div class="rowTools">'+controls+'</div></div>';
}
function result(){
 const stamp=moment(source);
 $('notice').innerHTML=warn(source)+(shared?'<p class="shared">'+icon('Link',16)+t('shared')+'</p>':'');
 $('quick').innerHTML=quick();
 $('answers').innerHTML=stamp===null?'':itemsFor(group(),source).map(c=>row(c,stamp,local(source.z,stamp),source)).join('');
 $('actions').innerHTML=stamp===null?'':btn('newEvent','newEvent','CalendarPlus','accent')+btn('copy','copy','Copy')+btn('sharing','share','Share2')+ib('qr','QR','QrCode','','');
 const guide=[MT,CT,ET,'Europe/London','Europe/Paris','Asia/Kolkata','Asia/Manila','Asia/Tokyo','Australia/Sydney'];
 $('guide').innerHTML=stamp===null?'':'<small>'+dateText(local(source.z,stamp))+'</small>'+guide.map(z=>'<div><b dir="ltr">'+offset(shift(z,stamp))+'</b><span>'+esc(city(z))+' · '+esc(zones.get(z).cc)+'</span></div>').join('');
}
function pick(kind,fn,stamp=moment(source)??Date.now()){
 zoneCallback=fn;zoneMode=kind;picker.setAttribute('aria-label',t(kind));
 const device=deviceZone();
 picker.innerHTML=sub(kind,ib('pickClose','close','X'))+(kind==='setHome'&&device?btn('pick',t('useDevice')+' · '+nameOf(device),'House','plain blue',device):'')+'<input type="search" id="find" autofocus placeholder="'+esc(t('search'))+'" aria-label="'+esc(t('search'))+'"><div id="choices"></div>'+info(kind==='from'?'sourceHelp':'clockHelp');
 const priority=[state.home,UTC,ET,MT,CT,PT,'America/Phoenix','Europe/London','Asia/Manila','Asia/Tokyo'];
 zoneItems=[];
 for(const z of zones.values()){
  if(kind==='offsets'&&z.fixed||!supported(z.id))continue;
  const n=shift(z.id,stamp),off=offset(n),desc=country(z.id),label=us[z.id]?nameOf(z.id)+' · '+z.city:z.city;
  const rank=priority.indexOf(z.id);
  zoneItems.push({z:z.id,label,n,off,desc,rank:rank>=0?rank:z.fixed?200:100,words:normalize([label,desc,off,z.id,z.alias,z.country,us[z.id]].join(' '))});
 }
 zoneItems.sort((a,b)=>kind==='offsets'?a.n-b.n||a.desc.localeCompare(b.desc):a.rank-b.rank||a.label.localeCompare(b.label));
 if(['from','zone'].includes(kind)){
  const servers=group(kind==='zone'&&$('eventGroup')?$('eventGroup').value:activeId).items.filter(c=>c.server).map(c=>({z:c.z,label:c.n,desc:t('server')+' · '+city(c.z),off:offset(shift(c.z,stamp)),n:shift(c.z,stamp),words:normalize(c.n+' '+c.z),alias:c.n}));
  zoneItems.unshift(...servers);
 }
 choices();picker.showModal();$('find').focus();
}
function normalize(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('−','-').replaceAll('_',' ').trim()}
function choices(){
 const q=normalize($('find').value).replace('±','+').replace(/^utc\s*/,'utc');
 const exact=/^(?:utc)?([+-])(\d{1,2})(?::(\d\d))?$/.exec(q);
 let list=zoneItems.map((x,i)=>({...x,i})).filter(x=>exact?x.n===(exact[1]==='-'?-1:1)*(Number(exact[2])*60+Number(exact[3]||0)):q.split(/\s+/).every(w=>x.words.includes(w)));
 if(exact&&zoneMode!=='offsets')list.sort((a,b)=>Number(!!zones.get(b.z).fixed)-Number(!!zones.get(a.z).fixed));
 let last,html='';
 for(const x of list){
  const add=['addCity','offsets'].includes(zoneMode),saved=add&&itemsFor(group()).some(c=>c.z===x.z&&!c.server);
  if(zoneMode==='offsets'&&last!==x.n){last=x.n;html+='<h3 dir="ltr">'+x.off+'</h3>'}
  html+='<button class="choice" data-do="choose" data-i="'+x.i+'" '+(saved?'disabled':'')+'><span><bdi>'+esc(x.label)+'</bdi><small>'+esc(x.desc)+'</small></span><bdi>'+(saved?t('saved'):zoneMode==='offsets'?'+ '+t('add'):x.off)+'</bdi></button>';
 }
 $('choices').innerHTML=html||info('noMatch');$('choices').scrollTop=0;
}
function choose(z,alias=''){picker.close();zoneCallback(z,alias)}
function addCity(z){
 if(group().items.length>=100)return toast('limit');
 group().items.push(entry(z));saveRender();toast('saved');
}
// Groups and game clocks
function pageTitle(k,b=''){return '<div class="bar title"><h1>'+t(k)+'</h1>'+b+'</div>'}
function panel(s,cls=''){return '<section class="panel pad '+cls+'">'+s+'</section>'}
function clocks(){
 const g=group();
 el.innerHTML=pageTitle('clocks',homeControl())+'<div class="columns reverse">'+panel(sub('groups',ib('newGroup','newGroup','Plus','','accent'))+info('groupsHelp')+
  '<div class="glist">'+state.groups.map(x=>'<button data-do="group" data-i="'+x.id+'" aria-pressed="'+(x.id===activeId)+'">'+icon('UsersRound')+'<bdi>'+esc(groupName(x))+'</bdi>'+(x.id===state.defaultId?icon('Star',16):'')+'</button>').join('')+'</div>'+
  '<div class="actions">'+btn('rename','rename','Pencil','plain')+btn('duplicate','duplicate','Files','plain')+btn('exportGroup','exportGroup','Download','plain')+btn('deleteGroup','delete','Trash2','danger plain')+'</div>')+
  '<section class="panel"><div class="bar board"><h2><bdi>'+esc(groupName(g))+'</bdi></h2>'+(activeId===state.defaultId?badge('defaultGroup'):btn('makeDefault','makeDefault','Star','plain blue'))+'</div><div class="actions strip">'+btn('addCity','addCity','Plus','primary')+btn('addServer','addServer','Gamepad2')+(g.items.length?btn('reorder','move','List'):'')+'</div><div id="liveRows"></div></section></div>';
 liveRows();
}
function liveRows(){const now=Date.now();$('liveRows').innerHTML=itemsFor(group()).map(c=>row(c,now,null,null,true)).join('')}
function groupForm(action){
 const old=group();
 if(action!=='rename'&&state.groups.length>=50)return toast('limit');
 show(action,field('name',input('gName',action==='rename'?groupName(old):action==='duplicate'?groupName(old).slice(0,73)+' (2)':'','text','maxlength="80" autofocus'))+formEnd());
 submit=()=>{
  const n=$('gName').value.trim();
  if(!n)return problem('required');
  if(state.groups.some(x=>!(action==='rename'&&x===old)&&normalize(groupName(x))===normalize(n)))return problem('unique');
  if(action==='rename')old.n=n;
  else{activeId=uid();state.groups.push({id:activeId,n,items:action==='duplicate'?old.items.map(x=>({...x})):[]})}
  end();saveRender();
 };
}
function reorder(){
 show('move',group().items.map((x,i)=>'<div class="bar item"><bdi>'+esc(x.n||nameOf(x.z))+'</bdi><div class="actions">'+ib('up','up','ArrowUp',i,'',i===0?'disabled':'')+ib('down','down','ArrowDown',i,'',i===group().items.length-1?'disabled':'')+'</div></div>').join('')+btn('close','done','Check','primary'));
}
const repeatSelect=(id,values,key)=>select(id,values.map(x=>[x,t(x)]),key,'repeat');
function editClock(i){
 const creating=i===-1;
 if(creating&&group().items.length>=100)return toast('limit');
 draft=creating?{...entry(UTC),server:true}:{...group().items[i]};
 const x=draft;
 show(creating?'addServer':'edit',field('label',input('clockName',x.n,'text','maxlength="80" autofocus placeholder="'+esc(city(x.z))+'"'))+
  (x.server?sourceButton('pickClock',x,'zone')+info('clockHelp')+field('resetLabel',repeatSelect('resetRule',['none','daily','weekly'],x.reset))+'<div class="pair">'+field('resetTime',input('resetTime',x.hm,'time'))+field('weekday',select('weekday',weekdayNames.map((n,i)=>[i,n]),x.wd,'weekday'))+'</div>':'')+formEnd());
 resetVisibility();
 submit=()=>{
  x.n=$('clockName').value.trim();
  if(x.server){
   if(!x.n)return problem('required');
   if(group().items.some((c,j)=>j!==i&&c.server&&normalize(c.n)===normalize(x.n)))return problem('unique');
   x.reset=$('resetRule').value;x.hm=$('resetTime').value;x.wd=Number($('weekday').value);
   if(!validTime(x.hm)){if(x.reset!=='none')return problem('invalid');x.hm='00:00'}
  }
  if(creating)group().items.push(x);else group().items[i]=x;
  end();saveRender();
 };
}
function resetVisibility(){
 if(!$('resetRule'))return;
 $('resetTime').closest('label').hidden=$('resetRule').value==='none';
 $('weekday').closest('label').hidden=$('resetRule').value!=='weekly';
}
function removeClock(i){group().items.splice(i,1);saveRender()}
// Event creation, editing and countdowns
function eventForm(e=null,useSource=false){
 if(!e&&state.events.length>=500)return toast('limit');
 const z=state.home,start=Math.ceil((Date.now()+minute)/(30*minute))*30*minute;
 const d=local(z,start);
 draft=e?{...e}:{id:uid(),n:'',z,alias:'',date:d.ymd,hm:d.hm,fold:null,repeat:'once',until:'',duration:60,g:activeId,alert:-1,place:'',notes:''};
 if(!e&&useSource)Object.assign(draft,source);
 const x=draft;
 show(e?'editEvent':'newEvent',
  field('title',input('eventName',x.n,'text','maxlength="120" autofocus required'))+
  '<div class="pair"><div id="draftZone">'+sourceButton('pickClock',x,'zone')+'</div>'+field('group',select('eventGroup',groupPairs(),x.g,'group'))+fields(x,'ev')+'</div><div id="dst"></div>'+
  '<div class="pair">'+field('repeat',repeatSelect('repeat',repeatOptions,x.repeat))+field('duration',input('length',x.duration,'number','min="1" max="10080" step="1"'))+
  field('reminder',select('alarm',[-1,0,5,10,15,30,60,120,1440].map(n=>[n,n===-1?t('none'):n+' '+t('minutes')]),x.alert,'reminder'))+
  field(t('until')+' · '+t('optional'),dateInput('until',x.until))+'</div>'+
  '<div id="eventInfo"></div><details '+(x.place||x.notes?'open':'')+'><summary>'+t('place')+' · '+t('notes')+'</summary>'+
  field('place',input('place',x.place,'text','maxlength="250"'))+field('notes','<textarea id="notes" maxlength="2000" dir="auto">'+esc(x.notes)+'</textarea>')+'</details>'+formEnd(),true);
 updateDraft();
 submit=()=>{
  updateDraft();
  Object.assign(x,{n:$('eventName').value.trim(),g:$('eventGroup').value,duration:Number($('length').value),alert:Number($('alarm').value),place:$('place').value.trim(),notes:$('notes').value.trim(),until:x.repeat==='once'?'':$('until').value});
  if(!x.n||x.n.length>120||x.place.length>250||x.notes.length>2000||!Number.isInteger(x.duration)||x.duration<1||x.duration>10080)return problem('required');
  if(moment(x)===null)return problem('invalid');
  if(x.repeat!=='once'&&(!$('until').validity.valid||x.until&&(!validDate(x.until)||x.until<x.date)))return problem('endError');
  if(x.repeat==='weekdays'&&[0,6].includes(new Date(x.date).getUTCDay()))return problem('weekError');
  x.fold=x.fold??0;
  if(e)Object.assign(e,x);else state.events.push(x);
  end();persist();lastMinute=0;navigate('events');if(storageOK)toast('saved');
 };
}
function updateDraft(){
 draft.date=$('evDate').value;draft.hm=$('evTime').value;draft.repeat=$('repeat').value;
 $('dst').innerHTML=warn(draft);
 $('until').closest('label').hidden=draft.repeat==='once';
 const stamp=moment(draft),d=stamp===null?null:local(state.home,stamp);
 $('eventInfo').innerHTML=(d?'<div class="hint">'+t('home')+' · '+esc(nameOf(state.home))+' · '+dateText(d)+' · <bdi>'+d.time+'</bdi></div>':'')+(draft.repeat!=='once'?info('guideEvent'):'')+($('alarm').value!=='-1'?info('remindHelp'):'');
}
function agenda(now=Date.now()){
 return state.events.map(e=>({e,stamp:occurrence(e,now)})).map(o=>({...o,past:o.stamp===null||o.stamp+o.e.duration*minute<=now})).sort((a,b)=>Number(a.past)-Number(b.past)||(a.past?-1:1)*((a.stamp??moment(a.e))-(b.stamp??moment(b.e))));
}
function eventCard({e,stamp,past},mini=false){
 const start=stamp??lastOccurrence(e),d=local(e.z,start),h=local(state.home,start),i=e.id;
 const flag=past?t('past'):start<=Date.now()?t('started'):'';
 const actions=mini?btn('nav','events','CalendarDays','plain blue','events'):btn('view','show','Clock','',i)+btn('evShare','sharing','Share2','',i)+btn('calendar','calendar','CalendarPlus','accent',i)+ib('editEvent','edit','Pencil',i)+ib('deleteEvent','delete','Trash2',i,'danger plain');
 return '<article class="panel pad event">'+(mini?'<small>'+t('upcoming')+'</small>':'')+'<div class="bar"><h2><bdi>'+esc(e.n)+'</bdi></h2>'+(e.repeat==='once'?'':badge(e.repeat))+'</div><div class="count" data-count="'+(past?'':start)+'">'+flag+'</div><p>'+esc(e.alias||city(e.z))+' · '+dateText(d)+' · <bdi>'+d.time+'</bdi></p>'+
  (e.z===state.home?'':'<small>'+t('home')+' · '+h.date+' · '+h.time+'</small>')+
  (!mini?'<small>'+esc(groupName(group(e.g)))+' · '+e.duration+' '+t('minutes')+(e.alert>=0?' · '+icon('Bell',14)+' '+e.alert+' '+t('minutes'):'')+'</small>'+(e.place?'<p>'+icon('MapPin',15)+' '+esc(e.place)+'</p>':'')+(e.notes?'<p class="notes">'+esc(e.notes)+'</p>':''):'')+'<div class="actions">'+actions+'</div></article>';
}
function upNext(){const a=agenda().find(x=>!x.past);$('upNext').innerHTML=a?eventCard(a,true):''}
function events(){
 const list=agenda();
 el.innerHTML=pageTitle('events',btn('newEvent','newEvent','Plus','primary'))+'<div class="columns"><div class="stack">'+(list.length?list.map(x=>eventCard(x)).join(''):panel(icon('CalendarDays',38)+info('empty')+btn('newEvent','newEvent','Plus','primary'),'empty'))+'</div><aside>'+panel('<h2>'+icon('Bell')+t('reminder')+'</h2>'+info('remindHelp')+btn('notify','notify','BellRing','accent')+info('calHelp'))+'</aside></div>';
}
function calendar(e,start){
 show('calendar',info('calHelp')+'<p><bdi>'+esc(e.n)+'</bdi> · '+dateText(local(e.z,start))+' · '+local(e.z,start).time+' · '+esc(city(e.z))+'</p><div class="actions"><a class="btn primary" rel="noopener noreferrer" target="_blank" href="'+esc(calendarURL(e,start))+'">'+icon('ExternalLink')+t('calendar')+'</a></div>');
}
let lastMinute=0,notified=new Set(),alertTimer;
function tick(){
 const now=Date.now(),m=Math.floor(now/minute);
 if(m!==lastMinute){
  lastMinute=m;
  if(page==='clocks'&&!modal.open&&!picker.open)liveRows();
  if(page==='convert'&&$('upNext'))upNext();
  if(page==='events'&&!modal.open&&!picker.open)events();
  // The next reminder may be due before the previous meeting finishes.
  for(const e of state.events){
   if(e.alert<0)continue;
   const stamp=occurrence({...e,duration:1},now+e.alert*minute);
   if(stamp===null)continue;
   const time=stamp-e.alert*minute,id=e.id+'/'+time;
   if(now<time||now-time>=minute||notified.has(id))continue;
   notified.add(id);
   const body=e.n+' · '+local(state.home,stamp).time;
   const alert=$('alert');alert.textContent=t('alert')+' · '+body;alert.hidden=false;clearTimeout(alertTimer);alertTimer=setTimeout(()=>alert.hidden=true,15000);
   if(state.alerts&&registration&&'Notification' in window&&Notification.permission==='granted')registration.showNotification(t('alert'),{body,tag:id,icon:'./icons/icon-192.png'}).catch(()=>{});
  }
 }
 document.querySelectorAll('[data-count]').forEach(x=>{const stamp=Number(x.dataset.count);if(stamp)x.textContent=stamp<=now?t('started'):remaining(stamp-now)});
}
// Shared links are UTC instants. Private notes remain opt-in template fields.
const defaultsT={standard:'{title}\n{times}\n{link}',compact:'{title} · {utc}\n{link}'};
const fieldsT={title:'title',utc:'UTC',times:'converted',link:'eventLink',home:'home',server:'from',place:'place',notes:'notes',countdown:'countdown',group:'group'};
const templatePairs=()=>[['standard',t('standard')],['compact',t('compact')],...state.templates.map(x=>[x.id,x.n])];
function templateText(id){return defaultsT[id]||state.templates.find(x=>x.id===id)?.msg||defaultsT.standard}
function shareData(e=null,stamp=moment(source)){
 const g=e?group(e.g):group(),x=e||source;
 const line=c=>{const d=local(c.z,stamp);return (c.n||city(c.z))+' · '+dateText(d)+' · '+d.time+(c.z===UTC?'':' ('+offset(d.off)+')')};
 return {title:e?.n||t('converted'),utc:line(entry(UTC)),home:line(entry(state.home)),server:line({...entry(x.z),n:x.alias}),group:groupName(g),times:itemsFor(g,x).sort((a,b)=>Number(b.z===UTC)-Number(a.z===UTC)).map(line).join('\n'),link:linkFor(stamp),place:e?.place||'',notes:e?.notes||'',countdown:stamp<=Date.now()?t('started'):remaining(stamp-Date.now())};
}
function interpolate(msg,data){return msg.replace(/\{([a-z]+)\}/g,(match,k)=>Object.hasOwn(data,k)?data[k]:match).trim()}
function previewData(){
 const a=agenda().find(x=>!x.past);
 if(a)return shareData(a.e,a.stamp);
 return shareData(null,moment(source)??Date.now());
}
function templates(){
 const id=state.selected;
 el.innerHTML=pageTitle('templates',btn('newTemplate','newTemplate','Plus','primary'))+'<div class="columns reverse">'+panel('<div class="glist">'+templatePairs().map(([v,n])=>'<button data-do="selectTemplate" data-i="'+v+'" aria-pressed="'+(v===id)+'">'+icon('MessageSquareText')+'<bdi>'+esc(n)+'</bdi></button>').join('')+'</div>'+info('templateHelp'))+panel(sub('preview','<div class="actions">'+btn('duplicateTemplate','duplicate','Files')+(defaultsT[id]?'':ib('editTemplate','edit','Pencil')+ib('deleteTemplate','delete','Trash2'))+'</div>')+'<pre id="sample" dir="auto">'+esc(interpolate(templateText(id),previewData()))+'</pre>'+btn('copySample','copyMessage','Copy','accent'))+'</div>';
}
function templateForm(a){
 const edit=a==='editTemplate',id=state.selected;
 if(!edit&&state.templates.length>=100)return toast('limit');
 const item=state.templates.find(x=>x.id===id),msg=a==='newTemplate'?defaultsT.standard:templateText(id);
 show(edit?'edit':'newTemplate',field('name',input('tName',edit?item.n:'','text','maxlength="80" autofocus'))+info('templateHelp')+
 '<div class="actions">'+Object.keys(fieldsT).map(k=>btn('token',k==='link'?'eventLink':fieldsT[k],'','chip',k)).join('')+'</div>'+
 field('message','<textarea id="tMsg" dir="auto" rows="5" maxlength="4000">'+esc(msg)+'</textarea>')+'<h3>'+t('preview')+'</h3><pre dir="auto" id="templatePreview">'+esc(interpolate(msg,previewData()))+'</pre>'+formEnd(),true);
 submit=()=>{
  const n=$('tName').value.trim(),msg=$('tMsg').value.trim();
  if(!n||n.length>80||!msg||msg.length>4000)return problem('required');
  if(edit)Object.assign(item,{n,msg});else{state.selected=uid();state.templates.push({id:state.selected,n,msg})}
  end();saveRender();
 };
}
async function copy(text){
 try{await navigator.clipboard.writeText(text);if(modal.open)end();toast('copied')}
 catch{show('copy',info('manual')+'<textarea id="manual" rows="7" readonly>'+esc(text)+'</textarea>');$('manual').select()}
}
function qrMarkup(link){
 if(!link)return info('online');
 const qr=new QR(0,1);qr.addData(link);qr.make();const n=qr.getModuleCount();
 let path='';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(qr.isDark(i,j))path+='M'+j+' '+i+'h1v1h-1z';
 return '<svg viewBox="-4 -4 '+(n+8)+' '+(n+8)+'" shape-rendering="crispEdges" class="qr" aria-label="QR"><path fill="black" d="'+path+'"/></svg>';
}
let sharedData;
function shareDialog(e,stamp,qr=false){
 sharedData=shareData(e,stamp);
 show('sharing',field('template',select('pickTemplate',templatePairs(),state.selected,'template'))+'<pre dir="auto" id="toShare">'+esc(interpolate(templateText(state.selected),sharedData))+'</pre><div class="actions">'+btn('copyMessage','copyMessage','Copy','primary')+btn('copyLink','share','Link')+btn('showQr','QR','QrCode')+'</div>'+info(sharedData.link?'linkHelp':'online')+'<div id="qr">'+(qr?qrMarkup(sharedData.link):'')+'</div>');
}
// Preferences, backup and installation
function languageSelect(){
 return select('lang',[['auto',t('auto')],...Object.entries(languages)],state.lang,'language');
}
function settings(){
 el.innerHTML=pageTitle('settings')+'<div class="settingsGrid">'+
 panel(sub('devices')+'<div class="actions">'+homeControl()+btn('theme','theme',state.dark?'Sun':'Moon',state.dark?'accent':'')+'</div>'+field('language',languageSelect())+field('format',select('format',[[12,'12h'],[24,'24h']],state.h24?24:12,'format'))+field('defaultGroup',select('defaultGroup',groupPairs(),state.defaultId,'defaultGroup')))+
 panel(sub('backup')+info('backupHelp')+'<div class="actions">'+btn('export','export','Download','accent')+btn('import','import','Upload')+'</div><h3>'+t('privacy')+'</h3>'+info('privacyHelp'))+
 panel(sub('installTitle')+info(standalone()?'installed':'installHelp')+'<div class="actions">'+(standalone()?'':btn('install','install','Download','primary'))+btn('checkUpdate','updateCheck','RefreshCw')+'</div>')+
 panel(sub('reminder')+info('remindHelp')+'<div class="actions">'+btn('notify','notify','BellRing',state.alerts?'accent':'')+(state.alerts?btn('mute','remove','X'):'')+'</div>'+info('calHelp'))+'</div>';
}
function help(){
 const pairs=[['home','guideHome'],['convert','guideConvert'],['groups','guideGroup'],['server','clockHelp'],['events','guideEvent'],['reminder','remindHelp'],['calendar','calHelp'],['sharing','guideShare'],['guide','utcHelp'],['installTitle','installHelp'],['backup','backupHelp'],['privacy','privacyHelp']];
 show('help',pairs.map(([k,text],i)=>'<details '+(i===0?'open':'')+'><summary>'+t(k)+'</summary>'+info(text)+'</details>').join(''),true);
}
function exportData(one){
 const file={app:'TimeTogether',version:1,type:one?'group':'settings',data:one?group():state};
 const a=document.createElement('a');a.download='TimeTogether-'+file.type+'-'+new Date().toISOString().slice(0,10)+'.json';
 a.href=URL.createObjectURL(new Blob([JSON.stringify(file,null,2)],{type:'application/json'}));
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
async function importData(file){
 if(!file)return;
 try{
  check(file.size<=10*1024*1024);
  const raw=JSON.parse(await file.text());
  check(raw.app==='TimeTogether'&&raw.version===1);
  if(raw.type==='group'){
   if(state.groups.length>=50)return toast('limit');
   const g=groupData(raw.data);g.id=uid();
   let i=1,base=groupName(g).slice(0,70);
   while(state.groups.some(x=>normalize(groupName(x))===normalize(groupName(g))))g.n=base+' ('+(++i)+')';
   activeId=g.id;state.groups.push(g);persist();navigate('clocks');toast('saved');
  }else{
   check(raw.type==='settings');const next=cleanState(raw.data);
   confirmBox('replace',()=>{
    try{localStorage.setItem(dataKey,JSON.stringify(next))}catch{return toast('storage')}
    state=next;activeId=state.defaultId;storageOK=true;notified.clear();locale();setTime(state.home,Date.now());detach();navigate('convert');toast('saved');
   });
  }
 }catch{toast('badFile')}
}
function render(){
 locale();header();
 ({convert:converter,events,clocks,settings,templates})[page]();
 foot();tick();
}
function switchSource(z,alias=''){detach();Object.assign(source,{z,alias,fold:null});converter()}
function groupAction(a){
 if(a==='makeDefault'){state.defaultId=activeId;saveRender();return}
 if(a==='deleteGroup'){
  if(state.groups.length===1)return toast('lastGroup');
  const other=state.groups.find(x=>x.id!==activeId);
  confirmBox('deleteAsk',()=>{
   state.groups=state.groups.filter(x=>x.id!==activeId);
   if(activeId===state.defaultId)state.defaultId=other.id;
   for(const e of state.events)if(e.g===activeId)e.g=state.defaultId;
   activeId=state.defaultId;saveRender();
  });
  return;
 }
 groupForm(a);
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button[data-do]');if(!b||b.disabled)return;
 const a=b.dataset.do,i=b.dataset.i,n=Number(i);
 const e=state.events.find(x=>x.id===i),stamp=e?(occurrence(e)??lastOccurrence(e)):moment(source);
 switch(a){
 case 'close':end();break;
 case 'pickClose':picker.close();break;
 case 'yes':end();onOK();break;
 case 'submit':submit();break;
 case 'nav':navigate(i);break;
 case 'hours':state.h24=n===24;saveRender();break;
 case 'theme':state.dark=!state.dark;saveRender();break;
 case 'home':pick('setHome',setHome);break;
 case 'language':show('language',languageSelect());break;
 case 'help':help();break;
 case 'source':pick('from',switchSource);break;
 case 'quick':switchSource(i);break;
 case 'now':detach();setTime(source.z,Date.now(),source.alias);converter();break;
 case 'pick':choose(i);break;
 case 'choose':{const x=zoneItems[n];choose(x.z,x.alias);break}
 case 'addCity':case 'offsets':pick(a,addCity,page==='clocks'?Date.now():stamp??Date.now());break;
 case 'removeClock':removeClock(n);break;
 case 'fold':if(modal.open){draft.fold=n;updateDraft()}else{source.fold=n;result()}break;
 case 'group':activeId=i;clocks();break;
 case 'rename':case 'duplicate':case 'newGroup':case 'deleteGroup':case 'makeDefault':groupAction(a);break;
 case 'addServer':editClock(-1);break;
 case 'editClock':editClock(n);break;
 case 'reorder':reorder();break;
 case 'up':case 'down':{
  const v=group().items;const j=n+(a==='up'?-1:1);[v[n],v[j]]=[v[j],v[n]];saveRender();reorder();break
 }
 case 'pickClock':pick('zone',(z,alias)=>{
  draft.z=z;
  if($('draftZone')){
   draft.alias=alias;draft.fold=null;$('draftZone').innerHTML=sourceButton('pickClock',draft,'zone');updateDraft();
  }else{b.querySelector('span').textContent=nameOf(z);b.setAttribute('aria-label',t('zone')+' · '+nameOf(z))}
 },$('draftZone')?moment(draft)??Date.now():Date.now());break;
 case 'newEvent':eventForm(null,page==='convert');break;
 case 'editEvent':eventForm(e);break;
 case 'deleteEvent':confirmBox('deleteAsk',()=>{state.events=state.events.filter(x=>x.id!==i);saveRender()});break;
 case 'view':detach();activeId=e.g;setTime(e.z,stamp,e.alias);navigate('convert');break;
 case 'evShare':case 'sharing':case 'qr':shareDialog(e||null,stamp,a==='qr');break;
 case 'calendar':calendar(e,stamp);break;
 case 'copy':copy(shareData().times);break;
 case 'copyMessage':copy($('toShare').textContent);break;
 case 'copyLink':if(sharedData.link)copy(sharedData.link);else show('share',info('online'));break;
 case 'showQr':$('qr').innerHTML=qrMarkup(sharedData.link);$('qr').scrollIntoView({block:'nearest'});break;
 case 'selectTemplate':state.selected=i;saveRender();break;
 case 'newTemplate':case 'duplicateTemplate':case 'editTemplate':templateForm(a);break;
 case 'deleteTemplate':confirmBox('deleteAsk',()=>{state.templates=state.templates.filter(x=>x.id!==state.selected);state.selected='standard';saveRender()});break;
 case 'token':{
  const text=$('tMsg');text.setRangeText('{'+i+'}',text.selectionStart,text.selectionEnd,'end');text.focus();text.dispatchEvent(new Event('input',{bubbles:true}));break
 }
 case 'copySample':copy($('sample').textContent);break;
 case 'export':case 'exportGroup':exportData(a==='exportGroup');break;
 case 'import':$('upload').click();break;
 case 'notify':notifications();break;
 case 'mute':state.alerts=false;saveRender();break;
 case 'checkUpdate':checkUpdate();break;
 case 'install':install();break;
 case 'update':if(workerWaiting){reloading=true;workerWaiting.postMessage('activate')}break;
 }
});
document.addEventListener('input',ev=>{
 const id=ev.target.id;
 if(['fromDate','fromTime'].includes(id)){
  detach();source.date=$('fromDate').value;source.hm=$('fromTime').value;source.fold=null;result();
 }
 if(['evDate','evTime'].includes(id)){draft.fold=null;updateDraft()}
 if(id==='find')choices();
 if(id==='tMsg')$('templatePreview').textContent=interpolate($('tMsg').value,previewData());
});
document.addEventListener('change',ev=>{
 const {id,value}=ev.target;
 switch(id){
 case 'activeGroup':activeId=value;result();break;
 case 'format':state.h24=value==='24';saveRender();break;
 case 'lang':state.lang=value;if(modal.open)end();saveRender();break;
 case 'defaultGroup':activeId=state.defaultId=value;saveRender();break;
 case 'resetRule':resetVisibility();break;
 case 'repeat':case 'alarm':updateDraft();break;
 case 'pickTemplate':state.selected=value;persist();$('toShare').textContent=interpolate(templateText(value),sharedData);break;
 case 'upload':importData(ev.target.files[0]);ev.target.value='';break;
 }
});
document.addEventListener('keydown',ev=>{
 if(ev.key==='Enter'&&ev.target.id==='find'){ev.preventDefault();$('choices').querySelector('button:enabled')?.click()}
 else if(ev.key==='Enter'&&modal.open&&!picker.open&&ev.target.tagName==='INPUT'&&ev.target.type==='text'&&modal.querySelector('[data-do=submit]')){ev.preventDefault();submit()}
});
for(const dialog of [modal,picker])dialog.addEventListener('close',()=>{if(!dialog.open)dialog.innerHTML=''});
let installPrompt,registration,workerWaiting,reloading=false;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
async function install(){
 if(isLocal)return toast('onlineOnly');
 if(!installPrompt)return show('install',info('installHelp'));
 const prompt=installPrompt;installPrompt=null;await prompt.prompt();
}
async function notifications(){
 try{
  if(!('Notification' in window)||!registration?.active||await Notification.requestPermission()!=='granted')throw Error();
  state.alerts=true;saveRender();toast('saved');
 }catch{toast('blocked')}
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;foot()});
window.addEventListener('appinstalled',()=>{installPrompt=null;toast('installed');foot()});
function updateFound(worker){
 if(worker){workerWaiting=worker;foot();toast('update')}
}
async function checkUpdate(){
 if(!navigator.onLine||!registration)return toast('onlineOnly');
 try{await registration.update();if(registration.waiting)updateFound(registration.waiting);else if(!registration.installing)toast('current')}catch{toast('onlineOnly')}
}
async function offline(){
 if(!('serviceWorker' in navigator)||location.protocol==='file:')return;
 try{
  registration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloading)location.reload()});
  updateFound(registration.waiting);
  registration.addEventListener('updatefound',()=>{
   const next=registration.installing;
   next?.addEventListener('statechange',()=>{if(next.state==='installed'&&navigator.serviceWorker.controller)updateFound(next)});
  });
  await navigator.serviceWorker.ready;liveReady=true;foot();
 }catch{liveReady=false;foot()}
}
function init(){
 const value=new URLSearchParams(location.hash.slice(1)).get('at'),time=Date.parse(value);
 shared=!!value&&Number.isFinite(time)&&time>=Date.UTC(1970,0,1)&&time<Date.UTC(9999,0,1);
 setTime(shared?UTC:state.home,shared?time:Date.now());
 if(value&&!shared)toast('invalidLink');
 const start=new URLSearchParams(location.search).get('open');
 page=!shared&&['clocks','events','new'].includes(start)?(start==='new'?'events':start):'convert';
 render();if(!shared&&start==='new'){detach();eventForm()}
}
window.addEventListener('hashchange',()=>{picker.close();modal.close();init()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){lastMinute=0;tick()}});
$('alert').onclick=()=>$('alert').hidden=true;
init();offline();setInterval(tick,1000);
