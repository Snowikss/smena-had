// Смена целиком выводится из зерна: те же дела увидит наставник, когда откроет демку по коду.
// RULES поднимай при любой правке data.js, gen.js или shift.js: коды от старых правил игра откажется читать.
const RULES=9;
const SELF={f:0,name:'Ты',id:10101,d:'HAD',r:6,look:[0,0,0],m:'bore'};
const BOSS={f:0,name:'Victor Stone',id:10001,d:'HAD',r:12,look:[1,3,1],m:'bore',role:'Chief HAD'};
const MATE={f:1,name:'Nora Walsh',id:10007,d:'HAD',r:7,look:[0,4,0],m:'clown'};
const ORGS=['LSPD','FIB','SANG','Weazel News','Правительство','LSCSD'];
const STAT=['Отработан','Перенос в строгий 1/2','Обжалован','Уволен'];
const STATNOTE=[['Сдал 100 ПМП, запись проверена','Сдал 300 бинтов и 15 эпинефринов в срок'],['Срок вышел вчера, отработки нет','Срок вышел, на сообщения не отвечает'],['Жалоба удовлетворена, взыскание отменили','Ассистент отменил по жалобе'],['Приказ об увольнении подписан','Уволен руководящим составом']];
const pt=a=>ACTS[a][0].match(/п\. [\d.]+/)[0].slice(3), act0=(a,p)=>gx(ACTS[a][0],p).replace(/ \(.*/,'');

function genPatrol(){const vs=mix(['dance','drink','music','gun','cards','color']).slice(0,3),os=mix(['knife','rest','radio','clip','stand']).slice(0,4);
 const f=mix([...vs,...os]).map(a=>{const d=one(['PM','PM','DES','PSED','IN']),p=person(d,d=='IN'?int(1,3):d=='PM'?int(4,8):int(6,9));return{a,p,wear:a=='color'?one(['IN','PM','DES','PSED'].filter(x=>x!=d)):d}});
 return{k:'patrol',ch:'hall',p:BOSS,h:'Обход холла',f,s:'В холле трое нарушают. Возьми боди-камеру и сними каждого. Пусть не видят, что снимаешь, а то разбегутся.'}}
function genPenalty(pat){const v=one(pat.f.filter(x=>ACTS[x.a][0])),old=rnd(2),oth=pat.f.filter(x=>x!=v&&ACTS[x.a][0]),tag=p=>row1(p);
 if(old)v.p.warn=1;const F=(n,l,o,why)=>({n,l,o:mix(o.map((t,i)=>({t,ok:!i}))),why});
 return{k:'form',t:'penalty',ch:'pun',p:BOSS,h:'#выдача-наказаний',v,old,s:`Записи с обхода видел. Оформи ${v.p.name}: сегодняшнее нарушение тянет на устный. Сначала глянь таблицу, вдруг там уже что-то висит.`,
 fix:{1:'me',6:'@Chief HAD @Deputy Chief HAD'},fields:[
 F(2,'Кто нарушил',[tag(v.p),...oth.map(x=>tag(x.p))],`Chief просил оформить ${v.p.name}.`),
 F(3,'Причина и доказательства',[`${pt(v.a)}, ${act0(v.a,v.p)}, запись с боди-камеры`,`${pt(v.a)}, ${act0(v.a,v.p)}, рассказала уборщица`,`${pt(oth[0].a)}, ${act0(oth[0].a,v.p)}, запись с боди-камеры`],`Нужны верный пункт (${pt(v.a)}), описание и запись (п. 6.14).`),
 F(4,'Тип наказания',old?['Строгий выговор','Второй устный выговор','Увольнение']:['Устный выговор','Строгий выговор','Понижение в должности'],old?'В таблице уже висит устный. Два устных приравниваются к строгому (п. 6.20).':'В таблице чисто, значит просто устный.'),
 F(5,'Отработка',old?['100 ПМП, срок 72 часа','100 ПМП, срок 48 часов','100 ПМП, срок 24 часа']:['100 ПМП, срок 48 часов','100 ПМП, срок 72 часа','100 ПМП, срок 24 часа'],`${old?'Строгий: 72 часа':'Устный: 48 часов'} (п. 6.17).`),
 F(7,'Дата окончания в таблице',(old?[25,24,23]:[24,25,23]).map(d=>dd(d)+'.2026'),`Дата выдачи 22.12 плюс ${days(old?3:2)}.`)]}}
function genTable(pen){const st=mix([0,1,2,3]).slice(0,3),rows=st.map(s=>{const strict=s==1?0:rnd(2),a=22-(strict?3:2)-(s==1?1:0)-rnd(2);const p=person(one(['PM','DES','PSED','IN']),5);return{p,days:strict?3:2,a,b:a+(strict?3:2),st:s,note:gx(one(STATNOTE[s]),p),by:rnd(2)?BOSS.name:MATE.name}});
 return{k:'table',ch:'table',p:BOSS,h:'Таблица выговоров',rows,hist:pen.old?{p:pen.v.p,days:2,a:21,b:23,note:'Опоздал на построение, п. 3.23',by:MATE.name}:null,s:'В таблице три строки без статуса. Прочитай примечания и проставь.'}}
function genAir(){let c;do c=genWave();while(c.need<3);const o=mix(ORGS);return{...c,k:'air',ch:'dep',p:BOSS,h:'Гос. волны в /dep',best:waveBest(c.x).slice(0,3),talk:[...c.x.busy].sort((a,b)=>a-b).map((t,i)=>({org:o[i],t})),s:'Набор в EMS открыт. Займи три слота в /dep и отправь волны.'}}
function genAirReport(air){const T=air.best.map(hm),F=(n,l,o,why)=>({n,l,o:mix(o.map((t,i)=>({t,ok:!i}))),why});
 return{k:'form',t:'airrep',ch:'wave',p:BOSS,h:'#отчет-о-гос-волнах',s:'Волны ушли, теперь отчёт. Форма в закрепе.',fix:{1:'me',3:'mate'},fields:[
 F(2,'Время отправленных волн',[T.join(', '),`${hm(air.x.now)}, ${T[0]}, ${T[1]}`,air.best.map(t=>hm(t+10)).join(', ')],`Волны выходили в ${T.join(', ')}.`),
 F(4,'Доказательства',['Скриншоты волн, телефон в руке, боди-камера включена','Скриншоты без телефона и камеры','Все же слышали, зачем скриншоты'],'Нужны скриншоты с телефоном в руке и включённой боди-камерой.'),
 F(5,'Кого тегнуть',['@HAD','@High Staff','@everyone'],'В отчёте о волнах тегают @HAD.')]}}

// Брифинг: объявление по образцу и разбор неявки. Прошлый брифинг был так, что подходит ровно одно время.
function genBrief(){const d=BD,F=(n,lb,l,o,why)=>({n,lb,l,o:mix(o.map((t,i)=>({t,ok:!i}))),why}),t=NOW+25,oth=mix(['PM','DES','PSED'].filter(x=>x!=d));BRIEFS[d]=[t,t+15];
 return{k:'form',t:'brief',ch:'brief',p:BOSS,h:'Объявление о брифинге',d,x:{t},fix:{},okm:'Время, место и правила названы, можно собирать людей.',s:`Собери ${d} на брифинг на вертолётной площадке ELSH. Прошлый у них был в ${hm(NOW-100)}. Объяви по образцу из закрепа.`,fields:[
 F(1,'Кого зовём','Выбери отдел',[`@${d}`,...oth.map(x=>`@${x}`)],`Chief просил собрать ${d}.`),
 F(2,'Начало','Выбери время',[hm(t),hm(NOW+15),hm(NOW+45)],`Сейчас ${hm(NOW)}: объявлять нужно за 15–30 минут, а между брифингами отдела от 2 часов, то есть не раньше ${hm(NOW+20)} (п. 3.23, 3.24).`),
 F(3,'Место','Выбери место',['Вертолётная площадка ELSH','Место скажу позже','Где обычно, все знают'],'В объявлении называют и время, и место (п. 3.23).'),
 F(4,'Кто не может прийти','Что им делать?',['Заранее пишет организатору в личные сообщения','Просто не приходит','Объясняет после брифинга'],'О причине предупреждают организатора заранее.'),
 F(5,'Неявка','Чем грозит?',['Без уважительной причины наказывается по п. 3.23','Увольнение на месте','Ничем не грозит'],'По образцу: неявка без уважительной причины наказывается по п. 3.23.')]}}
const ABS=['Был на согласованном перерыве','Был в отпуске','Предупредил заранее','Причины нет, оформляем'];
function genAbsent(b){const t=b.x.t,why=mix([3,...mix([0,1,2]).slice(0,2)]),ps=why.map(()=>person(b.d,b.d=='PM'?int(4,8):int(6,9))),tags=trio(b.d).join(' '),ev={break:[],leave:[],dm:[]};
 ps.forEach((p,i)=>{const w=why[i],slot=w==0?[t-35,t+20]:w==3?[t-130,t-90]:0;
  if(slot)ev.break.push({p,t:slot[0]-15,rows:[['1',row1(p)],['2',`${hm(slot[0])} – ${hm(slot[1])}`],['3',tags]]});
  if(w==1)ev.leave.push({p,t:0,rows:[['1',row1(p)],['2',`${dd(22)} – ${dd(23)}, 2 дня`],['3',one(['Семейные дела','Поездка к родителям'])],['4',tags]]});
  if(w==2)ev.dm.push({p,t:t-10,s:one(['На брифинг не успею: везу пациента в Paleto Bay. Предупреждаю заранее.','Застрял на операции, к началу не буду. Пишу заранее, как просили.'].map(s=>s.replace('Застрял','Задерживаюсь')))})});
 return{k:'form',t:'absent',ch:'brief',p:BOSS,h:'Кто не пришёл на брифинг',ev,fix:{},okm:'Сверил по каналам и не наказал никого зря.',s:`Брифинг ${b.d} ${FROM_START?`начался в ${hm(t)}`:`прошёл с ${hm(t)} до ${hm(t+15)}`}, троих не было. Прежде чем наказывать, сверь каждого с перерывами, отпусками и личкой.`,
 fields:ps.map((p,i)=>({n:i+1,lb:nickOf(p),l:'Почему не было?',o:ABS.map((x,k)=>({t:x,ok:k==why[i]})),why:[`${p.name} на согласованном перерыве, наказывать нельзя.`,`${p.name} в отпуске с ${dd(22)} по ${dd(23)}.`,`${p.name}: предупреждение пришло в личку заранее.`,`У ${p.name} перерыв закончился в ${hm(t-90)}, отпуска и предупреждения нет. Это неявка (п. 3.23).`][why[i]]}))}}
const nickOf=p=>`${p.d} | ${p.name} | ${p.id}`;

const CHAN={hire:'hire',break:'break',examreq:'exam',report:'report',leave:'leave'};
const LAST=8; // последний день, полная смена
function buildShift(seed,day=LAST){R=seeded(seed);BRIEFS={};BD=[5,LAST].includes(day)?one(['PM','DES','PSED']):'';const out=[],used=[];let t=day<LAST?1005:960;const B=mix(['late','short','sum','brief','form','tag','dept']),P=mix(Object.keys(reportBad)),L=mix(['rank','work','month','gap','dept']),H=mix([...Object.keys(hireBad),'up']),N=mix(['med','drive','crime','black']);
 const brk=w=>{for(const k of[w,w,...mix(['late','short','tag']),'edge',...Array(30).fill().map((_,i)=>i%2?'edge':null)])try{return genBreak(k)}catch{}};
 const add=(f,step=int(1,2)*5)=>{t+=step;NOW=t;const c=f();c.at=NOW;c.ch??=CHAN[c.t]||(c.t=='intern'?'chat':'dm');out.push(c);NOW=0;return c};
 const A={brk:w=>add(()=>brk(w)),leave:w=>add(()=>genLeave(w)),rep:w=>add(()=>genReport(w)),pick:k=>add(()=>genPick(k,used)),hire:(w,again)=>add(()=>genHire(w,again)),
  exam:()=>add(()=>{const q=genExamReq(),e=genExam(q.x.st);return{...e,k:'examcall',ch:'exam',p:q.p,s:q.s,req:q,h:'Экзамен '+q.x.st}}),
  bad:()=>add(()=>genExamReq(one(['form','edit','tag']))),
  air:()=>{t=Math.ceil(t/10)*10-6;const a=add(genAir,10);add(()=>genAirReport(a),51)},
  brief:()=>{const b=add(genBrief);add(()=>genAbsent(b),45)}};
 const may=w=>one([null,w]);
 // учебные дни: немного дел, новое идёт первым, верных и неверных заявок примерно поровну
 // день 0: показ обновлений, по одному делу на каждую новинку; меняется вместе со списком UPD в days.js
 [()=>{add(()=>{for(let i=0;i<60;i++)try{return genBreak('brief')}catch{}return brk(null)});A.rep(null);A.rep('disc');A.rep('other');add(()=>genExamReq(null,1));A.hire('up');A.hire(null,1);A.hire('days')},()=>{A.exam();A.bad();A.exam();A.rep(null);A.rep(P[0]);A.rep(may(P[1]))},
  ()=>{A.hire(null);A.hire(N[0]);A.pick('hire');A.hire('up');for(const w of mix([one(['days','proof']),null]))A.hire(w,w?0:1);A.pick('back')},
  ()=>{A.pick('wave');A.air();A.pick('wave');A.hire(may(H[0]));A.rep(may(P[0]))},
  ()=>{A.brk(null);for(const w of mix([B[0],B[1],null,B[2]]))A.brk(w);A.hire(may(H[0]))},
  ()=>{A.pick('brief');A.brief();A.pick('brief');A.brk(may(B[0]));A.exam()},
  ()=>{A.leave(null);A.leave(L[0]);for(const w of mix(['ooc',null,L[1]]))A.leave(w);A.brk(may(B[0]))},
  ()=>{const pat=add(genPatrol),pen=add(()=>genPenalty(pat));A.pick('spot');add(()=>genTable(pen));A.pick('disc');A.leave(may(L[0]))},
  ()=>{A.brk(may(B[0]));A.exam();A.pick('who');A.rep(may(P[0]));A.hire(null);const pat=add(genPatrol),pen=add(()=>genPenalty(pat));A.brk(B[1]);A.leave(one(['ooc',L[0]]));add(()=>genTable(pen));A.pick('disc');A.hire(H[0]);
   A.air();A.rep(P[1]);A.brk(one(['edge',null]));A.leave(may(L[1]));A.brief()}][day]();return out}

// Решение каждого дела это короткая строка: по ней же строится демка.
function judgeEv(c,d){const bad=()=>{throw Error('Код повреждён.')};
 if(c.k=='doc')return judge(c,d);
 if(c.k=='pick')return judge(c,d);
 if(c.k=='examcall'){if(d[0]=='n'){const r=judge(c.req,d);return{...r,right:false}}
  const m=d.match(/^e([01]{4}[01][012]?)(h?)$/)||bad(),r=judge({...c,k:'exam'},m[1]);return m[2]?{right:false,did:r.did+', с подсказкой',msg:'Готовый ответ подсказывать нельзя, можно задать один уточняющий вопрос. '+r.msg}:r}
 if(c.k=='patrol'){const s=[...d].map(i=>c.f[+i]||bad()),no=s.filter(x=>!ACTS[x.a][0]);return{right:!no.length,did:'Снял: '+s.map(x=>x.p.name).join(', '),msg:no.map(x=>`${x.p.name} зря: ${ACTS[x.a][1]}. `).join('')+'Нарушали: '+c.f.filter(x=>ACTS[x.a][0]).map(x=>x.p.name+' '+gx(ACTS[x.a][0],x.p)).join('; ')+'.'}}
 if(c.k=='form'){if(d.length!=c.fields.length)bad();const w=c.fields.filter((f,i)=>!(f.o[+d[i]]||bad()).ok);return{right:!w.length,did:c.fields.map((f,i)=>`${f.lb||f.n+'.'} ${f.o[+d[i]].t}`).join('\n'),msg:w.length?w.map(f=>f.lb?f.why:`Пункт ${f.n}: ${f.why}`).join(' '):c.t=='penalty'?'Форма без единой помарки. Напомни про обжалование за 48 часов (п. 6.16).':c.okm||'Отчёт по форме.'}}
 if(c.k=='table'){if(d.length!=3)bad();const w=c.rows.filter((r,i)=>+d[i]!=r.st);return{right:!w.length,did:c.rows.map((r,i)=>`${r.p.name}: ${STAT[+d[i]]||bad()}`).join('\n'),msg:w.length?w.map(r=>`${r.p.name}: «${r.note}», это статус «${STAT[r.st]}».`).join(' '):'Все статусы по делу.'}}
 if(c.k=='air'){const m=d.match(/^([0-7]{3})([0-9]{3})$/)||bad(),sel=[...m[1]].map(i=>c.x.slots[+i]),e=waveErr(c.x,sel),miss=[...m[2]].map((x,i)=>x=='2'||x=='3'?'':`Волна на ${hm((e?c.best:sel)[i])}: ${x=='0'?'проспал слот':'отправил за '+mins(+x)}, а нужно за 2–3.`).filter(Boolean);
  return{right:!e&&miss.length<2,did:'Слоты: '+sel.map(hm).join(', ')+'\nОтправил за: '+[...m[2]].map(x=>x=='0'?'проспал':mins(+x)).join(', '),msg:[e&&e+' Можно было: '+c.best.map(hm).join(', ')+'.',...miss].filter(Boolean).join(' ')||'Слоты по правилам, волны вовремя.'}}
 bad()}

// Код: HAD.<правила>.<день>.<зерно>.<ник>.<решения в порядке игры: номер дела, решение, секунды>.<сумма>
const csum=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return(h%46656).toString(36).padStart(3,'0')};
const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const un64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
function encodeShift(seed,nick,ds,day=LAST){const s=[RULES,day,seed.toString(36),b64(nick.trim().slice(0,32)),ds.map(x=>x.i.toString(36)+x.d+'~'+Math.min(1295,x.s).toString(36)).join('~')].join('.');return'HAD.'+s+'.'+csum(s)}
function decodeShift(text){const v=text.match(/HAD\.(\d+)\.[\w.-]{6}/);if(v&&+v[1]!=RULES)throw Error('Это код от другой версии игры. Пусть новичок обновит страницу и сыграет заново.');const m=text.match(/HAD\.(\d+)\.([0-8])\.([0-9a-z]+)\.([\w-]*)\.([0-9a-z~]+)\.([0-9a-z]{3})(?![0-9a-z])/);
 if(!m)throw Error('Это не похоже на код смены. Он начинается с HAD и копируется целиком.');
 if(csum(m.slice(1,6).join('.'))!=m[6])throw Error('Код повреждён. Попроси новичка скопировать его ещё раз.');
 const q=buildShift(parseInt(m[3],36),+m[2]),a=m[5].split('~'),ds=[],seen=new Set;for(let k=0;k<a.length;k+=2){const i=parseInt(a[k][0],36),d=a[k].slice(1),c=q[i];if(!c||seen.has(i)||a[k+1]===undefined)throw Error('Код повреждён.');seen.add(i);ds.push({i,d,s:parseInt(a[k+1],36),r:judgeEv(c,d)})}
 return{nick:un64(m[4]),day:+m[2],q,ds}}
