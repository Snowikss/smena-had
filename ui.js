// Смена в чате: каналы, реакции, ветки, формы. Плюс демка смены по коду для проверяющего.
{
const $=(s,r=document)=>r.querySelector(s),app=$('#app'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KEY='had-chat-v2';let S={v:'home',nick:'',best:{},max:1,day:1,face:0,learn:{}};try{S=JSON.parse(localStorage.getItem(KEY))||S}catch{}
if(S.ord!=2){Object.assign(S,{ord:2,v:'home',best:{},day:1,max:S.all?LAST:1,posted:[],seed:0,dm:null})}S.learn??={};const wear=()=>{const[f,look]=FACES[S.face||0];SELF.f=f;SELF.look=look};wear();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
if(!localStorage.getItem(KEY))try{S.nick=JSON.parse(localStorage.getItem('had-chat-v1')).nick||''}catch{}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const one1=a=>a[Math.floor(Math.random()*a.length)];
let AC;function sfx(k){if(S.mute)return;try{AC??=new(window.AudioContext||webkitAudioContext)();AC.resume();const t=AC.currentTime,o=(f,at,len,type='sine',v=.12,to=f)=>{const s=AC.createOscillator(),g=AC.createGain();s.type=type;s.frequency.setValueAtTime(f,t+at);s.frequency.exponentialRampToValueAtTime(to,t+at+len);g.gain.setValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.001,t+at+len);s.connect(g).connect(AC.destination);s.start(t+at);s.stop(t+at+len)};
 ({msg(){o(740,0,.09,'triangle',.12);o(988,.08,.14,'triangle',.1)},pop(){o(420,0,.09,'sine',.2,880)},send(){o(520,0,.07,'triangle',.1,760)},stamp(){o(150,0,.16,'triangle',.4,45)},good(){o(660,0,.12);o(990,.1,.22)},bad(){o(190,0,.18,'sawtooth',.07,130);o(130,.16,.26,'sawtooth',.07,80)},tap(){o(420,0,.04,'triangle',.06)},join(){o(440,0,.12);o(660,.12,.18)},radio(){o(900,0,.05,'square',.03);o(1200,.08,.05,'square',.03);o(700,.16,.07,'square',.03)},tick(){o(1000,0,.03,'square',.025)},fire(){for(let i=0;i<4;i++)o(i%2?500:760,i*.18,.16,'square',.04)}})[k]?.()}catch{}}
function type(e,t,done){clearInterval(e._t);if(calm()){e.textContent=t;done?.();return}let i=0;e.textContent='';e._t=setInterval(()=>{e.textContent=t.slice(0,i+=2);if(i>=t.length||!e.isConnected){clearInterval(e._t);done?.()}},24)}
function toast(t,c='',go){const e=document.createElement(go?'button':'p');e.className='toast '+c;e.innerHTML=go?t:esc(t);if(go)e.dataset.a=go;$('#toasts').append(e);while($('#toasts').children.length>2)$('#toasts').firstChild.remove();setTimeout(()=>e.remove(),4600)}

/* ---------- сервер ---------- */
const CATS=[['EMS • СЕКРЕТАРИАТ',['break','brief','leave']],['EMS • ДИСЦИПЛИНА',['pun','table']],['EMS • ИНТЕРНАТУРА [1-3]',['report','exam','chat']],['EMS • ОТДЕЛЕНИЕ HAD',['had','memo','hire','dep','wave','hall']]];
const CH={brief:['📣','брифинг'],hire:['🪪','приём-на-работу'],leave:['📅','ic-отпуск'],break:['⏰','перерыв'],pun:['⚠️','выдача-наказаний'],table:['📊','таблица-выговоров'],report:['📚','отчёт-на-повышение-in'],exam:['🖌️','запись-на-экзамен-in'],chat:['💬','чат-intern'],had:['💬','чат-had'],memo:['📃','памятка-had'],wave:['📚','отчет-о-гос-волнах'],dep:['📻','рация-dep'],hall:['🎥','обход-холла']};
const FORM={brief:['Образец объявления о брифинге','Уважаемые коллеги!\nВ [время] состоится брифинг для сотрудников: @отдел\nЯвка обязательна. Не можете прийти, заранее сообщите в личные сообщения.\nМесто проведения: [место].\nНеявка без уважительной причины наказывается по п. 3.23 Устава EMS.'],leave:['Форма заявления на IC-отпуск','1. @Tag себя | Имя Фамилия | #staticID;\n2. Дни отпуска;\n3. Причина;\n4. @HAD @Chief @Deputy Chief своего отдела'],break:['Форма для ухода на перерыв','1. @Tag себя | Имя Фамилия | #staticID;\n2. Время перерыва;\n3. @HAD @Chief @Deputy Chief своего отдела'],pun:['Форма заполнения отчёта о выдаче наказания сотруднику','1. @Tag себя | Имя Фамилия | #staticID;\n2. @Tag сотрудника | Имя Фамилия | staticID;\n3. Причина: пункт устава, доказательства;\n4. Тип наказания;\n5. Отработка;\n6. @Chief HAD @Deputy Chief HAD'],report:['Форма отчёта на повышение','1. @Tag себя | Имя Фамилия | #staticID;\n2. С какого на какой ранг;\n3. Ссылка на запись на экзамен;\n4. Доказательства: 4.1, 4.2;\n5. @HAD'],exam:['Форма записи на экзамен','1. @Tag себя | Имя Фамилия | #staticID;\n2. С какого на какой ранг повышаетесь;\n3. Во сколько удобно сдать экзамен;\n4. @HAD'],wave:['Форма заполнения отчёта об отправленных гос. волнах','1. Тег себя | Имя Фамилия | Статик;\n2. Время отправления гос. волн;\n3. Кто помогал проводить собеседование;\n4. Доказательства отправки гос. волн;\n5. @HAD']};
const NOTE={hire:'hire',brief:'brief',break:'break',leave:'leave',report:'report',exam:'exam',pun:'disc',table:'disc',chat:'intern',dep:'wave',wave:'wave',hall:'spot'};
const chn=k=>k.startsWith('dm')?['','']:CH[k],chl=k=>`<span class="lnk">#${chn(k)[0]} • ${chn(k)[1]}</span>`;
const me=()=>({...SELF,name:S.v=='demo'?(D.nick||'Новичок'):(S.nick||'Новичок')});
const nick=p=>p.role?`${p.role} | ${p.name}`:p.d=='CIV'?p.name:`${p.d} | ${p.name} | ${p.id}`;
const ava=(p,x='')=>`<span class="ava d-${p.d} ${x}">${pic(p)}</span>`;
const pill=t=>esc(t).replace(/@(IN|PM|DES|PSED|HAD), ([^,]+), (\d+)/g,(_,d,n,i)=>`<span class="tag">@${d} | ${n} | ${i}</span>`).replace(/@((?:HAD|PM|DES|PSED)(?! \|)|(?:Deputy )?Chief \w+|High Staff|everyone)/g,(m,r)=>`<span class="role ${/HAD/.test(r)?'dim':'c-'+r.split(' ').pop()}">@${r}</span>`).replace('ссылка на запись на экзамен','<button class="lnk" data-a="link">#🖌️ • запись-на-экзамен-in ›</button>').replace(/#([а-яё]+(?:-[а-яёa-z]+)+)/g,'<span class="lnk">#$1</span>');
const cur=i=>Q[i],dec=i=>S.ds.find(x=>x.i==i);
const chOf=(c,i)=>c.ch=='dm'?'dm'+i:c.ch;

/* ---------- одно сообщение ---------- */
function msg(p,t,body,o={}){if(/^\d\d:\d\d$/.test(t))t=TODAY+' '+t;return`<article class="msg ${o.hot?'hot':''} ${o.cls||''}" ${o.id?`id="${o.id}"`:''}><button class="avb" ${o.i!==undefined?`data-a="who:${o.i}" aria-label="Досье: ${esc(p.name)}"`:'disabled tabindex="-1"'}>${ava(p,o.look?'ring':'')}</button><div class="mb"><h3><span class="nm ${p.warn?'warned':'c-'+(p.role?'BOSS':p.d)}"${p.warn?' title="Висит выговор"':''}>${esc(nick(p))}</span>${o.badge||''}<time>${t}</time></h3>${body}</div></article>`}
const list=rows=>`<ol class="rows">${rows.map(([n,v])=>`<li><i>${n}.</i><span>${v.h||pill(v)}</span></li>`).join('')}</ol>`;
const IMG={'Удостоверение EMS':'card','Мытьё пола, 1 раз':'mop','Sandy Shores, 24 таблетки':'pill','Paleto Bay, 24 таблетки':'pill2','Paleto Bay, 18 таблеток':'pill2','Фракционный дефибриллятор':'defib','ПМП на вызовах, 40':'pmp','ПМП на вызовах, 34':'pmp'};
function shot(c,row){const k=IMG[row[1]],F=c.facts,cam=F[4][1]=='включена',img=k=='card'?`<div class="ph card"><div><b>EMS</b><img src="${Toon.bust(c.p)}" alt=""><i></i><i></i><i></i></div></div>`:`<div class="ph ${k}"><img src="${Toon.photo(k,c.p)}" alt=""></div>`;return`<figure class="shot">${img}<b class="${cam?'':'off'}">${cam?'REC':'без камеры'}</b><figcaption>${esc(row[0]+'. '+row[1])}<small>Снято ${F[2][1]}.2026 · ${esc(F[3][1])}</small></figcaption></figure>`}
// пункт 4 отчёта: ссылка на хранилище, по нажатию открывается фотоотчёт
const HOST={'Google Диск':'drive.google.com/file/','Яндекс Диск':'disk.yandex.ru/i/','fotora':'fotora.ru/uploaded/','Dropbox':'dropbox.com/s/'};
const proofUrl=(c,k)=>HOST[c.facts[3][1]]+(c.p.id*(k+7)).toString(36);
const proof=(c,k)=>`<h2>${proofUrl(c,k)}</h2><div class="shots">${shot(c,c.rows[k])}</div>`;
function bodyOf(c){if(c.k=='examcall')return list(c.req.rows);
 if(c.k=='doc'){if(c.t=='hire')return`<p>${esc(c.s)}</p>`;return list(c.rows.map(([n,v],k)=>[n,IMG[v]?{h:`<button class="lnk" data-a="shot:${k}">${proofUrl(c,k)} ›</button>`}:v]))+(c.edited?'<small class="ed">(изменено)</small>':'')}
 return`<p>${esc(c.s)}</p>`}
const hot=c=>c.k=='doc'||c.k=='examcall'||['form','table','patrol','air'].includes(c.k)||c.t=='intern';
// ответ в ветке: так, как пишет HAD
function reply(c,d){if(d=='k0')d='k';const T=`<span class="tag">@${esc(nick(c.p))}</span> `;
 if(c.k=='doc'||c.k=='examcall'&&d[0]=='n'){const w=c.k=='doc'?c:c.req;if(d=='k')return{break:'',report:T+'отчёт принят ✅ далее переходи в '+'<span class="lnk">#запрос-на-повышение</span>',leave:T+'согласовано, хорошего отдыха',examreq:T+'заявка принята, жду в голосовом',hire:T+'договор выдан. Уйдёшь до конца интернатуры: чёрный список или $15.000. Дальше устав, '+'<span class="lnk">#памятка-in</span>'+` и ник «IN | ${esc(c.p.name)} | ID»`}[w.t];if(d=='u'&&w.t=='hire')return T+'это восстановление. Подавай заявление на портале штата и приложи доказательства работы. Ранг определит Главный врач или заместители';if(d=='u')return T+'это OOC-отпуск, его решает старший состав. Пиши в <span class="lnk">#оос-отпуск</span>';
  if(d[0]=='v')return T+`внешность не по кодексу: ${LOOKS[d[1]].n.toLowerCase()}. Нужно ${LOOKS[d[1]].fix}, и возвращайся, договор подождёт`;
  const why=RL[w.t][Object.keys(RL[w.t])[+d.slice(1)]][0];return`<b>${{report:'Отчёт не принят',break:'Перерыв не согласован',leave:'Отпуск не согласован',examreq:'Заявка не принята',hire:'В приёме отказано'}[w.t]} ❌</b><br><i>Причина:</i> ${esc(why[0].toLowerCase()+why.slice(1))}. ${w.t=='hire'?'':'Исправь и подай заново. '}${T}`}
 if(c.k=='examcall')return d[5]=='1'?T+'экзамен сдан! Далее в <span class="lnk">#отчёт-на-повышение-in</span>':T+'❌ не готов. Повтори лекцию, приходи '+RETRY[+d[6]].toLowerCase();
 if(c.k=='pick')return esc(c.o[+d]);return''}
const mark=d=>d[0]=='v'?'🔄':d[0]=='n'||/^e....0/.test(d)?'❌':'✅';
function thread(c,d,t){const r=reply(c,d);if(!r)return'';return`<div class="thr"><b>${esc(nick(c.p))}</b><p>${ava(me(),'xs')}<span class="nm c-HAD">${esc(nick(me()))}</span> ${r}</p></div>`}
const bot=r=>`<div class="bot ${r.right?'':'bad'}"><b>${r.right?'Верно':'Мимо'}</b><p>${esc(r.msg)}</p><small>Разбор видишь только ты</small></div>`;
// что получилось: общее для игры и демки
function embed(t,rows,c=''){return`<div class="emb ${c}"><b>${esc(t)}</b><dl>${rows.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></div>`}
const views=(p,t)=>`<figure class="lk"><div><img src="${Toon.bust(p,'',undefined,'-150 -128 300 330')}" alt=""><img src="${Toon.wrist(p)}" alt=""></div><figcaption>${t}</figcaption></figure>`;
function result(c,d){let h='';
 if(c.t=='hire')h+=embed('Документы и база',[...c.rows,...c.facts])+`<div class="lks">${views(c.p,'На собеседовании')}${c.bad=='look'&&d=='v'+c.x.lk?views(fixed(c.p,c.x.lk),'Вернулся через 20 минут, договор выдан'.replace('Вернулся',c.p.f?'Вернулась':'Вернулся')):''}</div>`;
 if(c.k=='doc'||c.k=='examcall')h+=`<div class="re"><span class="rx mine">${mark(d)} 1</span></div>`;
 if(c.k=='examcall'&&d[0]=='e')h+=`<div class="exr">${c.qs.map((x,i)=>{const y=d[i+1]=='1';return`<div class="${y==x.ok?'':'bad'}"><b>${y?'+':'−'}</b><p>${esc(x.q)}<small>Ответ: «${esc(x.a)}»</small>${y==x.ok?'':`<small>В таблице: ${esc(x.r)}</small>`}</p></div>`}).join('')}</div>`;
 if(c.k=='patrol')h+=`<div class="polas in">${[...d].map(i=>{const x=c.f[+i],ok=ACTS[x.a][0];return`<div class="pola ${ok?'':'no'}">${figure(x)}<span>${esc(x.p.name)}</span></div>`}).join('')}</div>`;
 if(c.k=='form')h+=formHtml(c,d);
 if(c.k=='table')h+=tableHtml(c,[...d].map(Number),true);
 if(c.k=='air')h+=`<p class="did">${esc(judgeEv(c,d).did).replace('\n','<br>')}</p>`;
 return h+(['doc','examcall'].includes(c.k)?thread(c,d):'')}
function formHtml(c,d,open){const sel=c.fields.map((f,i)=>d?.[i]),rows=[];for(let n=1;n<8;n++){const f=c.fields.find(f=>f.n==n),fx=c.fix[n];if(!f&&!fx)continue;if(fx){rows.push(`<li><i>${n}.</i><span>${fx=='me'?`<span class="tag">@${esc(nick(me()))}</span> ${esc(me().name)} | ${SELF.id}`:fx=='mate'?`<span class="tag">@${esc(nick(MATE))}</span>`:pill(fx)}</span></li>`);continue}
  const lb=f.lb?`<small class="lb">${esc(f.lb)}</small>`:'',i=c.fields.indexOf(f),v=sel[i],o=v===undefined||v=='_'?null:f.o[+v],bad=o&&!open&&!o.ok,lab=n==7&&!f.lb?'Таблица':n+'.';rows.push(`<li class="${bad?'wrong':''}"><i>${lab}</i>${open?`${lb?'<span>'+lb:''}<button class="fld ${o?'':'nil'}" data-a="fld:${i}" aria-expanded="${U.fld==i}">${o?pill(o.t):f.l}</button>${lb?'</span>':''}`:`<span>${lb}${o?pill(o.t):''}</span>`}</li>`);
  if(open&&U.fld==i)rows.push(`<li class="opts">${f.o.map((x,k)=>`<button data-a="opt:${i}:${k}" aria-pressed="${v==k}">${pill(x.t)}</button>`).join('')}</li>`)}
 return`<ol class="rows form">${rows.join('')}</ol>`}
const dayN=d=>(d?`День ${d}: `:'')+DAYS[d].t;
const U={fld:-1,why:-1,sel:{},scene:null,last:0,seen:{}};
function tableHtml(c,sel,done){const H=c.hist?[c.hist]:[];const L=['Выдал','Нарушил','Дней','Выдан','Окончание','Статус','Примечание'],row=(r,i)=>{const v=sel?.[i];let n=0;return`<tr class="${done&&v!=r.st?'wrong':''}"><td>${esc(r.by)}</td><td><span class="${done?(v==1?'warned':''):r.st===undefined?'warned':''}">${esc(r.p.name)} | ${r.p.id}</span></td><td class="num d${r.days}">${r.days}</td><td class="num">${dd(r.a)}</td><td class="num">${dd(r.b)}</td><td class="st s${v??''}">${r.st===undefined?'в отработке':done?STAT[v]:`<select data-st="${i}" aria-label="Статус: ${esc(r.p.name)}"><option value="">Поставь статус</option>${STAT.map((s,k)=>`<option value="${k}" ${v===k?'selected':''}>${s}</option>`).join('')}</select>`}</td><td>${esc(r.note)}</td></tr>`.replace(/<td/g,()=>`<td data-l="${L[n++]}"`)};
 return`<div class="tw" tabindex="0" role="region" aria-label="Таблица выговоров"><table><thead><tr><th>Выдал</th><th>Нарушил</th><th>Дней</th><th>Выдан</th><th>Окончание</th><th>Статус выговора</th><th>Примечание</th></tr></thead><tbody>${H.map(r=>row(r)).join('')}${c.rows.map(row).join('')}</tbody></table></div>`}

/* ---------- смена ---------- */
let Q=[];
const started=()=>S.v=='game';
function begin(){const t0=S.day<LAST?1000:955;S={...S,v:'game',seed:Math.floor(Math.random()*2**31),ds:[],posted:[],txt:[],ch:'had',nav:0,clock:t0,unread:{},nag:{},at:{},took:{},eye:{}};Object.assign(U,{sel:{},why:-1,fld:-1,airEl:null,scene:null,fresh:-1});Q=buildShift(S.seed,S.day);U.last=0;U.seen={};U.first=Date.now();
 const dd1=DAYS[S.day];S.txt.push({ch:'had',b:1,t:t0,s:`${S.nick||'Новичок'}, ${dd1.hi}`});if(dd1.les.length)S.txt.push({ch:'had',b:1,t:t0,s:'Забыл что-то с урока? Открой ещё раз.',les:1});S.txt.push({ch:'had',b:1,t:t0,s:S.day<LAST?'Заявки приходят по одной. Сначала ставишь 👀, чтобы все видели, что заявка у тебя. Проверил, поставил ✅ или ❌, глаза убираются сами. Дальше прочитал разбор, нажал «Следующая». Правила лежат в памятке.':'👀 перед проверкой не забывай, памятка на месте. И не верь на слово никому, даже мне.'});Q.forEach((c,i)=>{if(c.t!='break')return;c.x.prev.forEach((q,n)=>S.txt.push({ch:'break',q:i,n,t:q[0]-15,h:1}));if(c.x.br&&!S.txt.some(x=>x.bd==c.p.d))S.txt.push({ch:'break',b:1,bd:c.p.d,h:1,t:Math.min(c.x.br[0]-20,c.at-1),s:briefTxt(c)})});
 sfx('join');draw()}
const briefTxt=c=>`Брифинг ${c.p.d} сегодня ${FROM_START?`в ${hm(c.x.br[0])}`:`с ${hm(c.x.br[0])} до ${hm(c.x.br[1])}`}.`;
// прошлая заявка на перерыв, которую согласовала Nora
const past=(c,n)=>{const q=c.x.prev[n];return msg(c.p,hm(q[0]-15),list([['1',row1(c.p)],['2',`${hm(q[0])} – ${hm(q[1])}`],['3',trio(own(c.p.d)).join(' ')]])+`<div class="re"><span class="rx">✅ 1</span></div>`)};
const find=c=>`<h2>${esc(c.p.name)}: перерывы за сегодня</h2>${c.x.prev.length?c.x.prev.map((_,n)=>past(c,n)).join(''):'<p>Сегодня ещё не уходил.</p>'}<p class="fct">${c.x.br?esc(briefTxt(c)):'Брифингов у отдела сегодня нет.'}</p>`;
const EVN={break:'#перерыв',leave:'#ic-отпуск',dm:'Личные сообщения'};
const evBtns=i=>`<div class="tools">${Object.keys(EVN).map(k=>`<button data-a="ev:${i}:${k}">${icon({break:'clock',leave:'cal',dm:'send'}[k])} ${EVN[k]}</button>`).join('')}</div>`;
const evList=(c,k)=>c.ev[k].map(e=>msg(e.p,e.t?hm(e.t):'21.12.2026 18:40',e.rows?list(e.rows)+'<div class="re"><span class="rx">✅ 1</span></div>':`<p>${esc(e.s)}</p>`)).join('')||'<p>По этим троим ничего нет.</p>';
const open=()=>S.posted.filter(i=>!dec(i));
function post(){const i=S.posted.length;if(i>=Q.length)return;const c=Q[i],k=chOf(c,i);S.posted.push(i);S.clock=c.at;S.at[i]=Date.now();U.last=Date.now();
 if(c.k=='air')c.talk.forEach(x=>S.txt.push({ch:'dep',org:x.org,t:c.at,s:`занимаем гос. волну на ${hm(x.t)}, просьба не перебивать`}));
 if(S.day<LAST){S.ch=k;S.nav=0;U.why=-1;U.fld=-1;sfx('msg');return draw()}
 ping(k,c.p,c.k=='doc'||c.k=='examcall'?`${c.k=='doc'?c.h:'Запись на экзамен'}`:c.s);if(!U.scene)draw(1)}
function ping(k,p,t){sfx('msg');if(S.ch==k&&!S.nav&&!U.scene)return;S.unread[k]=(S.unread[k]||0)+1;toast(`${ava(p)}<span><b class="c-${p.role?'BOSS':p.d}">${esc(nick(p))}</b> ${k.startsWith('dm')?'в личку':esc(chn(k)[0]+' '+chn(k)[1])}<br>${esc(t)}</span>`,'note','ch:'+k)}
function tick(){if(!started()||document.hidden)return;const now=Date.now(),o=open();
 if(U.scene||S.day<LAST)return;
 // полная смена: заявки идут сами, но не чаще раза в полминуты и не больше двух сразу
 const gap=now-(U.last||U.first||0);if(S.posted.length&&S.posted.length<Q.length&&(o.length==0?gap>14000:o.length<2&&gap>50000))return post();
 for(const i of o)if(!S.nag[i]&&now-S.at[i]>150000&&!['form','table','air','patrol'].includes(Q[i].k)){S.nag[i]=1;ping(chOf(Q[i],i),Q[i].p,TEMPER[Q[i].p.m].late);draw(1)}}
setInterval(tick,400);
function decide(i,d){if(dec(i))return;const c=Q[i],r=judgeEv(c,d),s=Math.round((Date.now()-(S.at[i]||Date.now()))/1000);S.ds.push({i,d,s});U.last=Date.now();U.why=-1;U.fld=-1;U.scene=null;U.fresh=i;sfx(r.right?'good':'bad');
 if(!r.right&&S.day>=LAST){const k=c.k=='doc'?(c.bad&&d=='k'?c.t+':'+c.bad:!c.bad?'other':''):{pick:c.t,examcall:'exam',patrol:'spot',air:'wave'}[c.k],m=CONS[k];if(m)setTimeout(()=>{if(!started())return;S.txt.push({ch:'had',b:1,t:S.clock,s:m[0]});ping('had',BOSS,m[0]);if(!U.scene)draw(1)},7000)}
 draw(1)}
const right=()=>S.ds.filter(x=>judgeEv(Q[x.i],x.d).right).length;
function finish(){S.v='end';S.code=encodeShift(S.seed,S.nick||'',S.ds,S.day);S.rt=right()/Q.length;if(S.day)S.best={...S.best,[S.day]:Math.max(S.best[S.day]||0,Math.round(S.rt*100))};S.new=S.rt>=PASS&&S.day<LAST&&S.max<=S.day;if(S.rt>=PASS)S.max=Math.max(S.max,Math.min(LAST,S.day+1));sfx('join');draw()}

/* ---------- экран смены ---------- */
function navHtml(){const li=(k,ic,n,on)=>k!='had'&&k!='memo'&&dayOf(k)>(S.day||LAST)?`<li><button class="lock" disabled><i>🔒</i><span>${n}</span><small>день ${dayOf(k)}</small></button></li>`:`<li><button data-a="ch:${k}" class="${on?'on':''} ${S.unread[k]?'un':''}" ${on?'aria-current="true"':''}><i>#</i><span>${ic} • ${n}</span>${S.unread[k]?`<em>${S.unread[k]}</em>`:''}</button></li>`;
 const dms=S.posted.filter(i=>Q[i].ch=='dm').reverse();
 return`<nav class="nav" aria-label="Каналы"><div class="srv"><b>EMS | Учебный сервер</b><small>${dayN(S.day)}, ${TODAY}, <span class="clk">${hm(S.clock)}</span></small></div><div class="navs">${dms.length?`<h2>ЛИЧНЫЕ СООБЩЕНИЯ</h2><ul>${dms.map(i=>`<li><button data-a="ch:dm${i}" class="dm ${S.ch=='dm'+i?'on':''} ${S.unread['dm'+i]?'un':''}">${ava(Q[i].p,'sm')}<span>${esc(Q[i].p.name)}</span>${S.unread['dm'+i]?`<em>${S.unread['dm'+i]}</em>`:''}</button></li>`).join('')}</ul>`:''}${CATS.map(([t,a])=>`<h2>${t}</h2><ul>${a.map(k=>li(k,...CH[k],S.ch==k)).join('')}</ul>`).join('')}</div><div class="self">${ava(me(),'on')}<span><b>${esc(me().name)}</b><small>${S.ds.length} из ${Q.length} дел</small></span><button data-a="mute" aria-label="${S.mute?'Включить звук':'Выключить звук'}">${S.mute?'🔇':'🔔'}</button><button data-a="quit" aria-label="Закончить смену">⏻</button></div></nav>`}
function evMsg(i){const c=Q[i],x=dec(i),k=c.k,t=hm(c.at);let h=(S.day||!UPD.tips[i]?'':`<p class="newt"><b>Новое.</b> ${UPD.tips[i]}</p>`)+bodyOf(c);
 if(x){const r=judgeEv(c,x.d);h+=k=='pick'?'':result(c,x.d);h+=k=='pick'?'':bot(r);let m=msg(c.p,t,h,{hot:hot(c),cls:U.fresh==i?'fresh':'',id:k=='pick'?'':'m'+i,i:['doc','examcall'].includes(k)?i:undefined});if(k=='pick')m+=msg(me(),hm(c.at+1),`<p>${esc(c.o[+x.d])}</p>${bot(r)}`,{id:'m'+i,cls:U.fresh==i?'fresh':''});return m}
 if(k=='doc'||k=='examcall'){const w=k=='doc'?c:c.req;if(w.t!='hire')h+=`<div class="tools"><button data-a="who:${i}">${icon('eye')} Досье</button>${w.t=='break'?`<button data-a="find:${i}">${icon('list')} Заявки за сегодня</button>`:''}</div>`;
  if(!S.eye?.[i])h+=`<div class="re"><button class="rx eyes1" data-a="eye:${i}" aria-label="Взять в проверку">👀</button><small class="ed">Поставь глаза: заявка у тебя на проверке</small></div>`;
  else if(w.t=='hire')h+=`<div class="re"><span class="rx mine">👀 1</span></div><button class="join" data-a="voice:${i}">🔊 Зайти в «Собеседование»<small>${esc(c.p.name)} уже там</small></button>`;
  else if(S.took?.[i])h+=`<div class="re"><span class="rx mine">✅ 1</span></div><button class="join" data-a="voice:${i}">🔊 Зайти в «Экзаменационную»<small>${esc(c.p.name)} уже там</small></button>`;
  else h+=`<div class="re"><span class="rx mine">👀 1</span><button class="rx" data-a="ok:${i}" aria-label="Принять">✅</button><button class="rx ${U.why==i?'on':''}" data-a="no:${i}" aria-label="Отказать">❌</button>${w.up?`<button class="rx txt" data-a="up:${i}">↗ В #оос-отпуск</button>`:''}</div>`;
  if(S.nag[i])h+=`<p class="nagt">${ava(c.p,'xs')}${esc(TEMPER[c.p.m].late)}</p>`}
 if(k=='pick'&&S.nag[i])h+=`<p>${esc(TEMPER[c.p.m].late)}</p>`;
 if(c.t=='absent')h+=evBtns(i);
 if(k=='form'){if(U.fld<0)U.fld=c.fields.findIndex((f,j)=>U.sel[i]?.[j]===undefined);h+=formHtml(c,U.sel[i]||'',1)+`<button class="send" data-a="form:${i}" ${full(c,U.sel[i])?'':'disabled'}>Отправить в канал</button>`}
 if(k=='table')h+=tableHtml(c,U.sel[i])+`<button class="send" data-a="tab:${i}" ${full(c,U.sel[i])?'':'disabled'}>Сохранить статусы</button>`;
 if(k=='patrol')h+=`<button class="join" data-a="hall:${i}">🎥 Взять боди-камеру<small>Нарушителей: 3</small></button>`;
 if(k=='air')h+=`<div class="airbox" data-air="${i}"></div>`;
 return msg(c.p,t,h,{hot:hot(c),id:'m'+i,i:['doc','examcall'].includes(k)?i:undefined,look:['doc','examcall'].includes(k)&&!U.seen[i]})}
const full=(c,s)=>c.k=='table'?s&&s.filter(x=>x>=0).length==3:s&&c.fields.every((f,i)=>s[i]>=0);
// кнопка, которая двигает смену: пока на ней не нажали, новых заявок в учебные дни нет
function nextBtn(){const o=open();if(o.length){const k=chOf(Q[o[0]],o[0]);return S.ch==k?'':`<button class="send nx" data-a="ch:${k}">Вернуться к заявке</button>`}
 const n=S.posted.length,m=DAYS[S.day].mid;if(n<Q.length&&m&&!S.learn[m]&&MID[m](Q[n]))return`<button class="send nx" data-a="les:${m}">Короткий урок: ${LESSONS[m].n}</button>${S.all?'<button class="ghost" data-a="next">Без урока</button>':''}`;return n<Q.length?`<button class="send nx" data-a="next">${n?'Следующая заявка':'Начать'}<small>${n+1} из ${Q.length}</small></button>`:'<button class="send nx" data-a="fin">Закончить смену</button>'}
function feed(k){const it=[];S.txt.forEach((x,n)=>x.ch==k&&(!x.h||x.t<=S.clock)&&it.push([x.t,n,x.q!==undefined?past(Q[x.q],x.n):msg(x.b?BOSS:x.me?me():{...MATE,name:x.org,d:'CIV',id:0},hm(x.t),`<p>${esc(x.s)}</p>`+(x.les?`<div class="lsb">${DAYS[S.day].les.map(k=>`<button class="a2" data-a="les:${k}">${icon('book')} ${LESSONS[k].n}</button>`).join('')}</div>`:''))]));S.posted.forEach((i,n)=>chOf(Q[i],i)==k&&it.push([Q[i].at+.5,n,evMsg(i)]));return it.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]).join('')}
function draw(keep){save();if(S.v!='game'){Scenes.stop();U.scene=null}
 document.body.className='v-'+S.v;if(S.v=='home')return home();if(S.v=='brief')return brief();if(S.v=='lesson')return lesson();if(S.v=='school')return school();if(S.v=='news')return news();if(S.v=='looks')return looks();if(S.v=='end')return end();if(S.v=='demo')return demo(keep);
 const k=S.ch,dm=k.startsWith('dm'),i=dm?+k.slice(2):-1;if(!S.nav)delete S.unread[k];const un=Object.values(S.unread).reduce((a,b)=>a+b,0),old=$('.feed'),bot0=!old||old.scrollHeight-old.scrollTop-old.clientHeight<120,top=old?.scrollTop,same=U.drawn==k;U.drawn=k;
 let body='';if(k=='memo')body=`<div class="memo"><button class="a2" data-a="school">${icon('book')} Уроки</button><button class="a2" data-a="cat">${icon('eye')} Каталог внешности</button>${['exam','report','intern','hire','back','wave','who','break','brief','leave','spot','disc'].map(n=>[n]).filter(([n])=>({exam:1,report:1,intern:1,hire:2,back:2,wave:3,who:3,break:4,brief:5,leave:6,spot:7,disc:7})[n]<=(S.day||LAST)).map(([n])=>`<details><summary>${NOTES[n][0]}</summary><ul>${NOTES[n][1].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`).join('')}</div>`;
 else{if(FORM[k])body+=`<div class="pin">${ava(BOSS,'xs')}<div><b>📌 ${FORM[k][0]}</b><pre>${esc(FORM[k][1])}</pre></div></div>`;
  if(k=='table'&&!S.posted.some(i=>Q[i].k=='table')){const t=Q.find(c=>c.k=='table');if(t)body+=tableHtml({rows:t.rows.map(r=>({...r,st:undefined,note:''})).slice(0,1),hist:t.hist})}
  body+=feed(k);if(!feed(k)&&k!='table'&&k!='memo')body+=`<div class="empty">${{brief:'Брифингов пока не объявляли.',hire:'Кандидатов пока нет.',hall:'Обхода пока нет. Chief позовёт.',dep:'В эфире тихо.',wave:'Отчётов ещё нет.',pun:'Сегодня пока никого не наказали.'}[k]||'Здесь пока тихо.'}</div>`}
 // строка ввода
 let foot='';const oi=open().find(n=>chOf(Q[n],n)==k),oc=oi!==undefined&&Q[oi];
 if(oc?.k=='pick')foot=`<div class="ans"><p>Твой ответ</p>${oc.o.map((o,n)=>`<button data-a="ans:${oi}:${n}">${esc(o)}</button>`).join('')}</div>`;
 else if(U.why>=0&&chOf(Q[U.why],U.why)==k&&!dec(U.why)){const c=Q[U.why],w=c.k=='doc'?c:c.req;foot=`<div class="ans"><p>Не принято. Причина:<button class="x" data-a="cancel" aria-label="Передумал">✕</button></p><div class="chips">${Object.entries(RL[w.t]).map(([,v],n)=>`<button data-a="why:${U.why}:${n}">${esc(v[0])}</button>`).join('')}</div></div>`}
 else{const nb=nextBtn();foot=nb?`<div class="ans">${nb}</div>`:`<div class="inp"><span>${oc?'Отвечай под сообщением':'Ждём сообщений…'}</span></div>`}
 const T=dm?Q[i].p:null;
 app.innerHTML=`<div class="chat ${S.nav?'navon':''}">${navHtml()}<main class="main"><header><button class="back" data-a="nav" aria-label="К каналам">←${un?`<em>${un}</em>`:''}</button>${dm?`${ava(T,'sm')}<h1>${esc(T.name)}</h1>`:`<h1><i>#</i> ${CH[k][0]} • ${CH[k][1]}</h1>`}<span class="clk"><small>${TODAY}</small>${hm(S.clock)}</span>${NOTE[k]?`<button class="hlp" data-a="note:${NOTE[k]}" aria-label="Памятка">?</button>`:''}</header><div class="feed" role="log">${k=='memo'?'':'<p class="dday"><span>22 декабря 2026 г.</span></p>'}${body}</div>${foot}</main></div>`;
 U.fresh=-1;const f=$('.feed');if(same&&keep&&!bot0)f.scrollTop=top;else f.scrollTop=f.scrollHeight;
 const ab=$('.airbox');if(ab){const n=+ab.dataset.air;U.scene='air';if(U.airEl){ab.replaceWith(U.airEl)}else{U.airEl=ab;Scenes.air(ab,Q[n],API,d=>{U.airEl=null;decide(n,d)})}f.scrollTop=f.scrollHeight}else if(U.scene=='air')U.scene=null}
const API={esc,nick,ava,me,embed,dl:f=>`<dl>${f.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`,dlg:h=>dlg(h),toast,type,sfx,muted:()=>!!S.mute,mute(){S.mute=!S.mute;save();return S.mute},dep(t,ok){S.txt.push({ch:'dep',me:1,t:S.clock+1,s:t});if(!ok)sfx('bad');draw(1)}};
function voice(i,kind){U.scene=kind;const c=Q[i];sfx('join');app.innerHTML=`<div class="scene-v ${kind}"><header><b>${{exam:'🔊 Экзаменационная',hire:'🔊 Собеседование',patrol:'🎥 обход-холла'}[kind]}</b>${kind=='patrol'?'<button data-a="leave">Выйти</button>':'<span>2 участника</span>'}</header><div class="stage"></div></div>`;Scenes[kind]($('.stage'),c,API,d=>{S.ch=chOf(c,i);S.nav=0;decide(i,d)})}

/* ---------- досье и подсказки ---------- */
function dlg(h){const d=$('#dlg');d.innerHTML=h+'<button class="send" data-a="close">Понятно</button>';if(!d.open)d.showModal()}
function facts(c){const w=c.k=='examcall'?c.req:c;if(w.t=='report')return[['Ранг',w.p.r],w.facts[1],w.facts[5]];if(w.t=='break')return w.facts.slice(1);return w.facts}
function dossier(c){const p=c.p;return`<div class="pf"><div class="ban d-${p.d}"></div>${ava(p,'xl')}<h2 class="${p.warn?'warned':''}">${esc(nick(p))}</h2><p class="bio">«${esc(gx(TEMPER[p.m].push[0],p))}»</p><dl>${[['Сегодня',TODAY],...facts(c)].map(f=>`<dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd>`).join('')}</dl></div>`}
const examLink=c=>`<h2>#🖌️ • запись-на-экзамен-in</h2><div class="quote"><small class="ed">${/сдан (\d\d\.\d\d)/.test(c.facts[0][1])?RegExp.$1+'.2026':dd(+c.facts[1][1].slice(0,2)+1)+'.2026'}</small>${list([['1',`@IN, ${c.p.name}, ${c.p.id} ${c.p.name} | ${c.p.id}`],['2',c.x.ex||c.x.st],['3','сейчас'],['4','@HAD']])}<div class="re"><span class="rx">${/не сдан/.test(c.facts[0][1])?'❌':'✅'} 1</span></div><p><b>${esc(c.facts[0][0])}: ${esc(c.facts[0][1])}</b></p></div>`;

/* ---------- титул и итоги ---------- */
const nm=()=>S.nick?.trim()||'Новичок';
/* всё вне смены живёт на том же сервере: смены, уроки, обновления и итоги это каналы */
const pct=d=>S.best[d]===undefined?'':`<small class="${S.best[d]>=PASS*100?'g':''}">${S.best[d]}%</small>`;
function gnav(on){const L=Object.keys(LESSONS).filter(k=>S.learn[k]).length,li=(a,k,ic,n,x='',lk)=>`<li><button data-a="${a}" class="${on==k?'on':''} ${lk?'lock':''}" ${lk?'disabled':''} ${on==k?'aria-current="true"':''}><i>${lk?'🔒':'#'}</i><span>${ic} • ${n}</span>${x}</button></li>`,slug=t=>t.toLowerCase().replace(/[ .]+/g,'-').replace(/-+/g,'-');
 return`<nav class="nav" aria-label="Каналы"><div class="gban"><img src="herow.webp" alt=""><div><b>Смена HAD</b><small>Учебный сервер EMS</small></div></div><div class="navs">
 <h2>ИНФОРМАЦИЯ</h2><ul>${li('upd','news','📢','обновления',S.upd!=UPD.v?'<em>новое</em>':'')}${li('school','school','📚','уроки',`<small>${L} из ${Object.keys(LESSONS).length}</small>`)}${li('looks','looks','🪞','каталог-внешности')}</ul>
 <h2>СМЕНЫ</h2><ul class="path">${DAYS.slice(1).map((x,i)=>{const n=i+1,lk=n>S.max;return li('day:'+n,'day'+n,DE[n],`день-${n}-${slug(x.t)}`,lk?'':pct(n),lk)}).join('')}</ul>${S.max<LAST?'<button class="ghost" data-a="all">Я не новичок, открыть все дни</button>':''}
 <h2>ПРОВЕРКА</h2><ul>${li('check','check','🎞️','демка-по-коду')}</ul></div>
 <div class="go1"><button class="big" data-a="brief">${icon('play')} День ${S.day||1}: ${DAYS[S.day||1].t.toLowerCase()}</button></div>
 <div class="self"><button class="fc" data-a="face" aria-label="Сменить внешность">${ava(SELF,'on')}<i>↻</i></button><span><label for="nick" class="vh">Имя Фамилия</label><input id="nick" maxlength="24" autocomplete="off" placeholder="Имя Фамилия" value="${esc(S.nick||'')}"><small>${RANKS(Object.keys(S.best).filter(k=>S.best[k]>=PASS*100).length)}</small></span></div></nav>`}
const DE=['','🎓','🪪','📻','⏰','📣','📅','🎥','⭐'];
const shell=(on,ttl,body,foot='',c='',back='home')=>{app.innerHTML=`<div class="chat menu ${c} ${S.v=='home'?'navon':''}">${gnav(on)}<main class="main"><header><button class="back" data-a="${back}" aria-label="Назад">←</button><h1>${ttl}</h1></header><div class="feed">${body}</div>${foot}</main></div>`};
const post1=(p,h,o={})=>msg(p,o.t||'16:00',h,o),eb=(h,c='')=>`<div class="emb ${c}">${h}</div>`;
function dayMain(){const d=S.day||1,D1=DAYS[d],need=first(D1).filter(k=>!S.learn[k]),b=S.best[d];
 return post1(BOSS,`<p><span class="tag">@${esc(nick(me()))}</span> ${esc(D1.hi)}</p>`+eb(`<b>День ${d} из ${LAST}: ${D1.t}</b><ul class="plan">${D1.les.map(k=>`<li>🧵 Урок${k==D1.mid?' по ходу смены':''}: ${LESSONS[k].n}${S.learn[k]?' ✅':''}</li>`).join('')}<li>📅 Дата смены: ${TODAY}</li><li>📋 Дел на смене: ${SIZE[d]}</li><li>🎯 Чтобы сдать, нужно 80%</li>${b===undefined?'':`<li>🏅 Лучший результат: ${b}%</li>`}</ul>`)+
 `<div class="mbt">${need.length?`<button class="big" data-a="les:${need[0]}">Пройти урок</button>${S.max>d||S.all?'<button data-a="begin">Без урока, сразу на смену</button>':''}`:`<button class="big" data-a="begin">Заступить на смену</button>${D1.les.length?`<button data-a="les:${D1.les[0]}">Повторить урок</button>`:''}`}</div>`)}
const dayTtl=()=>`<i>#</i> ${DE[S.day||1]} • ${DAYS[S.day||1].t}`;
function home(){S.day=Math.min(S.day||S.day0||1,S.max);shell('day'+S.day,dayTtl(),dayMain())}
function brief(){shell('day'+S.day,dayTtl(),dayMain())}
function news(){shell('news','<i>#</i> 📢 • обновления',post1(BOSS,`<p>Что нового в игре.</p>${eb(`<b>Обновления, ${UPD.d}</b><ul class="updl">${UPD.l.map(([i,a,t])=>`<li>${icon(i)}<div><b>${a}</b><span>${t}</span></div></li>`).join('')}</ul>`)}<div class="mbt"><button class="big" data-a="tryupd">Попробовать обновления</button></div><p class="ed">${SIZE[0]} коротких дел. Уроки проходить не нужно, прогресс останется как есть.</p>`))}
function looks(){shell('looks','<i>#</i> 🪞 • каталог-внешности',`<div class="looks">${catalog(SELF.f)}</div>`,'','lookv')}
function school(){const g=S.from=='game';shell('school','<i>#</i> 📚 • уроки',post1(BOSS,'<p>Каждый урок в своей ветке: правила, примеры и пробные дела. Возвращайся, когда захочешь.</p>')+`<ul class="thl">${Object.entries(LESSONS).map(([k,l])=>{const n=lesDay(k),lk=n>S.max,P=l.by=='BOSS'?BOSS:MATE;return`<li><button data-a="les:${k}" ${lk?'disabled':''}>${ava(P)}<span><b>${l.n}</b><small>${lk?`🔒 Откроется в день ${n}`:S.learn[k]?'✅ Пройден, можно повторить':`${esc(P.name)}: ${l.quiz.length} пробных дела`}</small></span></button></li>`}).join('')}</ul>`,'','',g?'togame':'home')}
/* ---------- урок: ветка, где каждый шаг это новое сообщение ---------- */
function lesson(){const k=S.ls.k,l=LESSONS[k],n=S.ls.n,Z=l.quiz,T=4+Z.length,P=l.by=='BOSS'?BOSS:MATE,a=S.ls.a;let h='',foot='',nx='Дальше';
 const ex=(e,y)=>`<p class="fct">${esc(e.f)}</p>${eb(list(e.r.map((v,i)=>[i+1,v])),'gray')}<p class="vd ${y?'y':'n'}"><b>${y?'✅ Верно':'❌ Неверно'}</b>${esc(e.w)}</p>`,add=(h1,i,p=P)=>h+=post1(p,h1,{t:hm(960+i),id:i==n&&p==P?'step':''});
 for(let i=0;i<=n;i++){
  if(i==0)add(`<p>${esc(l.why)}</p>`+eb(`<b>${l.n}. За пару минут разберёшь:</b><ul class="plan">${l.rules.map(([,a])=>`<li>• ${esc(a)}</li>`).join('')}</ul>`),i);
  else if(i==1)add(`<p>Вот на что смотришь каждый раз.</p>`+eb(`<b>Правила</b><ul class="rules">${l.rules.map(([i,a,b,p])=>`<li>${icon(i)}<div><b>${esc(a)}</b><span>${esc(b)}</span></div>${p?`<small>${/^ст/.test(p)?p:'п. '+p}</small>`:''}</li>`).join('')}</ul>`),i);
  else if(i==2)add('<p>Так выглядит, когда всё как надо.</p>'+ex(l.good,1),i);
  else if(i==3)add('<p>А вот тут попадаются чаще всего.</p>'+ex(l.bad,0),i);
  else if(i<T){const x=Z[i-4],v=i<n?x.a:a;add(`<p><b>Пробное дело ${i-3} из ${Z.length}.</b> ${esc(x.s)}</p>`+(i==n&&S.ls.h&&v===undefined?`<p class="vd h"><b>Подсказка</b>${esc(x.h)}</p>`:''),i);
   if(v!==undefined){h+=post1(me(),`<p>${esc(x.o[v])}</p>`,{t:hm(960+i)});h+=post1(P,`<p class="vd ${v===x.a?'y':'n'}"><b>${v===x.a?'✅ Верно':'❌ Не-а'}</b>${esc(v===x.a?x.w:x.h)}</p>`,{t:hm(960+i)})}}
  else{const D1=DAYS[S.day],more=S.ls.back=='brief'&&first(D1).find(x=>!S.learn[x]);add(`<p>Готово, урок пройден ✅ Ветка останется в <span class="lnk">#уроки</span>, если что забудешь.</p>`,i);nx=S.ls.back=='brief'?(more?'Следующий урок: '+LESSONS[more].n:'К смене'):S.ls.back=='game'?'Вернуться на смену':'К урокам'}}
 const x=n>3&&n<T&&Z[n-4],can=!x||a===x.a;
 foot=`<div class="ans les">${can?`<div class="nav2"><button class="big" data-a="lsn:1">${nx}</button></div>`:`<p>${a===undefined?'Твой ответ':'Попробуй ещё раз'}${a===undefined&&!S.ls.h?'<button class="x" data-a="hint">Подсказка</button>':''}</p>${x.o.map((o,i)=>`<button data-a="try:${i}" class="${a===i?'n':''}">${esc(o)}</button>`).join('')}`}</div>`;
 shell('school',`<i>🧵</i> ${l.n}`,h,foot,'thread','lesx');$('.main header').insertAdjacentHTML('beforeend',`<span class="clk">${Math.min(n+1,T)} из ${T}</span>`);
 const f=$('.feed'),e=$('#step');if(a!==undefined)f.scrollTop=f.scrollHeight;else if(n&&e)f.scrollTop=e.offsetTop-f.offsetTop-8}
const goLes=(k,back)=>{S.ls={k,n:0,back};S.v='lesson';sfx('tap');draw();scrollTo(0,0)};
function lsStep(v){const L=S.ls,T=4+LESSONS[L.k].quiz.length;if(L.n>=T){const m=L.back=='brief'&&first(DAYS[S.day]).find(x=>!S.learn[x]);if(m)return goLes(m,'brief');S.v=L.back;return draw()}L.n+=v;L.a=undefined;L.h=0;if(L.n==T){S.learn[L.k]=1;sfx('good')}else sfx('msg');draw()}
// конец смены
function end(){const R=S.ds.map(x=>({...x,c:Q[x.i],r:judgeEv(Q[x.i],x.d)})),ok=R.filter(x=>x.r.right).length,rt=ok/Q.length,pass=rt>=PASS,nd=S.day&&S.day<LAST&&pass,pc=Math.round(rt*100);
 const word=pass?(rt==1?'чисто. Я даже перепроверил, думал, ошибка.':`нормально отработал${SELF.f?'а':''}. Глянь, где мимо, и иди отдыхать.`):rt>.5?'почти. Разбери ошибки и повтори этот день, никуда он не денется.':'мда. Давай ещё раз урок, а потом снова на смену. Без обид.',t=hm(S.clock+10);
 shell('day'+(S.day||0),`<i>#</i> ${S.day?DE[S.day]:'📢'} • итоги смены`,post1(BOSS,`<p><span class="tag">@${esc(nick(me()))}</span> ${word}</p>`+eb(`<div class="res"><small>${dayN(S.day)}</small><b>${pass?'Смена сдана':'Смена не сдана'}: ${ok} из ${Q.length}</b><div class="barp"><i style="width:${pc}%"></i></div><span>${pc}%, для сдачи нужно 80%</span></div>`,pass?'green':'red')+(S.new?`<p>🔓 Открылся день ${S.day+1}: <b>${DAYS[S.day+1].t}</b></p>`:'')+`<div class="mbt"><button class="big" data-a="${nd?'nextday':'again'}">${nd?`Дальше, день ${S.day+1}`:pass?'Ещё одна смена':'Повторить день'}</button>${nd?'<button data-a="again">Повторить день</button>':''}<button data-a="own">Моя демка</button></div>`,{t})
 +post1(MATE,`<p>Вот как прошло. Нажми на дело, чтобы открыть разбор.</p><ul class="run">${Q.map((c,i)=>{const x=R.find(x=>x.i==i),y=x?.r.right;return`<li class="${y?'y':'n'}"><details ${y?'':'open'}><summary><i>${y?'✅':'❌'}</i><span>${esc(c.h)}${c.p.role?'':`<small>${esc(c.p.name)}</small>`}</span></summary><p>${esc(x?x.r.msg:'Без ответа.')}</p></details></li>`}).join('')}</ul>`,{t})
 +post1(MATE,`<div class="tick"><p>А это код твоей смены. Кинь его проверяющему: он откроет её по шагам и поставит оценку.</p><p class="code">${esc(S.code)}</p><div class="mbt"><button data-a="copy">Скопировать код</button></div></div>`,{t}));$('.feed').scrollTop=0}
function copy(b,t){const f=ok=>b.textContent=ok?'Скопировано':'Браузер не дал скопировать';return navigator.clipboard?navigator.clipboard.writeText(t).then(()=>f(1),()=>f(0)):f(0)}

/* ---------- демка ---------- */
let D=null,play=0;const V={yes:'Допущен',no:'Повторить смену'};
const load=code=>{D=decodeShift(code);Q=D.q};
const okd=(x,n)=>x.r.right!=!!S.dm.flip[n];
function grade(){const k=S.dm,L=D.ds;return[`Проверка смены HAD, ${dayN(D.day)}${D.nick?'. '+D.nick:''}`,`Зачтено ${L.filter(okd).length} из ${D.q.length}${k.v?'. '+V[k.v]:''}`,...L.map((x,n)=>{const c=k.note[n]?.trim();return c||!okd(x,n)||k.flip[n]?`${n+1}. ${D.q[x.i].h}: ${okd(x,n)?'зачтено':'не зачтено'}. ${c||(okd(x,n)?'':x.r.msg)}`.trim():''}).filter(Boolean),k.sum?.trim()&&'Итог: '+k.sum.trim()].filter(Boolean).join('\n')}
function demo(keep){if(!S.dm)return shell('check','<i>#</i> 🎞️ • демка-по-коду',post1(MATE,`<p>Вставь сообщение новичка целиком. Открою его смену по шагам, а ты поставишь оценку.</p>${S.err?`<p class="vd n err" role="alert">${esc(S.err)}</p>`:''}`),`<div class="ans"><label for="incode">Код смены</label><textarea id="incode" rows="3" autocomplete="off" spellcheck="false" placeholder="HAD.…">${esc(S.badCode||'')}</textarea><button class="big" data-a="load">Открыть демку</button></div>`);
 if(!D)try{load(S.dm.code)}catch(e){S.dm=null;S.err=e.message;return demo()}
 const k=S.dm,n=k.n,L=D.ds,last=n>=L.length;
 const steps=`<nav class="nav" aria-label="Шаги"><div class="srv"><b>${esc(D.nick||'Новичок')}</b><small>${D.day?'День '+D.day:'Обновления'}, верно ${L.filter(x=>x.r.right).length} из ${D.q.length}</small></div><div class="navs"><ul>${L.map((x,j)=>`<li><button data-a="st:${j}" class="${j==n?'on':''}"><i class="${okd(x,j)?'g':'b'}">${okd(x,j)?'✓':'✕'}</i><span>${j+1}. ${esc(D.q[x.i].h)}</span></button></li>`).join('')}<li><button data-a="st:${L.length}" class="${last?'on':''}"><i>★</i><span>Оценка</span></button></li></ul></div><div class="self"><button class="a2" data-a="other">Другой код</button><button class="a2" data-a="home">Выйти</button></div></nav>`;
 let h='';if(last)h=`<div class="grade"><h2>Оценка смены</h2><div class="row">${Object.entries(V).map(([v,t])=>`<button class="a2" data-a="ver:${v}" aria-pressed="${k.v==v}">${t}</button>`).join('')}</div><label for="sum">Общий комментарий</label><textarea id="sum" rows="3" maxlength="500">${esc(k.sum||'')}</textarea><p class="code pre" id="gt">${esc(grade())}</p><button class="send" data-a="cpgrade">Скопировать оценку</button></div>`;
 else{const x=L[n],c=D.q[x.i],p=k.ph??2,dos=['doc','examcall'].includes(c.k)&&p>1;h=msg(c.p,hm(c.at),bodyOf(c)+(p>1&&c.k!='pick'?result(c,x.d):''),{hot:hot(c),i:dos?x.i:undefined})+(p==1?`<p class="typing">${ava(me(),'xs')} ${esc(me().name)} печатает<i></i><i></i><i></i></p>`:'')+(p>1&&c.k=='pick'?msg(me(),hm(c.at+1),`<p>${esc(c.o[+x.d])}</p>`):'')+(p>1?`${dos?`<details class="dos"><summary>Что было видно при проверке</summary>${dl(c)}</details>`:c.ev?`<details class="dos"><summary>Что было видно при проверке</summary>${Object.keys(EVN).map(k=>`<h3>${EVN[k]}</h3>${evList(c,k)}`).join('')}</details>`:''}<div class="bot ${x.r.right?'':'bad'}"><b>${x.r.right?'Верно':'Мимо'}</b><p>${esc(x.r.msg)}</p><small>Ответ через ${x.s} с</small></div><div class="rate"><button class="a2" data-a="flip:${n}" aria-pressed="${!!k.flip[n]}">${okd(x,n)?'Зачтено. Снять':'Не зачтено. Зачесть'}</button><label for="nt">Комментарий</label><input id="nt" maxlength="180" autocomplete="off" value="${esc(k.note[n]||'')}"></div>`:'')}
 const c=!last&&D.q[L[n].i],ttl=last?'★ Оценка':c.ch=='dm'?'@ '+esc(c.p.name):`<i>#</i> ${CH[c.ch][0]} • ${CH[c.ch][1]}`;
 app.innerHTML=`<div class="chat demo ${S.nav?'navon':''}">${steps}<main class="main"><header><button class="back" data-a="nav" aria-label="Ко всем шагам">☰</button><h1>${ttl}</h1><span class="clk">${last?'':`<small>${TODAY}</small>${hm(c.at)}`}</span></header><div class="feed">${h}</div><div class="ctl"><button data-a="st:${n-1}" ${n?'':'disabled'} aria-label="Назад">◀</button><button class="pl" data-a="play">${play?'❚❚ Пауза':'▶ Смотреть подряд'}</button><span>${last?'итог':n+1+'/'+L.length}</span><button data-a="st:${n+1}" ${last?'disabled':''} aria-label="Дальше">▶</button></div></main></div>`;if(!keep)$('.feed').scrollTop=0}
const dl=c=>`<dl>${[['Дата смены',TODAY],...(c.t=='report'?c.facts:facts(c))].map(f=>`<dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd>`).join('')}</dl>`;
let pt0;function goStep(n){clearTimeout(pt0);S.dm.n=Math.max(0,Math.min(D.ds.length,n));S.nav=0;if(calm()||S.dm.n>=D.ds.length){S.dm.ph=2;if(S.dm.n>=D.ds.length)play=0;draw();}else{S.dm.ph=0;draw();pt0=setTimeout(()=>{S.dm.ph=1;draw();pt0=setTimeout(()=>{S.dm.ph=2;const x=D.ds[S.dm.n];sfx(x.r.right?'pop':'bad');draw()},900)},700)}
 if(play)playNext()}
let pl0;function playNext(){clearTimeout(pl0);pl0=setTimeout(()=>{if(play&&S.v=='demo')goStep(S.dm.n+1)},D.ds[S.dm.n]?.r.right?5200:9000)}

/* ---------- действия ---------- */
function act(a,b){const[k,v,w]=a.split(':'),i=+v;
 if(k=='begin'){if($('#nick'))S.nick=$('#nick').value.trim();return begin()}
 if(k=='day'){S.day=i;S.v='brief';sfx('tap');return draw()}if(k=='face'){S.face=((S.face||0)+1)%FACES.length;wear();sfx('pop');if($('.fc'))$('.fc .ava').outerHTML=ava(SELF,'on');return save()}if(k=='brief'){S.nick=$('#nick')?.value.trim()??S.nick;S.v='brief';sfx('tap');return draw()}if(k=='again'&&!S.day)return begin();if(k=='again'){S.v='brief';return draw()}if(k=='school'){S.from=S.v=='game'?'game':'home';S.v='school';return draw()}if(k=='togame'){S.v='game';return draw()}
 if(k=='les'){return goLes(v,S.v=='home'?'brief':S.v)}if(k=='lesx'){S.v=S.ls.back;return draw()}if(k=='lsn')return lsStep(+v);if(k=='hint'){S.ls.h=1;return draw()}if(k=='try'){S.ls.a=+v;sfx(+v==LESSONS[S.ls.k].quiz[S.ls.n-4].a?'good':'bad');return draw()}
 if(k=='upd'){S.upd=UPD.v;S.v='news';sfx('tap');return draw()}if(k=='looks'){S.v='looks';sfx('tap');return draw()}
 if(k=='tryupd'){S.nick=$('#nick')?.value.trim()??S.nick;S.day0=S.day||S.day0;S.day=0;return begin()}
 if(k=='all'){S.max=LAST;S.all=1;sfx('join');return draw()}if(k=='next'){sfx('send');return post()}if(k=='fin')return finish();if(k=='nextday'){S.day++;S.v='brief';sfx('tap');return draw()}
 if(k=='home'){play=0;S.v='home';S.nav=0;return draw()}if(k=='check'){S.v='demo';S.err='';return draw()}
 if(k=='quit'){dlg(`<h2>Уйти со смены?</h2><p>Нерешённые заявки останутся без ответа, смена закроется с тем, что есть.</p><button class="a2 red" data-a="quit2">Закончить смену</button>`);$('#dlg .send').textContent='Остаться';return}
 if(k=='quit2'){$('#dlg').close();if(!S.ds.length){S.v='home';return draw()}return finish()}
 if(k=='mute'){S.mute=!S.mute;return draw(1)}
 if(k=='nav'){S.nav=!S.nav;return draw(1)}
 if(k=='ch'){if(U.scene&&U.scene!='air')return;S.ch=v;S.nav=0;U.why=-1;U.fld=-1;sfx('tap');$('#toasts').innerHTML='';return draw()}
 if(k=='close')return $('#dlg').close();
 if(k=='note')return dlg((v=='hire'?['hire','back']:[v]).map(v=>`<h2>${NOTES[v][0]}</h2><ul>${NOTES[v][1].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`).join(''));
 if(k=='who'){U.seen[i]=1;dlg(dossier(Q[i]));if(S.v=='game')draw(1);return}
 if(k=='cat')return dlg(`<h2>Каталог внешности</h2><div class="looks">${catalog(0)}</div>`);
 if(k=='find')return dlg(find(Q[i]));
 if(k=='ev')return dlg(`<h2>${EVN[w]}</h2>`+evList(Q[i],w));
 if(k=='shot'){const c=Q[+(b.closest('[id^=m]')?.id.slice(1)??D.ds[S.dm.n].i)];return dlg(proof(c,i))}
 if(k=='link'){const c=Q[+(b.closest('[id^=m]')?.id.slice(1)??D.ds[S.dm.n].i)];return dlg(examLink(c))}
 if(k=='eye'){(S.eye??={})[i]=1;sfx('pop');return draw(1)}if(k=='ok'){sfx('pop');const c=Q[i];if(c.k=='examcall'){(S.took??={})[i]=1;draw(1);return}return decide(i,'k')}
 if(k=='no'){U.why=U.why==i?-1:i;sfx('tap');draw(1);return}
 if(k=='cancel'){U.why=-1;return draw(1)}
 if(k=='why'){sfx('send');return decide(i,'n'+w)}if(k=='up')return decide(i,'u');if(k=='ans'){sfx('send');return decide(i,w)}
 if(k=='voice')return voice(i,Q[i].t=='hire'?'hire':'exam');if(k=='hall')return voice(i,'patrol');if(k=='leave'){Scenes.stop();U.scene=null;return draw()}
 if(k=='fld'){U.fld=U.fld==i?-1:i;return draw(1)}
 if(k=='opt'){const n=open().find(n=>chOf(Q[n],n)==S.ch&&Q[n].k=='form'),s=U.sel[n]??=[];s[i]=+w;const nx=Q[n].fields.findIndex((f,j)=>s[j]===undefined);U.fld=nx;sfx('tap');return draw(1)}
 if(k=='form'){sfx('send');return decide(i,U.sel[i].join(''))}if(k=='tab')return decide(i,U.sel[i].join(''));
 if(k=='copy')return copy(b,`Моя смена HAD, ${dayN(S.day)}${S.nick?', '+S.nick:''}\n${S.code}`);
 if(k=='own'){S.dm={code:S.code,n:0,flip:{},note:{},ph:2};D=null;S.v='demo';S.nav=0;return draw()}
 if(k=='load'){S.badCode=$('#incode').value;try{load(S.badCode);S.dm={code:S.badCode,n:0,flip:{},note:{}};S.err='';S.nav=0;return goStep(0)}catch(e){D=null;S.dm=null;S.err=e.message;draw();return $('#incode').focus()}}
 if(k=='other'){S.dm=null;D=null;play=0;S.badCode='';return draw()}
 if(k=='st'){play=0;return goStep(i)}
 if(k=='play'){play=!play;if(play){if(S.dm.n>=D.ds.length)return goStep(0);playNext()}return draw(1)}
 if(k=='flip'){S.dm.flip[i]=!S.dm.flip[i];return draw(1)}if(k=='ver'){S.dm.v=S.dm.v==v?'':v;return draw(1)}
 if(k=='cpgrade')return copy(b,grade())}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)act(b.dataset.a,b);else if(e.target.id=='dlg')e.target.close()});
document.addEventListener('change',e=>{const s=e.target.dataset?.st;if(s===undefined)return;const n=open().find(n=>Q[n].k=='table'),a=U.sel[n]??=[-1,-1,-1];a[+s]=e.target.value===''?-1:+e.target.value;sfx('tap');draw(1)});
document.addEventListener('input',e=>{const t=e.target;if(t.id=='nick')S.nick=t.value;else if(t.id=='nt'){play=0;clearTimeout(pl0);S.dm.note[S.dm.n]=t.value}else if(t.id=='sum'){S.dm.sum=t.value;$('#gt').textContent=grade()}else return;save()});
window.claude?.hot?.snapshot?.(()=>({S}));
const boot=d=>{if(d?.S)S=d.S;S.learn??={};wear();if(['game','end'].includes(S.v)||S.seed&&S.posted){try{Q=buildShift(S.seed,S.day);for(const x of S.ds)judgeEv(Q[x.i],x.d)}catch{S.v='home';S.posted=[]}for(const i of S.posted||[])S.at[i]=Date.now();U.last=Date.now()}draw()};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
window._g={get S(){return S},get Q(){return Q},U,post,decide,draw};
}
