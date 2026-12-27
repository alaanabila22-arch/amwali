/* حماية: إجبار HTTPS ومنع التضمين داخل إطار */
if(location.protocol==='http:'&&!/^(localhost|127\.0\.0\.1)$/.test(location.hostname))location.replace('https:'+location.href.slice(5));
if(window.top!==window.self){try{window.top.location=window.self.location}catch(x){document.documentElement.innerHTML=''}}
const APP_V='2.6.0';
const $=s=>document.querySelector(s),CUR={EGP:'ج.م',SAR:'ر.س'},METH=['نقدي','بطاقة','تحويل بنكي','أخرى'];
const DEF=()=>({tx:[],debts:[],pays:[],bud:{},goals:[],sv:[],cats:{exp:['طعام ومشروبات','مواصلات وبنزين','تسوق','فواتير','إيجار وسكن','صحة وأدوية','ترفيه','سفر','اشتراكات','تعليم','أخرى']},set:{base:'EGP',dark:0,pin:null,salt:null,hide:0,photo:''}});let S=DEF();
let T='h',F={q:''},D={tab:'me',q:'',s:'new',c:'',v:''},R={p:'m',g:'d',from:'',to:'',c:''},H={},HO={},pend=0,hid=0;
/* ---------- storage ---------- */
const IDB=n=>{const p=new Promise((res,rej)=>{const r=indexedDB.open(n,1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return async(m,f)=>{const d=await p;return new Promise((res,rej)=>{const t=d.transaction('kv',m),q=f(t.objectStore('kv'));t.oncomplete=()=>res(q.result);t.onerror=()=>rej(t.error)})}};
const CFG=window.CFG||{},PROD=!!CFG.url,LC=IDB('fin-cache'),CK=()=>ME&&ME.id;
const PK=()=>String(CK())+':p',getP=()=>LC('readonly',s=>s.get(PK())).catch(()=>null),delP=()=>LC('readwrite',s=>s.delete(PK())).catch(()=>{});
const load=async()=>{let v,p=null;try{v=await API.load();LOADED=true;if(!SUP){p=await getP();if(!p)LC('readwrite',s=>s.put(v||null,CK())).catch(()=>{})}}catch(x){if(SUP)throw x;p=await getP();v=p?p.base:await LC('readonly',s=>s.get(CK())).catch(()=>null);if(!v)throw x;LOADED=true;toast('بدون إنترنت: تغييراتك تُحفظ على الجهاز وتتزامن لاحقًا')}
 SETB.clear();LAST=null;S=toDoc(p?p.s:v&&copy(v));BASE=toDoc(p?p.base:v&&copy(v));SRV=cj(toDoc(v&&copy(v)));(p?.set||[]).forEach(k=>SETB.add(k));if(p&&navigator.onLine)await save()};
/* الحفظ: طابور واحد على الجهاز، ودمج فوق آخر نسخة، وكتابة مشروطة برقم النسخة */
let Q=Promise.resolve(),LAST=null,REV=null,BLOB=null,ROWS=new Map,TXC=0,CUID=null;
const byId=(a,b)=>String(a.id).localeCompare(String(b.id));
function compose(){const tx=[...ROWS.values()].filter(r=>!r.deleted).map(r=>r.data);return BLOB||tx.length?copy({...BLOB?.data,tx:tx.sort(byId)}):null}
const SETB=new Set(),copy=o=>JSON.parse(JSON.stringify(o)),CONFLICT=()=>Object.assign(Error('تعديل متزامن، أعد المحاولة'),{conflict:true});
function toDoc(v){const d=DEF(),o=v?{...d,...v,set:{...d.set,...v.set}}:d;o.tx=(o.tx||[]).filter(x=>x.t!=='inc').sort(byId);migBal(o);return o}
const queue=fn=>Q=Q.then(fn,fn);
async function push(){const id=CK(),live=()=>ME&&CK()===id&&LOADED;if(!live())return;
 for(let n=0;n<5;n++){const v=await API.load();if(!live())return;
  if(v){const th=toDoc(v);if(LAST&&cj(th)===cj(LAST)){BASE=LAST;SETB.clear()}
   const news=cj(th)!==cj(BASE);S=mergeS(BASE,S,th);BASE=th;if(news&&!$('#m').classList.contains('on'))render()}
  const snap=copy(S),used=[...SETB];snap.tx.sort(byId);LAST=snap;
  try{await API.save(snap)}catch(x){if(x.conflict)continue;throw x}
  if(!live())return;BASE=snap;SRV=cj(snap);LAST=null;used.forEach(k=>SETB.delete(k));if(!SUP){LC('readwrite',s=>s.put(snap,CK())).catch(()=>{});await delP()}return}
 throw CONFLICT()}
const save=()=>{if(ME&&ME.role==='admin'&&!SUP)return Promise.resolve();if(!LOADED){toast('الحفظ متوقف: البيانات لم تُحمّل أو لا يوجد اتصال');return Promise.resolve()}
 return queue(push).catch(async x=>{if(SUP)return toast('تعذر الحفظ: '+(x.message||''));
  try{await LC('readwrite',s=>s.put({s:S,base:BASE,set:[...SETB]},PK()));toast('حُفظ على الجهاز، وسيُزامن عند عودة الاتصال')}catch{toast('تعذر الحفظ')}})};
/* ---------- utils ---------- */
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const nowT=()=>{const x=new Date();return String(x.getHours()).padStart(2,'0')+':'+String(x.getMinutes()).padStart(2,'0')};
const round=n=>Math.round(n*100)/100,f=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const dv=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(new Date(s))&&s>'2000'&&s<'2100',tv=s=>/^\d\d:\d\d$/.test(s);
const fd=d=>d.split('-').reverse().join('-'),dayN=d=>new Date(d+'T00:00:00').toLocaleDateString('ar-u-nu-latn',{weekday:'long'});
const ftm=t=>{if(!tv(t||''))return'';let[h,m]=t.split(':').map(Number);const s=h>=12?'م':'ص';h=h%12||12;return h+':'+String(m).padStart(2,'0')+' '+s};
const fdate=d=>dayN(d)+' '+fd(d),fdt=(d,t)=>fdate(d)+(ftm(t)?' '+ftm(t):'');
const prevM=k=>{let[y,m]=k.split('-').map(Number);if(!--m){m=12;y--}return y+'-'+String(m).padStart(2,'0')};
const mname=k=>new Date(k+'-01').toLocaleDateString('ar-u-nu-latn',{month:'long',year:'numeric'});
const toast=t=>{if(/^(تعذر|أدخل|غير|لا يمكن)/.test(t))snd('err');const x=$('#ts');x.textContent=t;x.style.display='block';clearTimeout(x.h);x.h=setTimeout(()=>x.style.display='none',3200)};
const z=()=>({EGP:0,SAR:0}),ad=(o,a,c)=>{o[c]+=a;return o},sub=(a,b)=>({EGP:a.EGP-b.EGP,SAR:a.SAR-b.SAR});
const fm=o=>'<bdi>'+f(o[S.set.base])+' '+CUR[S.set.base]+'</bdi>';
const dfm=(o,inv)=>{const l=[S.set.base].map(c=>[c,round(o[c])]).filter(x=>x[1]).map(([c,v])=>`<span class=${(v>0)!==!!inv?'r':'g'}>${v>0?'+':''}${f(v)} ${CUR[c]}</span>`);return'<bdi>'+(l.join(' ')||'0 '+CUR[S.set.base])+'</bdi>'};
const TX=()=>S.tx.filter(x=>x.c===S.set.base),DBT=()=>S.debts.filter(d=>d.c===S.set.base),GL=()=>S.goals.filter(g=>g.c===S.set.base);
const sumTx=fn=>TX().filter(fn).reduce((o,x)=>ad(o,x.a,x.c),z());
const paid=d=>S.pays.filter(p=>p.did===d.id).reduce((a,p)=>a+p.a,0),rem=d=>Math.max(0,round(d.a-paid(d)));
const st=d=>rem(d)<=0?['مسدد بالكامل','g']:paid(d)>0?['مسدد جزئيًا','o']:['مفتوح','p'];
const dn=d=>e(d.p)+(d.desc?' ( '+e(d.desc)+' )':'');
const owed=dir=>DBT().filter(d=>d.dir===dir).reduce((o,d)=>ad(o,rem(d),d.c),z());
const dT=n=>n===1?'يوم':n===2?'يومين':n<=10?n+' أيام':n+' يومًا',mT=n=>n===1?'شهر':n===2?'شهرين':n<=10?n+' أشهر':n+' شهرًا';
function ago(ds){const[a,b,c]=ds.split('-').map(Number),n=new Date(today()+'T00:00:00'),td=Math.round((n-new Date(ds+'T00:00:00'))/864e5);if(td<0)return'تاريخ قادم';if(!td)return'اليوم';
 let mm=(n.getFullYear()-a)*12+n.getMonth()+1-b,dy=n.getDate()-c;
 if(dy<0){mm--;dy=Math.round((n-new Date(a,b-1+mm,Math.min(c,new Date(a,b+mm,0).getDate())))/864e5)}
 return 'منذ '+(mm<=0?dT(td):mT(mm)+(dy?' و'+dT(dy):''))}
const stx=d=>{const[s,k]=st(d);return rem(d)>0?[ago(d.d),k]:[s,k]};
const byT=(a,b)=>(b.d+(b.tm||'')).localeCompare(a.d+(a.tm||''));
/* ---------- forms ---------- */
const close=()=>{const m=$('#m');m.classList.remove('on');m.innerHTML='';if(pend)location.reload()};
function form(title,fields,v,ok,del){const m=$('#m');v={...v};if(!v.dt&&v.d)v.dt=v.d+'T'+(v.tm||nowT());
 m.innerHTML=`<div class=sh><h3>${title}</h3><form>${fields.map(x=>{const o=(x.o||[]).map(o=>Array.isArray(o)?o:[o,o]);return `<label>${x.l}${x.t==='sel'?`<select name=${x.k}>${o.map(o=>`<option value="${e(o[0])}" ${v[x.k]==o[0]?'selected':''}>${e(o[1])}</option>`).join('')}</select>`:x.t==='ta'?`<textarea name=${x.k} rows=2>${e(v[x.k]||'')}</textarea>`:`<input name=${x.k} type=${x.t||'text'} ${x.t==='number'?'step=any inputmode=decimal min=0':''} ${x.t==='password'?'inputmode=numeric autocomplete=off':''} value="${e(v[x.k]??'')}">`}</label>`}).join('')}<p class=er></p><div class=row><button class="b p">حفظ</button><button type=button class=b data-a=x>إلغاء</button>${del?'<button type=button class="b d" id=dl>حذف</button>':''}</div></form></div>`;
 m.classList.add('on');const fm=m.querySelector('form');
 fm.querySelectorAll('input[type=datetime-local]').forEach(i=>{const s=document.createElement('small');i.after(s);const u=()=>s.textContent=dv(i.value.slice(0,10))?fdt(i.value.slice(0,10),i.value.slice(11,16)):'';i.addEventListener('input',u);i.addEventListener('change',u);u()});
 fm.onsubmit=async ev=>{ev.preventDefault();const b=fm.querySelector('.p');if(b.disabled)return;const d=Object.fromEntries(new FormData(fm));if(d.dt){d.d=d.dt.slice(0,10);d.tm=d.dt.slice(11,16)}const er=await ok(d);if(er){fm.querySelector('.er').textContent=er;return}b.disabled=true;await save();snd('ok');close();render()};
 if(del)$('#dl').onclick=async()=>{if(await ask('تأكيد الحذف؟')){del();await save();close();render()}}}
const amt=d=>{const a=+d.a;return a>0&&isFinite(a)&&a<1e12?round(a):0};
const CURS=[['EGP','جنيه مصري'],['SAR','ريال سعودي']];
function txForm(id){const x=S.tx.find(x=>x.id===id),v=x||{c:S.set.base,d:today(),tm:nowT(),m:'نقدي',cat:S.cats.exp[0]};
 form(x?'تعديل مصروف':'إضافة مصروف',[{k:'a',l:'المبلغ',t:'number'},{k:'cat',l:'التصنيف',t:'sel',o:S.cats.exp},{k:'desc',l:'الوصف'},{k:'dt',l:'التاريخ والوقت',t:'datetime-local'},{k:'m',l:'طريقة الدفع',t:'sel',o:METH},{k:'n',l:'ملاحظات',t:'ta'}],v,d=>{
  const a=amt(d);if(!a)return'أدخل مبلغًا صحيحًا أكبر من صفر';if(!dv(d.d))return'التاريخ غير صحيح';if(!tv(d.tm))return'أدخل الساعة';
  const o={id:x?.id||uid(),t:'exp',a,c:S.set.base,by:x?x.by:WHO(),cat:d.cat,desc:d.desc.trim(),d:d.d,tm:d.tm,m:d.m,n:d.n.trim()};OP.y=d.d.slice(0,4);OP.m=d.d.slice(0,7);x?Object.assign(x,o):S.tx.push(o)},x&&(()=>{S.tx=S.tx.filter(y=>y.id!==id)}))}
function debtForm(dir,id){const x=S.debts.find(x=>x.id===id);dir=x?x.dir:dir;const v=x||{c:S.set.base,d:today(),tm:nowT()};
 form((x?'تعديل':'إضافة')+(dir==='me'?' دين لي':' دين عليّ'),[{k:'p',l:dir==='me'?'اسم المدين (من أقرضته)':'اسم الدائن (من اقترضت منه)'},{k:'a',l:'المبلغ',t:'number'},{k:'dt',l:'تاريخ الدين والوقت',t:'datetime-local'},{k:'desc',l:'السبب / الوصف'},{k:'n',l:'ملاحظات',t:'ta'}],v,d=>{
  const a=amt(d);if(!d.p.trim())return'أدخل اسم الشخص';if(!a)return'أدخل مبلغًا صحيحًا أكبر من صفر';if(!dv(d.d))return'تاريخ الدين غير صحيح';if(!tv(d.tm))return'أدخل الساعة';
  if(x&&a<paid(x))return'المبلغ أقل من المسدد فعليًا ('+f(paid(x))+')';
  const o={id:x?.id||uid(),dir,p:d.p.trim(),ph:x?.ph||'',a,c:x?x.c:S.set.base,by:x?x.by:WHO(),d:d.d,tm:d.tm,desc:d.desc.trim(),n:d.n.trim()};x?Object.assign(x,o):S.debts.push(o)},
  x&&(()=>{S.debts=S.debts.filter(y=>y.id!==id);S.pays=S.pays.filter(p=>p.did!==id)}))}
function payForm(did){const d=S.debts.find(x=>x.id===did),r=rem(d);
 form((d.dir==='me'?'تسجيل تحصيل من ':'تسجيل سداد إلى ')+e(d.p),[{k:'a',l:`المبلغ (المتبقي ${f(r)} ${CUR[d.c]})`,t:'number'},{k:'dt',l:'التاريخ والوقت',t:'datetime-local'},{k:'m',l:'طريقة الدفع',t:'sel',o:METH},{k:'n',l:'ملاحظات',t:'ta'}],{a:r,d:today(),tm:nowT(),m:'نقدي'},dd=>{
  const a=amt(dd);if(!a)return'أدخل مبلغًا صحيحًا';if(a>rem(d)+.001)return'المبلغ أكبر من المتبقي ('+f(rem(d))+')';if(!dv(dd.d))return'التاريخ غير صحيح';if(!tv(dd.tm))return'أدخل الساعة';
  if(S.pays.some(p=>p.did===did&&p.a===a&&p.d===dd.d&&p.tm===dd.tm&&p.m===dd.m&&p.n===dd.n.trim()))return'عملية سداد مطابقة مسجلة بالفعل';
  const left=round(rem(d)-a);S.pays.push({id:uid(),did,a,d:dd.d,tm:dd.tm,m:dd.m,n:dd.n.trim(),by:WHO()});
  if(d.dir==='me')toast(left>0?`تم التحصيل — باقي ${f(left)} ${CUR[d.c]}`:'تم التحصيل بالكامل')})}
function showDebt(id){const d=S.debts.find(x=>x.id===id);if(!d)return close();const[s,k]=stx(d),m=$('#m');let run=d.a;
 const ps=S.pays.filter(p=>p.did===id).sort((a,b)=>(a.d+(a.tm||'')).localeCompare(b.d+(b.tm||''))).map(p=>({...p,left:round(run-=p.a)})).reverse();
 m.innerHTML=`<div class=sh><h3>${dn(d)} <span class=${k}>· ${s}</span></h3>${d.ph?`<small>${e(d.ph)}</small>`:''}<div class="gr" style="margin:10px 0"><div class=c><small>المبلغ</small><b>${f(d.a)} ${CUR[d.c]}</b></div><div class=c><small>المسدد</small><b class=g>${f(paid(d))} ${CUR[d.c]}</b></div><div class=c><small>الباقي</small><b class=r>${f(rem(d))} ${CUR[d.c]}</b></div><div class=c><small>تاريخ الدين</small><b style="font-size:13px">${fdt(d.d,d.tm)}</b></div></div>
 <small>${d.dir==='me'?'دين لي':'دين عليّ'}</small><h3 style="margin-top:14px">سجل السداد</h3>${ps.map(p=>`<div class=it><div><b>${f(p.a)} ${CUR[d.c]}</b><small>${fdt(p.d,p.tm)} · ${e(p.m)} ${e(p.n)}${p.by?' · '+e(p.by):''}</small><small class=${p.left>0?'o':'g'}>${p.left>0?'باقي بعد هذه الدفعة: '+f(p.left)+' '+CUR[d.c]:'تم السداد بالكامل'}</small></div><button class="b d" data-a=dp data-i=${p.id} data-j=${id}>حذف</button></div>`).join('')||'<small>لا توجد عمليات سداد</small>'}
 <div class=row>${rem(d)>0?`<button class="b p" data-a=pay data-i=${id}>تسجيل سداد</button>`:''}<button class=b data-a=edb2 data-i=${id}>تعديل</button><button class=b data-a=x>إغلاق</button></div></div>`;m.classList.add('on')}
/* ---------- views ---------- */
const txi=(x,full)=>`<div class="it x" data-a=etx data-i=${x.id}><div><b>${e(x.desc||x.cat)}</b><small>${e(x.cat)} · ${fdt(x.d,x.tm)} · ${e(x.m)}${x.by?' · '+e(x.by):''}</small></div><span class=r><bdi>${f(x.a)} ${CUR[x.c]}</bdi></span></div>`;
function home(){const cc=S.set.base,t=today(),m=t.slice(0,7),pm=prevM(m),td=sumTx(x=>x.d===t),exp=sumTx(x=>x.d.startsWith(m)),pe=sumTx(x=>x.d.startsWith(pm)),me=owed('me'),i=owed('i'),a=exp[cc],b=pe[cc];
 const cp=b===0?(a?'لا مصروفات في الشهر السابق':'—'):`${a>=b?'أعلى':'أقل'} بنسبة ${f(Math.abs(a-b)/b*100)}% من الشهر السابق`;
 return `<img src="${e(BR.logo||'icon-192.png')}" alt="" style="width:96px;height:96px;object-fit:contain;display:block;margin:0 auto 8px"><h1 style="text-align:center">${e(BR.name)}</h1><h3 style="text-align:center">مرحباً ${e(localStorage.getItem('fn:'+ME.id)||WHO())}</h3>${balCard()}<div class="c hero"><div style="display:flex;justify-content:space-between;align-items:center"><button class=ib data-a=dayh aria-label="إخفاء أو إظهار">${ico(localStorage.getItem('hideDay')?'eyeoff':'eye')}</button><small>مصروفات اليوم · ${fdate(t)}</small></div><h2 class=r>${localStorage.getItem('hideDay')?'<bdi>••••••</bdi>':fm(td)}</h2></div>
 <div class=gr><div class=c><small>مصروفات شهر ${mname(m)}</small><b class=r>${fm(exp)}</b></div><div class=c><small>الفرق عن الشهر الماضي</small><b>${dfm(sub(exp,pe))}</b></div>${HD()?'':`<div class=c><small>ديون مستحقة لي</small><b class=g>${fm(me)}</b></div><div class=c><small>ديون مستحقة عليّ</small><b class=r>${fm(i)}</b></div>`}</div>
  
 <div class=c><div class=row style="margin:0 0 6px;align-items:center"><button class=ib data-a=chp>›</button><h3 style="flex:1;text-align:center;margin:0">مصروفات الأشهر</h3><button class=ib data-a=chn ${CH.off?'':'disabled style="opacity:.35"'}>‹</button></div>${chart()}</div><div class=c><h3>آخر المصروفات</h3>${TX().sort(byT).slice(0,5).map(x=>txi(x,1)).join('')||'<small>ابدأ بإضافة أول مصروف</small>'}</div>`}
let OP={y:null,m:null};
const txs=()=>`<h1>المصروفات</h1><input id=sq data-q=F placeholder="بحث..." value="${e(F.q)}"><div id=lst style="margin-top:10px">${txl()}</div><button class="b p w" data-a=exp>＋ إضافة مصروف</button>`;
function dl2(){const q=D.q.trim().toLowerCase(),s=D.s,dy=s==='new'||s==='old';let last='';
 const L=S.debts.filter(d=>d.dir===D.tab&&d.c===S.set.base&&(!q||(d.p+d.desc).toLowerCase().includes(q))).sort(s==='old'?(a,b)=>byT(b,a):s==='big'?(a,b)=>b.a-a.a:s==='small'?(a,b)=>a.a-b.a:byT);
 return L.map(d=>{const[t,k]=stx(d),sep=dy&&d.d!==last?(last=d.d,`<div class=sep>${fdate(d.d)}</div>`):'';return sep+`<div class=c data-a=sd data-i=${d.id}><div class=it style="border:0;padding:0"><div><b>${dn(d)}</b><small>${fdt(d.d,d.tm)}${d.by?' · '+e(d.by):''}</small></div><span class=${k}>${t}</span></div><div class=it style="border:0;padding:4px 0 0"><small>المبلغ ${f(d.a)} ${CUR[d.c]} · المسدد ${f(paid(d))} ${CUR[d.c]}</small><b>${d.dir==='me'&&paid(d)>0&&rem(d)>0?'باقي ':''}${f(rem(d))} ${CUR[d.c]}</b></div><div class=bar><i style="width:${Math.min(100,paid(d)/d.a*100)}%"></i></div></div>`}).join('')||'<small>لا توجد ديون</small>'}
const rng=()=>{const t=today(),y=t.slice(0,4),m=t.slice(0,7);if(R.p==='pm'){const p=prevM(m);return[p+'-01',p+'-31']}if(R.p==='y')return[y+'-01-01',y+'-12-31'];if(R.p==='c')return[R.from||'0000',R.to||'9999'];return[m+'-01',m+'-31']};
function reports(){const cc=S.set.base,[a,b]=rng(),inR=x=>x.d>=a&&x.d<=b,kl=R.g==='d'?10:R.g==='m'?7:4,cats={},gp={},pp={};let tot=0,n=0,mxv=0;
 S.tx.filter(x=>inR(x)&&x.c===cc).forEach(x=>{tot+=x.a;n++;mxv=Math.max(mxv,x.a);{const w=x.by||'غير محدد';pp[w]=(pp[w]||0)+x.a}cats[x.cat]=(cats[x.cat]||0)+x.a;const k=x.d.slice(0,kl);gp[k]=(gp[k]||0)+x.a});
 const cm=Math.max(1,...Object.values(cats)),other=S.tx.some(x=>inR(x)&&x.c!==cc),pays=S.pays.filter(p=>inR(p)&&(S.debts.find(d=>d.id===p.did)||{}).c===cc).sort(byT);
 return `<h1>التقارير</h1><div class=c><label style="margin:0">الفترة<select data-r=p>${[['m','هذا الشهر'],['pm','الشهر الماضي'],['y','هذه السنة'],['c','مخصصة']].map(o=>`<option value=${o[0]} ${R.p===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></label>${R.p==='c'?`<div class=row><input type=date data-r=from value="${R.from}"><input type=date data-r=to value="${R.to}"></div>`:''}
 <label>تجميع الجدول حسب<select data-r=g>${[['d','اليوم'],['m','الشهر'],['y','السنة']].map(o=>`<option value=${o[0]} ${R.g===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></label></div>
 
 <div class=gr><div class=c><small>إجمالي المصروفات</small><b class=r>${f(tot)} ${CUR[cc]}</b></div><div class=c><small>عدد العمليات</small><b>${n}</b></div><div class=c><small>متوسط المصروف</small><b>${f(n?round(tot/n):0)} ${CUR[cc]}</b></div><div class=c><small>أكبر مصروف</small><b>${f(mxv)} ${CUR[cc]}</b></div></div>
 ${Object.keys(pp).length>1||(Object.keys(pp)[0]&&Object.keys(pp)[0]!=='غير محدد')?`<div class=c style="margin-top:10px"><h3>المصروفات حسب الفرد</h3>${Object.entries(pp).sort((x,y)=>y[1]-x[1]).map(([k,v])=>`<div style="margin-top:8px"><div class=it style="border:0;padding:0"><span>${e(k)}</span><b>${f(v)} ${CUR[cc]}</b></div><div class=bar><i style="width:${v/tot*100}%"></i></div></div>`).join('')}</div>`:''}
 <div class=c style="margin-top:10px"><h3>المصروفات حسب التصنيف</h3>${Object.entries(cats).sort((x,y)=>y[1]-x[1]).map(([k,v])=>`<div style="margin-top:8px"><div class=it style="border:0;padding:0"><span>${e(k)}</span><b>${f(v)} ${CUR[cc]}</b></div><div class=bar><i style="width:${v/cm*100}%;background:var(--r)"></i></div></div>`).join('')||'<small>لا بيانات</small>'}</div>
 <div class=c><h3>المصروفات حسب الفترة</h3><table>${Object.keys(gp).sort().reverse().map(k=>`<tr><td>${R.g==='d'?fdate(k):k}</td><td class=r>${f(gp[k])} ${CUR[cc]}</td></tr>`).join('')||'<tr><td>لا بيانات</td></tr>'}</table></div>
 
 <div class=row><button class=b style="flex:1" data-a=ex data-i=tx>تصدير المصروفات</button></div><small style="margin-top:6px">ملفات CSV تفتح مباشرة في Excel.</small>`}
const V={h:home,t:txs,d:()=>HD()?home():debts(),v:savings,r:()=>reports()+`<div class=c style="margin-top:10px"><label>تقرير الشهر<input type=month id=pm value="${cm()}"></label><button class="b p w" data-a=pdf>تقرير PDF شهري</button></div>`,s:()=>settings()},NAV=[['h','⌂','الرئيسية'],['t','≡','المصروفات'],['d','⇄','الديون'],['v','◆','الادخار'],['r','▥','التقارير'],['s','⚙','الإعدادات']];
function userRender(){$('#app').innerHTML=V[T]();$('#nv').innerHTML=NAV.filter(n=>!(HD()&&n[0]==='d')).map(n=>`<button class="${T===n[0]?'on':''}" data-a=tab data-i=${n[0]}><i>${n[1]}</i>${n[2]}</button>`).join('')}
function theme(){document.documentElement.dataset.t=S.set.light?'l':'';$('meta[name=theme-color]').content=S.set.light?'#ecfbfa':'#042f3a'}
/* ---------- export / backup ---------- */
const csv=r=>'\ufeff'+r.map(x=>x.map(c=>{c=String(c??'');if(/^[=+@]/.test(c))c="'"+c;return `"${c.replace(/"/g,'""')}"`}).join(',')).join('\r\n');
async function dl(name,text,mime){const b=new Blob([text],{type:mime}),fl=new File([b],name,{type:mime});
 if(navigator.canShare?.({files:[fl]})){try{await navigator.share({files:[fl]});return}catch(x){if(x.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}
const EX={tx:()=>['expenses.csv',csv([['التاريخ','اليوم','الساعة','المبلغ','العملة','التصنيف','الوصف','طريقة الدفع','ملاحظات'],...S.tx.map(x=>[fd(x.d),dayN(x.d),ftm(x.tm),x.a,x.c,x.cat,x.desc,x.m,x.n])])],
 db:()=>['debts.csv',csv([['النوع','الشخص','الهاتف','المبلغ','العملة','تاريخ الدين','الساعة','المسدد','الباقي','الحالة','الوصف'],...S.debts.map(d=>[d.dir==='me'?'لي':'عليّ',d.p,d.ph,d.a,d.c,fd(d.d),ftm(d.tm),paid(d),rem(d),st(d)[0],d.desc])])],
 py:()=>['payments.csv',csv([['التاريخ','اليوم','الساعة','الشخص','النوع','المبلغ','العملة','طريقة الدفع','ملاحظات'],...S.pays.map(p=>{const d=S.debts.find(x=>x.id===p.did)||{};return[fd(p.d),dayN(p.d),ftm(p.tm),d.p,d.dir==='me'?'تحصيل':'سداد',p.a,d.c,p.m,p.n]})])]};
async function restore(file){if(!file)return;try{const j=JSON.parse(await file.text());if(!Array.isArray(j.tx)||!Array.isArray(j.debts)||!Array.isArray(j.pays)||!j.set)throw 0;
 if(!await ask('سيتم استبدال كل البيانات الحالية ببيانات النسخة. متابعة؟'))return;S={...S,...j,set:{...S.set,...j.set}};S.tx=S.tx.filter(x=>x.t!=='inc');for(const[m,o]of Object.entries(S.bud||{}))for(const c in o)SETB.add(m+'|'+c);await save();theme();render();toast('تمت الاستعادة')}catch{toast('ملف النسخة غير صالح')}}
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const lock=()=>{if(SUP||!ME||!S.set.pin)return;$('#lk').classList.add('on');$('#pi').value='';setTimeout(()=>$('#pi').focus(),50)};
/* ---------- actions ---------- */
const A={tab:d=>{T=d.i;render();scrollTo(0,0)},x:close,exp:()=>txForm(),dme:()=>debtForm('me'),di:()=>debtForm('i'),rep:()=>{T='r';render()},ops:()=>{T='t';render()},
 etx:d=>txForm(d.i),sd:d=>showDebt(d.i),edb2:d=>debtForm(0,d.i),pay:d=>payForm(d.i),tg:d=>{H[d.i]=!H[d.i];$('#lst').innerHTML=txl()},oy:d=>{OP.y=OP.y===d.i?null:d.i;OP.m=null;$('#lst').innerHTML=txl()},om:d=>{OP.m=OP.m===d.i?null:d.i;$('#lst').innerHTML=txl()},
 dp:async d=>{if(await ask('حذف عملية السداد؟')){S.pays=S.pays.filter(p=>p.id!==d.i);await save();showDebt(d.j);render()}},
 dt:d=>{D.tab=d.i;render()},dc:d=>{D.c=D.c===d.i?'':d.i;render()},ex:async d=>{const[n,t]=EX[d.i]();await dl(n,t,'text/csv')},
 payq(){const l=DBT().filter(d=>rem(d)>0);if(!l.length)return toast('لا توجد ديون مفتوحة');const m=$('#m');m.innerHTML=`<div class=sh><h3>اختر الدين</h3>${l.map(d=>`<div class=it data-a=pay data-i=${d.id}><div><b>${dn(d)}</b><small>${d.dir==='me'?'لي':'عليّ'}</small></div><span><bdi>${f(rem(d))} ${CUR[d.c]}</bdi></span></div>`).join('')}<button class="b w" data-a=x>إغلاق</button></div>`;m.classList.add('on')},
 pin(){form('قفل PIN',[{k:'p',l:'رمز جديد (4 إلى 6 أرقام)',t:'password'}],{},async d=>{if(!/^\d{4,6}$/.test(d.p))return'الرمز 4 إلى 6 أرقام';S.set.salt=uid();S.set.pv=2;S.set.pin=await hp(S.set.salt,d.p)})},
 nopin:async()=>{if(await ask('إزالة القفل؟')){S.set.pin=S.set.salt=null;await save();render()}},
 bk:()=>dl('finance-backup-'+today()+'.json',JSON.stringify(S),'application/json'),rs:()=>$('#fi').click(),
 rst:async()=>{if(await ask('سيتم مسح كل البيانات نهائيًا. هل أنت متأكد؟')&&await ask('تأكيد أخير: صدّرت نسخة احتياطية؟')){S.tx=[];S.debts=[];S.pays=[];S.goals=[];S.sv=[];S.bud={};await save();render()}},upd:()=>{toast('جارٍ التحقق...');chk(1)}};
document.addEventListener('click',ev=>{if(ev.target.id==='m')return close();const t=ev.target.closest('[data-a]');if(t)A[t.dataset.a]?.(t.dataset)});
document.addEventListener('input',ev=>{const t=ev.target;if(t.dataset.q){(t.dataset.q==='F'?F:D).q=t.value;$('#lst').innerHTML=t.dataset.q==='F'?txl():dl2()}});
document.addEventListener('change',async ev=>{const t=ev.target;
 if(t.dataset.s){S.set[t.dataset.s]=t.type==='checkbox'?+t.checked:t.value;await save();theme();render()}
 if(t.dataset.r){R[t.dataset.r]=t.value;render()}if('ds'in t.dataset){D.s=t.value;render()}if(t.id==='fi')restore(t.files[0])});
let pinF=0,pinU=0;$('#lk form').onsubmit=async ev=>{ev.preventDefault();if(Date.now()<pinU){$('#pe').textContent='محاولات كثيرة، انتظر '+Math.ceil((pinU-Date.now())/1e3)+' ثانية';return}const v=$('#pi').value,hh=S.set.pv===2?await hp(S.set.salt,v):await sha(S.set.salt+v);if(hh===S.set.pin){pinF=0;$('#lk').classList.remove('on');$('#pe').textContent=''}else{if(++pinF>=5){pinF=0;pinU=Date.now()+3e4}$('#pe').textContent='الرمز غير صحيح';$('#pi').value=''}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else{if(hid&&Date.now()-hid>6e4)lock();chk();newDay();sync()}});
let dayK=today();const newDay=()=>{if(today()!==dayK){dayK=today();if(!$('#m').classList.contains('on'))render()}};setInterval(newDay,3e4);
/* ---------- auto update ---------- */
const reload=()=>{if($('#m').classList.contains('on'))pend=1;else location.reload()};
async function chk(manual){try{const t=(await(await fetch('index.html',{cache:'no-store'})).text())+(await(await fetch('app.js',{cache:'no-store'})).text());let h=0;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;
 const o=localStorage.getItem('h');localStorage.setItem('h',h);if(o&&o!=h){toast('تم تحديث التطبيق');setTimeout(reload,800)}else if(manual)toast('أنت على آخر إصدار')}catch{if(manual)toast('تعذر التحقق (لا يوجد اتصال)')}}
if('serviceWorker'in navigator){const had=navigator.serviceWorker.controller;let rl=0;
 navigator.serviceWorker.register('sw.js').then(r=>{r.update();setInterval(()=>r.update(),3e5)}).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had||rl)return;rl=1;reload()})}

/* ================= الحسابات والإدارة ووضع الدعم ================= */
let ME=null,SUP=null,LOADED=false,BR={name:'أموالي',logo:'',reg:true},AU={m:'in',ph:''},AV={t:sessionStorage.getItem('av')||'st',q:'',h:0};
try{SUP=JSON.parse(localStorage.getItem('sup')||'null')}catch{}
const dev=()=>{const u=navigator.userAgent||'';return{type:/iPad|Tablet/.test(u)?'تابلت':/Mobi|Android|iPhone/.test(u)?'موبايل':'كمبيوتر',os:/Android/.test(u)?'Android':/iPhone|iPad|iPod/.test(u)?'iOS':/Windows/.test(u)?'Windows':/Mac OS/.test(u)?'macOS':/Linux/.test(u)?'Linux':'غير معروف',br:/Edg\//.test(u)?'Edge':/OPR\//.test(u)?'Opera':/Chrome\//.test(u)?'Chrome':/Firefox\//.test(u)?'Firefox':/Safari\//.test(u)?'Safari':'غير معروف'}};
const okImg=s=>/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(s||'');
const hp=async(salt,p)=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']);return[...new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:150000},k,256))].map(b=>b.toString(16).padStart(2,'0')).join('')};
const norm=p=>{p=String(p||'').replace(/[\s\-()]/g,'');if(p.startsWith('00'))p='+'+p.slice(2);else if(/^01\d{9}$/.test(p))p='+20'+p.slice(1);else if(/^05\d{8}$/.test(p))p='+966'+p.slice(1);return /^\+\d{8,15}$/.test(p)?p:''};
const vU=u=>/^[a-z0-9_.\-\u0621-\u064A\u0660-\u0669]{3,20}$/.test(u),vP=p=>typeof p==='string'&&p.length>=8&&p.length<=72&&/\p{L}/u.test(p)&&/\d/.test(p);
const COLS=[['tx','مصروف',x=>`${x.cat} ${x.a} ${x.c}`],['debts','دين',x=>`${x.p} ${x.a} ${x.c}`],['pays','سداد',x=>`${x.a}`]];
function diffS(o,n){const ch=[];o=o||{};for(const[k,nm,lb]of COLS){const om=new Map((o[k]||[]).map(x=>[x.id,x])),nw=new Map((n[k]||[]).map(x=>[x.id,x]));for(const[id,x]of nw){const y=om.get(id);if(!y)ch.push({op:'إضافة '+nm,label:lb(x)});else if(JSON.stringify(y)!==JSON.stringify(x))ch.push({op:'تعديل '+nm,label:lb(x)})}for(const[id,y]of om)if(!nw.has(id))ch.push({op:'حذف '+nm,label:lb(y)})}if(o.set&&JSON.stringify(o.set)!==JSON.stringify(n.set))ch.push({op:'تعديل الإعدادات',label:''});return ch}
/* ---------- النسخة التجريبية (محلية، غير آمنة، للمعاينة فقط) ---------- */
const DB=IDB('fin-demo2');let dbo=null;
const dsv=()=>DB('readwrite',s=>s.put(dbo,'db')),dpub=u=>({id:u.id,username:u.username,phone:u.phone,role:u.role,status:u.status});
async function mk(username,pass,phone,role='user'){const salt=uid();dbo.users.push({id:uid(),username,phone,salt,h:await hp(salt,pass),role,status:'active',plan:'free',created:Date.now(),last:null})}
async function dload(){if(dbo)return;dbo=await DB('readonly',s=>s.get('db'));if(!dbo){dbo={users:[],data:{},notif:[],fails:[],audit:[],ses:null,set:{app:'أموالي',logo:'',reg:1,nlog:1,nfail:1},plans:['free','pro','premium'].map((id,i)=>({id,name:['Free','Pro','Premium'][i],price:0,cur:'EGP',active:+!i,features:{},limits:{}}))};await mk('admin','admin123','','admin');await dsv()}}
const alog=(action,target,detail='')=>dbo.audit.unshift({at:Date.now(),actor:ME.username,target:target||'',action,detail});
const DEMO={
 async init(){await dload();const u=dbo.users.find(x=>x.id===dbo.ses&&x.status==='active');return u?dpub(u):null},
 async brand(){await dload();return{name:dbo.set.app,logo:okImg(dbo.set.logo)?dbo.set.logo:'',reg:!!dbo.set.reg}},
 async signUp(u,p,ph){await dload();if(!dbo.set.reg)throw Error('التسجيل متوقف مؤقتًا');if(dbo.users.some(x=>x.username===u))throw Error('اسم المستخدم مستخدم بالفعل');if(dbo.users.some(x=>x.phone&&x.phone===ph))throw Error('رقم الهاتف مسجل بالفعل');await mk(u,p,ph);await dsv();return this.signIn(u,p)},
 async signIn(u,p){await dload();const x=dbo.users.find(y=>y.username===u),ok=!!x&&await hp(x.salt,p)===x.h;
  if(!ok||x.status!=='active'){if(dbo.set.nfail)dbo.fails.unshift({at:Date.now(),username:u.slice(0,40),why:ok?'حساب موقوف':'بيانات خاطئة',ip:'غير متاح (تجريبي)',...dev()});await dsv();throw Error(ok?'الحساب موقوف، تواصل مع الإدارة':'اسم المستخدم أو كلمة المرور غير صحيحة')}
  x.last=Date.now();dbo.ses=x.id;if(dbo.set.nlog&&x.role!=='admin')dbo.notif.unshift({at:x.last,username:x.username,phone:x.phone,ip:'غير متاح (تجريبي)',...dev()});await dsv();return dpub(x)},
 async out(){dbo.ses=null;await dsv()},
 async otpSend(ph){await dload();if(dbo.users.some(y=>y.phone&&ph&&y.phone===ph)){this.otp={tries:0,ph,code:String(Math.floor(1e5+Math.random()*9e5)),exp:Date.now()+3e5};toast('رمز تجريبي: '+this.otp.code+' (في النسخة الحقيقية يصل برسالة SMS ولا يظهر لأحد)')}},
 async otpVerify(ph,code,np){const o=this.otp;if(o&&++o.tries>5){this.otp=null;throw Error('محاولات كثيرة، اطلب رمزًا جديدًا')}if(!o||o.ph!==ph||o.exp<Date.now()||o.code!==code)throw Error('الرمز غير صحيح أو منتهي');const x=dbo.users.find(y=>ph&&y.phone===ph);x.salt=uid();x.h=await hp(x.salt,np);this.otp=null;await dsv();return this.signIn(x.username,np)},
 async setProfile(u,ph){const x=dbo.users.find(y=>y.id===ME.id);if(dbo.users.some(y=>y!==x&&y.username===u))throw Error('اسم المستخدم مستخدم بالفعل');if(dbo.users.some(y=>y!==x&&ph&&y.phone===ph))throw Error('رقم الهاتف مسجل بالفعل');x.username=u;x.phone=ph;await dsv();return dpub(x)},
 async setPass(o,n){const x=dbo.users.find(y=>y.id===ME.id);if(await hp(x.salt,o)!==x.h)throw Error('كلمة المرور الحالية غير صحيحة');x.salt=uid();x.h=await hp(x.salt,n);await dsv()},
 async suggest(t,w){await dload();dbo=await DB('readonly',x=>x.get('db'))||dbo;dbo.sugs=dbo.sugs||[];dbo.sugs.unshift({id:uid(),at:Date.now(),username:ME.username,who:w||'',body:t});await dsv()},
 async load(){dbo=await DB('readonly',s=>s.get('db'))||dbo;const id=SUP?SUP.tid:ME.id;REV=dbo.rev?.[id]||0;return dbo.data[id]||null},
 async save(s){dbo=await DB('readonly',x=>x.get('db'))||dbo;const id=SUP?SUP.tid:ME.id;if((dbo.rev?.[id]||0)!==REV)throw CONFLICT();if(SUP){if(Date.now()>SUP.exp)throw Error('انتهت جلسة الدعم');diffS(dbo.data[id],s).forEach(c=>dbo.audit.unshift({at:Date.now(),actor:ME.username,target:SUP.name,action:c.op,detail:c.label}))}dbo.data[id]=JSON.parse(JSON.stringify(s));dbo.rev=dbo.rev||{};dbo.rev[id]=++REV;await dsv()},
 async adm(a,p={}){await dload();const U=dbo.users.filter(u=>u.role==='user'),tg=()=>{const u=U.find(x=>x.id===p.id);if(!u)throw Error('المستخدم غير موجود');return u},pb=u=>({id:u.id,username:u.username,phone:u.phone,status:u.status,plan:u.plan,created:u.created,last:u.last});let r={ok:1};
  switch(a){
  case'stats':{const d=864e5,n=Date.now();return{total:U.length,active:U.filter(u=>u.status==='active').length,sus:U.filter(u=>u.status!=='active').length,new7:U.filter(u=>n-u.created<7*d).length,recent:U.filter(u=>u.last&&n-u.last<d).length}}
  case'users':{const q=(p.q||'').trim().toLowerCase();return U.filter(u=>!q||u.username.includes(q)||(u.phone||'').includes(q)||(p.qn&&u.phone===p.qn)).sort((a,b)=>b.created-a.created).map(pb)}
  case'status':{const u=tg();u.status=p.status;alog(p.status==='active'?'تفعيل حساب':'إيقاف حساب',u.username);break}
  case'del':{const u=tg();dbo.users=dbo.users.filter(x=>x!==u);delete dbo.data[u.id];alog('حذف حساب',u.username);break}
  case'edit':{const u=tg();if(dbo.users.some(x=>x!==u&&x.username===p.username))throw Error('اسم المستخدم مستخدم بالفعل');if(dbo.users.some(x=>p.phone&&x!==u&&x.phone===p.phone))throw Error('رقم الهاتف مسجل بالفعل');u.username=p.username;if(p.password){u.salt=uid();u.h=await hp(u.salt,p.password)}u.plan=p.plan;alog('تعديل حساب',u.username);break}
  case'sugs':return(dbo.sugs||[]).slice(0,200);case'sugdel':dbo.sugs=(dbo.sugs||[]).filter(x=>x.id!==p.id);alog('حذف اقتراح');break;case'notif':return dbo.notif.slice(0,100);case'fails':return dbo.fails.slice(0,100);case'audit':return dbo.audit.slice(0,200);
  case'getset':return{app:dbo.set.app,logo:dbo.set.logo,reg:!!dbo.set.reg,nlog:!!dbo.set.nlog,nfail:!!dbo.set.nfail,plans:dbo.plans.map(x=>({...x,n:U.filter(u=>u.plan===x.id).length}))};
  case'setset':{for(const k of['app','logo','reg','nlog','nfail'])if(k in p){if(k==='logo'&&p.logo&&!okImg(p.logo))throw Error('شعار غير صالح');dbo.set[k]=k==='app'||k==='logo'?String(p[k]).slice(0,k==='logo'?150000:60):+!!p[k]}alog('تعديل الإعدادات العامة');break}
  case'setplan':{const x=dbo.plans.find(y=>y.id===p.id);Object.assign(x,{name:p.name,price:p.price,cur:p.cur,active:p.active,features:p.features,limits:p.limits});alog('تعديل باقة','',x.name);break}
  case'supstart':{const u=tg();alog('بدء جلسة دعم',u.username);r={tid:u.id,name:u.username,exp:Date.now()+18e5};break}
  case'supend':alog('إنهاء جلسة دعم',p.name);break;
  default:throw Error('طلب غير معروف')}
  await dsv();return r}
};
/* ---------- Supabase (الإنتاج) ---------- */
const SB=()=>{if(!window.supabase)throw Error('تعذر تحميل مكتبة الخادم، تحقق من الاتصال');return window._sb=window._sb||supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storage:dualStore,storageKey:'amwali-auth'}})};
const em=u=>(/^[a-z0-9_.-]*$/.test(u)?u:'u+'+[...u].map(c=>c.charCodeAt(0).toString(36).padStart(2,'0')).join(''))+'@'+(CFG.domain||'users.moneyapp.app');
async function fn(a,b={},auth=true){const{data:{session}}=await SB().auth.getSession();const r=await fetch(CFG.url+'/functions/v1/api',{method:'POST',headers:{'Content-Type':'application/json',apikey:CFG.key,Authorization:'Bearer '+(auth&&session?session.access_token:CFG.key)},body:JSON.stringify({a,...b})});const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'تعذر تنفيذ العملية');return j}
const SUPA={
 async init(){const{data:{session}}=await SB().auth.getSession();if(!session)return null;try{return await this.prof(session.user.id)}catch{const c=JSON.parse(localStorage.getItem('mp')||'null');return c&&c.id===session.user.id?c:null}},
 async prof(id){const{data,error}=await SB().from('profiles').select('id,username,phone,role,status').eq('id',id).single();if(error)throw error;if(data.status!=='active'){await SB().auth.signOut();return null}localStorage.setItem('mp',JSON.stringify(data));return data},
 async brand(){const{data,error}=await SB().from('app_settings').select('key,value').in('key',['app_name','logo','reg_open']);if(error)throw error;const m=Object.fromEntries((data||[]).map(r=>[r.key,r.value]));return{name:m.app_name||'أموالي',logo:okImg(m.logo)?m.logo:'',reg:m.reg_open!==false}},
 async signUp(u,p){await fn('signup',{username:u,password:p},false);return this.signIn(u,p)},
 async signIn(u,p){try{await fn('login_check',{username:u},false)}catch(x){if(/كثيرة/.test(x.message))throw x}const{data,error}=await SB().auth.signInWithPassword({email:em(u),password:p});if(error){fn('log_login',{ok:false,username:u,dev:dev()},false).catch(()=>{});throw Error('اسم المستخدم أو كلمة المرور غير صحيحة')}const pr=await this.prof(data.user.id);if(!pr)throw Error('الحساب موقوف، تواصل مع الإدارة');fn('log_login',{ok:true,dev:dev()}).catch(()=>{});return pr},
 async out(){localStorage.removeItem('mp');await SB().auth.signOut();await dualStore.removeItem('amwali-auth')},
 async otpSend(ph){await SB().auth.signInWithOtp({phone:ph,options:{shouldCreateUser:false}})},
 async otpVerify(ph,c,np){const{data,error}=await SB().auth.verifyOtp({phone:ph,token:c,type:'sms'});if(error)throw Error('الرمز غير صحيح أو منتهي');const r=await SB().auth.updateUser({password:np});if(r.error)throw Error('تعذر تغيير كلمة المرور');const pr=await this.prof(data.user.id);if(!pr)throw Error('الحساب موقوف');fn('log_login',{ok:true,dev:dev()}).catch(()=>{});return pr},
 suggest:(t,w)=>fn('suggest',{text:t,who:w}),
 setProfile:async(u,ph)=>{const r=await fn('update_profile',{username:u,phone:ph});localStorage.setItem('mp',JSON.stringify(r));return r},
 async setPass(o,n){const{error}=await SB().auth.signInWithPassword({email:em(ME.username),password:o});if(error)throw Error('كلمة المرور الحالية غير صحيحة');const r=await SB().auth.updateUser({password:n});if(r.error)throw Error(r.error.message)},
 async load(){
  if(SUP){const r=await fn('sup_get',{sid:SUP.sid});REV=r.rev;BLOB={data:r.data,rev:r.rev};ROWS=new Map(r.rows.map(x=>[x.id,x]));CUID=null;return compose()}
  if(FAM&&FAM.member){const key='fam:'+FAM.owner;if(CUID!==key){CUID=key;ROWS=new Map;TXC=0}
   let r=await fn('fam_get',{since:TXC});if(r.head<TXC){ROWS=new Map;TXC=0;r=await fn('fam_get',{since:0})}
   for(const x of r.rows){ROWS.set(x.id,x);TXC=x.seq}REV=r.rev;BLOB=r.data?{data:r.data,rev:r.rev}:null;return compose()}
  const uid=ME.id,one=(t,f)=>SB().from(t).select(f).eq('user_id',uid).maybeSingle().then(r=>{if(r.error)throw r.error;return r.data});
  if(CUID!==uid){const c=await LC('readonly',s=>s.get('tx:'+uid)).catch(()=>null);CUID=uid;ROWS=new Map(c?.rows||[]);TXC=c?.cur||0;BLOB=null}
  /* المصروفات: ننزّل الصفوف التي تغيرت فقط */
  const head=(await one('entry_seq','seq'))?.seq||0;if(head<TXC){ROWS=new Map;TXC=0}
  let got=false;while(TXC<head){const{data,error}=await SB().from('entries').select('id,data,rev,deleted,seq').eq('user_id',uid).gt('seq',TXC).order('seq').limit(1000);if(error)throw error;if(!data.length)break;for(const r of data){ROWS.set(r.id,r);TXC=r.seq}got=true}
  if(got&&ME?.id===uid)await LC('readwrite',s=>s.put({cur:TXC,rows:[...ROWS]},'tx:'+uid)).catch(()=>{});
  const h=await one('user_data','rev');if(!h)BLOB=null;else if(!BLOB||BLOB.rev!==h.rev)BLOB=await one('user_data','data,rev');
  REV=BLOB?BLOB.rev:null;return compose()},
 async save(s){
  const{tx=[],...blob}=s,items=[],ids=new Set;
  for(const x of tx){ids.add(x.id);const r=ROWS.get(x.id);if(!r||r.deleted||cj(r.data)!==cj(x))items.push({id:x.id,rev:r?r.rev:null,data:x,deleted:false})}
  for(const r of ROWS.values())if(!r.deleted&&!ids.has(r.id))items.push({id:r.id,rev:r.rev,data:{},deleted:true});
  const changed=!BLOB||cj(blob)!==cj(BLOB.data);
  const mem=!SUP&&FAM&&FAM.member;
  if(SUP||mem){const noSet=o=>{const{set,...r}=o||{};return cj(r)},ch=mem?!BLOB||noSet(blob)!==noSet(BLOB.data):changed;
   if(!items.length&&!ch)return;
   /* دفعات صغيرة، والملف يُرسل مع آخر دفعة فقط */
   for(let i=0;;i+=500){const last=i+500>=items.length,r=await fn(SUP?'sup_put':'fam_put',{sid:SUP?.sid,data:last&&ch?blob:null,rev:REV,items:items.slice(i,i+500)});if(r.conflict)throw CONFLICT();if(last){REV=r.rev;if(ch)BLOB={data:copy(blob),rev:REV};return}}}
  for(let i=0;i<items.length;i+=500){const{error}=await SB().rpc('apply_entries',{p_user:ME.id,p_items:items.slice(i,i+500)});if(error){if(error.code==='23505'||error.message==='conflict')throw CONFLICT();throw error}}
  if(!changed)return;
  const t=SB().from('user_data'),row={data:blob,updated_at:new Date().toISOString()};
  const{data,error}=REV===null?await t.insert({user_id:ME.id,...row}).select('rev'):await t.update(row).eq('user_id',ME.id).eq('rev',REV).select('rev');
  if(error){if(error.code==='23505')throw CONFLICT();throw error}if(!data.length)throw CONFLICT();REV=data[0].rev;BLOB={data:copy(blob),rev:REV}},
 async adm(a,p={}){if(a==='supstart'){const r=await fn('adm_supstart',p);return{sid:r.sid,tid:p.id,name:r.username,exp:Date.parse(r.exp)}}return fn('adm_'+a,p)}
};
const API=PROD?SUPA:DEMO;
/* ---------- شاشة الدخول والتسجيل ---------- */
async function authSubmit(ev){ev.preventDefault();const f=Object.fromEntries(new FormData(ev.target)),er=$('#ae'),b=ev.target.querySelector('button.p'),m=AU.m;if(b.disabled)return;er.textContent='';b.disabled=true;
 try{
  if(m==='in'){const u=(f.u||'').trim().toLowerCase();if(!u||!f.p)throw Error('أدخل اسم المستخدم وكلمة المرور');ME=await API.signIn(u,f.p)}
  else if(m==='up'){const u=(f.u||'').trim().toLowerCase();const nm=['n1','n2','n3'].map(k=>(f[k]||'').trim());if(nm.some(x=>!x))throw Error('اكتب الاسم الأول والأوسط والأخير');if(!vU(u))throw Error('اسم المستخدم 3 إلى 20 حرفًا إنجليزيًا أو أرقامًا أو _ . -');if(!vP(f.p))throw Error('كلمة المرور 8 أحرف على الأقل وتحتوي حروفًا وأرقامًا');if(f.p!==f.p2)throw Error('كلمتا المرور غير متطابقتين');ME=await API.signUp(u,f.p);localStorage.setItem('fn:'+ME.id,nm[0]);localStorage.setItem('who',nm[0]);try{await SB().auth.updateUser({data:{first_name:nm[0],middle_name:nm[1],last_name:nm[2]}})}catch{}}
  else if(m==='fp'){const ph=norm(f.ph);if(!ph)throw Error('رقم الهاتف غير صحيح');await API.otpSend(ph);AU.ph=ph;AU.m='fp2';toast('إن كان الرقم مسجلًا فسيصلك رمز التحقق');return authRender()}
  else{if(!vP(f.p))throw Error('كلمة المرور 8 أحرف على الأقل وتحتوي حروفًا وأرقامًا');ME=await API.otpVerify(AU.ph,(f.c||'').trim(),f.p)}
  AU.m='in';await enter()
 }catch(x){er.textContent=x.message||'حدث خطأ';b.disabled=false}}
/* ---------- حساب المستخدم ---------- */
const acctCard=()=>SUP?'<div class=c><small>وضع الدعم: بيانات الحساب غير قابلة للتعديل</small></div>':`<div class=c><h3>الحساب</h3><div class=it style="gap:12px"><div style="display:flex;align-items:center;gap:12px">${uav(ME.username)}<small>الصورة الشخصية</small></div><div style="display:flex;gap:6px"><button class=b data-a=ph>تغيير</button>${myPh()?'<button class="b d" data-a=phx>إزالة</button>':''}</div></div><input type=file id=phf accept="image/*" hidden><div class=it><small>اسم المستخدم</small><b>${e(ME.username)}</b></div><div class=row><button class=b style="flex:1" data-a=prof>تعديل البيانات</button><button class=b style="flex:1" data-a=cpw>تغيير كلمة المرور</button></div><button class="b w d" data-a=logout>تسجيل الخروج</button></div>`;
async function enter(){try{await famInit();try{const n=(await SB().auth.getSession()).data.session.user.user_metadata.first_name;if(n)localStorage.setItem('fn:'+ME.id,n)}catch{}
if(ME.role==='admin'&&!SUP){S=DEF();LOADED=false;theme();return render()}
 await load();if(PROD&&!SUP&&LOADED&&!(S.tx.length||S.debts.length||S.pays.length))await legacy();restoreView();theme();render();lock();needWho()}
 catch(x){$('#nv').style.display='none';$('#app').innerHTML=`<div class=c style="margin-top:40px"><h3>تعذر تحميل بياناتك</h3><small>${e(x.message||'')}</small><button class="b p w" data-a=retry>إعادة المحاولة</button><button class="b w" data-a=logout>تسجيل الخروج</button></div>`}}
async function legacy(){try{const v=await IDB('fin')('readonly',s=>s.get('s'));if(v&&((v.tx||[]).length||(v.debts||[]).length)&&await ask('وجدنا بيانات مالية محفوظة على هذا الجهاز من النسخة السابقة. هل تريد استيرادها إلى حسابك؟')){S={...S,...v,set:{...S.set,...v.set}};S.tx=S.tx.filter(x=>x.t!=='inc');await save()}}catch{}}
function render0(){banner();if(!ME)return authRender();if(ME.role==='admin'&&!SUP)return admRender();$('#nv').style.display='';userRender()}
/* ---------- لوحة المدير ---------- */
const dfeed=(k,l,head,sub,empty)=>dgroup(k,l,x=>x.at,x=>`<div class=c><div>${head(x)}</div><small>${ts(x.at)}</small><small>${sub(x)}</small></div>`,empty);
const ts=t=>{if(!t)return'—';const d=new Date(t),s=new Date(d-d.getTimezoneOffset()*6e4).toISOString();return fdt(s.slice(0,10),s.slice(11,16))};
const ST={active:['نشط','g'],suspended:['موقوف','r']};
const feed=(l,a,b,empty)=>`<div class=c>${l.map(x=>`<div class=it><div>${a(x)}<small>${b(x)}</small></div><small>${ts(x.at)}</small></div>`).join('')||`<small>${empty}</small>`}</div>`;
/* تقسيم قوائم المدير: سنة ثم شهر ثم يوم */
const NV={us:{},nt:{},fl:{}},SHUT=new Set();
const isoL=t=>{const d=new Date(t||0);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
function dgroup(k,list,at,item,empty){if(!list.length)return`<div class=c><small>${empty}</small></div>`;
 const p=NV[k],l=[...list].sort((a,b)=>at(b)-at(a)),by=(arr,n)=>{const g={};arr.forEach(x=>(g[isoL(at(x)).slice(0,n)]??=[]).push(x));return Object.entries(g).sort((a,b)=>b[0].localeCompare(a[0]))};
 const card=(key,title,n)=>`<div class="c lnk" data-a=ndo data-i=${k} data-n=${key}><div><b>${title}</b><small>العدد: ${n}</small></div><i class=chv>‹</i></div>`,back=`<button class=b data-a=ndb data-i=${k}>رجوع</button>`;
 if(!p.y)return by(l,4).map(([y,a])=>card(y,'سنة '+y,a.length)).join('');
 const inY=l.filter(x=>isoL(at(x)).startsWith(p.y));
 if(!p.m)return back+by(inY,7).map(([m,a])=>card(m,mlab(m),a.length)).join('');
 return back+`<h3>${mlab(p.m)} ${p.y}</h3>`+by(inY.filter(x=>isoL(at(x)).startsWith(p.m)),10).map(([d,a])=>{const shut=SHUT.has(k+d);
  return`<div class="c lnk" data-a=ndt data-i=${k} data-n=${d}><b>${fdate(d)}</b><small>العدد: ${a.length} ${shut?'▸':'▾'}</small></div>${shut?'':a.map(item).join('')}`}).join('')}
async function ulist(){const q=AV.q.trim(),l=await API.adm('users',{q,qn:norm(q)});const card=u=>`<div class=c><div class=it style="border:0;padding:0"><div><b>${e(u.username)}</b><small>${e(u.plan||'free')}</small><small>إنشاء الحساب: ${ts(u.created)}</small><small>آخر دخول: ${ts(u.last)}</small></div><span class=${ST[u.status][1]}>${ST[u.status][0]}</span></div><div class=row style="flex-wrap:wrap"><button class="b p" style="min-width:150px" data-a=supstart data-i=${u.id} data-n=${e(u.username)}>الدخول إلى الحساب</button><button class=b data-a=aedit data-i=${u.id} data-n=${e(u.username)}>تعديل</button><button class=b data-a=astat data-i=${u.id} data-s=${u.status}>${u.status==='active'?'إيقاف':'تفعيل'}</button><button class="b d" data-a=adel data-i=${u.id} data-n=${e(u.username)}>حذف</button></div></div>`;return q?(l.map(card).join('')||'<small>لا توجد نتائج</small>'):dgroup('us',l,u=>u.created,card,'لا يوجد مستخدمون')||'<small>لا يوجد مستخدمون</small>'}
const ADM={
 async st(){const s=await API.adm('stats');return `<div class=gr>${[['إجمالي المستخدمين',s.total],['الحسابات النشطة',s.active],['الحسابات الموقوفة',s.sus],['تسجيلات جديدة (7 أيام)',s.new7],['سجّلوا دخولهم (24 ساعة)',s.recent]].map(x=>`<div class=c><small>${x[0]}</small><b style="font-size:22px">${x[1]}</b></div>`).join('')}</div>`},
 async us(){return `<input data-aq placeholder="بحث باسم المستخدم أو رقم الهاتف..." value="${e(AV.q)}"><div id=ul style="margin-top:10px">${await ulist()}</div>`},
 async nt(){return dfeed('nt',await API.adm('notif'),x=>`<b>${e(x.name||'بدون اسم')}</b> <small style="display:inline">اسم المستخدم: <bdi>${e(x.username)}</bdi></small>`,x=>`نوع الجوال: ${e(x.type||'')} · ${e(x.os||'')} · ${e(x.br||'')} · IP: <bdi>${e(x.ip||'—')}</bdi>`,'لا توجد إشعارات دخول')},
 async fl(){const l=await API.adm('fails'),now=Date.now(),c={};l.forEach(x=>{if(now-x.at<36e5)c[x.username]=(c[x.username]||0)+1});const sus=Object.entries(c).filter(([k,v])=>v>=5);
  return(sus.length?`<div class=c style="border-color:var(--r)"><b class=r>تنبيه أمني</b><small>محاولات دخول فاشلة متكررة خلال ساعة: ${sus.map(([k,v])=>e(k)+' ('+v+')').join('، ')}</small></div>`:'')+dfeed('fl',l,x=>`<b>${e(x.username||'—')}</b> <span class=r>${e(x.why||'')}</span>`,x=>`${e(x.type||'')} · ${e(x.os||'')} · ${e(x.br||'')} · IP: <bdi>${e(x.ip||'—')}</bdi>`,'لا توجد محاولات فاشلة')},
 async au(){return feed(await API.adm('audit'),x=>`<b>${e(x.actor)}</b> · ${e(x.action)}${x.target?' · '+e(x.target):''}`,x=>e(x.detail||''),'السجل فارغ')},
 async gs(){const g=await API.adm('getset');return `<div class=c><h3>عام</h3><label style="margin:0">اسم التطبيق<input data-gs=app value="${e(g.app)}"></label><label>شعار التطبيق (صورة صغيرة حتى 100KB)<input type=file accept="image/*" id=lgf></label>${okImg(g.logo)?`<img class=logo src="${e(g.logo)}" style="margin-top:8px"><button class="b w" data-a=lgx>إزالة الشعار</button>`:''}</div>
 <div class=c><h3>التسجيل والإشعارات</h3>${[['reg','السماح بتسجيل حسابات جديدة'],['nlog','تسجيل إشعارات الدخول الناجح']].map(x=>`<label style="display:flex;gap:8px;align-items:center"><input type=checkbox style="width:auto;margin:0" data-gs=${x[0]} ${g[x[0]]?'checked':''}>${x[1]}</label>`).join('')}</div>
 <div class=c><h3>الباقات (جاهزة للمستقبل)</h3><small>الاشتراكات غير مفعّلة: كل المستخدمين على Free بكل المزايا، ولا يوجد دفع ولا تحصيل.</small>${g.plans.map(p=>`<div class=it><div><b>${e(p.name)}</b><small>${f(p.price)} ${CUR[p.cur]||''} · ${p.active?'مفعّلة':'غير مفعّلة'} · ${p.n||0} مستخدم</small></div><button class=b data-a=asp data-i=${p.id}>تعديل</button></div>`).join('')}</div>`}
};
function admRender(){$('#nv').style.display='none';document.title=BR.name;const tabs=[['st','الإحصائيات'],['us','المستخدمون'],['nt','الإشعارات'],['fl','دخول فاشل'],['au','سجل التدقيق'],['gs','الإعدادات']];
 $('#app').innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><h1>لوحة المدير</h1><button class=b data-a=logout>خروج</button></div><div class="tabs sc">${tabs.map(t=>`<button class="${AV.t===t[0]?'on':''}" data-a=at data-i=${t[0]}>${t[1]}</button>`).join('')}</div><div id=av><small>جارٍ التحميل...</small></div>`;admBody()}
async function admBody(){const box=$('#av');try{box.innerHTML=await ADM[AV.t]()}catch(x){box.innerHTML=`<div class=c><small class=r>${e(x.message)}</small></div>`}}
/* ---------- وضع الدعم ---------- */
let sbK='';
function banner(){const b=$('#sb');if(!SUP){b.classList.remove('on');document.body.classList.remove('sup');sbK='';return}document.body.classList.add('sup');b.classList.add('on');
 if(sbK!==SUP.name){sbK=SUP.name;b.innerHTML=`<span>وضع الدعم · حساب <b>${e(SUP.name)}</b> · <bdi id=sbt></bdi></span><button class=b style="min-height:34px;padding:2px 12px;color:var(--t)" data-a=supend>إنهاء الجلسة</button>`}
 const s=Math.max(0,Math.round((SUP.exp-Date.now())/1e3));$('#sbt').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(!s)A.supend()}
setInterval(()=>{if(SUP)banner()},1e3);
const endUi=()=>{S=DEF();LOADED=false;$('#lk').classList.remove('on')};
Object.assign(A,{
 am:d=>{AU.m=d.i;authRender()},retry:()=>enter(),at:d=>{AV.t=d.i;if(NV[d.i])NV[d.i]={};sessionStorage.setItem('av',d.i);admRender()},
 ndo:d=>{const p=NV[d.i];d.n.length===4?p.y=d.n:p.m=d.n;admBody()},ndb:d=>{const p=NV[d.i];p.m?delete p.m:delete p.y;admBody()},ndt:d=>{const k=d.i+d.n;SHUT.has(k)?SHUT.delete(k):SHUT.add(k);admBody()},
 prof(){form('تعديل بيانات الحساب',[{k:'u',l:'اسم المستخدم'}],{u:ME.username},async d=>{const u=d.u.trim().toLowerCase(),ph='';if(!vU(u))return'اسم المستخدم غير صالح';try{ME=await API.setProfile(u,ph)}catch(x){return x.message}})},
 cpw(){form('تغيير كلمة المرور',[{k:'o',l:'كلمة المرور الحالية',t:'password'},{k:'n',l:'كلمة المرور الجديدة (8 أحرف على الأقل)',t:'password'},{k:'n2',l:'تأكيد كلمة المرور الجديدة',t:'password'}],{},async d=>{if(!vP(d.n))return'كلمة المرور 8 أحرف على الأقل وتحتوي حروفًا وأرقامًا';if(d.n!==d.n2)return'كلمتا المرور غير متطابقتين';try{await API.setPass(d.o,d.n)}catch(x){return x.message}})},
 async logout(){if(!await askOut())return;try{await API.out()}catch{}LC('readwrite',s=>s.delete(CK())).catch(()=>{});delP();if(CUID){const k='tx:'+CUID;LC('readwrite',s=>s.delete(k)).catch(()=>{})}CUID=null;ROWS=new Map;TXC=0;BLOB=null;ME=null;SUP=null;localStorage.removeItem('sup');endUi();T='h';AU.m='in';try{BR=await API.brand()}catch{}render()},
 async astat(d){const s=d.s==='active'?'suspended':'active';if(!await ask(s==='suspended'?'إيقاف هذا الحساب؟':'إعادة تفعيل هذا الحساب؟'))return;try{await API.adm('status',{id:d.i,status:s});toast('تم');admBody()}catch(x){toast(x.message)}},
 async adel(d){if(!await ask('حذف الحساب '+d.n+' نهائيًا مع كل بياناته؟ لا يمكن التراجع.')||!await ask('تأكيد أخير: حذف '+d.n+'؟'))return;try{await API.adm('del',{id:d.i});toast('تم الحذف');admBody()}catch(x){toast(x.message)}},
 async aedit(d){try{const u=(await API.adm('users',{q:d.n,qn:''})).find(x=>x.id===d.i),g=await API.adm('getset');form('تعديل حساب '+e(d.n),[{k:'u',l:'اسم المستخدم'},{k:'pw',l:'كلمة مرور جديدة (اتركها فارغة إن لم تتغير)',t:'password'},{k:'pl',l:'الباقة',t:'sel',o:g.plans.map(p=>[p.id,p.name])}],{u:u.username,pl:u.plan},async x=>{const un=x.u.trim().toLowerCase();if(!vU(un))return'اسم المستخدم غير صالح';if(x.pw&&!vP(x.pw))return'كلمة المرور 8 أحرف على الأقل وتحتوي حروفًا وأرقامًا';try{await API.adm('edit',{id:d.i,username:un,password:x.pw||'',plan:x.pl})}catch(y){return y.message}})}catch(x){toast(x.message)}},
 async asp(d){try{const g=await API.adm('getset'),p=g.plans.find(x=>x.id===d.i),js=x=>typeof x==='string'?x:JSON.stringify(x||{});form('تعديل باقة '+e(p.name),[{k:'name',l:'الاسم'},{k:'price',l:'السعر',t:'number'},{k:'cur',l:'العملة',t:'sel',o:CURS},{k:'act',l:'الحالة',t:'sel',o:[['0','غير مفعّلة'],['1','مفعّلة']]},{k:'feat',l:'المميزات (JSON)',t:'ta'},{k:'lim',l:'حدود الاستخدام (JSON)',t:'ta'}],{name:p.name,price:p.price,cur:p.cur,act:p.active?'1':'0',feat:js(p.features),lim:js(p.limits)},async x=>{let fe,li;try{fe=JSON.parse(x.feat||'{}');li=JSON.parse(x.lim||'{}')}catch{return'صيغة JSON غير صالحة'}if(!x.name.trim())return'أدخل اسم الباقة';const pr=+x.price;if(!(pr>=0))return'السعر غير صحيح';try{await API.adm('setplan',{id:d.i,name:x.name.trim(),price:pr,cur:x.cur,active:+x.act,features:fe,limits:li})}catch(y){return y.message}})}catch(x){toast(x.message)}},
 async lgx(){try{await API.adm('setset',{logo:''});BR=await API.brand();admBody()}catch(x){toast(x.message)}},
 async supstart(d){if(!await ask('الدخول إلى حساب '+d.n+' في وضع الدعم؟\nكل تعديل ستجريه يُسجَّل باسمك في سجل التدقيق، والجلسة 30 دقيقة.'))return;try{SUP=await API.adm('supstart',{id:d.i});localStorage.setItem('sup',JSON.stringify(SUP));await enter()}catch(x){toast(x.message)}},
 async supend(){if(!SUP)return;const s=SUP;SUP=null;localStorage.removeItem('sup');try{await API.adm('supend',{sid:s.sid,id:s.tid,name:s.name})}catch{}endUi();render()}
});
document.addEventListener('input',ev=>{const t=ev.target;if('aq'in t.dataset){AV.q=t.value;clearTimeout(AV.h);AV.h=setTimeout(async()=>{try{$('#ul').innerHTML=await ulist()}catch(x){toast(x.message)}},250)}});
document.addEventListener('change',async ev=>{const t=ev.target;
 if(t.dataset.gs){const k=t.dataset.gs,v=t.type==='checkbox'?+t.checked:t.value;if(k==='app'&&!v.trim())return toast('أدخل اسم التطبيق');try{await API.adm('setset',{[k]:v});BR=await API.brand();toast('تم الحفظ')}catch(x){toast(x.message)}}
 if(t.id==='lgf'&&t.files[0]){const fl=t.files[0];if(!/^image\/(jpeg|png|webp)$/.test(fl.type))return toast('الصيغة غير مدعومة: JPG أو PNG أو WEBP فقط');if(fl.size>1e5)return toast('الصورة كبيرة (الحد 100KB)');const r=new FileReader();r.onload=async()=>{try{await API.adm('setset',{logo:r.result});BR=await API.brand();admBody()}catch(x){toast(x.message)}};r.readAsDataURL(fl)}});
/* ===== الواجهة الجديدة: قائمة جانبية وشريط علوي وشاشة دخول ===== */
const IC={menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',home:'<path d="M3 11l9-8 9 8v10H3z"/><path d="M9 21v-7h6v7"/>',list:'<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>',swap:'<path d="M7 7h13l-3-3M17 17H4l3 3"/>',bars:'<path d="M5 21V10M12 21V4M19 21v-7"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',out:'<path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9"/>',in:'<path d="M10 17l5-5-5-5M15 12H3M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',bell:'<path d="M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4"/>',phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2"/>'};
const ico=k=>`<svg viewBox="0 0 24 24">${IC[k]}</svg>`,av=n=>`<span class=av>${e(String(n||'?')[0]).toUpperCase()}</span>`;
function chrome(){const tb=$('#tb'),dw=$('#dw'),B=document.body;
 if(!ME){B.classList.remove('bn');tb.style.display='none';dw.style.display='none';B.classList.remove('dwo','tbv');return}
 const adm=ME.role==='admin'&&!SUP,nm=SUP?SUP.name:ME.username,cur=adm?AV.t:T,lab={t:'المالية',s:'النظام'},
  items=adm?[['st','bars','الإحصائيات'],['us','user','المستخدمون'],['nt','bell','الإشعارات'],['fl','lock','دخول فاشل'],['sg','bulb','الاقتراحات'],['au','list','سجل التدقيق'],['gs','gear','الإعدادات']]:NAV.map(n=>[n[0],{h:'home',t:'list',d:'swap',v:'save',r:'bars',s:'gear'}[n[0]],n[2]]);
 B.classList.add('tbv');B.classList.toggle('bn',!adm);tb.style.display='flex';dw.style.display='flex';
 tb.innerHTML=`${adm||SUP?`<button class=ib data-a=menu>${ico('menu')}</button>`:''}<b>${e(BR.name)}</b>${uav(nm)}`;
 dw.innerHTML=`<div class=dbrand><img class=logo style="margin:0" alt="" src="${e(BR.logo||'icon-192.png')}"><div><b>${e(BR.name)}</b><small>${adm?'لوحة المدير':'إدارة المصروفات والديون'}</small></div></div>${items.filter(i=>!(HD()&&i[0]==='d')).map(i=>(!adm&&lab[i[0]]?`<div class=ml>${lab[i[0]]}</div>`:'')+`<button class="mi ${cur===i[0]?'on':''}" data-a=dnav data-i=${i[0]}>${ico(i[1])}<span>${i[2]}</span></button>`).join('')}<div class=df>${uav(nm)}<div style="flex:1"><b>${e(nm)}</b><small>${adm?'المدير':SUP?'وضع الدعم':'المستخدم'}</small></div><button class=ib data-a=dlock>${ico('lock')}</button><button class=ib data-a=logout>${ico('out')}</button></div>`}
function render(){render0();chrome();if(ME&&LOADED)sessionStorage.setItem('view',JSON.stringify([ME.id,T,D.v,OP]))}
function restoreView(){T='h';try{const v=JSON.parse(sessionStorage.getItem('view'));if(v&&v[0]===ME.id&&V[v[1]]&&!(v[1]==='d'&&HD())){T=v[1];D.v=v[2];if(v[2])D.tab=v[2];Object.assign(OP,v[3])}}catch{}}
const fld=(l,n,t,ic,x='')=>`<label>${l}<div class=fi><input name=${n} ${t==='password'?`id=pw_${n} `:''}type=${t} ${x}>${ico(ic)}${t==='password'?`<button type=button class=ey data-a=eye data-i=pw_${n}>${ico('eye')}</button>`:''}</div></label>`;
function authRender(){$('#nv').style.display='none';document.title=BR.name;const m=AU.m,T0={in:['','تسجيل الدخول','أدخل اسم المستخدم وكلمة المرور.'],up:['حساب جديد','إنشاء حساب','أنشئ حسابك لتبدأ بتنظيم مصروفاتك وديونك.'],fp:['استعادة الحساب','نسيت كلمة المرور','أدخل رقم هاتفك المسجل وسنرسل لك رمز تحقق.'],fp2:['التحقق','رمز التحقق','أدخل الرمز المرسل إلى '+AU.ph+' وكلمة المرور الجديدة.']}[m];
 $('#app').innerHTML=`<div class=auth><div class=ac><div class=ah style="text-align:center"><img class=logo style="width:110px;height:110px;margin:0 auto 10px" alt="" src="${e(BR.logo||'icon-192.png')}"><h1>${e(BR.name)}</h1><small>إدارة المصروفات والديون</small></div><div class=ab><div class=k>${T0[0]}</div><h3>مرحباً</h3><h2>${T0[1]}</h2><p>${T0[2]}</p><form id=af>${
  m==='in'?fld('اسم المستخدم','u','text','user','autocomplete=username autocapitalize=off')+fld('كلمة المرور','p','password','lock','autocomplete=current-password')
 :m==='up'?fld('الاسم الأول','n1','text','user','required maxlength=30')+fld('الاسم الأوسط','n2','text','user','required maxlength=30')+fld('الاسم الأخير','n3','text','user','required maxlength=30')+fld('اسم المستخدم (عربي أو إنجليزي بدون مسافات)','u','text','user','autocomplete=username autocapitalize=off')+fld('كلمة المرور (8 أحرف على الأقل)','p','password','lock','autocomplete=new-password')+fld('تأكيد كلمة المرور','p2','password','lock','autocomplete=new-password')
 :m==='fp'?fld('رقم الهاتف المسجل','ph','tel','phone','inputmode=tel')
 :fld('رمز التحقق','c','text','lock','inputmode=numeric autocomplete=one-time-code')+fld('كلمة المرور الجديدة (8 أحرف على الأقل)','p','password','lock','autocomplete=new-password')}<p class=er id=ae></p><button class="b p w">${{in:'دخول آمن',up:'إنشاء حساب',fp:'إرسال الرمز',fp2:'تغيير كلمة المرور'}[m]}${m==='in'?ico('in'):''}</button></form>
 <div class=row style="justify-content:center;flex-wrap:wrap">${m==='in'?`${BR.reg?'<button class=b data-a=am data-i=up>حساب جديد</button>':''}<small>نسيت كلمة المرور؟ تواصل مع المدير ليضبط لك كلمة جديدة.</small>`:'<button class=b data-a=am data-i=in>رجوع لتسجيل الدخول</button>'}</div></div></div></div>`;
 $('#af').onsubmit=authSubmit}
Object.assign(A,{menu:()=>document.body.classList.toggle('dwo'),
 eye:d=>{const i=document.getElementById(d.i);i.type=i.type==='password'?'text':'password'},
 dnav(d){document.body.classList.remove('dwo');if(ME.role==='admin'&&!SUP){AV.t=d.i;render()}else{T=d.i;if(d.i==='d')D.v='';if(d.i==='s')SO={};if(d.i==='t'){OP.y=null;OP.m=null}render();scrollTo(0,0)}},
 dlock(){document.body.classList.remove('dwo');if(!SUP&&ME.role!=='admin'&&S.set.pin)lock();else toast(SUP||ME.role==='admin'?'غير متاح هنا':'فعّل قفل PIN من الإعدادات أولًا')}});
/* ===== المبلغ الذي معي + الادخار + الصورة + تنقل الأشهر ===== */
Object.assign(IC,{eyeoff:'<path d="M3 3l18 18M10.6 6.2A10 10 0 0112 6c6 0 10 6 10 6a17 17 0 01-3.2 3.9M6.5 7.6C3.6 9.4 2 12 2 12s4 7 10 7a9.8 9.8 0 004.3-1M9.9 9.9a3 3 0 004.2 4.2"/>',plus:'<path d="M12 5v14M5 12h14"/>',save:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>'});
let SV={f:'act'},CH={off:0};
const localPh=()=>ME&&((ME.role==='admin'&&!SUP)||(FAM&&FAM.member)),myPh=()=>localPh()?localStorage.getItem('ph:'+ME.id)||'':S.set.photo||'';
const setPh=async v=>{if(localPh())localStorage.setItem('ph:'+ME.id,v);else{S.set.photo=v;await save()}render()};
const uav=n=>S.set&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(myPh())?`<img class=av src="${e(myPh())}" alt="">`:av(n);
const gSaved=g=>round(S.sv.filter(x=>x.gid===g.id).reduce((s,x)=>s+x.a,0));
const bm=o=>S.set.hide?'<bdi>••••••</bdi>':fm(o);
/* ---- رسم الأعمدة (للمصروفات والادخار) ---- */
function bars(ms,Dt,cls){const mx=Math.max(1,...Dt.map(Math.abs));return `<svg viewBox="0 0 300 130" class=ch>${Dt.map((v,i)=>{const x=(5-i)*50+14,h=Math.abs(v)/mx*88;return `<rect class=${cls} x=${x} y=${105-h} width=22 height=${h} rx=3 /><text x=${x+11} y=${101-h} text-anchor=middle font-size=8>${v?f(v):''}</text><text x=${x+11} y=122 text-anchor=middle font-size=7.5>${ms[i].slice(5)+'-'+ms[i].slice(0,4)}</text>`}).join('')}</svg>`}
function chart(){const cc=S.set.base,ms=[];let k=today().slice(0,7);for(let i=0;i<CH.off;i++)k=prevM(k);for(let i=0;i<6;i++){ms.unshift(k);k=prevM(k)}
 return bars(ms,ms.map(k=>S.tx.filter(x=>x.c===cc&&x.d.startsWith(k)).reduce((s,x)=>s+x.a,0)),'fr')+`<small>إجمالي المصروفات لكل شهر (${CUR[cc]})</small>`}
/* ---- الادخار ---- */
function gStat(g){const sv=gSaved(g),rem0=Math.max(0,round(g.target-sv)),pct=Math.min(100,sv/g.target*100),t=today(),es=S.sv.filter(x=>x.gid===g.id).sort((a,b)=>a.d.localeCompare(b.d));let days=null,need=null,eta=null;
 if(g.due){days=Math.round((new Date(g.due+'T00:00:00')-new Date(t+'T00:00:00'))/864e5);if(days>0&&rem0>0)need={m:rem0/Math.max(days/30.44,1),w:rem0/Math.max(days/7,1),d:rem0/days}}
 if(es.length&&rem0>0){const first=es[0].d.slice(0,7);let k=t.slice(0,7),n=0,tot=0;for(let i=0;i<3;i++){tot+=es.filter(x=>x.d.startsWith(k)).reduce((s,x)=>s+x.a,0);n++;if(k<=first)break;k=prevM(k)}
  const avg=tot/n;if(avg>0){const mo=rem0/avg,dt=new Date(t+'T00:00:00');dt.setDate(dt.getDate()+Math.round(mo*30.44));eta={avg,mo,d:new Date(dt-dt.getTimezoneOffset()*6e4).toISOString().slice(0,10)}}}
 return{sv,rem:rem0,pct,days,need,eta,thisM:es.filter(x=>x.d.startsWith(t.slice(0,7))&&x.a>0).reduce((s,x)=>s+x.a,0)}}
const plan=(g,s)=>{const u=CUR[g.c],l=[];
 if(g.status==='done')l.push('<span class=g>تم تحقيق الهدف</span>');
 else{if(s.need)l.push(`للوصول في الموعد ادخر: <b><bdi>${f(round(s.need.m))} ${u}</bdi></b> شهريًا · <bdi>${f(round(s.need.w))}</bdi> أسبوعيًا · <bdi>${f(round(s.need.d))}</bdi> يوميًا`);else if(s.days!==null&&s.days<=0&&s.rem>0)l.push('<span class=r>انتهى موعد الهدف ولم يكتمل</span>');
  if(s.eta)l.push(`الاكتمال المتوقع بمعدلك الحالي (<bdi>${f(round(s.eta.avg))} ${u}</bdi> شهريًا): <b>${fdate(s.eta.d)}</b>`)}
 if(g.monthly&&g.status!=='done')l.push(`<span class=${s.thisM>=g.monthly?'g':'o'}>التزام هذا الشهر: <bdi>${f(round(s.thisM))} من ${f(g.monthly)} ${u}</bdi></span>`);
 return l.length?`<small style="margin-top:8px;line-height:1.9">${l.join('<br>')}</small>`:''};
const STT={active:['جارٍ','p'],paused:['متوقف مؤقتًا','o'],done:['مكتمل','g'],arch:['مؤرشف','m']};
const gcard=g=>{const s=gStat(g),st=STT[g.status];return `<div class=c><div class=it style="border:0;padding:0" data-a=gd data-i=${g.id}><div><b>${e(g.name)}</b><small>الهدف <bdi>${f(g.target)} ${CUR[g.c]}</bdi>${g.due?' · حتى '+fd(g.due):''}</small></div><span class=${st[1]}>${st[0]}</span></div>
 <div class=it style="border:0;padding:8px 0 0"><b class=g><bdi>${f(s.sv)} ${CUR[g.c]}</bdi></b><small><bdi>${f(round(s.pct))}%</bdi> · باقي <bdi>${f(s.rem)} ${CUR[g.c]}</bdi></small></div><div class=bar><i style="width:${s.pct}%;background:var(--g)"></i></div>${plan(g,s)}
 <div class=row><button class="b p" data-a=sdep data-i=${g.id}>إيداع</button><button class=b data-a=swd data-i=${g.id}>سحب</button><button class=b data-a=gd data-i=${g.id}>التفاصيل</button></div></div>`};
function avgExp(c){const m=today().slice(0,7);let k=prevM(m),v=[];for(let i=0;i<3;i++){const s=S.tx.filter(x=>x.c===c&&x.d.startsWith(k)).reduce((a,x)=>a+x.a,0);if(s)v.push(s);k=prevM(k)}
 if(!v.length){const s=S.tx.filter(x=>x.c===c&&x.d.startsWith(m)).reduce((a,x)=>a+x.a,0);if(s)v.push(s)}return v.length?v.reduce((a,b)=>a+b,0)/v.length:0}
function savings(){const G=GL(),t=today(),m=t.slice(0,7),pm=prevM(m),bc=S.set.base,tot=z();G.filter(g=>g.status!=='arch').forEach(g=>ad(tot,gSaved(g),g.c));
 const net=k=>S.sv.reduce((o,x)=>{const g=G.find(y=>y.id===x.gid);if(g&&x.d.startsWith(k))ad(o,x.a,g.c);return o},z()),
  L=G.filter(g=>SV.f==='arch'?g.status==='arch':SV.f==='done'?g.status==='done':g.status==='active'||g.status==='paused').sort((a,b)=>b.created.localeCompare(a.created)),ms=[];let k=m;for(let i=0;i<6;i++){ms.unshift(k);k=prevM(k)}
 const ae=avgExp(bc);
 return `<h1>الادخار</h1><div class="c hero"><small>إجمالي المدخرات</small><h2 class=g>${fm(tot)}</h2></div>
 <div class=gr><div class=c><small>ادخار هذا الشهر</small><b>${fm(net(m))}</b></div><div class=c><small>الفرق عن الشهر الماضي</small><b>${dfm(sub(net(m),net(pm)),1)}</b></div></div>
 <div class=tabs style="margin-top:10px">${[['act','جارية'],['done','مكتملة'],['arch','مؤرشفة']].map(o=>`<button class="${SV.f===o[0]?'on':''}" data-a=svf data-i=${o[0]}>${o[1]}</button>`).join('')}</div>
 ${L.map(gcard).join('')||'<div class=c><small>لا توجد أهداف هنا</small></div>'}<button class="b p w" data-a=gnew>＋ هدف ادخار جديد</button>
 <div class=c style="margin-top:10px"><h3>صافي الادخار آخر 6 أشهر (${CUR[bc]})</h3>${bars(ms,ms.map(k=>net(k)[bc]),'fg')}</div>
 <div class=c><h3>صندوق الطوارئ</h3>${ae?`<small>متوسط مصروفك الشهري <bdi>${f(round(ae))} ${CUR[bc]}</bdi>. يُنصح بتغطية 3 إلى 6 أشهر</small><div class=row><button class=b style="flex:1" data-a=efund data-i=3>3 أشهر: ${f(round(ae*3))}</button><button class=b style="flex:1" data-a=efund data-i=6>6 أشهر: ${f(round(ae*6))}</button></div>`:'<small>أضف مصروفات لنحسب لك المبلغ الموصى به لصندوق الطوارئ.</small>'}</div>`}
function goalForm(id,pre={}){const g=S.goals.find(x=>x.id===id),has=g&&S.sv.some(x=>x.gid===id),v=g||{c:S.set.base,...pre};
 form(g?'تعديل الهدف':'هدف ادخار جديد',[{k:'name',l:'اسم الهدف'},{k:'target',l:'المبلغ المستهدف',t:'number'},{k:'due',l:'تاريخ الهدف (اختياري)',t:'date'},{k:'monthly',l:'التزام شهري (اختياري)',t:'number'},{k:'n',l:'ملاحظات',t:'ta'}],v,d=>{
  const tg=amt({a:d.target}),mo=d.monthly?amt({a:d.monthly}):0;if(!d.name.trim())return'أدخل اسم الهدف';if(!tg)return'أدخل مبلغًا مستهدفًا صحيحًا';if(d.due&&(!dv(d.due)||(!g&&d.due<today())))return'تاريخ الهدف غير صحيح';if(d.monthly&&!mo)return'الالتزام الشهري غير صحيح';
  const o={name:d.name.trim(),target:tg,c:g?g.c:S.set.base,due:d.due||'',monthly:mo,n:d.n.trim()};if(g){Object.assign(g,o);chkGoal(g)}else S.goals.push({id:uid(),status:'active',ms:[],created:today(),...o})})}
function chkGoal(g,an){const s=gSaved(g),p=s/g.target*100;for(const m of[25,50,75,100]){const h=g.ms.includes(m);if(p>=m&&!h){g.ms.push(m);if(an)toast(m===100?`مبروك! أكملت هدف ${g.name}`:`وصلت إلى ${m}% من هدف ${g.name}`)}else if(p<m&&h)g.ms=g.ms.filter(x=>x!==m)}
 if(s>=g.target&&g.status==='active')g.status='done';else if(s<g.target&&g.status==='done')g.status='active'}
function svForm(gid,sign){const g=S.goals.find(x=>x.id===gid),sv=gSaved(g);
 form((sign>0?'إيداع في ':'سحب من ')+e(g.name),[{k:'a',l:sign>0?'المبلغ':`المبلغ (المتاح ${f(sv)} ${CUR[g.c]})`,t:'number'},{k:'dt',l:'التاريخ والوقت',t:'datetime-local'},{k:'bal',l:sign>0?'خصمه من المبلغ الذي معي؟':'إضافته إلى المبلغ الذي معي؟',t:'sel',o:[['1','نعم'],['0','لا']]},{k:'n',l:'ملاحظة',t:'ta'}],{d:today(),tm:nowT(),bal:'1'},d=>{
  const a=amt(d);if(!a)return'أدخل مبلغًا صحيحًا';if(!dv(d.d)||!tv(d.tm))return'التاريخ أو الوقت غير صحيح';if(sign<0&&a>sv+.001)return'المبلغ أكبر من المدّخر ('+f(sv)+')';
  S.sv.push({id:uid(),gid,a:sign*a,d:d.d,tm:d.tm,n:d.n.trim(),bal:+d.bal,by:WHO()});if(+d.bal)adjBud(d.d.slice(0,7),g.c,-sign*a);chkGoal(g,1)})}
function showGoal(id){const g=S.goals.find(x=>x.id===id);if(!g)return close();const s=gStat(g),es=S.sv.filter(x=>x.gid===id).sort((a,b)=>(b.d+(b.tm||'')).localeCompare(a.d+(a.tm||'')));
 $('#m').innerHTML=`<div class=sh><h3>${e(g.name)} <span class=${STT[g.status][1]}>· ${STT[g.status][0]}</span></h3><div class=gr style="margin:10px 0"><div class=c><small>المدّخر</small><b class=g>${f(s.sv)} ${CUR[g.c]}</b></div><div class=c><small>الهدف</small><b>${f(g.target)} ${CUR[g.c]}</b></div><div class=c><small>المتبقي</small><b class=r>${f(s.rem)} ${CUR[g.c]}</b></div><div class=c><small>النسبة</small><b>${f(round(s.pct))}%</b></div></div>
 <div class=bar><i style="width:${s.pct}%;background:var(--g)"></i></div>${plan(g,s)}<div style="margin:12px 0">${[25,50,75,100].map(m=>`<span class="pill ${g.ms.includes(m)?'on':''}">${m}%</span>`).join('')}</div>
 <h3>السجل</h3>${es.map(x=>`<div class=it><div><b class=${x.a>0?'g':'r'}><bdi>${x.a>0?'+':'−'}${f(Math.abs(x.a))} ${CUR[g.c]}</bdi></b><small>${fdt(x.d,x.tm)}${x.n?' · '+e(x.n):''}${x.by?' · '+e(x.by):''}</small></div><button class="b d" data-a=sdel data-i=${x.id} data-j=${id}>حذف</button></div>`).join('')||'<small>لا توجد حركات</small>'}
 <div class=row style="flex-wrap:wrap"><button class="b p" data-a=sdep data-i=${id}>إيداع</button><button class=b data-a=swd data-i=${id}>سحب</button><button class=b data-a=gedit data-i=${id}>تعديل</button></div>
 <div class=row style="flex-wrap:wrap"><button class=b data-a=gpause data-i=${id}>${g.status==='paused'?'استئناف':'إيقاف مؤقت'}</button><button class=b data-a=garch data-i=${id}>${g.status==='arch'?'إلغاء الأرشفة':'أرشفة'}</button><button class="b d" data-a=gdel data-i=${id}>حذف الهدف</button></div><button class="b w" data-a=x>إغلاق</button></div>`;$('#m').classList.add('on')}
const sv2=async(id)=>{await save();showGoal(id);render()};
Object.assign(A,{
 bh:async()=>{S.set.hide=+!S.set.hide;await save();render()},bal:()=>balForm(),chp:()=>{CH.off++;render()},chn:()=>{CH.off=Math.max(0,CH.off-1);render()},
 svf:d=>{SV.f=d.i;render()},gnew:()=>goalForm(),gedit:d=>goalForm(d.i),gd:d=>showGoal(d.i),sdep:d=>svForm(d.i,1),swd:d=>svForm(d.i,-1),
 efund:d=>goalForm(null,{name:'صندوق الطوارئ',target:round(avgExp(S.set.base)*+d.i),c:S.set.base}),
 gpause:async d=>{const g=S.goals.find(x=>x.id===d.i);g.status=g.status==='paused'?'active':'paused';await sv2(d.i)},
 garch:async d=>{const g=S.goals.find(x=>x.id===d.i);g.status=g.status==='arch'?(gSaved(g)>=g.target?'done':'active'):'arch';await sv2(d.i)},
 async gdel(d){const g=S.goals.find(x=>x.id===d.i);if(!await ask('حذف الهدف «'+g.name+'» وسجله نهائيًا؟'))return;const net=round(S.sv.filter(x=>x.gid===g.id&&x.bal).reduce((s,x)=>s+x.a,0));if(net>0&&await ask('هل تريد إرجاع '+f(net)+' '+CUR[g.c]+' إلى المبلغ الذي معي؟'))adjBud(cm(),g.c,net);S.sv=S.sv.filter(x=>x.gid!==g.id);S.goals=S.goals.filter(x=>x!==g);await save();close();render()},
 async sdel(d){if(!await ask('حذف هذه الحركة؟'))return;const x=S.sv.find(y=>y.id===d.i),g=S.goals.find(y=>y.id===d.j);if(x.bal)adjBud(x.d.slice(0,7),g.c,x.a);S.sv=S.sv.filter(y=>y!==x);chkGoal(g);await sv2(d.j)},
 ph:()=>$('#phf').click(),phx:()=>setPh('')});
document.addEventListener('change',ev=>{const t=ev.target;if(t.id==='phf'&&t.files[0]){const f0=t.files[0];if(!/^image\/(jpeg|png|webp|gif)$/.test(f0.type)||f0.size>5e6){toast('اختر صورة JPG أو PNG أو WEBP حتى 5MB');t.value='';return}const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=async()=>{const c=document.createElement('canvas');c.width=c.height=128;const s=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,128,128);await setPh(c.toDataURL('image/jpeg',.82))};im.onerror=()=>toast('تعذر قراءة الصورة');im.src=r.result};r.readAsDataURL(t.files[0])}});
/* ===== شرح أول تشغيل + مشاركة الحساب مع الأسرة + التنقل بين الصفحات ===== */
Object.assign(IC,{back:'<path d="M5 12h14M13 6l6 6-6 6"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5M17 4.5a3.5 3.5 0 010 7M18 14.8c2.4.6 4 2.2 4 5.2"/>'});
let BASE=null,SRV='',busy=false;
const cj=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(x=>[x,v[x]])):v);
const WHO=()=>localStorage.getItem('who')||'';
/* دمج التعديلات: تعديلاتي تُطبَّق فوق آخر نسخة على الخادم فلا يضيع ما أضافه غيري */
function mergeS(base,mine,theirs){const out=JSON.parse(JSON.stringify(theirs));
 for(const k of['tx','debts','pays','goals','sv']){const B=new Map((base[k]||[]).map(x=>[x.id,x])),M=new Map((mine[k]||[]).map(x=>[x.id,x])),T=new Map((out[k]||[]).map(x=>[x.id,x]));
  for(const[id,x]of M){const b=B.get(id);if(!b||JSON.stringify(b)!==JSON.stringify(x))T.set(id,x)}
  for(const id of B.keys())if(!M.has(id))T.delete(id);out[k]=[...T.values()]}
 /* الميزانية: الإضافة والخصم يُجمعان كفرق، و«الضبط» يحل محل القيمة */
 out.bud=JSON.parse(JSON.stringify(theirs.bud||{}));
 for(const m of new Set([...Object.keys(mine.bud||{}),...Object.keys(base.bud||{})]))for(const c of['EGP','SAR']){const a=(mine.bud||{})[m]?.[c],b0=(base.bud||{})[m]?.[c];
  if(a===undefined){if(b0!==undefined&&out.bud[m])delete out.bud[m][c];continue}
  const set=SETB.has(m+'|'+c);if(a===b0&&!set)continue;
  out.bud[m]=out.bud[m]||{};out.bud[m][c]=set?a:round(B(m,c,0,theirs)+a-B(m,c,0,base))}
 out.set={...(theirs.set||{})};for(const k in mine.set)if(JSON.stringify(mine.set[k])!==JSON.stringify((base.set||{})[k]))out.set[k]=mine.set[k];
 out.cats=mine.cats;return out}
async function sync(){if(busy||!ME||!LOADED||(ME.role==='admin'&&!SUP)||$('#m').classList.contains('on')||document.getElementById('ob'))return;busy=true;
 if(!SUP&&await getP()){if(navigator.onLine){await save();render()}busy=false;return}
 try{await queue(async()=>{if(cj(S)!==cj(BASE))return push();const id=CK(),v=await API.load();if(!v||!ME||CK()!==id||cj(S)!==cj(BASE))return;const th=toDoc(v);if(cj(th)!==SRV){S=th;BASE=copy(th);SRV=cj(th);render()}})}catch{}busy=false}
setInterval(()=>{if(!document.hidden)sync()},30000);
/* ---- شاشة أول تشغيل ---- */
const ONB=[['home','أهلًا بك في أموالي','تطبيق بسيط يجمع مصروفاتك وديونك ومدخراتك في مكان واحد، بالعربية وبدون تعقيد.'],
 ['list','المبلغ اللي معي والمصروفات','سجّل المبلغ الذي معك، وكل مصروف تضيفه يُخصم منه تلقائيًا. المصروفات مرتبة بالسنة ثم الشهر ثم اليوم، مع إجمالي كل يوم.'],
 ['swap','الديون','ديون لي وديون عليّ في صفحتين منفصلتين. سجّل السداد الجزئي أو الكامل فيظهر لك الباقي، ويُحسب لك منذ متى الدين.'],
 ['save','الادخار','أنشئ أهدافًا بنسبة تقدم وموعد وخطة شهرية، واستفد من صندوق الطوارئ.'],
 ['lock','العملة والأمان','اختر الجنيه أو الريال من الإعدادات فيعرض التطبيق كله بها دون حذف أي معاملة. فعّل قفل PIN وخذ نسخة احتياطية من حين لآخر.'],
 ['users','شارك الحساب مع أسرتك','أي شخص معه اسم المستخدم وكلمة المرور يفتح نفس الحساب بكامل الصلاحيات، وتتزامن التغييرات بينكم. اكتب اسمك لتعرف من أضاف كل عملية.']];
let OBI=0;
function showOnb(force){if(!force&&localStorage.getItem('onb'))return;OBI=0;let o=document.getElementById('ob');if(!o){o=document.createElement('div');o.id='ob';document.body.appendChild(o)}drawOnb()}
function drawOnb(){const o=document.getElementById('ob'),s=ONB[OBI],last=OBI===ONB.length-1;
 o.innerHTML=`<div><button class=b data-a=obx style="min-height:38px">تخطي</button></div><div class=sl><div class=ic><svg viewBox="0 0 24 24">${IC[s[0]]}</svg></div><h2>${s[1]}</h2><p>${s[2]}</p>${last?`<label style="text-align:start;margin-top:16px">اسمك على هذا الجهاز (مطلوب)<input id=obn maxlength=20 value="${e(WHO())}" placeholder="مثال: أحمد"></label><p class=er id=obe style="text-align:start"></p>`:''}</div><div class=dots>${ONB.map((_,i)=>`<i class="${i===OBI?'on':''}"></i>`).join('')}</div><div class=row><button class="b p" data-a=obnx>${last?'ابدأ الآن':'التالي'}</button>${OBI?'<button class=b data-a=obp>السابق</button>':''}</div>`}
function saveWho(){const i=document.getElementById('obn'),n=i?i.value.trim().slice(0,20):'';if(n)localStorage.setItem('who',n);return!!WHO()}
function endOnb(){localStorage.setItem('onb','1');const o=document.getElementById('ob');if(o)o.remove();if(ME){render();needWho()}}
function needWho(){if(!ME||SUP||ME.role==='admin'||WHO()||document.getElementById('ob'))return;const o=document.createElement('div');o.id='ob';document.body.appendChild(o);o.innerHTML=`<div class=sl><div class=ic><svg viewBox="0 0 24 24">${IC.users}</svg></div><h2>ما اسمك؟</h2><p>يظهر اسمك بجانب كل عملية تسجلها حتى يعرف أفراد الأسرة من أضافها.</p><label style="text-align:start;margin-top:16px">اسمك على هذا الجهاز (مطلوب)<input id=obn maxlength=20 placeholder="مثال: أحمد"></label><p class=er id=obe style="text-align:start"></p></div><div class=row><button class="b p" data-a=whosv>متابعة</button></div>`}
/* ---- بطاقة مشاركة الحساب في الإعدادات ---- */
const shareCard=()=>SUP?'':`<div class=c><h3>الأسرة ومشاركة الحساب</h3><small style="line-height:1.9">أي شخص معه اسم المستخدم وكلمة المرور يفتح هذا الحساب بكامل الصلاحيات، من أي جهاز، وتتزامن التغييرات بينكم تلقائيًا. شاركهما فقط مع من تثق بهم.</small><div class=it><small>اسمي على هذا الجهاز</small><b>${e(WHO()||'غير محدد')}</b></div><div class=row><button class=b style="flex:1" data-a=whoset>تغيير الاسم</button><button class="b p" data-a=shr>دعوة فرد من الأسرة</button></div>${famCard()}<button class="b w" data-a=onb>شرح التطبيق</button></div>`;
/* ---- المصروفات: سنوات ثم شهور ثم أيام (كل مستوى في واجهة) ---- */
const mlab=m=>'شهر '+m.slice(5)+' - '+mname(m).replace(/\s*\d{4}$/,'');
function txl(){const q=F.q.trim().toLowerCase(),Y={},tot=a=>a.reduce((o,x)=>ad(o,x.a,x.c),z());
 TX().filter(x=>!q||(x.desc+x.cat+x.n+(x.by||'')).toLowerCase().includes(q)).sort(byT).forEach(x=>{const y=x.d.slice(0,4),m=x.d.slice(0,7);Y[y]=Y[y]||{};Y[y][m]=Y[y][m]||{};(Y[y][m][x.d]=Y[y][m][x.d]||[]).push(x)});
 const days=ds=>Object.keys(ds).sort().reverse().map(d=>`<div class=c><div class=dh data-a=tg data-i=${d}><span><i>${H[d]?'◂':'▾'}</i>${fdate(d)}</span><b class=r>${fm(tot(ds[d]))}</b></div>${H[d]?'':ds[d].map(x=>txi(x)).join('')}</div>`).join('');
 const ys=Object.keys(Y).sort().reverse();if(!ys.length)return'<div class=c><small>لا توجد مصروفات بعد</small></div>';
 if(q)return ys.map(y=>Object.keys(Y[y]).sort().reverse().map(m=>days(Y[y][m])).join('')).join('');
 const head=(t,v)=>`<div class=row style="margin:0 0 10px;align-items:center"><button class=ib data-a=oback>${ico('back')}</button><h3 style="flex:1;margin:0">${t}</h3><b class=r>${v}</b></div>`;
 if(!OP.y||!Y[OP.y]){OP.y=null;OP.m=null;return`<div class=yr>${ys.map(y=>`<button class="b yb" data-a=oy data-i=${y}><b>${y}</b><small>${fm(tot(Object.values(Y[y]).flatMap(o=>Object.values(o).flat())))}</small></button>`).join('')}</div>`}
 const ms=Y[OP.y];
 if(!OP.m||!ms[OP.m]){OP.m=null;return head('سنة '+OP.y,fm(tot(Object.values(ms).flatMap(o=>Object.values(o).flat()))))+`<div class=yr>${Object.keys(ms).sort().reverse().map(m=>`<button class="b yb" data-a=om data-i=${m}><b>${mlab(m)}</b><small>${fm(tot(Object.values(ms[m]).flat()))}</small></button>`).join('')}</div>`}
 return head(mlab(OP.m)+' · '+OP.m.slice(0,4),fm(tot(Object.values(ms[OP.m]).flat())))+days(ms[OP.m])}
/* ---- الديون: صفحة رئيسية ثم صفحة لكل نوع ---- */
function debts(){if(!D.v)return`<h1>الديون</h1>`+[['me','ديون لي','g','الفلوس اللي لي'],['i','ديون عليّ','r','الفلوس اللي عليّ']].map(([k,t,c,l])=>{const a=DBT().filter(d=>d.dir===k),op=a.filter(d=>rem(d)>0).length;return`<div class="c lnk" data-a=dopen data-i=${k}><div><b style="font-size:18px">${t}</b><small>${op} مفتوح من ${a.length}</small></div><div style="text-align:end"><small>${l}</small><b class=${c} style="font-size:18px">${fm(owed(k))}</b></div><i class=chv>‹</i></div>`}).join('')+debtLog();
 const me=D.v==='me';return`<div class=row style="margin:0 0 10px;align-items:center"><button class=ib data-a=dback>${ico('back')}</button><h1 style="margin:0">${me?'ديون لي':'ديون عليّ'}</h1><span style="width:42px"></span></div>
 <div class=c style="text-align:center"><small>${me?'الفلوس اللي لي':'الفلوس اللي عليّ'}</small><b class=${me?'g':'r'} style="font-size:20px">${fm(owed(D.tab))}</b></div>
 <div class=row style="margin:0 0 10px"><input data-q=D placeholder="بحث بالاسم..." value="${e(D.q)}" id=sq style="margin:0"><select data-ds style="margin:0;width:auto">${[['new','الأحدث'],['old','الأقدم'],['big','الأكبر مبلغًا'],['small','الأصغر مبلغًا']].map(o=>`<option value=${o[0]} ${D.s===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></div><div id=lst>${dl2()}</div><button class="b p w" data-a=${me?'dme':'di'}>＋ إضافة ${me?'دين لي':'دين عليّ'}</button>`}
Object.assign(A,{
 oy:d=>{OP.y=d.i;OP.m=null;$('#lst').innerHTML=txl();scrollTo(0,0)},om:d=>{OP.m=d.i;$('#lst').innerHTML=txl();scrollTo(0,0)},
 oback:()=>{if(OP.m)OP.m=null;else OP.y=null;$('#lst').innerHTML=txl();scrollTo(0,0)},
 dopen:d=>{D.v=D.tab=d.i;D.q='';render();scrollTo(0,0)},dback:()=>{D.v='';render();scrollTo(0,0)},
 obnx(){if(OBI>=ONB.length-1){if(!saveWho()){document.getElementById('obe').textContent='اكتب اسمك للمتابعة';return}endOnb()}else{OBI++;drawOnb()}},obp:()=>{OBI--;drawOnb()},obx:()=>{OBI=ONB.length-1;drawOnb()},whosv(){if(!saveWho()){document.getElementById('obe').textContent='اكتب اسمك للمتابعة';return}document.getElementById('ob').remove();render()},onb:()=>showOnb(true),
 whoset:()=>form('اسمي على هذا الجهاز',[{k:'n',l:'الاسم (يظهر بجانب ما تضيفه)'}],{n:WHO()},d=>{if(!d.n.trim())return'الاسم مطلوب';localStorage.setItem('who',d.n.trim().slice(0,20))}),
 async shr(){const t=`دعوة لاستخدام حساب «${BR.name}» المشترك\nاسم المستخدم: ${ME.username}\nكلمة المرور: سأرسلها لك بشكل منفصل`;try{if(navigator.share){await navigator.share({text:t});return}await navigator.clipboard.writeText(t);toast('تم نسخ الدعوة، ولا تتضمن كلمة المرور')}catch{toast('تعذر المشاركة')}}});
/* ===== أصوات + تخزين دائم للجلسة + الاقتراحات + أقسام الإعدادات + الشاشة الافتتاحية ===== */
Object.assign(IC,{bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>'});
/* الأصوات: توليد مباشر بـ Web Audio (بدون ملفات). الكتم محفوظ على الجهاز نفسه */
let AC=null;
const snd=k=>{if(localStorage.getItem('mute'))return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
 const P={tap:[[880,.035]],ok:[[660,.07],[990,.1]],err:[[240,.14]]}[k]||[[880,.035]];let at=AC.currentTime;
 for(const[f,d]of P){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.07,at+.006);g.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(g);g.connect(AC.destination);o.start(at);o.stop(at+d+.02);at+=d*.9}}catch{}};
document.addEventListener('click',ev=>{if(ev.target.closest('button,[data-a],.mi,a.b'))snd('tap')},true);
/* تسجيل دخول دائم: نخزن الجلسة في localStorage وفي IndexedDB معًا فإن مُسح أحدهما بقي الآخر */
const AUTHDB=IDB('fin-auth');
const dualStore={async getItem(k){let v=null;try{v=localStorage.getItem(k)}catch{}if(v!==null)return v;try{v=await AUTHDB('readonly',s=>s.get(k));if(v!=null){try{localStorage.setItem(k,v)}catch{}return v}}catch{}return null},
 async setItem(k,v){try{localStorage.setItem(k,v)}catch{}try{await AUTHDB('readwrite',s=>s.put(v,k))}catch{}},
 async removeItem(k){try{localStorage.removeItem(k)}catch{}try{await AUTHDB('readwrite',s=>s.delete(k))}catch{}}};
/* أقسام الإعدادات القابلة للإخفاء والإظهار */
let SO={};
const sec=(k,t,b)=>{const o=!!SO[k];return`<div class=c><div class=sh2 data-a=sect data-i=${k}><b>${t}</b><i>${o?'▾':'◂'}</i></div>${o?`<div class=sb>${b}</div>`:''}</div>`};
const fold=(k,h)=>{const m=h.match(/^<div class=c><h3>(.*?)<\/h3>([\s\S]*)<\/div>$/);return m?sec(k,m[1],m[2]):h};
function settings(){const s=S.set,muted=!!localStorage.getItem('mute');
 return`<h1>الإعدادات</h1>${fold('acct',acctCard())}${fold('share',shareCard())}`
 +sec('friend','شارك التطبيق مع أصدقائك','<small>أرسل رابط التطبيق لصديقك، فينشئ حسابه الخاص. لا يرى أيًا من بياناتك.</small><button class="b w p" data-a=shapp>📤 إرسال الرابط</button><button class="b w" data-a=cpapp>📋 نسخ الرابط</button>')
 +sec('gen','العملة والمظهر',`<label style="margin:0">العملة (يعرض التطبيق كله بها)<select data-s=base><option value=EGP ${s.base==='EGP'?'selected':''}>جنيه مصري</option><option value=SAR ${s.base==='SAR'?'selected':''}>ريال سعودي</option></select></label><small style="margin-top:8px">عند تغيير العملة لا يُحذف شيء: تظهر معاملات كل عملة عندما تختارها.</small>
 <label style="display:flex;gap:8px;align-items:center"><input type=checkbox style="width:auto;margin:0" data-s=light ${s.light?'checked':''}>الوضع الفاتح</label>`)
 +sec('snd','الصوت',`<label style="display:flex;gap:8px;align-items:center;margin:0"><input type=checkbox id=mt style="width:auto;margin:0" ${muted?'':'checked'}>أصوات الأزرار</label><small style="margin-top:6px">يُحفظ هذا الخيار على هذا الجهاز فقط.</small>`)
 +sec('pin','الحماية',`<small>قفل PIN يمنع فتح التطبيق على الشاشة فقط، ولا يشفّر البيانات.</small>${s.pin?'<button class="b w" data-a=pin>تغيير PIN</button><button class="b w d" data-a=nopin>إزالة PIN</button>':'<button class="b w" data-a=pin>تفعيل قفل PIN</button>'}`)
 +sec('sug','اقتراحاتك لتطوير التطبيق',SUP?'<small>غير متاح في وضع الدعم.</small>':'<small style="line-height:1.9">عندك فكرة تجعل التطبيق أفضل؟ اكتبها لنا. نقرأ كل اقتراحاتكم.</small><button class="b p w" data-a=sugg>اكتب اقتراحًا</button>')
 +sec('data','البيانات',`<button class="b w" data-a=bk>تصدير نسخة احتياطية (JSON)</button><button class="b w" data-a=rs>استعادة نسخة احتياطية</button><input type=file id=fi accept=".json,application/json" hidden><button class="b w d" data-a=rst>مسح كل البيانات</button>`)
 +sec('contact','التواصل',`<small>لأي مشكلة أو استفسار، تواصل معي على واتساب</small><a class="b w" style="display:block;text-align:center;text-decoration:none;color:var(--g)" href="https://wa.me/201141624190" target="_blank" rel="noopener"><bdi>01141624190</bdi> · واتساب</a>`)
 +sec('app','التطبيق',`<small>الإصدار ${APP_V} · يتحدث تلقائيًا عند رفع نسخة جديدة</small><button class="b w" data-a=upd>تحقق من التحديث</button>`)}
/* لوحة المدير: الاقتراحات */
ADM.sg=async()=>{const l=await API.adm('sugs');return`<div class=c>${l.map(x=>`<div class=it><div><b>${e(x.username)}</b>${x.who?` <small style="display:inline">· ${e(x.who)}</small>`:''}<small style="white-space:pre-wrap;color:var(--t);margin-top:4px;line-height:1.8">${e(x.body)}</small><small>${ts(x.at)}</small></div><button class="b d" data-a=sgdel data-i=${x.id}>حذف</button></div>`).join('')||'<small>لا توجد اقتراحات بعد</small>'}</div>`};
Object.assign(A,{
 sect:d=>{SO[d.i]=!SO[d.i];render()},
 sugg(){form('اقتراح لتطوير التطبيق',[{k:'body',l:'اكتب اقتراحك (5 إلى 1000 حرف)',t:'ta'}],{},async d=>{const t=d.body.trim();if(t.length<5)return'اكتب اقتراحًا أوضح';if(t.length>1000)return'الاقتراح طويل (الحد 1000 حرف)';try{await API.suggest(t,WHO())}catch(x){return x.message}toast('شكرًا، وصل اقتراحك')})},
 async sgdel(d){if(!await ask('حذف هذا الاقتراح؟'))return;try{await API.adm('sugdel',{id:d.i});admBody()}catch(x){toast(x.message)}}});
document.addEventListener('change',ev=>{const t=ev.target;if(t.id==='mt'){if(t.checked){localStorage.removeItem('mute');snd('ok')}else localStorage.setItem('mute','1')}});
/* إخفاء الشاشة الافتتاحية بعد اكتمال الرسم (حد أدنى 2.3 ثانية من فتح التطبيق) */
function spOff(){const s=document.getElementById('sp');if(!s)return;setTimeout(()=>{s.classList.add('out');setTimeout(()=>s.remove(),500)},Math.max(0,2300-performance.now()))}
setTimeout(spOff,6000);
/* ===== ميزانية الشهر (المبلغ اللي معي) + سجل الديون المستقل ===== */
const cm=()=>today().slice(0,7);
const spent=(m,c,o=S)=>round(o.tx.filter(x=>x.c===c&&x.d.startsWith(m)).reduce((s,x)=>s+x.a,0));
/* المبلغ المتاح للشهر m: المضبوط لهذا الشهر، وإلا يُرحَّل ما تبقى من الشهر السابق */
function B(m,c,dep=0,o=S){const b=o.bud&&o.bud[m]&&o.bud[m][c];if(b!==undefined&&b!==null)return b;if(dep>36)return 0;return round(B(prevM(m),c,dep+1,o)-spent(prevM(m),c,o))}
function adjBud(m,c,delta){S.bud=S.bud||{};S.bud[m]=S.bud[m]||{};S.bud[m][c]=round(B(m,c)+delta)}
function migBal(o){if(o.bal){const m=cm();if(!Object.keys(o.bud||{}).length)for(const c of['EGP','SAR'])if(o.bal[c]){o.bud=o.bud||{};o.bud[m]=o.bud[m]||{};o.bud[m][c]=round(o.bal[c]+spent(m,c,o))}delete o.bal}}
const balCard=()=>{const c=S.set.base,m=cm(),has=Object.values(S.bud||{}).some(o=>o&&o[c]!==undefined),sp=spent(m,c),b=B(m,c),r=round(b-sp),pct=b>0?Math.max(0,Math.min(100,r/b*100)):0,low=r<=0,k=low?'r':pct<=25?'o':'g',hid=S.set.hide,mk=v=>hid?'<bdi>••••••</bdi>':`<bdi>${f(v)} ${CUR[c]}</bdi>`;
 return`<div class=c style="text-align:center"><div class=row style="margin:0;justify-content:space-between;align-items:center"><button class=ib data-a=bh>${ico(hid?'eyeoff':'eye')}</button><b style="font-size:15px">مصروف ${mlab(m)} ${m.slice(0,4)}</b><button class=ib data-a=bal>${ico('plus')}</button></div>
 ${has?`<h2 class=${low?'r':''} style="font-size:30px;line-height:1.4;margin-top:6px">${mk(r)}</h2><small style="margin:0">المتبقي من المبلغ الذي معي</small><div class=bar style="height:10px;margin-top:10px"><i style="width:${low?100:pct}%;background:var(--${k})"></i></div><small style="margin-top:6px">${low?` <b class=r>· انتهى المبلغ</b>`:''}</small>`:'<small style="margin-top:10px">حدّد المبلغ الذي معك لهذا الشهر بزر +، وتُخصم المصروفات منه تلقائيًا.</small>'}</div>`};
function balForm(){form('المبلغ الذي معي هذا الشهر',[{k:'op',l:'العملية',t:'sel',o:[['add','إضافة مبلغ إلى ما معي'],['set','ضبط ما معي بهذا المبلغ']]},{k:'a',l:'المبلغ (تُخصم مصروفات هذا الشهر منه تلقائيًا)',t:'number'}],{op:'add'},d=>{const a=+d.a,m=cm(),c=S.set.base;if(!isFinite(a)||a<0||a>=1e12)return'أدخل مبلغًا صحيحًا';if(d.op==='add'&&!a)return'أدخل مبلغًا أكبر من صفر';if(d.op==='add')adjBud(m,c,a);else{S.bud=S.bud||{};S.bud[m]=S.bud[m]||{};S.bud[m][c]=round(a);SETB.add(m+'|'+c)}})}
/* سجل السداد والتحصيل داخل قسم الديون (مستقل تمامًا عن المصروفات) */
const debtLog=()=>{const ids=new Set(DBT().map(d=>d.id)),l=S.pays.filter(p=>ids.has(p.did)).sort(byT).slice(0,15);return`<div class=c><h3>آخر عمليات السداد والتحصيل</h3>${l.map(p=>{const d=S.debts.find(x=>x.id===p.did);return`<div class=it><div><b>${e(d.p)}</b><small>${d.dir==='me'?'تحصيل':'سداد'} · ${fdt(p.d,p.tm)}${p.by?' · '+e(p.by):''}</small></div><b class=${d.dir==='me'?'g':'r'}>${f(p.a)} ${CUR[d.c]}</b></div>`}).join('')||'<small>لا توجد عمليات بعد</small>'}</div><div class=row><button class=b style="flex:1" data-a=ex data-i=db>تصدير الديون</button><button class=b style="flex:1" data-a=ex data-i=py>تصدير السداد</button></div>`};
setInterval(chk,3e5);
function monthPdf(){const m=$('#pm').value||cm(),tx=S.tx.filter(x=>x.d.startsWith(m)).sort((a,b)=>a.d.localeCompare(b.d)),
 tb=(h,r)=>`<table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${r.map(l=>`<tr>${l.map(x=>`<td>${e(x??'')}</td>`).join('')}</tr>`).join('')}</table>`,tot={},cat={};
 for(const x of tx){tot[x.c]=round((tot[x.c]||0)+x.a);const k=(x.cat||'غير محدد')+'|'+x.c;cat[k]=round((cat[k]||0)+x.a)}
 let p=document.getElementById('pr');if(!p){p=document.createElement('div');p.id='pr';document.body.appendChild(p)}
 p.innerHTML=`<h1>أموالي: تقرير شهر ${e(m)}</h1><h3>الإجمالي: ${Object.entries(tot).map(([c,v])=>`${f(v)} ${CUR[c]}`).join(' ، ')||'لا توجد مصروفات'}</h3><h3>حسب التصنيف</h3>${tb(['التصنيف','المبلغ'],Object.entries(cat).map(([k,v])=>{const[n,c]=k.split('|');return[n,f(v)+' '+CUR[c]]}))}<h3>المصروفات</h3>${tb(['التاريخ','التصنيف','الوصف','المبلغ'],tx.map(x=>[x.d.slice(0,10),x.cat,x.desc,f(x.a)+' '+CUR[x.c]]))}${HD()?'':'<h3>الديون المفتوحة حتى اليوم</h3>'+tb(['النوع','الاسم','المتبقي'],S.debts.filter(d=>rem(d)>0).map(d=>[d.dir==='me'?'لي':'عليّ',d.p,f(rem(d))+' '+CUR[d.c]]))}`;
 window.print()}
A.pdf=monthPdf;
A.dayh=()=>{localStorage.getItem('hideDay')?localStorage.removeItem('hideDay'):localStorage.setItem('hideDay','1');render()};
/* مشاركة التطبيق: الرابط يُرسل ولا يُعرض على الشاشة */
const appUrl=()=>location.origin+location.pathname.replace(/index\.html$/,'');
A.cpapp=async()=>{try{await navigator.clipboard.writeText(appUrl());toast('تم نسخ رابط التطبيق')}catch{toast('تعذر النسخ')}};
A.shapp=async()=>{const text=`جرّب تطبيق «${BR.name}» لإدارة المصروفات والديون والادخار`;if(!navigator.share)return A.cpapp();try{await navigator.share({title:BR.name,text,url:appUrl()})}catch(x){if(x.name!=='AbortError')A.cpapp()}};addEventListener('online',()=>sync());
const askOut=()=>ask('','تسجيل خروج');
const ask=(msg,ok='تأكيد')=>new Promise(res=>{const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:95;background:#000a;display:flex;align-items:center;justify-content:center;padding:24px';
 o.innerHTML='<div class="c sh" style="width:100%;max-width:320px"><p style="white-space:pre-line;text-align:center;font-weight:700"></p><button class="b w d"></button><button class="b w">إلغاء</button></div>';o.querySelector('p').textContent=msg;o.querySelector('p').hidden=!msg;o.querySelector('.d').textContent=ok;
 const[y,n]=o.querySelectorAll('button'),done=v=>{o.remove();res(v)};y.onclick=()=>done(true);n.onclick=()=>done(false);document.body.appendChild(o)});
/* تحديث تلقائي: إذا تغيّرت ملفات الموقع يعاد تحميل التطبيق */
let VER=null;async function checkVer(){try{const t=(await Promise.all(['index.html','app.js','config.js'].map(u=>fetch(u,{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.text()})))).join('');
 if(VER===null)VER=t;else if(t!==VER&&!$('#m').classList.contains('on'))location.reload()}catch{}}
checkVer();setInterval(checkVer,3e5);document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkVer()});
let FAM=null;const HD=()=>!!(!SUP&&FAM&&FAM.member);
async function famInit(){FAM=null;if(!(window.CFG||{}).url||!ME||ME.role==='admin'||SUP)return;const k='fam:'+ME.id,old=JSON.parse(localStorage.getItem(k)||'null');
 try{FAM=await fn('fam_status',{})}catch{FAM=old;return}
 const sig=x=>x&&x.member?x.owner+x.hide:'';if(sig(old)!==sig(FAM))for(const key of[CK(),String(CK())+':p'])await LC('readwrite',s=>s.delete(key)).catch(()=>{});
 localStorage.setItem(k,JSON.stringify(FAM))}
function famCard(){if(!FAM||SUP)return'';const F=FAM,w=t=>`<div style="margin-top:14px;border-top:1px dashed var(--b);padding-top:10px"><b>ربط حساب آخر برمز دعوة</b>${t}</div>`;
 if(F.member)return w(`<p>أنت مستخدم إضافي مع <b>${e(F.ownerName)}</b></p><button class="b w d" data-a=famleave>الخروج من الأسرة</button>`);
 return w(`<p>أنت المستخدم الأساسي</p>${F.code?`<div class=it><span>رمز الدعوة: <b><bdi>${e(F.code)}</bdi></b></span><button class=b data-a=famcopy>📋 نسخ</button></div>`:''}
 <button class="b p w" data-a=famcode>${F.code?'تغيير رمز الدعوة':'إنشاء رمز دعوة'}</button>
 ${F.members.map(m=>`<div class=it><b>${e(m.name)}</b><button class="b d" data-a=famrm data-i="${e(m.id)}">إزالة</button></div>`).join('')}
 ${F.members.length?'':'<label>عندك رمز دعوة؟<input id=fjc maxlength=10></label><button class="b w" data-a=famjoin>انضمام إلى أسرة</button>'}`)}
const famDo=async(a,b,reload)=>{try{await fn(a,b||{});if(reload)return location.reload();FAM=await fn('fam_status',{});render()}catch(x){toast(x.message)}};
Object.assign(A,{famcopy:async()=>{try{await navigator.clipboard.writeText(FAM.code);toast('تم نسخ رمز الدعوة')}catch{toast('تعذر النسخ، انسخ الرمز يدويًا')}},famcode:()=>famDo('fam_code'),famhide:()=>famDo('fam_hide',{hide:!FAM.hide}),famrm:d=>famDo('fam_remove',{id:d.i}),
 famjoin:()=>famDo('fam_join',{code:$('#fjc').value},true),famleave:()=>famDo('fam_leave',{},true)});
/* اسم التطبيق وشعاره: تحديث تلقائي عند كل المستخدمين */
async function brandSync(){if(document.hidden||$('#m').classList.contains('on')||/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName))return;
 try{const b=await API.brand();if(JSON.stringify(b)!==JSON.stringify(BR)){BR=b;render()}}catch{}}
setInterval(brandSync,60000);document.addEventListener('visibilitychange',brandSync);
async function boot(){navigator.storage?.persist?.();try{ME=await API.init();BR=await API.brand()}catch(x){toast('تعذر الاتصال بالخادم')}
 if(SUP&&(!ME||ME.role!=='admin'||Date.now()>SUP.exp)){SUP=null;localStorage.removeItem('sup')}
 if(ME)await enter();else render();showOnb();spOff();chk()}
boot();
