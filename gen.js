// Случайные дела. Каждое бумажное дело либо чистое, либо ровно с одной ошибкой.
// NOW: минута, в которую пришло сообщение (0, если любая).
let R=Math.random,NOW=0;
const seeded=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rnd=n=>Math.floor(R()*n), one=a=>a[rnd(a.length)], int=(a,b)=>a+rnd(b-a+1);
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const hm=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const TODAY='22.12.2026',dd=n=>String(n).padStart(2,'0')+'.12';
const plural=(n,a,b,c)=>n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;
const days=n=>n+' '+plural(n,'день','дня','дней'), mins=n=>n+' '+plural(n,'минута','минуты','минут');
const NF=['Emma','Olivia','Nora','Alice','Ruby','Stella','Megan'],NM=['Leo','Mike','Oscar','Dylan','Victor','Owen','Felix'];
const LN=['Parker','Carter','Brooks','Hayes','Reed','Stone','Walsh','Flores','Bishop','Quinn'];
function person(d,r,f=rnd(2)){return{f,name:one(f?NF:NM)+' '+one(LN),id:int(10,99)*1000+int(100,999),d,r,look:[rnd(4),rnd(5),rnd(3)],m:one(Object.keys(TEMPER))}}
const hello=(p,t)=>gx(one(TEMPER[p.m].hi)+' '+one(ASK[t]),p);
// Подбираем случай, где нарушено ровно то, что задумано
function until(make,check,want,lim=60000){for(let i=0;i<lim;i++){const x=make(want),v=check(x);if(want?v.length==1&&v[0]==want:!v.length)return x}throw Error('gen '+want)}
const row1=(p,w)=>`@${p.d}, ${p.name}, ${p.id}`+(w=='form'?'':` ${p.name} | ${p.id}`);
// Кого тегать: @HAD, чифа и депути своего отдела, все три. Для интернов старший состав это сам HAD (п. 2.5).
const own=d=>d=='IN'?'HAD':d,trio=d=>['@HAD',`@Chief ${d}`,`@Deputy Chief ${d}`];
const tagsOf=(d,w)=>{const t=trio(w=='dept'?one(['HAD','PM','DES','PSED'].filter(x=>x!=own(d))):own(d));if(w=='tag')t.splice(rnd(3),1);return t.join(' ')};
const needTags=d=>'три тега: '+trio(own(d)).join(', ');
// Брифинги отделов за смену: у всех сотрудников отдела они одни и те же
let BRIEFS={},BD='';// BD: отдел, который новичок сегодня собирает сам

const RED=p=>p.warn?' Красный ник тут не помеха: выговор не даёт повышаться, а не отдыхать.':'';
const breakBad={
 late:['Предупредили меньше чем за 10 минут',x=>`До начала всего ${mins(x.a-x.now)}, а предупредить нужно за 10 (п. 5.3).`],
 edge:['Первый или последний час смены',x=>`${hm(x.a)}–${hm(x.b)} задевает ${x.a<780?'первый':'последний'} час смены (п. 5.4).`],
 short:['Перерыв короче 15 минут',x=>`${mins(x.b-x.a)} это мало, один перерыв от 15 минут (п. 5.2).`],
 sum:['Больше 120 минут за день',x=>`Уже брал ${x.prev.map(q=>hm(q[0])+'–'+hm(q[1])).join(' и ')}. С этим выходит ${mins(used(x)+x.b-x.a)} за день при лимите 120 (п. 5.2).`],
 gap:['Меньше часа после прошлого перерыва',x=>`Прошлый перерыв закончился в ${hm(x.prev.at(-1)[1])}, следующий можно с ${hm(x.prev.at(-1)[1]+60)} (п. 5.2).`],
 brief:['Слишком близко к брифингу',x=>x.a<x.br[0]?`Брифинг в ${hm(x.br[0])}, за 10 минут до него уходить нельзя (п. 3.24).`:`Брифинг ${FROM_START?'начался':'закончился'} в ${hm(x.br[FROM_START?0:1])}, перерыв можно с ${hm(briefFree(x.br))}: ${briefAfter} (п. 3.24).`],
 form:['Пункт 1 не по форме',()=>'В первом пункте нужен не только тег, но и имя со статиком текстом.'],
 tag:['Не хватает тега',(x,p)=>`Нужны ${needTags(p.d)}.`],
 dept:['Тег чужого отдела',(x,p)=>`${p.d=='IN'?'Интерн':'Сотрудник '+p.d} ставит ${needTags(p.d)}. Тут тегнули чужое начальство.`]};
const used=x=>x.prev.reduce((s,p)=>s+p[1]-p[0],0);
function breakCheck(x){const v=[],[bs]=x.br||[];
 if(x.a-x.now<10)v.push('late'); if(x.a<780||x.b>1200)v.push('edge'); if(x.b-x.a<15)v.push('short');
 if(used(x)+x.b-x.a>120)v.push('sum'); if(x.prev.length&&x.a-x.prev.at(-1)[1]<60)v.push('gap');
 if(x.br){if(x.a>=bs-10&&x.a<briefFree(x.br))v.push('brief');else if(x.a<bs-10&&x.b>bs-10)v.push('?')}
 if(x.w)v.push(x.w);if(x.f1)v.push('form');return v}
function breakMake(want,B){const now=NOW||720+5*rnd(97),a=now+5*int(1,5),b=a+5*int(want=='short'?1:3,12),prev=[];let t=780+5*rnd(12);
 for(let i=rnd(3);i--;){const e=t+5*int(3,12);if(e>now)break;prev.push([t,e]);t=e+60+5*rnd(12)}
 let br=B||null;if(B===undefined&&(want=='brief'||rnd(3)==0)){const s=now-60+5*rnd(18);br=[s,s+5*int(2,4)];if(s<725||prev.some(p=>p[1]>s-10&&p[0]<briefFree(br)))br=null}
 return{now,a,b,prev,br,w:want=='tag'||want=='dept'?want:'',f1:want=='form'}}
function genBreak(want=rnd(5)<2?null:one(Object.keys(breakBad))){const ds=['PM','PM','DES','PSED','IN','HAD'].filter(x=>x!=BD||BRIEFS[x]),p=person(one(ds),0),x=until(w=>breakMake(w,BRIEFS[p.d]),breakCheck,want,2500);BRIEFS[p.d]=x.br;p.warn=!rnd(5);p.r=p.d=='IN'?int(1,3):p.d=='PM'?int(4,8):int(6,9);
 return{k:'doc',t:'break',p,s:hello(p,'break'),h:'#перерыв',clock:x.now,x,
 rows:[['1',row1(p,want)],['2',`${hm(x.a)} – ${hm(x.b)}`],['3',tagsOf(p.d,want)]],
 facts:[['Сейчас',hm(x.now)],['Перерывы сегодня',x.prev.length?x.prev.map(q=>hm(q[0])+'–'+hm(q[1])).join(', '):'не было'],['Брифинг',x.br?(FROM_START?'в '+hm(x.br[0]):hm(x.br[0])+'–'+hm(x.br[1])):'нет'],['Взыскания',p.warn?'устный, в отработке':'нет']],
 bad:want,why:want?breakBad[want][1](x,p):`Всё чисто: предупреждение за ${mins(x.a-x.now)}, перерыв ${mins(x.b-x.a)}, за день выйдет ${used(x)+x.b-x.a} из 120.${RED(p)}`}}

const TASK={'1-2':['Удостоверение EMS','Мытьё пола, 1 раз'],'2-3':['Sandy Shores, 24 таблетки','Paleto Bay, 24 таблетки'],'3-4':['Фракционный дефибриллятор','ПМП на вызовах, 40']};
const HALF={'1-2':'','2-3':'Paleto Bay, 18 таблеток','3-4':'ПМП на вызовах, 34'};
const reportBad={
 link:['В пункте 3 нет ссылки на запись',()=>'Пункт 3 это рабочая ссылка на запись на экзамен, а не просто название канала текстом.'],
 exam:['Экзамен не сдан',()=>'По ссылке видно, что экзамен не сдан. Сначала пересдача, потом отчёт.'],
 other:['Экзамен не на тот ранг',x=>`Отчёт на ${x.st}, а по ссылке сдан экзамен ${x.ex}. Для этого отчёта нужен сданный экзамен ${x.st}.`],
 task:['Задание ранга не выполнено',x=>`Для ${x.st} нужно: ${TASK[x.st].join(' и ').toLowerCase().replace('ems','EMS').replace('пмп','ПМП').replace('sandy shores','Sandy Shores').replace('paleto bay','Paleto Bay')}.`],
 old:['Материалы старше прошлого повышения',x=>`Запись от ${dd(x.ev)}, а повышение было ${dd(x.up)}. Старые материалы не подходят (п. 6.1).`],
 cam:['Нет боди-камеры',()=>'Без боди-камеры запись доказательством не считается.'],
 disc:['Есть неснятое взыскание',()=>'С действующим взысканием повышать нельзя (п. 6.11).'],
 store:['Доказательства не там лежат',()=>'Подходят Google Диск, Яндекс Диск и fotora.'],
 form:['Пункт 1 не по форме',()=>'В первом пункте нужен не только тег, но и имя со статиком текстом.'],
 edit:['Отчёт отредактирован',()=>'Под отчётом стоит «изменено». Поданное не редактируют, ошибся: подай заново (п. 3.22).'],
 tag:['Не хватает тега',()=>'Последним пунктом нужен тег @HAD.']};
function genReport(want=rnd(5)<2?null:one(Object.keys(reportBad)),old){const st=old?old.x.st:one(Object.keys(TASK)),r=+st[0],p=old?old.p:person('IN',r),up=old?old.x.up:int(10,14),ev=want=='old'?up-int(1,4):up+int(1,5),x={st,up,ev,ex:want=='other'?one(Object.keys(TASK).filter(k=>k!=st)):st};if(want=='disc')p.warn=1;
 return{k:'doc',t:'report',p,s:hello(p,'report'),h:'#отчёт-на-повышение-in',x,
 edited:want=='edit',rows:[['1',row1(p,want)],['2',st],['3',want=='link'?'# 🖌️ · запись-на-экзамен-in':'ссылка на запись на экзамен'],['4.1',TASK[st][0]],['4.2',want=='task'?HALF[st]:TASK[st][1]],['5',want=='tag'?'':'@HAD']],
 facts:[['Экзамен '+x.ex,want=='link'?'по отчёту не найти':want=='exam'?'не сдан':'сдан '+dd(up+1)],[r==1?'Приём в EMS':'Прошлое повышение',dd(up)],['Записи сняты',dd(ev)],['Где лежат',want=='store'?'Dropbox':one(['Google Диск','Яндекс Диск','fotora'])],['Боди-камера',want=='cam'?'выключена':'включена'],['Взыскания',want=='disc'?'устный, не отработан':'нет']],
 bad:want,why:want?reportBad[want][1](x):'Форма полная, экзамен сдан, материалы свежие и с камерой. Дальше интерн идёт в #запрос-на-повышение.'}}

const leaveBad={
 rank:['Не дорос до 4 ранга',x=>`IC-отпуск с 4 ранга, а тут ${x.r} (п. 5.5).`],
 work:['Мало отработанных дней',x=>`За ${days(x.w)} работы положено до ${2*Math.floor(x.w/7)}, просят ${x.n} (п. 5.5).`],
 month:['Больше 7 дней за месяц',x=>`Уже взято ${x.u}, плюс ${x.n}, итого ${days(x.u+x.n)}. Лимит 7 в месяц (п. 5.6).`],
 gap:['Рано после прошлого отпуска',x=>`Прошлый отпуск закончился ${dd(x.pe)}, следующий не раньше ${dd(x.pe+7)} (п. 5.6).`],
 dept:['Тег чужого отдела',(x,p)=>`Сотрудник ${p.d} ставит ${needTags(p.d)}. Тут тегнули чужое начальство.`]};
function leaveCheck(x){const v=[];if(x.r<4)v.push('rank');if(x.n>2*Math.floor(x.w/7))v.push('work');if(x.u+x.n>7)v.push('month');if(x.pe&&x.a<x.pe+7)v.push('gap');return v}
function leaveMake(want){const pe=want!='rank'&&rnd(3)?int(8,18):0;return{r:want=='rank'?int(1,3):int(4,9),w:int(5,24),n:int(1,4),a:int(23,27),pe,u:pe?int(1,6):0}}
function genLeave(want=one([null,null,'ooc','ooc','rank','work','month','gap'])){const ooc=want=='ooc',x=ooc?{...until(leaveMake,leaveCheck,null),n:int(3,7)}:until(leaveMake,leaveCheck,want=='dept'?null:want);
 const p=person(x.r<4?'IN':one(['PM','DES','PSED']),x.r);if(p.d!='IN'&&p.d!='PM'&&p.r<6)p.r=x.r=int(6,9);p.warn=!rnd(5);
 return{k:'doc',t:'leave',p,s:ooc?one(['Мне не до денег, просто отпустите.','Причина серьёзная. Подпишете сами?']):hello(p,'leave'),h:'Заявка на отпуск',x,up:1,
 rows:[['1',row1(p)],['2',`${dd(x.a)} – ${dd(x.a+x.n-1)}, ${days(x.n)}`],['3',ooc?one(['Болезнь в семье, можно без оплаты','Уезжаю из штата, оплата не нужна']):one(['Отдохнуть','Поездка к океану','Навестить родных'])],['4',tagsOf(p.d,want)]],
 facts:[['Ранг',x.r],['Отработано без отпуска',days(x.w)],['Прошлый отпуск',x.pe?'до '+dd(x.pe):'не было'],['Взято за месяц',x.u?days(x.u):'0 дней'],['Взыскания',p.warn?'устный, в отработке':'нет']],
 bad:ooc?'up':want,why:ooc?'Отпуск без оплаты это OOC. Сам не решаешь: направь в #оос-отпуск, им занимается старший состав ранга Ass. (п. 5.7).':want?leaveBad[want][1](x,p):`Ранг ${x.r}, ${days(x.w)} работы, ${x.u+x.n} из 7 за месяц. Можно отпускать.${RED(p)}`}}

const hireBad={
 med:['Медкарта просрочена',()=>'Нужна действующая медкарта (ст. 16 ТК). Обновит и придёт снова.'],
 drive:['Нет лицензии Drive D',()=>'По объявлению о наборе нужна лицензия категории Drive D.'],
 crime:['Есть судимость',()=>'По объявлению о наборе судимостей быть не должно.'],
 black:['В чёрном списке',()=>'Внесённых в чёрный список не берут (ст. 21.1 ТК).'],
 days:['Больше 30 дней с увольнения',x=>`С увольнения прошло ${days(x.g)}, а восстановиться можно не позже чем через 30 (п. 6.6). Остаётся устроиться заново, с первого ранга.`],
 look:['Внешность не по кодексу',x=>{const L=LOOKS[x.lk],i=lookOf(x.lk,x.v);return`${L.n}: ${i.w} (ст. ${L.art} Этического кодекса). Документы в порядке, поэтому это не отказ: пусть исправит и вернётся.`}],
 proof:['Нет доказательств работы',()=>'Для восстановления нужны доказательства прежней работы в EMS (п. 6.6). Найдёт и придёт снова.']};
// день увольнения: g дней назад от 22.12
const ago=g=>{const t=new Date(Date.UTC(2026,11,22-g));return String(t.getUTCDate()).padStart(2,'0')+'.'+String(t.getUTCMonth()+1).padStart(2,'0')+'.'+t.getUTCFullYear()};
// again: бывший сотрудник, который не восстанавливается, а устраивается заново на общих основаниях (уточнил пользователь 22.12)
// want: null документы в порядке, 'up' бывший сотрудник, которого отправляем на восстановление, остальное это причина отказа
function genHire(want=null,again=0){const p=person('CIV',0),lk=want=='look'?one(lookCats(p.f)):'',lv=p.v=genLook(p.f,lk),re=!again&&(['up','days','proof'].includes(want)||['crime','black'].includes(want)&&rnd(2)==1),ex=re||!!again||want!='up'&&!rnd(4),g=want=='days'?int(34,60):re?int(5,28):int(5,80),age=int(19,58),D=one(['PM','PM','DES','PSED']),er=D=='PM'?int(4,8):int(6,9);
 return{k:'doc',t:'hire',p,up:1,ch:'hire',s:gx(re?one(['Хочу восстановиться в EMS с прежним рангом. Меня тут все помнят.','Меня уволили, теперь хочу восстановиться. Верните мой ранг, и я побежал{|а} на вызов.','Мне бы восстановиться. Интернатуру я уже проходил{|а}, второй раз не хочу.']):ex?one(['Я у вас раньше работал{|а}. Хочу устроиться заново, с первого ранга, через интернатуру.','Работал{|а} в EMS. Прежний ранг не нужен, начну с нуля как все.','Возвращаюсь, но не на восстановление: устраиваюсь заново, как новичок.']):hello(p,'hire'),p),h:re?'Просит восстановить':ex?'Бывший сотрудник, заново':'Документы кандидата',x:{age,ex,re,g,lk,v:p.v[lk]},
 rows:[['Паспорт',`${p.name}, ${age} ${age%10==1&&age!=11?'год':age%10>1&&age%10<5&&(age<10||age>20)?'года':'лет'}`],['Медкарта','до '+(want=='med'?dd(int(8,20)):dd(int(26,31)))+'.2026'],['Лицензия',want=='drive'?one(['Drive B','Drive A, B']):one(['Drive D','Drive B, D'])],
  ...ex?[['Раньше',`EMS, ${D}, ${er} ранг`],['Уволен',ago(g)],...re?[['Доказательства',want=='proof'?'на словах':one(['скрин удостоверения','скрин кадрового аудита','запись с боди-камеры'])]]:[]]:[['Раньше',one(['Такси','Бургерная','Нигде','Автосервис'])]],['Просит',re?'восстановить с прежним рангом':'принять на 1 ранг']],
 facts:[['Судимость',want=='crime'?'есть':'нет'],['Чёрный список EMS',want=='black'?'найдено совпадение':'нет']],
 bad:want,why:want=='up'?`Это восстановление: с увольнения прошло ${days(g)} из 30, работу подтвердит, судимости и чёрного списка нет. Он подаёт заявление на портале штата, а ранг определит Главный врач или заместители (п. 6.6).`:want?hireBad[want][1]({g,lk,v:p.v[lk]})+(re&&want!='days'&&want!='proof'&&want!='look'?' На восстановление с этим тоже нельзя (п. 6.6).':''):(ex?'Человек устраивается заново, поэтому срок увольнения и доказательства не важны. ':'')+'Документы, база и внешность в порядке. До подписи предупреди: уход до конца интернатуры это чёрный список или $15.000 (п. 3.17).'}}


function genExam(st=one(Object.keys(EXAM))){const nw=one([0,1,3,4]),bad=new Set(mix([0,1,2,3]).slice(0,nw)),try2=rnd(2);
 return{k:'exam',t:'exam',...(p=>({p,s:hello(p,'exam')}))(person('IN',+st[0])),h:'Экзамен '+st,try2,qs:mix(EXAM[st]).slice(0,4).map((q,i)=>({q:q[0],a:bad.has(i)?q[2]:q[1],ok:!bad.has(i),r:q[1],src:q[3]})),pass:nw<2}}

function waveErr(x,sel){sel=[...sel].sort((a,b)=>a-b);for(const s of sel){
 if(x.busy.includes(s))return`${hm(s)} уже занят другой организацией.`;
 if(s-x.now<10)return`До ${hm(s)} всего ${mins(s-x.now)}. Занимать нужно хотя бы за 10–15.`;
 if(s-x.now>60)return`До ${hm(s)} ещё ${mins(s-x.now)}, а занимать можно не раньше чем за 60.`}
 for(let i=1;i<sel.length;i++)if(sel[i]-sel[i-1]<20)return`Между ${hm(sel[i-1])} и ${hm(sel[i])} меньше 20 минут, а это обе волны EMS.`;return''}
function waveBest(x){let best=[];const go=(i,s)=>{if(s.length>best.length)best=s;for(let j=i;j<x.slots.length;j++){const n=[...s,x.slots[j]];if(!waveErr(x,n))go(j+1,n)}};go(0,[]);return best}
function genWave(){for(;;){const now=NOW||60*int(13,18)+10*rnd(6)+4,slots=[...Array(8)].map((_,i)=>now+6+i*10),x={now,slots,busy:mix(slots.slice(1,7)).slice(0,rnd(3))};const b=waveBest(x);if(b.length<2)continue;
 return{k:'wave',t:'wave',p:person('HAD',6),s:'Набор стартует! Займи нам гос. волну.',h:'Гос. волна',clock:now,x,need:b.length,why:`Подходит, например: ${b.map(hm).join(', ')}.`}}}

function genPick(t,used=[]){const pool=PICK[t].map((_,i)=>i).filter(i=>!used.includes(t+i)),i=one(pool.length?pool:PICK[t].map((_,i)=>i)),c=PICK[t][i];used.push(t+i);
 return{k:'pick',t,p:person(c.d,c.r,c.f),s:c.s,h:NOTES[t][0],o:mix(c.o),a:c.o[0],why:c.w}}

function genSpot(){const n=int(1,3),vs=mix(['dance','gun','drink','music','cards','color']).slice(0,n),os=mix(['stand','radio','knife','rest','clip']).slice(0,5-n);
 const f=mix([...vs,...os]).map(a=>{const d=one(['PM','PM','DES','PSED','IN']),p=person(d,d=='IN'?int(1,3):d=='PM'?int(4,8):int(6,9));return{a,p,wear:a=='color'?one(['IN','PM','DES','PSED'].filter(x=>x!=d)):d}});
 return{k:'spot',t:'spot',p:person('HAD',12),s:'Обход! Кто-то в холле нарушает. Смотри на форму и на руки.',h:'Обход больницы',f,n,why:f.filter(x=>ACTS[x.a][0]).map(x=>x.p.name+' '+gx(ACTS[x.a][0],x.p)).join('; ')+'.'}}

const examBad={
 form:['Пункт 1 не по форме',()=>'В первом пункте нужен не только тег, но и имя со статиком текстом.'],
 edit:['Заявка отредактирована',()=>'Под заявкой стоит «изменено». Поданное не редактируют, ошибся: подай заново (п. 3.22).'],
 tag:['Не хватает тега',()=>'Последним пунктом нужен тег @HAD.']};
function genExamReq(want=null,low=0){const st=one(Object.keys(EXAM).slice(low)),r=low?1:int(1,+st[0]),p=person('IN',r);
 return{k:'doc',t:'examreq',p,s:hello(p,'exam'),h:'#запись-на-экзамен-in',x:{st,r},edited:want=='edit',rows:[['1',row1(p,want)],['2',st],['3','сейчас'],['4',want=='tag'?'':'@HAD']],
 facts:[['Ранг',r],['Взыскания','нет']],bad:want,why:want?examBad[want][1]({st,r}):'Форма полная, можно звать в голосовой.'+(r<+st[0]?` Ранг пока ${r}, но сдать заранее можно. Отчёт ${st} он подаст, когда получит ${st[0]} ранг.`:'')}}

const RL={examreq:examBad,break:breakBad,report:reportBad,leave:leaveBad,hire:hireBad};
// Единый судья для игрока и наставника. d это решение в виде строки:
// бумага k/u/nX, вопрос номер варианта, экзамен 4 отметки, вердикт и срок, волна номера слотов
function judge(c,d){
 if(c.k=='doc'){if(c.t=='hire'&&d=='k0')return{right:false,msg:(c.bad?'':'Взять можно, но ты не предупредил про уход. ')+c.why,did:'Принято без предупреждения'};
  if(c.t=='hire'&&d[0]=='v'){if(!LOOKS[d[1]]||d.length>2)throw Error('код');return{right:c.bad=='look'&&c.x.lk==d[1],msg:c.bad=='look'?(c.x.lk==d[1]?'':'Исправить и правда есть что, но другое. ')+c.why:'Внешность по кодексу. '+c.why,did:'Отправлен исправить: '+LOOKS[d[1]].n.toLowerCase()}}
  if(d=='k')return{right:!c.bad,msg:c.why,did:'Принято'};
  if(d=='u')return{right:c.bad=='up',msg:c.bad=='up'?c.why:c.t=='hire'?(c.x.re?'':c.x.ex?'Человек просит принять заново, а не восстановить. ':'Восстанавливают только бывших сотрудников, а тут новый человек. ')+c.why:'IC-отпуск HAD рассматривает сам, гонять старший состав незачем. '+c.why,did:c.t=='hire'?'Отправлен на восстановление':'Направлено старшему составу'};
  const v=Object.keys(RL[c.t])[+d.slice(1)];if(d[0]!='n'||!v)throw Error('код');
  return{right:c.bad==v,msg:c.bad&&c.bad!=v&&c.bad!='up'?'Отказ правильный, причина нет. '+c.why:c.why,did:'Отказ: '+RL[c.t][v][0].toLowerCase()}}
 if(c.k=='pick'){if(!c.o[+d])throw Error('код');return{right:c.o[+d]==c.a,msg:c.why,did:c.o[+d]}}
 if(c.k=='exam'){if(!/^[01]{5}[012]?$/.test(d))throw Error('код');const pass=d[4]=='1',need=c.try2?1:0;
  const bad=c.qs.filter((q,i)=>(d[i]=='1')!=q.ok).map(q=>`«${q.q}» Правильно: ${q.r} (${q.src})`),m=bad.length?'Отметки не сошлись с таблицей. '+bad.join(' '):'';
  const did='Отметки '+[...d.slice(0,4)].map(x=>x=='1'?'+':'−').join(' ')+', '+(pass?'сдал':'не сдал')+(d[5]?', пересдача: '+RETRY[+d[5]].toLowerCase():'');
  if(pass!=c.pass)return{right:false,did,msg:(c.pass?'Ответы были почти все верные, валить не за что. ':'Почти все ответы мимо, такого интерна выпускать рано. ')+m};
  if(pass)return{right:!m,did,msg:m||'Отметки и решение совпали с таблицей. Дальше интерн идёт в #отчёт-на-повышение-in.'};
  const w=+d[5]==need;return{right:w&&!m,did,msg:(w?(m?'Срок верный: ':'Всё верно: '):'Со сроком мимо: ')+'первая пересдача через 30 минут, вторая через час. '+m}}
 if(c.k=='spot'){const s=[...d].map(i=>c.f[+i]);if(s.includes(undefined))throw Error('код');
  const no=s.filter(x=>!ACTS[x.a][0]),right=!no.length&&s.length==c.n;
  return{right,did:'Оформлены: '+s.map(x=>x.p.name).join(', '),msg:no.map(x=>`${x.p.name} зря: ${ACTS[x.a][1]}. `).join('')+(right?'Все пойманы: ':'Нарушали: ')+c.why}}
 const sel=[...d].map(i=>c.x.slots[+i]);if(sel.length!=c.need||sel.includes(undefined)||new Set(sel).size!=sel.length)throw Error('код');
 const e=waveErr(c.x,sel);return{right:!e,did:'Слоты: '+sel.sort((a,b)=>a-b).map(hm).join(', '),msg:e?e+' '+c.why:'Слоты легли по правилам. Теперь вопрос в /dep, через 3 минуты повтор, и занимаем.'}}
const RETRY=['Через 30 минут','Через час','Завтра'];
