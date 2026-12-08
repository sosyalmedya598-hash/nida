/* Nida ek özellikleri (v7, v11'de genişletildi). features.js tarafından yüklenir. */
(function(){
if(window.__nidaExtras)return;
const UI=window.NidaUI;if(!UI)return;
const el=UI.el,safe=UI.safe,LS=UI.LS,saveFile=UI.saveFile,copyText=UI.copyText,ymd=UI.ymd,trDate=UI.trDate;
const Nida=window.Nida||{};
const em=Nida.em||(e=>String((e&&e.message)||e||'bilinmeyen hata'));
const low=s=>String(s).toLocaleLowerCase('tr');
/* Türkçe yazımlı sayı: 1.250,50 → 1250.5 ; 2,5 → 2.5 ; 1.250 → 1250 ; 0.5 → 0.5 */
function num(s){s=String(s).replace(/\s/g,'');if(!s)return NaN;if(s.indexOf(',')>-1)s=s.replace(/\./g,'').replace(',','.');else if(/^[1-9]\d{0,2}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return /^\d+(\.\d+)?$/.test(s)?parseFloat(s):NaN}
const fmt=(n,d)=>Number(n).toLocaleString('tr-TR',{maximumFractionDigits:d==null?2:d});
UI.num=num;UI.fmt=fmt;UI.calc=function(x){return calcExpr(x)};
const CATS=['Market','Fatura','Kira','Ulaşım','Yeme içme','Sağlık','Eğlence','Giyim','Eğitim','Diğer'];
const CATK=[['Market',/market|bakkal|manav|kasap|migros|bim\b|şok\b|a101|alışveriş/],['Fatura',/fatura|elektrik|doğal ?gaz|internet|telefon|aidat|\bsu\b/],['Kira',/kira/],['Ulaşım',/benzin|mazot|yakıt|otobüs|taksi|dolmuş|metro|bilet|otopark|uçak/],['Yeme içme',/yemek|lokanta|restoran|kafe|kahve|çay|döner|pizza|simit/],['Sağlık',/eczane|ilaç|doktor|hastane|muayene|diş/],['Eğlence',/sinema|konser|oyun|netflix|spotify|tiyatro/],['Giyim',/giyim|kıyafet|ayakkabı|mont|pantolon|elbise/],['Eğitim',/okul|kurs|kitap|kırtasiye|eğitim/]];
function guessCat(l){const t=low(l);for(const c of CATK)if(c[1].test(t))return c[0];return 'Diğer'}

safe('stil7',()=>{const st=el('style');st.textContent=[
".nx-cr{margin:8px 0;font-size:14px}.nx-bar{height:6px;background:var(--sf);border-radius:4px;margin-top:4px;overflow:hidden}.nx-bar i{display:block;height:100%;background:var(--ac);border-radius:4px}",
".nx-big{font-size:24px;font-weight:700;letter-spacing:-.02em;margin-top:10px;overflow-wrap:anywhere}"
].join(NL);document.head.appendChild(st)});

/* ---------- Günün özeti ---------- */
const WXC=(typeof WC==='object'&&WC)||{};
async function getJSON(u){const r=await fetch(u);if(!r.ok)throw new Error('servis '+r.status);return r.json()}
async function briefData(){
const today=ymd(new Date()),o=[new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric',weekday:'long'})];
const wxP=(async()=>{let lat,lon,label;const city=LS.get('nida_city');
if(city){const j=await getJSON('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(city)+'&count=1&language=tr&format=json');const g0=j.results&&j.results[0];if(g0){lat=g0.latitude;lon=g0.longitude;label=g0.name}}
if(lat==null){const a=await pos();lat=a[0];lon=a[1];label=a[2]}
const j=await getJSON('https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&current=temperature_2m,apparent_temperature,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=1&timezone=auto');
const c=j.current,d=j.daily;let t='Hava ('+label+'): '+Math.round(c.temperature_2m)+'°C, hissedilen '+Math.round(c.apparent_temperature)+'°C, '+(WXC[c.weather_code]||'hava kodu '+c.weather_code)+', rüzgar '+Math.round(c.wind_speed_10m)+' km/sa';
if(d&&d.temperature_2m_max&&d.temperature_2m_max.length){t+=', gün içinde '+Math.round(d.temperature_2m_min[0])+'°–'+Math.round(d.temperature_2m_max[0])+'°';const pp=d.precipitation_probability_max&&d.precipitation_probability_max[0];if(pp!=null)t+=', yağış olasılığı %'+pp}
return t})().catch(()=> 'Hava: şu an alınamadı.');
const fxP=(async()=>{const j=await getJSON('https://api.frankfurter.dev/v1/latest?base=USD&symbols=TRY,EUR,GBP');const t=j.rates.TRY,f2=n=>Number(n).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});
return 'Kurlar'+(j.date?' ('+trDate(j.date)+')':'')+': Dolar '+f2(t)+' TL · Euro '+f2(t/j.rates.EUR)+' TL · Sterlin '+f2(t/j.rates.GBP)+' TL'})().catch(()=> 'Kurlar: şu an alınamadı.');
o.push(await wxP,await fxP);
const opn=T.filter(t=>!t.d);
if(!opn.length)o.push('Görevler: açık görev yok.');
else{const late=opn.filter(t=>t.due&&t.due<today),now=opn.filter(t=>t.due===today);const ex=[];if(now.length)ex.push(now.length+' bugün');if(late.length)ex.push(late.length+' gecikmiş');
o.push('Görevler: '+opn.length+' açık'+(ex.length?' ('+ex.join(', ')+')':''));
const rank=t=>t.due&&t.due<today?0:t.due===today?1:2;
opn.slice().sort((a,b)=>(rank(a)-rank(b))||(a.p-b.p)).slice(0,6).forEach(t=>o.push('• '+t.x+(rank(t)===0?' (gecikti: '+trDate(t.due)+')':rank(t)===1?' (bugün)':t.due?' ('+trDate(t.due)+')':'')));
if(opn.length>6)o.push('• … ve '+(opn.length-6)+' görev daha')}
const cm=today.slice(0,7),ms=F.filter(x=>x.d&&String(x.d).slice(0,7)===cm);
if(!ms.length)o.push('Bu ay: bütçe kaydı yok.');
else{const gi=ms.filter(x=>x.t==='g').reduce((s,x)=>s+(+x.a||0),0),ge=ms.filter(x=>x.t==='e').reduce((s,x)=>s+(+x.a||0),0);o.push('Bu ay: gelir '+fmt(gi)+' TL, gider '+fmt(ge)+' TL, kalan '+fmt(gi-ge)+' TL')}
return o.join(NL)}
const BSYS=' Kullanıcının bugünkü verileri aşağıda. Bunlara dayanarak 3-4 cümlelik kısa ve sıcak bir gün özeti yaz; giyim ya da şemsiye gibi havaya uygun bir öneri ve görevler için bir öncelik önerisi ekle. Verilerde olmayan bilgi uydurma, rakamları değiştirme.';
safe('ozet',()=>{
const info=$('info');if(!info)return;
const b=el('button',{id:'nx-brief',class:'pr',text:'Günün özetini hazırla'});const out=el('div',{id:'nx-brief-o',class:'o'});const ai2=el('div',{id:'nx-brief-ai',class:'o'});const rd=el('button',{class:'rd',text:'Sesli oku',style:'display:none'});
let last='',going=false;
b.onclick=async()=>{if(going)return;going=true;rd.style.display='none';ai2.textContent='';out.textContent='Veriler toplanıyor...';
try{const d=await briefData();out.textContent=d;last=d;ai2.textContent='Nida’nın yorumu hazırlanıyor...';
try{const t=await aiS([{role:'system',content:SYS+BSYS},{role:'user',content:d}],x=>render(ai2,x));render(ai2,t);last=d+NL+NL+t}catch(e){ai2.textContent='Nida’nın yorumu alınamadı: '+em(e)}
if(window.speechSynthesis)rd.style.display=''}catch(e){out.textContent='Özet hazırlanamadı: '+em(e)}
going=false};
rd.onclick=()=>speak(last);
info.insertBefore(el('div',{class:'c'},[el('h3',{text:'Günün özeti'}),el('p',{class:'s',text:'Hava, kurlar, görevleriniz ve bu ayki bütçeniz tek yerde. Sohbette “günün özeti” yazarak ya da söyleyerek de alabilirsiniz.'}),b,out,ai2,rd]),info.firstChild);
});
async function briefChat(q){const c=cur();busy=true;const w=bub('Günün özeti hazırlanıyor...','b');let full='';
try{const d=await briefData();full=d;render(w,d);$('log').scrollTop=1e9;
try{const t=await aiS([{role:'system',content:SYS+BSYS},{role:'user',content:d}],x=>{render(w,d+NL+NL+x);$('log').scrollTop=1e9});full=d+NL+NL+t}catch(e){full=d+NL+NL+'(Nida’nın yorumu alınamadı: '+em(e)+')'}
render(w,full);addRead(w,full);c.m.push({role:'user',content:q});c.m.push({role:'assistant',content:full});if(c.t=='Yeni sohbet'){c.t='Günün özeti';rcv()}saveCV();busy=false;
if(live)speak(full,listen);else if($('ar').checked)speak(full)}
catch(e){busy=false;w.textContent='Özet hazırlanamadı: '+em(e);if(live)listen()}}

/* ---------- Sohbet: yanıtı nota kaydet ---------- */
safe('nota-kaydet',()=>{
const prevRead=window.addRead;
window.addRead=function(d,t){prevRead.apply(this,arguments);if(!t)return;const r=d.querySelector('.nx-acts');if(!r)return;
const b=el('button',{class:'rd',text:'Nota kaydet'});b.onclick=()=>{const body=String(t).replace(/\*\*/g,'').replace(/^#{1,6}[ \t]+/gm,'').replace(/^[ \t]*\*[ \t]+/gm,'• ').trim();const first=(body.split(NL).find(x=>x.trim())||'Nida yanıtı').trim();N.unshift({t:first.slice(0,30),b:body});sv('notes',N);rn();b.textContent='Kaydedildi';b.disabled=true};
r.appendChild(b)};
try{if(!busy)draw()}catch(e){}
});

/* ---------- Sohbet: yazılı ve sesli komutlar ---------- */
safe('komutlar',()=>{
const HELP=['Yazarak ya da sesle verebileceğiniz komutlar:','• görev ekle süt al','• görev ekle yarın faturayı öde','• gider ekle 250 market','• gelir ekle 5000 maaş','• not et: kapı şifresi 1234','• harita: Kaleiçi','• günün özeti','• hesapla 1250 * 18%','• son depremler'].join(NL);
function addTask(x){let due='';let m=low(x).match(/^(bugün|yarın)\s+(.+)$/);if(m){x=x.slice(x.length-m[2].length)}else{m=low(x).match(/^(.+?)\s+(bugün|yarın)$/);if(m)x=x.slice(0,m[1].length)}
if(m){const d=new Date();if((m[1]==='yarın')||(m[2]==='yarın'))d.setDate(d.getDate()+1);due=ymd(d)}
x=x.trim();const o={x:x,p:3,d:false};if(due)o.due=due;T.push(o);sv('tasks',T);rtk();return 'Görev eklendi: '+x+(due?' (son tarih: '+trDate(due)+')':'')}
function addMoney(kind,amt,label){const a=num(amt);if(!(a>0))return 'Tutarı anlayamadım. Örnek: gider ekle 250 market';const t=kind==='gelir'?'g':'e';label=label.trim()||'Kayıt';const o={l:label,a:a,t:t,d:ymd(new Date())};if(t==='e')o.c=guessCat(label);F.push(o);sv('fin',F);rf();return (t==='g'?'Gelir':'Gider')+' eklendi: '+label+' — '+fmt(a)+' TL'+(o.c?' ('+o.c+')':'')+(t==='e'&&window.NidaLimNote?window.NidaLimNote():'')}
function cmd(q){const s=q.replace(/[.!?]+$/,'').trim(),l=low(s);let m;
if(/^(komutlar|komut listesi|yardım)$/.test(l))return HELP;
if(/^(günün özeti|günlük özet|gün özeti|bugünün özeti)$/.test(l))return {run:briefChat};
if(/^(son depremler|depremler|son deprem|deprem listesi)$/.test(l))return window.NidaQuakeChat?{run:window.NidaQuakeChat}:null;
if((m=l.match(/^hesapla\s*:?\s*(.+)$/))){const ex=m[1].replace(/=+\s*$/,'').replace(/çarpı|kere/g,'*').replace(/bölü/g,'/').replace(/artı/g,'+').replace(/eksi/g,'-').replace(/üzeri/g,'^').replace(/yüzde\s*(\d[\d.,]*)/g,'$1%').trim();try{return ex+' = '+fmt(calcExpr(ex),10)}catch(e){return e&&e.message==='zero'?'Sıfıra bölünemez.':null}}
if((m=l.match(/^(?:yeni\s+)?görev\s+(?:ekle|oluştur|yaz)\s*:?\s*(.+)$/))||(m=l.match(/^görev\s*:\s*(.+)$/)))return addTask(s.slice(s.length-m[1].length));
if((m=l.match(/^(gider|gelir|harcama)\s+ekle\s*:?\s*(\d[\d.,]*)\s*(?:tl|lira|₺)?\s*(.*)$/)))return addMoney(m[1],m[2],s.slice(s.length-m[3].length));
if((m=l.match(/^(gider|gelir|harcama)\s+ekle\s*:?\s*(.+?)\s+(\d[\d.,]*)\s*(?:tl|lira|₺)?$/)))return addMoney(m[1],m[3],s.slice(l.indexOf(m[2],m[1].length+5),l.indexOf(m[2],m[1].length+5)+m[2].length));
return null}
window.NidaCmd=cmd;
const prev=window.send;
window.send=async function(){
const i=$('q'),q=i.value.trim();
if(!q||busy||document.querySelector('.nx-chip.on'))return prev.apply(this,arguments);
let r=null;try{r=cmd(q)}catch(e){r=null}
if(r==null)return prev.apply(this,arguments);
i.value='';bub(q,'u');if(typeof r==='object'){if(!navigator.onLine){bub('İnternet bağlantısı yok. Bağlandığınızda tekrar deneyin.','b');return}return r.run(q)}bub(r,'b');if(live)speak(r,listen)};
});

/* ---------- Bütçe: kategori, tarih, dönem, döküm, CSV ---------- */
safe('butce',()=>{
const ft=$('ft'),fll=$('fll');if(!ft||!fll)return;
const cat=el('select',{id:'nx-cat','aria-label':'Kategori'});CATS.forEach(c=>cat.appendChild(el('option',{value:c,text:c})));
const fd=el('input',{type:'date',id:'nx-fd','aria-label':'Tarih'});fd.value=ymd(new Date());
ft.parentNode.parentNode.insertBefore(el('div',{class:'row'},[cat,fd]),ft.parentNode.nextSibling);
const per=el('select',{id:'nx-per','aria-label':'Dönem'});[['all','Tüm kayıtlar'],['m','Bu ay'],['pm','Geçen ay']].forEach(x=>per.appendChild(el('option',{value:x[0],text:x[1]})));
const tot=$('ki').parentNode.parentNode;tot.parentNode.insertBefore(el('div',{class:'row',style:'margin-top:14px'},[per]),tot);tot.style.marginTop='4px';
const brk=el('div',{id:'nx-brk'});fll.parentNode.insertBefore(brk,fll);
const csv=el('button',{id:'nx-csv',text:'Excel için dışa aktar (CSV)'});const cst=el('div',{class:'s'});
fll.parentNode.insertBefore(el('div',{class:'row wrap',style:'margin-top:10px'},[csv]),fll.nextSibling);csv.parentNode.parentNode.insertBefore(cst,csv.parentNode.nextSibling);
const showCat=()=>{cat.style.display=ft.value==='e'?'':'none'};ft.addEventListener('change',showCat);showCat();
function rows(){const now=new Date(),cm=ymd(now).slice(0,7),pm=ymd(new Date(now.getFullYear(),now.getMonth()-1,1)).slice(0,7),p=per.value;
return F.map((x,j)=>({x:x,j:j})).filter(r=>p==='all'||(r.x.d&&String(r.x.d).slice(0,7)===(p==='m'?cm:pm))).sort((a,b)=>String(b.x.d||'').localeCompare(String(a.x.d||''))||(b.j-a.j))}
const sum=(a,t)=>a.filter(r=>r.x.t===t).reduce((s,r)=>s+(+r.x.a||0),0);
window.rf=function(){const a=rows(),i=sum(a,'g'),e=sum(a,'e');
$('ki').textContent=fmt(i);$('ke').textContent=fmt(e);$('kb').textContent=fmt(i-e);
fll.textContent='';
if(!a.length)fll.appendChild(el('p',{class:'s',text:F.length?'Bu dönemde kayıt yok.':'Henüz kayıt yok.'}));
a.forEach(r=>{const x=r.x;const meta=[x.d?trDate(x.d):'',x.t==='e'?(x.c||'Diğer'):''].filter(Boolean).join(' · ');
const b=el('button',{text:'Sil'});b.onclick=()=>dF(r.j);
fll.appendChild(el('div',{class:'it'},[el('span',null,[(x.t==='g'?'Gelir':'Gider')+': '+x.l+' — '+fmt(x.a)+' TL',meta?el('br'):null,meta?el('small',{class:'s',text:meta}):null]),b]))});
brk.textContent='';const g={};a.filter(r=>r.x.t==='e').forEach(r=>{const k=r.x.c||'Diğer';g[k]=(g[k]||0)+(+r.x.a||0)});
const ks=Object.keys(g).sort((x,y)=>g[y]-g[x]);
if(ks.length&&e>0){brk.appendChild(el('div',{class:'s',style:'margin-top:14px',text:'Giderlerin dağılımı'}));ks.forEach(k=>{const pc=Math.round(g[k]/e*100);brk.appendChild(el('div',{class:'nx-cr'},[el('div',{text:k+' — '+fmt(g[k])+' TL · %'+pc}),el('div',{class:'nx-bar'},[el('i',{style:'width:'+Math.max(2,pc)+'%'})])]))})}};
window.addF=function(){const a=num($('fa').value);if(!(a>0))return;const o={l:$('fl').value.trim()||'Kayıt',a:a,t:ft.value,d:fd.value||ymd(new Date())};if(o.t==='e')o.c=cat.value;F.push(o);sv('fin',F);$('fl').value='';$('fa').value='';fd.value=ymd(new Date());rf()};
window.anaF=function(){const a=rows();if(!a.length){$('fo').textContent='Önce kayıt ekleyin.';return}gen('fo','Kişisel finans danışmanı gibi kısa analiz yap, kategorilere göre değerlendir, tasarruf öner. Yatırım tavsiyesi verme.',a.map(r=>(r.x.t==='g'?'Gelir ':'Gider ')+r.x.l+' '+r.x.a+' TL'+(r.x.c?' ['+r.x.c+']':'')+(r.x.d?' '+r.x.d:'')).join('; '))};
per.onchange=()=>rf();
const q=v=>{v=String(v==null?'':v);return /[;"\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
csv.onclick=async()=>{const a=rows();if(!a.length){cst.textContent='Dışa aktarılacak kayıt yok.';return}
const CR=String.fromCharCode(13,10);const body=String.fromCharCode(0xFEFF)+['Tarih;Tür;Kategori;Açıklama;Tutar'].concat(a.map(r=>[r.x.d||'',r.x.t==='g'?'Gelir':'Gider',r.x.t==='e'?(r.x.c||'Diğer'):'',r.x.l,String(r.x.a).replace('.',',')].map(q).join(';'))).join(CR)+CR;
const ok=await saveFile('nida-butce-'+ymd(new Date())+'.csv',new Blob([body],{type:'text/csv;charset=utf-8'}));cst.textContent=ok?a.length+' kayıt dışa aktarıldı.':'Dışa aktarma iptal edildi.'};
rf();
});

/* ---------- Araçlar: hesap makinesi ---------- */
function calcExpr(src){
const tk=[];let i=0;const str=String(src);
while(i<str.length){const ch=str[i];if(/\s/.test(ch)){i++;continue}
if(/\d/.test(ch)){let j=i;while(j<str.length&&/[\d.,]/.test(str[j]))j++;let raw=str.slice(i,j);while(/[.,]$/.test(raw)){raw=raw.slice(0,-1);j--}const v=num(raw);if(isNaN(v))throw new Error('bad');tk.push({n:v});i=j;continue}
if('+-*/^%()'.indexOf(ch)>-1){tk.push({o:ch});i++;continue}
if(ch==='x'||ch==='X'||ch==='×'||ch==='·'){tk.push({o:'*'});i++;continue}
if(ch==='÷'||ch===':'){tk.push({o:'/'});i++;continue}
if(ch==='−'||ch==='–'){tk.push({o:'-'});i++;continue}
throw new Error('bad')}
let p=0;const peek=()=>tk[p]&&tk[p].o;
function primary(){const t=tk[p];if(!t)throw new Error('bad');if(t.n!=null){p++;return {v:t.n}}if(t.o==='('){p++;const r=expr();if(peek()!==')')throw new Error('bad');p++;return {v:r.v}}throw new Error('bad')}
function postfix(){const r=primary();if(peek()==='%'){p++;return {v:r.v/100,pct:true}}return r}
function unary(){if(peek()==='-'){p++;return {v:-unary().v}}if(peek()==='+'){p++;return {v:unary().v}}return postfix()}
function factor(){const b=unary();if(peek()==='^'){p++;return {v:Math.pow(b.v,factor().v)}}return b}
function term(){let l=factor();while(peek()==='*'||peek()==='/'){const o=tk[p++].o;const r=factor();if(o==='/'){if(r.v===0)throw new Error('zero');l={v:l.v/r.v}}else l={v:l.v*r.v}}return l}
function expr(){let l=term();while(peek()==='+'||peek()==='-'){const o=tk[p++].o;const r=term();const d=r.pct?l.v*r.v:r.v;l={v:o==='+'?l.v+d:l.v-d}}return l}
const r=expr();if(p<tk.length)throw new Error('bad');if(!isFinite(r.v))throw new Error('big');return r.v}
safe('hesap',()=>{
const tm=$('tm');if(!tm)return;const pomo=tm.parentNode;
const inp=el('input',{id:'nx-calc',placeholder:'Ör. 1.250,5 + 18%',inputmode:'text',autocomplete:'off',autocapitalize:'off'});
const b=el('button',{id:'nx-calcb',class:'pr',text:'Hesapla'});const out=el('div',{id:'nx-calco',class:'nx-big'});
function go(){const v=inp.value.trim();if(!v){out.textContent='';return}try{out.textContent=fmt(calcExpr(v),10)}catch(e){out.textContent=e.message==='zero'?'Sıfıra bölünemez.':e.message==='big'?'Sonuç çok büyük.':'İşlem anlaşılamadı.'}}
b.onclick=go;inp.addEventListener('keydown',e=>{if(e.key==='Enter')go()});
pomo.parentNode.insertBefore(el('div',{class:'c'},[el('h3',{text:'Hesap makinesi'}),el('div',{class:'row'},[inp,b]),out,el('p',{class:'s',text:'Toplama +, çıkarma -, çarpma x, bölme /, üs ^, yüzde % ve parantez kullanabilirsiniz.'})]),pomo);
});

/* ---------- Araçlar: birim çevirici ---------- */
safe('birim',()=>{
const tm=$('tm');if(!tm)return;const pomo=tm.parentNode;
const U7={'Uzunluk':{'mm':0.001,'cm':0.01,'m':1,'km':1000,'inç':0.0254,'ft':0.3048,'mil':1609.344},'Ağırlık':{'g':0.001,'kg':1,'ton':1000,'oz':0.028349523125,'lb':0.45359237},'Hacim':{'ml':0.001,'L':1,'m³':1000,'galon':3.785411784},'Alan':{'m²':1,'dönüm':1000,'hektar':10000,'km²':1000000},'Sıcaklık':{'°C':1,'°F':1,'K':1}};
const kind=el('select',{id:'nx-uk','aria-label':'Tür'});Object.keys(U7).forEach(k=>kind.appendChild(el('option',{value:k,text:k})));
const val=el('input',{id:'nx-uv',placeholder:'Değer',inputmode:'decimal'});const fr=el('select',{id:'nx-uf','aria-label':'Kaynak birim'});const to=el('select',{id:'nx-ut','aria-label':'Hedef birim'});const out=el('div',{id:'nx-uo',class:'nx-big'});
function fill(){const ks=Object.keys(U7[kind.value]);[fr,to].forEach((s,n)=>{s.textContent='';ks.forEach(k=>s.appendChild(el('option',{value:k,text:k})));s.value=ks[Math.min(n,ks.length-1)]})}
function go(){let t=val.value.trim().replace(/^[−–]/,'-');const neg=t[0]==='-';if(neg)t=t.slice(1);let v=num(t);if(isNaN(v)){out.textContent=val.value.trim()?'Geçerli bir sayı yazın.':'';return}if(neg)v=-v;
const a=fr.value,b=to.value;let r;
if(kind.value==='Sıcaklık'){const c=a==='°C'?v:a==='°F'?(v-32)*5/9:v-273.15;r=b==='°C'?c:b==='°F'?c*9/5+32:c+273.15}else{const m=U7[kind.value];r=v*m[a]/m[b]}
out.textContent=fmt(v,6)+' '+a+' = '+fmt(r,6)+' '+b}
kind.onchange=()=>{fill();go()};fr.onchange=go;to.onchange=go;val.addEventListener('input',go);
const sw=el('button',{text:'⇄','aria-label':'Birimleri değiştir'});sw.onclick=()=>{const x=fr.value;fr.value=to.value;to.value=x;go()};
fill();
pomo.parentNode.insertBefore(el('div',{class:'c'},[el('h3',{text:'Birim çevirici'}),el('div',{class:'row'},[kind,val]),el('div',{class:'row'},[fr,sw,to]),out]),pomo);
});

/* ---------- Araçlar: çeviri hedef dili ---------- */
safe('ceviri',()=>{
const trt=$('trt');if(!trt)return;
const tl=el('select',{id:'nx-tl','aria-label':'Hedef dil'});[['','Otomatik (Türkçe ⇄ İngilizce)']].concat(['İngilizce','Almanca','Fransızca','İspanyolca','İtalyanca','Rusça','Arapça','Türkçe'].map(x=>[x,x])).forEach(x=>tl.appendChild(el('option',{value:x[0],text:x[1]})));
tl.value=LS.get('nida_tl');if(tl.selectedIndex<0)tl.value='';
tl.onchange=()=>LS.set('nida_tl',tl.value);
trt.parentNode.insertBefore(tl,trt.nextSibling);
window.tr=function(){const v=trt.value.trim();if(!v)return;gen('tro',tl.value?'Çevirmensin. Verilen metni '+tl.value+' diline çevir. Yalnızca çeviriyi ver, açıklama ekleme.':'Çevirmensin. Metin Türkçe ise İngilizceye, değilse Türkçeye çevir. Yalnızca çeviriyi ver.',v)};
});

/* ---------- Araçlar: Pomodoro (süre seçimi, duraklatma, arka planda doğru sayma) ---------- */
safe('pomodoro',()=>{
const tm=$('tm');if(!tm)return;const row=tm.nextElementSibling;
const sel=el('select',{id:'nx-pm','aria-label':'Odak süresi'});[15,25,45,60].forEach(m=>sel.appendChild(el('option',{value:String(m),text:m+' dakika'})));
sel.value=LS.get('nida_pm')||'25';if(sel.selectedIndex<0)sel.value='25';
const st=el('div',{id:'nx-pst',class:'s'});const pp=el('button',{id:'nx-pp',text:'Duraklat'});
let end=0,on=false;const dur=()=>(+sel.value||25)*60;const show=()=>{tm.textContent=fm(left)};
function tick(){if(!on)return;left=Math.max(0,Math.round((end-Date.now())/1000));show();if(left<=0){clearInterval(tmr);on=false;st.textContent='Odak süresi doldu.';try{speak('Odak süresi doldu.')}catch(e){}}}
window.sT=function(){if(on)return;if(left<=0)left=dur();st.textContent='';end=Date.now()+left*1000;on=true;clearInterval(tmr);tmr=setInterval(tick,500)};
window.rT=function(){clearInterval(tmr);on=false;left=dur();show();st.textContent=''};
pp.onclick=()=>{if(!on)return;tick();if(!on)return;clearInterval(tmr);on=false;st.textContent='Duraklatıldı.'};
sel.onchange=()=>{LS.set('nida_pm',sel.value==='25'?'':sel.value);if(!on){left=dur();show();st.textContent=''}else st.textContent='Yeni süre, sıfırladıktan sonra geçerli olur.'};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
tm.parentNode.insertBefore(sel,tm);if(row&&row.children.length>1)row.insertBefore(pp,row.children[1]);else if(row)row.appendChild(pp);
tm.parentNode.appendChild(st);
if(!on){left=dur();show()}
});

/* ---------- Sesli okuma: hız ve ses ---------- */
safe('ses',()=>{
const voices=()=>{try{return (window.speechSynthesis.getVoices()||[]).filter(v=>v&&/^tr/i.test(v.lang||''))}catch(e){return []}};
window.speak=function(t,cb){const s=window.speechSynthesis;const x=clean(String(t)).replace(/\*+/g,'').replace(/^#{1,6}[ \t]+/gm,'').replace(/[#`]/g,'').trim();if(!s||!x){if(cb)cb();return}
try{s.cancel();const u=new SpeechSynthesisUtterance(x.slice(0,1500));u.lang='tr-TR';const r=parseFloat(LS.get('nida_rate'));if(r>=0.5&&r<=2)u.rate=r;const vn=LS.get('nida_voice');if(vn){const v=voices().find(z=>z.name===vn);if(v)u.voice=v}u.onend=()=>{if(cb)cb()};u.onerror=()=>{if(cb)cb()};s.speak(u)}catch(e){if(cb)cb()}};
const sec=$('settings');if(!sec||!window.speechSynthesis)return;
const rate=el('select',{id:'nx-rate','aria-label':'Okuma hızı'});[['0.8','Yavaş'],['','Normal'],['1.25','Hızlı'],['1.5','Çok hızlı']].forEach(x=>rate.appendChild(el('option',{value:x[0],text:x[1]})));rate.value=LS.get('nida_rate');if(rate.selectedIndex<0)rate.value='';
const vo=el('select',{id:'nx-voice','aria-label':'Ses'});const note=el('p',{class:'s'});
function fillV(){const vs=voices();const sv0=LS.get('nida_voice');vo.textContent='';vo.appendChild(el('option',{value:'',text:'Otomatik'}));vs.forEach(v=>vo.appendChild(el('option',{value:v.name,text:v.name})));if(sv0&&vs.some(v=>v.name===sv0))vo.value=sv0;note.textContent=vs.length?'':'Bu cihazda seçilebilir Türkçe ses bulunamadı; cihazın varsayılan sesi kullanılır.'}
rate.onchange=()=>LS.set('nida_rate',rate.value);vo.onchange=()=>LS.set('nida_voice',vo.value);
const tb=el('button',{id:'nx-vt',class:'pr',text:'Dene'});tb.onclick=()=>speak('Merhaba, ben Nida. Yanıtları bu sesle ve bu hızda okuyacağım.');
const card=el('div',{class:'c'},[el('h3',{text:'Sesli okuma'}),el('label',{class:'nx-l',text:'Okuma hızı'}),rate,el('label',{class:'nx-l',text:'Ses'}),vo,tb,note]);
const before=[].slice.call(sec.querySelectorAll('.c')).find(c=>{const h=c.querySelector('h3');return h&&h.textContent==='Yedekleme'});
sec.insertBefore(card,before||null);
fillV();try{window.speechSynthesis.addEventListener('voiceschanged',fillV)}catch(e){}
const nb=document.querySelector("nav button[data-t='settings']");if(nb)nb.addEventListener('click',fillV);
});

window.__nidaExtras=true;
(function(){const s=document.createElement('script');s.src='more.js';document.head.appendChild(s)})();
})();
