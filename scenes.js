// Живые сцены смены: экзамен в голосовом, обход с боди-камерой, эфир гос. волн.
// Каждая рисуется в host и в конце отдаёт решение строкой через done(d).
const Scenes=(()=>{
let off=[],raf=0,tm=0;const on=(t,e,f,o)=>{t.addEventListener(e,f,o);off.push(()=>t.removeEventListener(e,f,o))};
function stop(){off.forEach(f=>f());off=[];cancelAnimationFrame(raf);clearInterval(tm)}
const q=(h,s)=>h.querySelector(s);

/* ---- экзамен ---- */
const VAG=['Ээ… ну это… там, где… вы поняли.','Я знаю! Просто слово вылетело.','А можно звонок другу?','Это было на слайде. Точно было на слайде.'];
// голосовой канал: плитки участников, кнопки снизу и чат канала
function room(host,p,U){const tile=(k,p,n)=>`<div class="tile ${k} d-${p.d}" data-t="${k}"><svg viewBox="-150 -140 300 330" preserveAspectRatio="xMidYMin slice" aria-hidden="true"></svg><div class="off">${U.ava(p,'xl')}</div><b>${n}</b></div>`;
 host.innerHTML=`<div class="vtop"><div class="call">${tile('them',p,U.nick(p))}${tile('me',SELF,U.nick(U.me()))}</div><div class="vctl"><button data-s="snd" aria-label="Звук" aria-pressed="${!U.muted()}">🎧</button><button data-s="cam" aria-label="Моя камера" aria-pressed="true">📷</button><button class="hang" data-a="leave" aria-label="Выйти из канала">📞</button></div></div><div class="vside"><div class="vlog" role="log"></div><section class="desk"></section></div>`;
 const them=q(host,'.tile.them'),me=q(host,'.tile.me'),log=q(host,'.vlog'),mood=m=>q(them,'svg').innerHTML=Toon.live(p,m);q(me,'svg').innerHTML=Toon.live(SELF);mood('');
 const down=()=>log.scrollTop=log.scrollHeight,add=(who,h)=>{const e=document.createElement('div');e.className='vm';e.innerHTML=`${U.ava(who)}<div><b class="nm c-${who.d}">${U.esc(U.nick(who))}</b>${h}</div>`;log.append(e);down();return e};
 const say=t=>{const e=q(add(p,'<p></p>'),'p');me.classList.remove('talk');them.classList.add('talk');const iv=setInterval(()=>e.isConnected?down():clearInterval(iv),120);U.type(e,t,()=>{clearInterval(iv);them.classList.remove('talk');down()})},ask=t=>{add(U.me(),`<p>${U.esc(t)}</p>`);me.classList.add('talk');setTimeout(()=>me.classList.remove('talk'),900)};
 const note=h=>{const e=document.createElement('div');e.className='vn';e.innerHTML=h+'<small>Это видишь только ты</small>';log.append(e);down()};
 on(host,'click',e=>{const b=e.target.closest('[data-s]'),k=b?.dataset.s;if(k=='snd')b.setAttribute('aria-pressed',!U.mute());if(k=='cam')b.setAttribute('aria-pressed',!me.classList.toggle('nocam'))});
 return{them,me,desk:q(host,'.desk'),mood,say,ask,note,add}}
const gen=(s,p)=>s.replace(/\{([^|}]*)\|([^}]*)\}/g,(_,m,f)=>p.f?f:m);
function exam(host,c,U,done){stop();let i=0,marks='',hint=0,vague,asked;const p=c.p,sad=c.try2,{desk,mood,say,ask:me,note}=room(host,p,U);
 const row=(a,cls='')=>`<div class="btns ${cls}">${a.map(([k,t,c])=>`<button data-s="${k}" class="${c||''}">${t}</button>`).join('')}</div>`,pm=()=>marks.split('').map(m=>m=='1'?'<i class="y">+</i>':'<i class="n">−</i>').join('');
 const ask=()=>{const x=c.qs[i];vague=(p.id+i*7)%3==0;asked=0;mood('');desk.innerHTML=`<div class="dt"><b>${c.h}</b><span>${pm()}${i+1} из 4</span></div>${row([['y','+ Верно','ok'],['n','− Неверно','no'],['u','Уточнить'],['h','Подсказать']])}<button class="key" data-s="t">Ответ по таблице</button>`;me(x.q);say(vague?VAG[(p.id+i)%4]:x.a)};
 const verdict=()=>{desk.innerHTML=`<div class="dt"><b>Решение за тобой</b><span>${pm()}</span></div><p>Проходного балла нет. ${sad?`Это у ${p.f?'неё':'него'} уже первая пересдача.`:'Это первая попытка.'}</p>${row([['pass',p.f?'Сдала':'Сдал','ok'],['fail',p.f?'Не сдала':'Не сдал','no']])}`;say('Ну что там? Не томите!')};
 on(host,'click',e=>{const b=e.target.closest('.desk [data-s]');if(!b)return;const k=b.dataset.s,x=c.qs[i];
  if(k=='u'){U.sfx('tap');me('Уточните, пожалуйста.');if(asked)return say('Вы уже спрашивали. Мне страшно.');asked=1;say(vague?x.a:gx('Ну я же сказал{|а}: ',p)+x.a);vague=0}
  if(k=='t'){U.sfx('tap');b.remove();note(`<b>Ответ по таблице</b><p>${U.esc(x.r)}</p>`);return}
  if(k=='h'){hint=1;U.sfx('bad');mood('good');me(`Может, так: ${x.r}`);U.toast('Подсказывать нельзя! Можно один раз уточнить.','bad');say('О, спасибо! Так и хотел'+(p.f?'а':'')+' сказать.')}
  if(k=='y'||k=='n'){marks+=k=='y'?1:0;mood(k=='y'?'good':'bad');U.sfx(k=='y'?'pop':'stamp');desk.querySelectorAll('button').forEach(b=>b.disabled=true);clearTimeout(tm);tm=setTimeout(()=>++i<4?ask():verdict(),650)}
  if(k=='pass'){mood('good');fin('1')}
  if(k=='fail'){mood('bad');U.sfx('stamp');desk.innerHTML=`<div class="dt"><b>Когда можно прийти снова?</b></div>${row([['w0','Через 30 минут'],['w1','Через час'],['w2','Завтра']],'one')}`;say(gen(TEMPER[p.m].no[0],p))}
  if(k[0]=='w')fin('0'+k[1])});
 const fin=v=>{desk.querySelectorAll('button').forEach(b=>b.disabled=true);setTimeout(()=>{stop();done('e'+marks+v+(hint?'h':''))},700)};
 ask()}

/* ---- собеседование: документы, база, осмотр, вопросы, предупреждение, решение ---- */
function hire(host,c,U,done){stop();const p=c.p,seen={},{them,desk,mood,say,ask,note,add}=room(host,p,U);let view='',tq=0;
 const btn=(k,t,cl='',on=1)=>`<button data-s="${k}" class="${cl} ${seen[k]?'did':''}" ${on?'':'disabled'}>${seen[k]?'✓ ':''}${t}</button>`,back='<button data-s="menu" class="key">Назад</button>';
 const cam=v=>{view=v;q(them,'.hands')?.remove();q(them,'svg').setAttribute('viewBox',v=='face'?'-116 -130 232 252':'-150 -140 300 330');if(v=='hands')them.insertAdjacentHTML('beforeend',`<div class="hands"><img src="${Toon.wrist(p)}" alt="Рука: предплечье и кисть"></div>`)};
 const P={menu(){cam('');const ok=seen.docs&&seen.base&&seen.look;desk.innerHTML=`<div class="btns">${btn('docs','Документы')}${btn('base','Проверить по базе')}${btn('look','Осмотр')}${btn('talk','Задать вопрос','',tq<3)}${btn('warn','Предупредить')}<button data-s="dec" class="go" ${ok?'':'disabled'}>Решение</button></div>${ok?'':'<p class="tip">Решение откроется после документов, базы и осмотра.</p>'}`},
  look(){desk.innerHTML=`<div class="dt"><b>Осмотр</b></div><div class="btns"><button data-s="face" class="${view=='face'?'sel':''}">Лицо ближе</button><button data-s="hands" class="${view=='hands'?'sel':''}">Показать руки</button><button data-s="body" class="${view?'':'sel'}">Общий вид</button><button data-s="cat">Каталог</button></div>${back}`},
  dec(){desk.innerHTML=`<div class="dt"><b>Что решаешь?</b></div><div class="btns"><button data-s="yes" class="ok">Выдать договор</button><button data-s="up">На восстановление</button><button data-s="fix">Исправить внешность</button><button data-s="ref" class="no">Отказать</button></div>${back}`},
  fix(){desk.innerHTML=`<div class="dt"><b>Что исправить?</b></div><div class="chips">${lookCats(p.f).map(k=>`<button data-s="v${k}">${LOOKS[k].n}</button>`).join('')}</div><button data-s="dec" class="key">Назад</button>`},
  ref(){desk.innerHTML=`<div class="dt"><b>Причина отказа</b></div><div class="chips">${Object.entries(hireBad).map(([k,v],n)=>k=='look'?'':`<button data-s="n${n}">${v[0]}</button>`).join('')}</div><button data-s="dec" class="key">Назад</button>`}};
 const fin=(d,t,m)=>{ask(t);mood(m);cam('');desk.querySelectorAll('button').forEach(b=>b.disabled=true);tm=setTimeout(()=>{stop();done(d)},1100)};
 on(host,'click',e=>{const b=e.target.closest('.desk [data-s]');if(!b||b.disabled)return;const k=b.dataset.s;U.sfx('tap');
  if(k=='docs'){if(!seen.docs){ask('Покажите документы, пожалуйста.');add(p,`<p>Вот, держите.</p>${U.embed('Документы',c.rows)}`).scrollIntoView({block:'start'})}seen.docs=1;P.menu()}
  else if(k=='base'){if(!seen.base)note(`<b>База штата: ${U.esc(p.name)}</b>${U.dl(c.facts)}`);seen.base=1;P.menu()}
  else if(k=='look'){if(!seen.look){ask('Теперь осмотр. Посмотрите в камеру.');say('Вот так нормально видно?')}seen.look=1;cam('face');P.look()}
  else if(k=='face'||k=='body'){cam(k=='face'?k:'');P.look()}
  else if(k=='hands'){if(!seen.hands){ask('Закатайте рукава и покажите руки.');say(p.v.t!='none'&&lookOf('t',p.v.t).arm?'Вот. Тату давно сделано, если что.':'Вот, чисто.')}seen.hands=1;cam(k);P.look()}
  else if(k=='cat')U.dlg(`<h2>Каталог внешности</h2><div class="looks">${catalog(p.f)}</div>`)
  else if(k=='talk'){const x=TALK[tq];ask(x[0]);say(x[1][(p.id+tq)%3]);tq++;if(tq>2)seen.talk=1;P.menu()}
  else if(k=='warn'){if(!seen.warn){ask('Предупреждаю: уход до конца интернатуры это чёрный список или $15.000 в казну, пункт 3.17.');say(p.f?'Поняла, согласна.':'Понял, согласен.')}seen.warn=1;P.menu()}
  else if(k=='yes')fin(seen.warn?'k':'k0','Вы приняты. Подписываем договор.','good')
  else if(k=='up')fin('u','Это восстановление, вам на портал штата.','')
  else if(k[0]=='v')fin(k,`Внешность не по кодексу: ${LOOKS[k[1]].n.toLowerCase()}. Исправьте и возвращайтесь.`,'bad')
  else if(/^n\d/.test(k)){U.sfx('stamp');fin(k,`Вынужден${SELF.f?'а':''} отказать: ${Object.values(hireBad)[k[1]][0].toLowerCase()}.`,'bad')}
  else P[k]?.()});
 P.menu();ask('Здравствуйте! Отдел кадров, собеседование. Слышно меня?');say('Здравствуйте, слышно. '+c.s)}

/* ---- холл ---- */
const HW=2300,HH=420;
function patrol(host,c,U,done){stop();const need=c.f.filter(x=>ACTS[x.a][0]).length;let foc=HW/2,cam=0,hold=false,drag=null,out='',got=0,last=0,t=0,over=0;const keys={};
 host.innerHTML=`<div class="hallv"><div class="track"><img class="hallbg" src="hall.webp" alt=""></div><div class="track two">${c.f.map((x,i)=>`<div class="man" data-m="${i}"><u>!</u>${Toon.walker(x)}<span>${x.p.d} · ${x.p.r} ранг${x.a=='rest'?'<br>на перерыве':''}</span></div>`).join('')}</div><div class="cam"><i></i><i></i><i></i><i></i><b>REC</b><s><em></em></s></div><p class="hint">Тяни холл пальцем, наведи рамку и держи «Снимать»</p><div class="polas"></div></div><section class="desk shoot"><div class="dt"><b>Обход</b><span class="cnt">0 из ${need}</span></div><button class="rec">Снимать</button></section>`;
 const v=q(host,'.hallv'),trs=host.querySelectorAll('.track'),rec=q(host,'.rec'),box=q(host,'.cam'),bar=q(host,'em');let H=1,W=1,k=1;
 const size=()=>{H=v.clientHeight;W=v.clientWidth;k=H/HH;trs.forEach(t=>t.style.width=HW*k+'px')};size();on(window,'resize',size);
 const order=mix([...Array(c.f.length).keys()]);const last3=c.f.map((x,i)=>i).filter(i=>ACTS[c.f[i].a][0]).at(-1);
 const M=c.f.map((x,i)=>({x:170+order[i]*300+Math.random()*80,i,st:'act',t:1.5+Math.random()*2,film:0,bad:!!ACTS[x.a][0],walk:['radio','stand','clip'].includes(x.a)?(Math.random()<.5?-1:1)*26:0,run:i==last3,el:q(host,`[data-m="${i}"]`)}));
 
 const snap=(m,ok)=>{const b=document.createElement('div');b.className='pola '+(ok?'':'no');b.innerHTML=figure(c.f[m.i],ok?'bad':'')+`<span>${U.esc(c.f[m.i].p.name.split(' ')[0])}</span>`;q(host,'.polas').append(b)};
 const finish=m=>{const x=c.f[m.i];m.film=0;out+=m.i;m.st='done';m.el.classList.add(m.bad?'busted':'clear');snap(m,m.bad);box.classList.remove('flash');void box.offsetWidth;box.classList.add('flash');
  if(m.bad){got++;U.sfx('good');U.toast(`${x.p.name} ${gx(ACTS[x.a][0],x.p)}. Есть на записи!`,'ok');q(host,'.cnt').textContent=`${got} из ${need}`;if(got==need&&!over){over=1;rec.disabled=true;setTimeout(()=>{stop();done(out)},1500)}}
  else{U.sfx('bad');U.toast(`${x.p.name}: ${ACTS[x.a][1]}. Нарушения нет!`,'bad')}};
 const step=dt=>{t+=dt;if(keys.ArrowLeft)foc-=420*dt;if(keys.ArrowRight)foc+=420*dt;const vw=W/k,mid=foc=Math.max(90,Math.min(HW-90,foc));cam=vw>HW?(HW-vw)/2:Math.max(0,Math.min(HW-vw,foc-vw/2));trs.forEach(t=>t.style.transform=`translateX(${-cam*k}px)`);box.style.left=(foc-cam)*k+'px';
  let tgt=null,bd=95;for(const m of M){m.t-=dt;if(m.st=='run'){m.x+=m.v*dt;if(m.x<110||m.x>HW-110||m.t<0){m.v=m.x<110?190:m.x>HW-110?-190:-m.v;m.t=1.6+Math.random()*2}}
   else if(m.walk&&m.st=='act'){m.x+=m.walk*dt;if(m.x<100||m.x>HW-100)m.walk*=-1}
   else if(m.bad&&m.t<0&&m.st!='done'){if(m.st=='act'){m.st='warn';m.t=.45}else if(m.st=='warn'){m.st='look';m.t=1.2}else{m.st='act';m.t=2.4+Math.random()*2}}
   const d=Math.abs(m.x-mid);if(m.st!='done'&&d<bd){bd=d;tgt=m}m.el.style.transform=`translateX(${m.x*k}px) translateX(-50%)`+(m.st=='run'?` translateY(${-Math.abs(Math.sin(t*13))*14}px) rotate(${m.v>0?7:-7}deg)`:'');m.el.dataset.st=m.st;m.el.classList.toggle('go',m.st=='run'||!!m.walk&&m.st=='act')}
  for(const m of M)if(m!=tgt||!hold)m.film=Math.max(0,m.film-dt*.3);
  if(tgt&&hold&&!over){if(tgt.st=='look'&&tgt.t<.95){tgt.film=0;tgt.st='hide';tgt.t=2.6;hold=false;U.sfx('bad');U.toast(`${c.f[tgt.i].p.name}: «Эй! Ты что, снимаешь?!»`,'bad')}
   else if(tgt.st!='hide'){tgt.film+=dt/(tgt.st=='run'?1.7:1.9);if(tgt.film>=1){if(tgt.run&&tgt.st!='run'){tgt.run=false;tgt.film=0;tgt.st='run';tgt.v=190*(tgt.x>HW/2?-1:1);tgt.t=2;U.sfx('fire');U.toast(`${c.f[tgt.i].p.name} убегает! Держи в кадре!`,'bad')}else finish(tgt)}}}
  box.classList.toggle('on',!!tgt);box.classList.toggle('rec1',hold);bar.style.width=(tgt?tgt.film*100:0)+'%';rec.classList.toggle('hot',hold)};
 const loop=n=>{raf=requestAnimationFrame(loop);const dt=Math.min(.05,(n-last)/1000||.016);last=n;step(dt)};
 on(v,'pointerdown',e=>{drag={x:e.clientX,c:foc};v.setPointerCapture(e.pointerId);q(host,'.hint')?.remove()});on(v,'pointermove',e=>{if(drag)foc=drag.c-(e.clientX-drag.x)/k*1.25});const up=()=>drag=null;on(v,'pointerup',up);on(v,'pointercancel',up);
 on(rec,'pointerdown',e=>{e.preventDefault();rec.setPointerCapture(e.pointerId);hold=true;U.sfx('tick')});for(const e of['pointerup','pointercancel'])on(rec,e,()=>hold=false);on(rec,'contextmenu',e=>e.preventDefault());
 on(window,'keydown',e=>{if(/^Arrow(L|R)/.test(e.code)){keys[e.code]=1;e.preventDefault()}if(e.code=='Space'){hold=true;e.preventDefault()}});on(window,'keyup',e=>{keys[e.code]=0;if(e.code=='Space')hold=false});on(window,'blur',()=>hold=false);
 host._t={M,step,set cam(x){foc=x},set hold(x){hold=x},c};loop(0)}

/* ---- эфир ---- */
function air(host,c,U,done){stop();const x=c.x;let sel=[];const idx=()=>sel.map(t=>x.slots.indexOf(t)).join('');
 const pick=()=>{host.innerHTML=`<div class="dt"><b>Займи три слота</b><span>сейчас ${hm(x.now)}</span></div><div class="slots">${x.slots.map(t=>`<button data-s="${t}" aria-pressed="${sel.includes(t)}">${hm(t)}</button>`).join('')}</div><button class="send" data-s="go" ${sel.length<3?'disabled':''}>${sel.length<3?`Выбрано ${sel.length} из 3`:'/dep Занимаем '+[...sel].sort((a,b)=>a-b).map(hm).join(', ')}</button>`};
 const live=(sl,d0)=>{let i=0,m=sl[0]-9,r='',wait=0;host.innerHTML=`<div class="studio"><div class="neon">В ЭФИРЕ</div><div class="eq">${'<i></i>'.repeat(24)}</div><div class="onair"><div><small>Сейчас</small><b class="now"></b></div><div><small class="wn"></small><b class="goal"></b></div></div><div class="dots"><i></i><i></i><i></i></div><p role="status">Отправь за 2–3 минуты до слота, не раньше.</p></div><button class="send red" data-s="wave">Отправить волну</button>`;
  const show=()=>{q(host,'.now').textContent=hm(m);q(host,'.goal').textContent=hm(sl[i]);q(host,'.wn').textContent=`Слот ${i+1} из 3`;q(host,'.studio').classList.toggle('hot',sl[i]-m==2||sl[i]-m==3)};show();
  const res=n=>{const ok=n==2||n==3;r+=Math.min(9,n);q(host,'.dots').children[i].className=ok?'g':'b';q(host,'[role=status]').textContent=ok?`Ушла за ${n} минуты. В репорт: «Одобрите гос. волну в ${hm(sl[i])}».`:n>3?`Рано: до слота ещё ${mins(n)}. Начался спам.`:n?'Поздно: одобрить не успеют.':'Слот прошёл, а эфир молчит.';U.sfx(ok?'radio':'bad');q(host,'.studio').classList.remove('hot');i++;wait=2;if(i>2){clearInterval(tm);q(host,'.send').disabled=true;setTimeout(()=>{stop();done(d0+r)},1800)}else m=Math.max(m,sl[i]-9)};
  on(host,'click',e=>{if(e.target.closest('[data-s=wave]')&&!wait&&i<3)res(sl[i]-m)});
  tm=setInterval(()=>{if(document.hidden||i>2)return;if(wait){if(!--wait)show();return}m++;show();U.sfx('tick');if(m>=sl[i])res(0)},1000)};
 on(host,'click',e=>{const b=e.target.closest('[data-s]');if(!b||b.disabled||b.dataset.s=='wave')return;const k=b.dataset.s;if(k!='go'){const t=+k;sel=sel.includes(t)?sel.filter(a=>a!=t):sel.length<3?[...sel,t]:sel;U.sfx('tap');pick();return}
  sel.sort((a,b)=>a-b);const er=waveErr(x,sel),d0=idx();stop();U.dep(er?`${er} Chief поправил: занимаем ${c.best.map(hm).join(', ')}.`:`Занимаем гос. волну на ${sel.map(hm).join(', ')}.`,!er);live(er?c.best:sel,d0)});
 pick()}
return{exam,hire,patrol,air,stop,HW,HH}})();
