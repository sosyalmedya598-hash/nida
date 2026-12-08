/* Nida ek özellikleri (v11). extras.js tarafından yüklenir. */
(function(){
if(window.__nidaMore)return;
const UI=window.NidaUI;if(!UI||!UI.fmt)return;
const el=UI.el,safe=UI.safe,LS=UI.LS,saveFile=UI.saveFile,copyText=UI.copyText,ymd=UI.ymd,trDate=UI.trDate,num=UI.num,fmt=UI.fmt;
const Nida=window.Nida||{};
const em=Nida.em||(e=>String((e&&e.message)||e||'bilinmeyen hata'));
const NL=String.fromCharCode(10);
const fold=x=>String(x).toLocaleLowerCase('tr').replace(/ı/g,'i');
const longDate=d=>d.toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric',weekday:'long'});
const pDate=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||''));return m?new Date(+m[1],+m[2]-1,+m[3],12):null};

safe('stil11',()=>{const st=el('style');st.textContent=[
".nx-hit{display:block;width:100%;text-align:left;margin:4px 0;font-size:14px;line-height:1.4;white-space:normal;overflow-wrap:anywhere}.nx-hit b{display:block;font-size:13px}",
".nx-found{outline:2px solid var(--fg);outline-offset:2px}",
".nx-pb{background:none;padding:6px 10px 6px 0;font-size:18px;line-height:1;vertical-align:baseline}.nx-over i{background:#dc2626}",
".nx-qr{display:block;width:100%;max-width:260px;height:auto;margin:12px auto 0;background:#fff;border-radius:12px;image-rendering:pixelated}",
".nx-eq b{font-size:17px}"
].join(NL);document.head.appendChild(st)});

/* ---------- Sohbet: tüm sohbetlerde arama ---------- */
safe('sohbet-ara',()=>{
const mode=$('mode');if(!mode)return;const row=mode.parentNode;
const tb=el('button',{id:'nx-csb',text:'Ara'});row.appendChild(tb);
const box=el('input',{type:'search',id:'nx-csr',placeholder:'Tüm sohbetlerde ara',style:'display:none'});
const res=el('div',{id:'nx-csl'});
row.parentNode.insertBefore(res,row.nextSibling);row.parentNode.insertBefore(box,res);
function close(){box.style.display='none';box.value='';res.textContent=''}
function open(c,k){let b=false;try{b=!!busy}catch(e){}if(b)return;
CV.cur=c.id;saveCV();rcv();draw();close();
if(k>=0){const d=$('log').children[k];if(d){try{d.scrollIntoView({block:'center'})}catch(e){}d.classList.add('nx-found');setTimeout(()=>d.classList.remove('nx-found'),2500)}}}
function go(){const q=fold(box.value.trim());res.textContent='';if(q.length<2)return;
const hits=[];
CV.list.forEach(c=>{let n=0;
(c.m||[]).forEach((m,k)=>{if(n>=3||typeof m.content!=='string')return;const t=m.content.replace(/\*\*/g,'').replace(/^#{1,6}[ \t]+/gm,'').replace(/^[ \t]*\*[ \t]+/gm,'• '),p=fold(t).indexOf(q);if(p<0)return;n++;
const a=Math.max(0,p-30),z=Math.min(t.length,p+q.length+60);
hits.push({c:c,k:k,who:m.role==='user'?'Siz: ':'Nida: ',s:(a>0?'…':'')+t.slice(a,z).replace(/\s+/g,' ').trim()+(z<t.length?'…':'')})});
if(!n&&fold(c.t).indexOf(q)>-1)hits.push({c:c,k:-1,who:'',s:'Sohbet adı eşleşti'})});
if(!hits.length){res.appendChild(el('p',{class:'s',text:'Eşleşen sohbet yok.'}));return}
hits.slice(0,30).forEach(h=>{const b=el('button',{class:'nx-hit'},[el('b',{text:h.c.t}),h.who+h.s]);b.onclick=()=>open(h.c,h.k);res.appendChild(b)});
if(hits.length>30)res.appendChild(el('p',{class:'s',text:'İlk 30 sonuç gösteriliyor.'}))}
tb.onclick=()=>{if(box.style.display==='none'){box.style.display='';box.focus()}else close()};
box.addEventListener('input',go);
});

/* ---------- Belge: sayaç, metni indir, yanıtı nota kaydet / kopyala ---------- */
safe('belge-arac',()=>{
const dt=$('dt'),da=$('da');if(!dt||!da)return;
const LIM=24000;
const cnt=el('div',{id:'nx-dcnt',class:'s'});dt.parentNode.insertBefore(cnt,dt.nextSibling);
let lastLen=-1;
function upd(){const v=dt.value;if(v.length===lastLen)return;lastLen=v.length;
if(!v.trim()){cnt.textContent='';return}
const w=(v.trim().match(/\S+/g)||[]).length;
cnt.textContent=fmt(w,0)+' kelime · '+fmt(v.length,0)+' karakter'+(v.length>LIM?' · Belge uzun: Nida yalnızca ilk '+fmt(LIM,0)+' karakteri okur.':'')}
dt.addEventListener('input',upd);setInterval(upd,600);upd();
const st=el('div',{id:'nx-dst',class:'s',style:'margin-top:6px'});
const answer=()=>{const t=String(da.innerText||da.textContent||'').trim();return !t||/^(Nida düşünüyor|Yanıt alınamadı|Belge ve soru gerekli|Belge metni gerekli)/.test(t)?'':t};
const bs=el('button',{id:'nx-dsave',text:'Metni indir'});
bs.onclick=async()=>{const v=dt.value;if(!v.trim()){st.textContent='İndirilecek belge metni yok.';return}
const ok=await saveFile('nida-belge-'+ymd(new Date())+'.txt',new Blob([v],{type:'text/plain;charset=utf-8'}));st.textContent=ok?'Metin dosyası hazırlandı ('+fmt(v.length,0)+' karakter).':'İndirme iptal edildi.'};
const bn=el('button',{id:'nx-dnote',text:'Yanıtı nota kaydet'});
bn.onclick=()=>{const t=answer();if(!t){st.textContent='Önce “Özetle” ya da “Soru sor” ile bir yanıt alın.';return}
const q=$('dq').value.trim();N.unshift({t:(q?'Belge: '+q:'Belge özeti').slice(0,40),b:t});sv('notes',N);rn();st.textContent='Yanıt Notlar sekmesine kaydedildi.'};
const bc=el('button',{id:'nx-dcopy',text:'Yanıtı kopyala'});
bc.onclick=()=>{const t=answer();if(!t){st.textContent='Önce “Özetle” ya da “Soru sor” ile bir yanıt alın.';return}st.textContent='';copyText(t,bc)};
const row=el('div',{class:'row wrap',style:'margin-top:10px'},[bs,bn,bc]);
da.parentNode.insertBefore(row,da.nextSibling);row.parentNode.insertBefore(st,row.nextSibling);
});

/* ---------- Notlar: dışa aktarma ---------- */
safe('not-aktar',()=>{
const nso=$('nso');if(!nso)return;
const b=el('button',{id:'nx-nexp',text:'Notları dışa aktar'});const st=el('div',{id:'nx-nst',class:'s',style:'margin-top:6px'});
b.onclick=async()=>{if(!N.length){st.textContent='Dışa aktarılacak not yok.';return}
const list=N.map((n,i)=>({n:n,i:i})).sort((a,b)=>((b.n.pin?1:0)-(a.n.pin?1:0))||(a.i-b.i)).map(o=>o.n);
const body=list.map(n=>(n.pin?'[Sabit] ':'')+n.t+NL+n.b).join(NL+NL+'----------'+NL+NL)+NL;
const ok=await saveFile('nida-notlar-'+ymd(new Date())+'.txt',new Blob([body],{type:'text/plain;charset=utf-8'}));st.textContent=ok?N.length+' not dışa aktarıldı.':'Dışa aktarma iptal edildi.'};
nso.parentNode.insertBefore(el('div',{style:'margin-top:8px'},[b,st]),nso.nextSibling);
});

/* ---------- Görevler: tekrar, ilerleme, tamamlananları sil ---------- */
safe('gorev-tekrar',()=>{
const due=$('nx-due'),tl=$('tl');if(!due||!tl)return;
const REP={d:'her gün',w:'her hafta',m:'her ay'};
const rep=el('select',{id:'nx-rep','aria-label':'Tekrar'});[['','Tekrar yok'],['d','Her gün'],['w','Her hafta'],['m','Her ay']].forEach(x=>rep.appendChild(el('option',{value:x[0],text:x[1]})));
due.parentNode.parentNode.insertBefore(el('div',{class:'row'},[el('label',{class:'s',style:'white-space:nowrap',text:'Tekrar'}),rep]),due.parentNode.nextSibling);
function next(s,r){const d=pDate(s)||new Date();d.setHours(12,0,0,0);
if(r==='d')d.setDate(d.getDate()+1);else if(r==='w')d.setDate(d.getDate()+7);
else{const day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+1);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))}
return ymd(d)}
const prog=el('div',{id:'nx-tprog',class:'s',style:'margin-top:12px'});const bar=el('i');const barw=el('div',{class:'nx-bar'},[bar]);
const clr=el('button',{id:'nx-tclr',text:'Tamamlananları sil',style:'margin:10px 0 4px'});
const wrap=el('div',{id:'nx-tbox'},[prog,barw,clr]);tl.parentNode.insertBefore(wrap,tl.nextSibling);
const addT0=window.addT;
window.addT=function(){const n=T.length,r=rep.value;addT0.apply(this,arguments);if(T.length>n){if(r&&REP[r]){T[T.length-1].rep=r;sv('tasks',T);rtk()}rep.value=''}};
window.tg=function(i){const t=T[i];if(!t)return;t.d=!t.d;
if(t.d&&t.rep&&REP[t.rep]){const today=ymd(new Date());let nx=next(t.due||today,t.rep),g=0;while(nx<=today&&g++<4000)nx=next(nx,t.rep);
T.push({x:t.x,p:t.p,d:false,due:nx,rep:t.rep});delete t.rep}
sv('tasks',T);rtk()};
const rtk0=window.rtk;
window.rtk=function(){rtk0.apply(this,arguments);
tl.querySelectorAll('.it').forEach(r=>{const c=r.querySelector('input[type=checkbox]');const m=c&&/tg\((\d+)\)/.exec(c.getAttribute('onchange')||'');const t=m&&T[+m[1]];const sm=r.querySelector('small');
if(t&&t.rep&&REP[t.rep]&&sm)sm.appendChild(document.createTextNode(' · '+REP[t.rep]))});
const done=T.filter(t=>t.d).length;wrap.style.display=T.length?'':'none';
prog.textContent='Tamamlanan: '+done+' / '+T.length;bar.style.width=(T.length?Math.round(done/T.length*100):0)+'%';clr.style.display=done?'':'none'};
clr.onclick=()=>{const done=T.filter(t=>t.d).length;if(!done||!confirm('Tamamlanan '+done+' görev silinsin mi?'))return;
for(let i=T.length-1;i>=0;i--)if(T[i].d)T.splice(i,1);sv('tasks',T);rtk()};
rtk();
});

/* ---------- Bütçe: aylık gider sınırı ---------- */
function limState(){const lim=parseFloat(LS.get('nida_lim'));if(!(lim>0))return null;
const cm=ymd(new Date()).slice(0,7);const e=F.filter(x=>x.t==='e'&&x.d&&String(x.d).slice(0,7)===cm).reduce((s,x)=>s+(+x.a||0),0);
return {lim:lim,e:e,pct:Math.round(e/lim*100)}}
window.NidaLimNote=function(){const s=limState();if(!s)return '';
if(s.e>s.lim)return NL+'Uyarı: aylık gider sınırınız aşıldı ('+fmt(s.e)+' / '+fmt(s.lim)+' TL).';
if(s.pct>=80)return NL+'Not: aylık gider sınırınızın %'+s.pct+'’i doldu.';return ''};
safe('butce-sinir',()=>{
const ki=$('ki');if(!ki)return;const tot=ki.parentNode.parentNode;
const inp=el('input',{id:'nx-lim',inputmode:'decimal',placeholder:'Ör. 15.000','aria-label':'Aylık gider sınırı',autocomplete:'off'});
const sb=el('button',{id:'nx-limb',text:'Kaydet'});const out=el('div',{id:'nx-limo',class:'s'});const bar=el('i');const barw=el('div',{class:'nx-bar',style:'display:none'},[bar]);
const cur0=LS.get('nida_lim');if(cur0)inp.value=String(parseFloat(cur0)).replace('.',',');
function show(msg){const s=limState();if(!s){out.textContent=msg||'';out.className='s';barw.style.display='none';return}
barw.style.display='';barw.classList.toggle('nx-over',s.e>s.lim);bar.style.width=Math.min(100,Math.max(s.e>0?2:0,s.pct))+'%';
const head='Bu ay harcanan: '+fmt(s.e)+' TL / '+fmt(s.lim)+' TL (%'+s.pct+')';
out.className=s.e>s.lim?'nx-late':'s';
out.textContent=head+NL+(s.e>s.lim?'Sınır aşıldı: '+fmt(s.e-s.lim)+' TL fazla harcandı.':(s.pct>=80?'Sınıra yaklaştınız. ':'')+'Kalan: '+fmt(s.lim-s.e)+' TL')}
out.style.whiteSpace='pre-line';
sb.onclick=()=>{const raw=inp.value.trim();if(!raw){LS.set('nida_lim','');show('Sınır kaldırıldı.');return}
const v=num(raw);if(!(v>0)){out.className='s';out.textContent='Geçerli bir tutar yazın.';barw.style.display='none';return}LS.set('nida_lim',String(v));show()};
inp.addEventListener('keydown',e=>{if(e.key==='Enter')sb.onclick()});
tot.parentNode.insertBefore(el('div',{id:'nx-limbox',style:'margin-top:14px'},[el('label',{class:'nx-l',for:'nx-lim',text:'Aylık gider sınırı (TL)'}),el('div',{class:'row'},[inp,sb]),out,barw]),tot.nextSibling);
const rf0=window.rf;window.rf=function(){rf0.apply(this,arguments);show()};
show();
});

/* ---------- Araçlar: KDV, tarih, kronometre, QR kod ---------- */
function toolCard(kids){const tm=$('tm');if(!tm)return false;const pomo=tm.parentNode;pomo.parentNode.insertBefore(el('div',{class:'c'},kids),pomo);return true}
safe('kdv',()=>{
const amt=el('input',{id:'nx-kv',placeholder:'Tutar (TL)',inputmode:'decimal',autocomplete:'off'});
const rate=el('select',{id:'nx-kr','aria-label':'KDV oranı'});[['20','%20'],['10','%10'],['1','%1'],['x','Diğer oran']].forEach(x=>rate.appendChild(el('option',{value:x[0],text:x[1]})));
const cust=el('input',{id:'nx-kc',placeholder:'Oran (%)',inputmode:'decimal',style:'display:none',autocomplete:'off'});
const mode=el('select',{id:'nx-km','aria-label':'Tutar türü'});[['h','Tutar KDV hariç'],['d','Tutar KDV dahil']].forEach(x=>mode.appendChild(el('option',{value:x[0],text:x[1]})));
const out=el('div',{id:'nx-ko',class:'o'});
const tl=n=>{const v=Math.round(n*100)/100;return v.toLocaleString('tr-TR',v%1?{minimumFractionDigits:2,maximumFractionDigits:2}:{maximumFractionDigits:0})};
function go(){const v=num(amt.value.trim());if(isNaN(v)){out.textContent=amt.value.trim()?'Geçerli bir tutar yazın.':'';return}
const r=rate.value==='x'?num(cust.value.trim()):+rate.value;if(isNaN(r)||r>100){out.textContent=rate.value==='x'&&!cust.value.trim()?'Oranı yazın.':'Geçerli bir oran yazın.';return}
const net=mode.value==='h'?v:v/(1+r/100),tax=net*r/100;
out.textContent=['KDV hariç: '+tl(net)+' TL','KDV (%'+fmt(r)+'): '+tl(tax)+' TL','KDV dahil: '+tl(net+tax)+' TL'].join(NL)}
rate.onchange=()=>{cust.style.display=rate.value==='x'?'':'none';go()};mode.onchange=go;amt.addEventListener('input',go);cust.addEventListener('input',go);
toolCard([el('h3',{text:'KDV hesaplayıcı'}),el('div',{class:'row'},[amt,rate]),cust,mode,out,el('p',{class:'s',text:'Genel oran %20, indirimli oranlar %10 ve %1’dir.'})]);
});
safe('tarih',()=>{
const today=ymd(new Date());
const d1=el('input',{type:'date',id:'nx-d1','aria-label':'Başlangıç tarihi'});d1.value=today;
const d2=el('input',{type:'date',id:'nx-d2','aria-label':'Bitiş tarihi'});
const out=el('div',{id:'nx-do',class:'o'});
const dn=el('input',{id:'nx-dn',placeholder:'Ör. 45 ya da -10',inputmode:'text',autocomplete:'off'});const out2=el('div',{id:'nx-do2',class:'o'});
function go(){const a=pDate(d1.value),b=pDate(d2.value);out.textContent='';out2.textContent='';
if(a&&b){const n=Math.round((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/864e5),k=Math.abs(n);
out.textContent=longDate(a)+' → '+longDate(b)+NL+(n===0?'Aynı gün.':k+' gün'+(k>=7?' ('+Math.floor(k/7)+' hafta'+(k%7?' '+(k%7)+' gün':'')+')':'')+(n>0?' sonra':' önce'))}
const raw=dn.value.trim().replace(/^[−–]/,'-');
if(a&&raw){if(!/^[+-]?\d{1,6}$/.test(raw)){out2.textContent='Gün sayısını tam sayı olarak yazın.';return}const n=parseInt(raw,10);const r=new Date(a.getFullYear(),a.getMonth(),a.getDate()+n,12);
out2.textContent=longDate(a)+(n<0?' − ':' + ')+Math.abs(n)+' gün = '+longDate(r)}}
d1.onchange=go;d2.onchange=go;d1.addEventListener('input',go);d2.addEventListener('input',go);dn.addEventListener('input',go);
toolCard([el('h3',{text:'Tarih hesaplayıcı'}),el('label',{class:'nx-l',text:'Başlangıç'}),d1,el('label',{class:'nx-l',text:'Bitiş'}),d2,out,el('label',{class:'nx-l',text:'Gün ekle ya da çıkar'}),dn,out2]);
});
safe('kronometre',()=>{
const disp=el('div',{id:'nx-sw',class:'k',text:'00:00,0'});
const b=el('button',{id:'nx-swb',class:'pr',text:'Başlat'}),lap=el('button',{id:'nx-swl',text:'Tur'}),rs=el('button',{id:'nx-swr',text:'Sıfırla'});const laps=el('div',{id:'nx-swo',class:'o'});
let acc=0,t0=0,on=false,iv=0,last=0,n=0;
const now=()=>acc+(on?Date.now()-t0:0);
const f=ms=>{const t=Math.floor(ms/100),h=Math.floor(t/36000),m=Math.floor(t/600)%60,s=Math.floor(t/10)%60;return (h?h+':':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')+','+(t%10)};
const show=()=>{disp.textContent=f(now())};
b.onclick=()=>{if(on){acc=now();on=false;clearInterval(iv);b.textContent='Devam';show()}else{t0=Date.now();on=true;b.textContent='Durdur';clearInterval(iv);iv=setInterval(show,100)}};
lap.onclick=()=>{const t=now();if(!t||t===last)return;n++;laps.textContent='Tur '+n+': '+f(t-last)+' (toplam '+f(t)+')'+(laps.textContent?NL+laps.textContent:'');last=t};
rs.onclick=()=>{clearInterval(iv);on=false;acc=0;last=0;n=0;laps.textContent='';b.textContent='Başlat';show()};
toolCard([el('h3',{text:'Kronometre'}),disp,el('div',{class:'row wrap'},[b,lap,rs]),laps]);
});
safe('qr',()=>{
const QRU='https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
const ta=el('textarea',{id:'nx-qt',placeholder:'Metin, bağlantı ya da telefon numarası',style:'min-height:70px'});
const b=el('button',{id:'nx-qb',class:'pr',text:'QR kod üret'});const st=el('div',{id:'nx-qs',class:'s',style:'margin-top:8px'});const out=el('div',{id:'nx-qo'});
const svb=el('button',{id:'nx-qsv',text:'Kaydet / Paylaş',style:'display:none;margin-top:10px'});
let cv=null,working=false;
b.onclick=async()=>{const t=ta.value.trim();out.textContent='';svb.style.display='none';cv=null;if(!t){st.textContent='Önce metin yazın.';return}if(working)return;working=true;st.textContent='Hazırlanıyor...';
try{try{await lib('qr',QRU)}catch(e){throw new Error('QR kitaplığı yüklenemedi; internet bağlantınızı denetleyin.')}
let q;try{qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];q=qrcode(0,'M');q.addData(t,'Byte');q.make()}catch(e){throw new Error('Metin QR kod için çok uzun; kısaltıp yeniden deneyin.')}
const n=q.getModuleCount(),sc=Math.max(4,Math.floor(640/(n+8))),c=el('canvas');c.width=c.height=(n+8)*sc;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#000';
for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect((k+4)*sc,(r+4)*sc,sc,sc);
cv=c;out.appendChild(el('img',{id:'nx-qi',class:'nx-qr',alt:'QR kod',src:c.toDataURL('image/png')}));svb.style.display='';st.textContent='QR kod hazır. Telefon kamerasıyla okutulabilir.'}
catch(e){st.textContent=em(e)}working=false};
svb.onclick=()=>{if(!cv)return;cv.toBlob(async bl=>{if(!bl){st.textContent='Görsel hazırlanamadı.';return}const ok=await saveFile('nida-qr.png',bl);st.textContent=ok?'QR kod görseli hazırlandı.':'Kaydetme iptal edildi.'},'image/png')};
toolCard([el('h3',{text:'QR kod'}),ta,b,st,out,svb]);
});

/* ---------- Bilgi: son depremler ---------- */
const IL=[["Adana",36.99,35.33],["Adıyaman",37.76,38.28],["Afyonkarahisar",38.76,30.54],["Ağrı",39.71,43.04],["Amasya",40.65,35.83],["Ankara",39.92,32.85],["Antalya",36.91,30.7],["Artvin",41.18,41.82],["Aydın",37.85,27.84],["Balıkesir",39.65,27.89],["Bilecik",40.14,29.98],["Bingöl",38.88,40.49],["Bitlis",38.4,42.11],["Bolu",40.74,31.61],["Burdur",37.72,30.29],["Bursa",40.2,29.06],["Çanakkale",40.16,26.41],["Çankırı",40.6,33.62],["Çorum",40.55,34.95],["Denizli",37.77,29.09],["Diyarbakır",37.91,40.22],["Edirne",41.68,26.56],["Elazığ",38.67,39.22],["Erzincan",39.74,39.49],["Erzurum",39.91,41.28],["Eskişehir",39.78,30.52],["Gaziantep",37.06,37.38],["Giresun",40.92,38.39],["Gümüşhane",40.46,39.47],["Hakkari",37.57,43.74],["Hatay",36.21,36.16],["Isparta",37.76,30.55],["Mersin",36.81,34.64],["İstanbul",41.01,28.95],["İzmir",38.41,27.14],["Kars",40.6,43.09],["Kastamonu",41.38,33.78],["Kayseri",38.73,35.49],["Kırklareli",41.74,27.23],["Kırşehir",39.15,34.16],["Kocaeli",40.76,29.93],["Konya",37.87,32.48],["Kütahya",39.42,29.98],["Malatya",38.35,38.32],["Manisa",38.61,27.43],["Kahramanmaraş",37.58,36.93],["Mardin",37.31,40.74],["Muğla",37.22,28.37],["Muş",38.73,41.48],["Nevşehir",38.62,34.71],["Niğde",37.97,34.68],["Ordu",40.98,37.89],["Rize",41.02,40.52],["Sakarya",40.78,30.4],["Samsun",41.28,36.34],["Siirt",37.93,41.94],["Sinop",42.03,35.16],["Sivas",39.75,37.02],["Tekirdağ",40.98,27.51],["Tokat",40.31,36.55],["Trabzon",41.01,39.73],["Tunceli",39.1,39.54],["Şanlıurfa",37.17,38.79],["Uşak",38.67,29.41],["Van",38.49,43.38],["Yozgat",39.82,34.8],["Zonguldak",41.45,31.79],["Aksaray",38.37,34.03],["Bayburt",40.26,40.22],["Karaman",37.18,33.22],["Kırıkkale",39.85,33.51],["Batman",37.89,41.13],["Şırnak",37.51,42.45],["Bartın",41.64,32.34],["Ardahan",41.11,42.7],["Iğdır",39.92,44.05],["Yalova",40.66,29.28],["Karabük",41.2,32.63],["Kilis",36.72,37.12],["Osmaniye",37.07,36.25],["Düzce",40.84,31.16]];
const REG={'WESTERN TURKEY':'Batı Türkiye','EASTERN TURKEY':'Doğu Türkiye','CENTRAL TURKEY':'Orta Türkiye','NEAR THE COAST OF WESTERN TURKEY':'Batı Türkiye kıyıları','TURKEY-SYRIA-IRAQ BORDER REGION':'Türkiye-Suriye-Irak sınır bölgesi','TURKEY-SYRIA BORDER REGION':'Türkiye-Suriye sınır bölgesi','TURKEY-IRAN BORDER REGION':'Türkiye-İran sınır bölgesi','TURKEY-IRAQ BORDER REGION':'Türkiye-Irak sınır bölgesi','DODECANESE ISLANDS, GREECE':'Onikiadalar (Yunanistan)','DODECANESE IS.-TURKEY BORDER REG':'Onikiadalar-Türkiye sınır bölgesi','AEGEAN SEA':'Ege Denizi','BLACK SEA':'Karadeniz','EASTERN MEDITERRANEAN SEA':'Doğu Akdeniz','CYPRUS REGION':'Kıbrıs bölgesi','GREECE':'Yunanistan','CRETE, GREECE':'Girit (Yunanistan)','SOUTHERN GREECE':'Güney Yunanistan','BULGARIA':'Bulgaristan','SYRIA':'Suriye','IRAQ':'Irak','ARMENIA':'Ermenistan','AZERBAIJAN':'Azerbaycan','NORTHWESTERN IRAN':'Kuzeybatı İran','WESTERN IRAN':'Batı İran','NORTHERN IRAN':'Kuzey İran','IRAN-IRAQ BORDER REGION':'İran-Irak sınır bölgesi','CAUCASUS REGION, RUSSIA':'Kafkasya (Rusya)',"GEORGIA (SAK'ART'VELO)":'Gürcistan','ROMANIA':'Romanya','LEBANON':'Lübnan','IONIAN SEA':'İyon Denizi','EASTERN CAUCASUS':'Doğu Kafkasya','WESTERN CAUCASUS':'Batı Kafkasya','NORTH MACEDONIA':'Kuzey Makedonya','ALBANIA':'Arnavutluk','DEAD SEA REGION':'Lut Gölü bölgesi','CENTRAL MEDITERRANEAN SEA':'Orta Akdeniz'};
function nearIl(lat,lon){const R=6371,rad=Math.PI/180;let best=null;IL.forEach(p=>{const a=Math.sin((p[1]-lat)*rad/2),b=Math.sin((p[2]-lon)*rad/2);const d=2*R*Math.asin(Math.sqrt(a*a+Math.cos(lat*rad)*Math.cos(p[1]*rad)*b*b));if(!best||d<best.d)best={n:p[0],d:d}});return best}
function eqWhen(d){const now=new Date(),day=x=>Math.round(new Date(x.getFullYear(),x.getMonth(),x.getDate(),12).getTime()/864e5),k=day(now)-day(d),hm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
return (k===0?'Bugün':k===1?'Dün':d.toLocaleDateString('tr-TR',{day:'numeric',month:'short'}))+' '+hm}
function eqPlace(p){const b=nearIl(+p.lat,+p.lon);const r=String(p.flynn_region||'').trim(),tr=/TURKEY/.test(r);
if(b&&b.d<=(tr?250:120))return b.n+' il merkezine '+Math.max(1,Math.round(b.d))+' km'+(!tr&&REG[r]?' ('+REG[r]+')':'');
if(REG[r])return REG[r];return r?r.toLocaleLowerCase('en').replace(/(^|[\s\-(,.])([a-z])/g,(m,a,c)=>a+c.toUpperCase()):'Konum bilinmiyor'}
async function eqData(min){const r=await fetch('https://www.seismicportal.eu/fdsnws/event/1/query?format=json&limit=30&orderby=time&minlat=34&maxlat=43.5&minlon=24.5&maxlon=46&minmag='+encodeURIComponent(min));
if(r.status===204)return [];if(!r.ok)throw new Error('deprem servisi '+r.status);const j=await r.json();
return ((j&&j.features)||[]).map(f=>f&&f.properties).filter(p=>p&&isFinite(+p.mag)&&isFinite(+p.lat)&&isFinite(+p.lon)&&p.time).map(p=>({mag:+p.mag,lat:+p.lat,lon:+p.lon,dep:isFinite(+p.depth)?Math.abs(Math.round(+p.depth)):null,t:new Date(p.time),where:eqPlace(p)})).filter(q=>!isNaN(q.t.getTime())).sort((a,b)=>b.t-a.t)}
const mag1=n=>Number(n).toLocaleString('tr-TR',{minimumFractionDigits:1,maximumFractionDigits:1});
const EQSRC='Kaynak: EMSC (Avrupa-Akdeniz Sismoloji Merkezi). İlk veriler sonradan düzeltilebilir; resmî bilgi için AFAD’a bakın.';
safe('deprem',()=>{
const info=$('info'),mp=$('mp');if(!info)return;
const sel=el('select',{id:'nx-eqm','aria-label':'En küçük büyüklük'});[['2','2 ve üzeri'],['3','3 ve üzeri'],['4','4 ve üzeri'],['5','5 ve üzeri']].forEach(x=>sel.appendChild(el('option',{value:x[0],text:x[1]})));sel.value='3';
const b=el('button',{id:'nx-eq',class:'pr',text:'Son depremleri göster'});const st=el('div',{id:'nx-eqs',class:'s',style:'margin-top:8px'});const out=el('div',{id:'nx-eqo'});
let going=false;
b.onclick=async()=>{if(going)return;going=true;out.textContent='';st.textContent='Yükleniyor...';
try{const a=await eqData(sel.value);if(!a.length){st.textContent='Bu büyüklükte yakın zamanlı deprem kaydı yok.'}else{st.textContent='Türkiye ve yakın çevresi, son '+a.length+' kayıt:';
a.forEach(q=>{const mb=el('button',{text:'Harita'});mb.onclick=()=>window.open('https://maps.apple.com/?ll='+q.lat+','+q.lon+'&q='+encodeURIComponent('Deprem '+mag1(q.mag)),'_blank');
out.appendChild(el('div',{class:'it nx-eq'},[el('span',null,[el('b',{text:mag1(q.mag)}),' · '+eqWhen(q.t),el('br'),el('small',{class:'s',text:q.where+(q.dep!=null?' · derinlik '+q.dep+' km':'')})]),mb]))})}}
catch(e){st.textContent='Deprem verisi alınamadı: '+em(e)}going=false};
const card=el('div',{class:'c'},[el('h3',{text:'Son depremler'}),el('div',{class:'row'},[sel,b]),st,out,el('p',{class:'s',text:EQSRC+' Sohbette “son depremler” yazarak ya da söyleyerek de alabilirsiniz.'})]);
const before=mp?mp.parentNode:null;if(before&&before.parentNode===info)info.insertBefore(card,before);else info.appendChild(card);
});
window.NidaQuakeChat=async function(q){const c=cur();busy=true;const w=bub('Son depremler alınıyor...','b');
try{const a=await eqData('3');const t=a.length?['Son depremler (Türkiye ve yakın çevresi, 3 ve üzeri):'].concat(a.slice(0,10).map(x=>'• '+mag1(x.mag)+' — '+eqWhen(x.t)+' — '+x.where+(x.dep!=null?' (derinlik '+x.dep+' km)':''))).concat(['',EQSRC]).join(NL):'Yakın zamanda 3 ve üzeri büyüklükte deprem kaydı yok.';
render(w,t);addRead(w,t);c.m.push({role:'user',content:q});c.m.push({role:'assistant',content:t});if(c.t=='Yeni sohbet'){c.t='Son depremler';rcv()}saveCV();busy=false;$('log').scrollTop=1e9;
if(live)speak(t,listen);else if($('ar').checked)speak(t)}
catch(e){busy=false;w.textContent='Deprem verisi alınamadı: '+em(e);if(live)listen()}};

window.__nidaMore=true;
})();
