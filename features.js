/* Nida ek özellikleri (v6). auth.js tarafından yüklenir. */
(function(){
if(window.__nidaFeatures)return;window.__nidaFeatures=true;
const Nida=window.Nida||{};
const em=Nida.em||(e=>String((e&&e.message)||e||'bilinmeyen hata'));
const LS={get:k=>{try{return localStorage.getItem(k)||''}catch(e){return ''}},set:(k,v)=>{try{if(v===''||v==null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}};
function el(tag,props,kids){const d=document.createElement(tag);if(props)for(const k in props){if(k==='style')d.style.cssText=props[k];else if(k==='class')d.className=props[k];else if(k.slice(0,2)==='on')d[k]=props[k];else if(k==='text')d.textContent=props[k];else d.setAttribute(k,props[k])}(kids||[]).forEach(c=>{if(c)d.appendChild(typeof c==='string'?document.createTextNode(c):c)});return d}
function safe(name,fn){try{fn()}catch(e){try{console.error('Nida özellik hatası: '+name,e)}catch(x){}}}
async function copyText(t,b){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){try{const a=el('textarea',{style:'position:fixed;left:-9999px;top:0'});a.value=t;document.body.appendChild(a);a.select();ok=document.execCommand('copy');a.remove()}catch(x){}}if(b){const o=b.textContent;b.textContent=ok?'Kopyalandı':'Kopyalanamadı';setTimeout(()=>{b.textContent=o},1500)}}
async function saveFile(name,blob){
try{const f=new File([blob],name,{type:blob.type||'application/octet-stream'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return true}}catch(e){if(e&&e.name==='AbortError')return false}
const a=el('a',{href:URL.createObjectURL(blob),download:name,style:'display:none'});document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);return true}
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const trDate=(s,o)=>{try{return new Date(s+'T12:00:00').toLocaleDateString('tr-TR',o||{day:'numeric',month:'short'})}catch(e){return s}};
window.NidaUI={el:el,safe:safe,LS:LS,saveFile:saveFile,copyText:copyText,ymd:ymd,trDate:trDate};

/* ---------- Görünüm: tema ve yazı boyutu ---------- */
function applyLook(){const h=document.documentElement;const t=LS.get('nida_theme'),f=LS.get('nida_fs');if(t)h.setAttribute('data-theme',t);else h.removeAttribute('data-theme');if(f)h.setAttribute('data-fs',f);else h.removeAttribute('data-fs');const m=document.querySelector("meta[name='theme-color']");if(m){if(t==='dark')m.setAttribute('content','#000000');else if(t==='light')m.setAttribute('content','#ffffff')}}
safe('stil',()=>{const st=el('style');st.textContent=[
"html[data-theme=light]{--bg:#fff;--fg:#111;--mu:#6b7280;--bd:#e5e7eb;--sf:#f4f4f6;--ac:#111;--ac2:#fff;color-scheme:light}",
"html[data-theme=dark]{--bg:#000;--fg:#f5f5f7;--mu:#9ca3af;--bd:#2a2a2e;--sf:#1c1c1e;--ac:#f5f5f7;--ac2:#000;color-scheme:dark}",
"html[data-fs=s] .m,html[data-fs=s] .o{font-size:14px}",
"html[data-fs=l] .m,html[data-fs=l] .o{font-size:18px}",
"html[data-fs=xl] .m,html[data-fs=xl] .o{font-size:21px}",
".nx-acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;white-space:normal}.nx-acts .rd{display:inline-block;margin-top:0}",
".nx-chip{display:none;align-items:center;gap:10px;margin:6px 0;padding:8px;background:var(--sf);border-radius:12px;font-size:13px;color:var(--mu)}.nx-chip.on{display:flex}.nx-chip img{width:48px;height:48px;object-fit:cover;border-radius:8px}.nx-chip span{flex:1}",
".nx-thumb{display:block;max-width:160px;max-height:160px;border-radius:10px;margin-bottom:6px}",
".nx-img{display:block;max-width:100%;border-radius:12px;margin:10px 0}",
".nx-late{color:#dc2626;font-weight:600}",
"#nx-stop{display:none}#nx-stop.on{display:inline-block}",
"label.nx-l{display:block;font-size:13px;color:var(--mu);margin-top:10px}"
].join('\n');document.head.appendChild(st);applyLook()});

/* ---------- Sohbet: yanıt düğmeleri ---------- */
safe('yanit-dugmeleri',()=>{
window.addRead=function(d,t){if(!t)return;const r=el('div',{class:'nx-acts'});const mk=(label,fn)=>{const b=el('button',{class:'rd',text:label});b.onclick=()=>fn(b);r.appendChild(b)};
if(window.speechSynthesis)mk('Oku',()=>speak(t));
mk('Kopyala',b=>copyText(String(t).replace(/\*\*/g,'').replace(/^#{1,6}[ \t]+/gm,''),b));
if(navigator.share)mk('Paylaş',()=>{navigator.share({text:t}).catch(()=>{})});
d.appendChild(r)};
});

/* ---------- Sohbet: durdur, yeniden yanıtla, dışa aktar, fotoğraf ---------- */
let PH=null;
safe('sohbet',()=>{
const chat=$('chat');const rows=chat.querySelectorAll('.row');
const qrow=$('q').parentNode;const brow=(Array.from(chat.querySelectorAll('button')).find(b=>b.textContent==='Temizle')||{}).parentNode||rows[3]||qrow;
const stop=el('button',{id:'nx-stop',text:'Durdur'});stop.onclick=()=>{if(Nida.stop)Nida.stop();try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}};
qrow.appendChild(stop);
setInterval(()=>{let b=false;try{b=!!busy}catch(e){}stop.classList.toggle('on',b)},300);
const fin=el('input',{type:'file',accept:'image/*',style:'display:none'});chat.appendChild(fin);
const chip=el('div',{class:'nx-chip'});const cimg=el('img',{alt:''});const ctxt=el('span',{text:'Fotoğraf eklendi. Sorunuzu yazıp Gönder’e basın.'});const crm=el('button',{text:'Kaldır'});
chip.appendChild(cimg);chip.appendChild(ctxt);chip.appendChild(crm);qrow.parentNode.insertBefore(chip,qrow);
function setPhoto(p){PH=p;if(p){cimg.src=p.url;chip.classList.add('on')}else{cimg.removeAttribute('src');chip.classList.remove('on')}}
crm.onclick=()=>setPhoto(null);
function shrink(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file);const im=new Image();im.onload=()=>{try{const mx=1280;const k=Math.min(1,mx/Math.max(im.naturalWidth||im.width,im.naturalHeight||im.height));const w=Math.max(1,Math.round((im.naturalWidth||im.width)*k)),h=Math.max(1,Math.round((im.naturalHeight||im.height)*k));const c=el('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);const d=c.toDataURL('image/jpeg',0.82);URL.revokeObjectURL(u);ok({url:d,w:w,h:h})}catch(e){URL.revokeObjectURL(u);no(e)}};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('Görsel açılamadı. JPG veya PNG deneyin.'))};im.src=u})}
fin.onchange=async()=>{const f=fin.files&&fin.files[0];fin.value='';if(!f)return;try{setPhoto(await shrink(f));$('q').focus()}catch(e){bub('Fotoğraf eklenemedi: '+em(e),'b')}};
const bph=el('button',{text:'Fotoğraf'});bph.onclick=()=>fin.click();
const brg=el('button',{text:'Yeniden yanıtla'});
const bex=el('button',{text:'Dışa aktar'});
brow.appendChild(bph);brow.appendChild(brg);brow.appendChild(bex);
brg.onclick=()=>{if(busy)return;const c=cur();let i=c.m.length-1;while(i>=0&&c.m[i].role!=='user')i--;if(i<0){bub('Yeniden yanıtlanacak bir soru yok.','b');return}const q=c.m[i].content;c.m=c.m.slice(0,i);saveCV();draw();$('q').value=String(q).replace(/ \[fotoğraf eklendi\]$/,'');window.send()};
bex.onclick=()=>{const c=cur();if(!c.m.length){bub('Bu sohbette dışa aktarılacak mesaj yok.','b');return}const t='Nida sohbeti: '+c.t+NL+new Date().toLocaleString('tr-TR')+NL+NL+c.m.map(x=>(x.role==='user'?'Siz: ':'Nida: ')+x.content).join(NL+NL)+NL;saveFile('nida-sohbet-'+ymd(new Date())+'.txt',new Blob([t],{type:'text/plain;charset=utf-8'}))};
async function visionModel(){const um=Nida.userModel?Nida.userModel():'';if(!um)return undefined;try{const l=await puter.ai.listModels();const f=(Array.isArray(l)?l:[]).find(x=>x&&(x.puterId===um||x.id===um));const inp=f&&f.modalities&&f.modalities.input;if(Array.isArray(inp)&&inp.indexOf('image')<0)return await Nida.baseModel()}catch(e){}return undefined}
const send0=window.send;
window.send=async function(){
if(!PH)return send0.apply(this,arguments);
const i=$('q');const q=i.value.trim()||'Bu fotoğrafta ne var? Ayrıntılı anlat.';
if(busy)return;
if(!navigator.onLine){bub('İnternet bağlantısı yok. Bağlandığınızda tekrar deneyin.','b');return}
const ph=PH;setPhoto(null);i.value='';
const ub=bub(q,'u');ub.insertBefore(el('img',{class:'nx-thumb',src:ph.url,alt:'Gönderilen fotoğraf'}),ub.firstChild);$('log').scrollTop=1e9;
const c=cur();c.m.push({role:'user',content:q+' [fotoğraf eklendi]'});if(c.t=='Yeni sohbet'){c.t=q.slice(0,28);rcv()}
const w=bub('Fotoğraf inceleniyor...','b');busy=true;
try{
const p=SYS+' '+modes[$('mode').value]+' Kullanıcı bir fotoğraf gönderdi. Fotoğrafa bakarak Türkçe yanıt ver. Fotoğrafta yazı varsa oku.'+NL+NL+'Kullanıcının sorusu: '+q;
const t=await Nida.img(p,ph.url,x=>{render(w,x);$('log').scrollTop=1e9},await visionModel());
render(w,t);addRead(w,t);c.m.push({role:'assistant',content:t});saveCV();busy=false;
if(live)speak(t,listen);else if($('ar').checked)speak(t)
}catch(e){busy=false;try{liveOff()}catch(x){}w.textContent='Fotoğraf yanıtı alınamadı: '+em(e)+' Fotoğraf ve sorunuz duruyor; tekrar Gönder’e basabilirsiniz.';c.m.pop();i.value=q;setPhoto(ph);saveCV()}
};
try{if(!busy)draw()}catch(e){}
});

/* ---------- Bilgi: şehir havası, 5 günlük tahmin, döviz çevirici ---------- */
safe('bilgi',()=>{
const WX=(typeof WC==='object'&&WC)||{};
async function wxFull(lat,lon,label){
const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&current=temperature_2m,apparent_temperature,wind_speed_10m,weather_code,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=6&timezone=auto');
if(!r.ok)throw new Error('hava servisi '+r.status);
const j=await r.json();const c=j.current;const o=[label+': '+Math.round(c.temperature_2m)+'°C (hissedilen '+Math.round(c.apparent_temperature)+'°C), '+(WX[c.weather_code]||'hava kodu '+c.weather_code)+', rüzgar '+Math.round(c.wind_speed_10m)+' km/s, nem %'+Math.round(c.relative_humidity_2m)];
const d=j.daily;if(d&&d.time&&d.time.length>1){o.push('','5 günlük tahmin:');for(let k=1;k<d.time.length&&k<=5;k++){const pp=d.precipitation_probability_max&&d.precipitation_probability_max[k];o.push(trDate(d.time[k],{weekday:'short',day:'numeric',month:'short'})+': '+Math.round(d.temperature_2m_min[k])+'° / '+Math.round(d.temperature_2m_max[k])+'°, '+(WX[d.weather_code[k]]||'kod '+d.weather_code[k])+(pp!=null?', yağış %'+pp:''))}}
return o.join(NL)}
async function geo(name){const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(name)+'&count=1&language=tr&format=json');if(!r.ok)throw new Error('konum servisi '+r.status);const j=await r.json();const g0=j.results&&j.results[0];if(!g0)throw new Error('“'+name+'” bulunamadı');return g0}
const wo=$('wo');const wc=wo.parentNode;
const ci=el('input',{id:'nx-city',placeholder:'Şehir veya ilçe (ör. Antalya)'});ci.value=LS.get('nida_city');
const cb=el('button',{text:'Şehirde ara'});
wc.insertBefore(el('div',{class:'row'},[ci,cb]),wo);
async function cityWx(){const v=ci.value.trim();if(!v){wo.textContent='Şehir adı yazın.';return}wo.textContent='Yükleniyor...';try{const g0=await geo(v);LS.set('nida_city',v);wo.textContent=await wxFull(g0.latitude,g0.longitude,g0.name+(g0.admin1&&g0.admin1!==g0.name?', '+g0.admin1:'')+(g0.country?' ('+g0.country+')':''))}catch(e){wo.textContent='Hava verisi alınamadı: '+em(e)}}
cb.onclick=cityWx;ci.addEventListener('keydown',e=>{if(e.key==='Enter')cityWx()});
window.wx=async function(){wo.textContent='Yükleniyor...';try{const a=await pos();wo.textContent=await wxFull(a[0],a[1],a[2])}catch(e){wo.textContent='Hava verisi alınamadı: '+em(e)}};
/* döviz çevirici */
const fo=$('fx2');const fc=fo.parentNode;
const CUR=['TRY','USD','EUR','GBP','CHF','JPY','CAD','AUD','CNY','SEK','NOK','DKK','PLN','RON','BGN'];
const am=el('input',{type:'number',inputmode:'decimal',placeholder:'Tutar',value:'100'});
const sa=el('select'),sb=el('select');CUR.forEach(c=>{sa.appendChild(el('option',{text:c}));sb.appendChild(el('option',{text:c}))});sa.value='USD';sb.value='TRY';
const bc=el('button',{class:'pr',text:'Çevir'});const sw=el('button',{text:'⇄','aria-label':'Para birimlerini değiştir'});const out=el('div',{class:'o'});
const box=el('div',{style:'margin-top:16px'},[el('div',{class:'s',text:'Döviz çevirici'}),el('div',{class:'row'},[am]),el('div',{class:'row'},[sa,sw,sb]),bc,out]);
const note=fc.querySelector('p.s');fc.insertBefore(box,note||null);
sw.onclick=()=>{const t=sa.value;sa.value=sb.value;sb.value=t};
bc.onclick=async()=>{const a=parseFloat(String(am.value).replace(',','.'));if(!(a>0)){out.textContent='Geçerli bir tutar girin.';return}const f=sa.value,t=sb.value;const fmt=n=>n.toLocaleString('tr-TR',{maximumFractionDigits:n<10?4:2});if(f===t){out.textContent=fmt(a)+' '+f+' = '+fmt(a)+' '+t;return}out.textContent='Yükleniyor...';try{const r=await fetch('https://api.frankfurter.dev/v1/latest?base='+f+'&symbols='+t);if(!r.ok)throw new Error('kur servisi '+r.status);const j=await r.json();const k=j.rates&&j.rates[t];if(!k)throw new Error('kur bulunamadı');out.textContent=fmt(a)+' '+f+' = '+fmt(a*k)+' '+t+NL+'1 '+f+' = '+fmt(k)+' '+t+' (kur tarihi: '+j.date+')'}catch(e){out.textContent='Çevrilemedi: '+em(e)}};
});

/* ---------- Belge: ZIP desteği ---------- */
safe('zip',()=>{
const readOne0=window.readOne;if(typeof readOne0!=='function')return;
window.readOne=async function(f,depth){
const n=String(f.name||'').toLowerCase();
if(!n.endsWith('.zip'))return readOne0(f);
if(depth)return '[İç içe zip dosyası atlandı.]';
await lib('zip',U.zip);const z=await JSZip.loadAsync(await f.arrayBuffer());
const names=Object.keys(z.files).filter(k=>{const e=z.files[k];const b=k.split('/').pop();return !e.dir&&b&&b.charAt(0)!=='.'&&k.indexOf('__MACOSX/')!==0}).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
if(!names.length)return '[Zip dosyası boş.]';
const MAX=40;const out=[];let total=0,done=0;
for(const k of names.slice(0,MAX)){const b=k.split('/').pop();
try{const blob=await z.file(k).async('blob');let t=String(await window.readOne(new File([blob],b),1)).trim();const bad=(t.slice(0,4000).match(/[\u0000-\u0008\u000e-\u001f\ufffd]/g)||[]).length;if(bad>8)t='[Metin içermeyen (ikili) dosya atlandı.]';out.push('--- '+k+' ---'+NL+t);total+=t.length}catch(e){out.push('--- '+k+' ---'+NL+(em(e)==='Desteklenmeyen dosya türü'?'[Metin içermeyen (ikili) dosya atlandı.]':'[Okunamadı: '+em(e)+']'))}
done++;if(total>80000)break}
if(names.length>done)out.push('[Zip içinde '+names.length+' dosya var; ilk '+done+' dosya okundu.]');
return out.join(NL+NL)};
const p=document.querySelector('#docs p.s');if(p&&p.textContent.indexOf('ZIP')<0)p.textContent=p.textContent.replace('kod dosyaları','kod dosyaları, ZIP arşivleri');
const box=$('dt');const fs=$('fs');if(box&&box.parentNode){const b=el('button',{text:'Belgeyi temizle',style:'margin:4px 0'});b.onclick=()=>{box.value='';if(fs)fs.textContent='';const f=$('f');if(f)f.value='';const da=$('da');if(da)da.textContent=''};box.parentNode.insertBefore(b,$('dq'))}
});

/* ---------- İçerik: görsel üretme ---------- */
safe('gorsel',()=>{
const sec=$('studio');if(!sec)return;
const ta=el('textarea',{placeholder:'Görseli tarif edin (ör. gün batımında Kaleiçi, suluboya tarzında)',style:'min-height:70px'});
const b=el('button',{class:'pr',text:'Görsel üret'});const st=el('div',{class:'s',style:'margin-top:8px'});const out=el('div');
const c=el('div',{class:'c'},[el('h3',{text:'Görsel üret'}),ta,b,st,out,el('p',{class:'s',text:'Görsel üretimi Puter kotanızı metin yanıtlarından daha hızlı tüketir. Üretim 10-60 saniye sürebilir.'})]);
sec.appendChild(c);
let working=false;
b.onclick=async()=>{const p=ta.value.trim();if(!p){st.textContent='Önce görseli tarif edin.';return}if(working)return;working=true;b.textContent='Üretiliyor...';st.textContent='Görsel üretiliyor, lütfen bekleyin...';out.textContent='';
try{if(Nida.ensure)await Nida.ensure();const im=await puter.ai.txt2img(p);const src=im&&im.src;if(!src)throw new Error('görsel dönmedi');
const img=el('img',{class:'nx-img',src:src,alt:p});const sv2=el('button',{text:'Kaydet / Paylaş'});
sv2.onclick=async()=>{try{const bl=await (await fetch(src)).blob();const ext=(bl.type.split('/')[1]||'png').replace('jpeg','jpg');await saveFile('nida-gorsel-'+Date.now()+'.'+ext,bl)}catch(e){window.open(src,'_blank')}};
out.appendChild(img);out.appendChild(sv2);st.textContent='Görsel hazır. Kaydetmek için düğmeye basın ya da görsele basılı tutun.'}
catch(e){st.textContent='Görsel üretilemedi: '+em(e);if(Nida.say)Nida.say('Son hata: '+em(e))}
working=false;b.textContent='Görsel üret'};
});

/* ---------- Görevler: son tarih ---------- */
safe('gorev',()=>{
const ti=$('ti');if(!ti)return;
const due=el('input',{type:'date',id:'nx-due','aria-label':'Son tarih'});
const lab=el('label',{class:'s',style:'white-space:nowrap',text:'Son tarih (isteğe bağlı)'});
ti.parentNode.parentNode.insertBefore(el('div',{class:'row'},[lab,due]),ti.parentNode.nextSibling);
window.addT=function(){const v=ti.value.trim();if(!v)return;const o={x:v,p:+$('tp').value||3,d:false};if(due.value)o.due=due.value;T.push(o);sv('tasks',T);ti.value='';due.value='';rtk()};
window.rtk=function(){const today=ymd(new Date());
$('tl').innerHTML=T.slice().sort((a,b)=>((a.d?1:0)-(b.d?1:0))||(a.p-b.p)||String(a.due||'9999').localeCompare(String(b.due||'9999'))).map(t=>{const i=T.indexOf(t);let dd='';if(t.due){const late=!t.d&&t.due<today;dd=' · <span class="'+(late?'nx-late':'')+'">'+(t.due===today?'bugün':esc(trDate(t.due)))+(late?' (gecikti)':'')+'</span>'}return "<div class='it "+(t.d?'dn':'')+"'><input type='checkbox' style='width:auto' "+(t.d?'checked':'')+" onchange='tg("+i+")'><span>"+esc(t.x)+" <small class='s'>öncelik "+esc(t.p)+dd+"</small></span><button onclick='dT("+i+")'>Sil</button></div>"}).join('')||"<p class='s'>Görev yok.</p>"};
window.plan=function(){const a=T.filter(t=>!t.d);if(!a.length){$('tpo').textContent='Önce görev ekleyin.';return}gen('tpo','Verimlilik koçusun. Kısa ve uygulanabilir yanıt ver. Öncelik 1 en önemli demektir. Bugünün tarihi: '+ymd(new Date())+'.','Görevlerim: '+a.map(t=>t.x+' (öncelik '+t.p+(t.due?', son tarih '+t.due:'')+')').join(', ')+'. Bugün için sıralı bir plan yap.')};
rtk();
});

/* ---------- Notlar: arama ve düzenleme ---------- */
safe('not',()=>{
const nl=$('nl');if(!nl)return;let ED=null;
const sr=el('input',{type:'search',id:'nx-nsr',placeholder:'Notlarda ara'});nl.parentNode.insertBefore(sr,nl);
const saveBtn=document.querySelector('#notes button.pr');
function setEd(n){ED=n;if(saveBtn)saveBtn.textContent=n?'Güncelle':'Kaydet'}
const fold=x=>String(x).toLocaleLowerCase('tr').replace(/ı/g,'i');
window.rn=function(){const q=fold(sr.value.trim());const rows=N.map((n,i)=>({n:n,i:i})).filter(o=>!q||fold(o.n.t+' '+o.n.b).indexOf(q)>-1).sort((a,b)=>((b.n.pin?1:0)-(a.n.pin?1:0))||(a.i-b.i));
nl.innerHTML=rows.map(o=>"<div class='it'><span><button class='nx-pb' onclick='pinN("+o.i+")' aria-label='"+(o.n.pin?"Sabitlemeyi kaldır":"Sabitle")+"'>"+(o.n.pin?"★":"☆")+"</button><b>"+esc(o.n.t)+"</b><br>"+esc(o.n.b)+"</span><button onclick='edN("+o.i+")'>Düzenle</button><button onclick='dN("+o.i+")'>Sil</button></div>").join('')||"<p class='s'>"+(q?'Eşleşen not yok.':'Not yok.')+"</p>"};
window.pinN=function(i){const n=N[i];if(!n)return;if(n.pin)delete n.pin;else n.pin=true;sv('notes',N);rn()};
window.edN=function(i){const n=N[i];if(!n)return;$('nt').value=n.t;$('nb').value=n.b;setEd(n);$('nb').focus()};
window.addN=function(){const t=$('nt').value.trim(),b=$('nb').value.trim();if(!t&&!b)return;const o={t:t||'Başlıksız',b:b};const k=ED?N.indexOf(ED):-1;if(k>-1){if(N[k].pin)o.pin=true;N[k]=o}else N.unshift(o);setEd(null);sv('notes',N);$('nt').value='';$('nb').value='';rn()};
const dN0=window.dN;window.dN=function(i){if(ED&&N[i]===ED){setEd(null);$('nt').value='';$('nb').value=''}return dN0(i)};
sr.addEventListener('input',()=>rn());
rn();
});

/* ---------- Ayarlar sekmesi ---------- */
safe('ayarlar',()=>{
const nav=document.querySelector('nav'),main=document.querySelector('main');if(!nav||!main)return;
const sec=el('section',{id:'settings'});main.appendChild(sec);
const nb=el('button',{'data-t':'settings',text:'Ayarlar'});nav.appendChild(nb);
/* model */
const cur0=el('div',{class:'o',style:'margin-top:0'});
const ms=el('input',{type:'search',placeholder:'Model ara (ör. claude, gemini, grok, gpt)'});
const sel=el('select');const mst=el('div',{class:'s'});
const use=el('button',{class:'pr',text:'Bu modeli kullan'});const rst=el('button',{text:'Varsayılana dön'});
let ML=null;const DIRECT=['openai-completion','openai-responses','claude','gemini','xai','deepseek','mistral'];
const isText=m=>{const o=m&&m.modalities&&m.modalities.output;return !Array.isArray(o)||o.indexOf('text')>-1};
function showCur(){const u=LS.get('nida_model');cur0.textContent='Kullanılan model: '+(u?(LS.get('nida_model_label')||u):'varsayılan (gpt-5.4-nano)')}
function fill(){if(!ML)return;const q=ms.value.trim().toLowerCase();let a=ML.filter(m=>q?((m.id+' '+(m.name||'')+' '+(m.provider||'')).toLowerCase().indexOf(q)>-1):DIRECT.indexOf(m.provider)>-1);const n=a.length;a=a.slice(0,150);sel.textContent='';sel.appendChild(el('option',{value:'',text:'Model seçin…'}));a.forEach(m=>{const o=el('option',{value:m.puterId||m.id,text:m.id});sel.appendChild(o)});const u=LS.get('nida_model');if(u&&a.some(m=>(m.puterId||m.id)===u))sel.value=u;mst.textContent=n?(n+' model'+(n>a.length?' (ilk '+a.length+' gösteriliyor, aramayı daraltın)':'')+(q?'':' · önerilen sağlayıcılar; tümü için arama yapın')):'Eşleşen model yok.'}
async function loadML(){if(ML)return;mst.textContent='Model listesi yükleniyor...';try{const l=await puter.ai.listModels();ML=(Array.isArray(l)?l:[]).filter(m=>m&&typeof m.id==='string'&&isText(m)).sort((a,b)=>a.id.localeCompare(b.id,undefined,{numeric:true}));fill()}catch(e){ML=null;mst.textContent='Model listesi alınamadı: '+em(e)}}
ms.addEventListener('input',fill);
use.onclick=()=>{const v=sel.value;if(!v){mst.textContent='Önce listeden bir model seçin.';return}const o=sel.options[sel.selectedIndex];LS.set('nida_model',v);LS.set('nida_model_label',o?o.textContent:v);showCur();mst.textContent='Model kaydedildi. Sohbet, belge ve diğer yapay zekâ işlemleri bu modeli kullanır.';if(Nida.say)Nida.say('')};
rst.onclick=()=>{LS.set('nida_model','');LS.set('nida_model_label','');showCur();mst.textContent='Varsayılan modele dönüldü.'};
sec.appendChild(el('div',{class:'c'},[el('h3',{text:'Yapay zekâ modeli'}),cur0,ms,sel,el('div',{class:'row wrap'},[use,rst]),mst,el('p',{class:'s',text:'Büyük modeller daha iyi yanıt verebilir ama Puter kotanızı daha hızlı tüketir. Seçtiğiniz model yanıt vermezse Nida o soru için varsayılan modele döner ve bunu üst şeritte bildirir.'})]));
/* görünüm */
const th=el('select');[['','Sistem ayarı'],['light','Açık'],['dark','Koyu']].forEach(x=>th.appendChild(el('option',{value:x[0],text:x[1]})));th.value=LS.get('nida_theme');
const fz=el('select');[['s','Küçük'],['','Normal'],['l','Büyük'],['xl','Çok büyük']].forEach(x=>fz.appendChild(el('option',{value:x[0],text:x[1]})));fz.value=LS.get('nida_fs');
th.onchange=()=>{LS.set('nida_theme',th.value);applyLook()};fz.onchange=()=>{LS.set('nida_fs',fz.value);applyLook()};
sec.appendChild(el('div',{class:'c'},[el('h3',{text:'Görünüm'}),el('label',{class:'nx-l',text:'Tema'}),th,el('label',{class:'nx-l',text:'Yanıt yazı boyutu'}),fz]));
/* yedek */
const KEYS=['convs','notes','tasks','fin','cmp','greet','nida_model','nida_model_label','nida_theme','nida_fs','nida_city','nida_rate','nida_voice','nida_tl','nida_pm','nida_lim'];
const JSONK=['convs','notes','tasks','fin','cmp'];
const bst=el('div',{class:'s',style:'margin-top:8px'});
const bex=el('button',{class:'pr',text:'Yedeği indir'});const bim=el('button',{text:'Yedekten geri yükle'});const bf=el('input',{type:'file',accept:'.json,application/json',style:'display:none'});
bex.onclick=async()=>{const data={};KEYS.forEach(k=>{const v=LS.get(k);if(v)data[k]=v});const body=JSON.stringify({app:'nida',format:1,date:new Date().toISOString(),data:data});const ok=await saveFile('nida-yedek-'+ymd(new Date())+'.json',new Blob([body],{type:'application/json'}));bst.textContent=ok?'Yedek hazırlandı ('+Object.keys(data).length+' kayıt türü). Dosyayı Dosyalar uygulamasına kaydedin.':'Yedekleme iptal edildi.'};
bim.onclick=()=>bf.click();
bf.onchange=async()=>{const f=bf.files&&bf.files[0];bf.value='';if(!f)return;try{const j=JSON.parse(await f.text());if(!j||j.app!=='nida'||!j.data||typeof j.data!=='object')throw new Error('Bu dosya bir Nida yedeği değil.');const put={};KEYS.forEach(k=>{const v=j.data[k];if(typeof v!=='string'||!v)return;if(JSONK.indexOf(k)>-1){const p=JSON.parse(v);if(p===null||typeof p!=='object')throw new Error('Yedekteki “'+k+'” bölümü bozuk.')}put[k]=v});const n=Object.keys(put).length;if(!n)throw new Error('Yedek dosyası boş.');if(!confirm('Bu cihazdaki sohbet, not, görev ve bütçe kayıtları yedektekilerle değiştirilecek. Devam edilsin mi?')){bst.textContent='Geri yükleme iptal edildi.';return}Object.keys(put).forEach(k=>localStorage.setItem(k,put[k]));bst.textContent='Yedek geri yüklendi, sayfa yenileniyor...';setTimeout(()=>location.reload(),600)}catch(e){bst.textContent='Geri yüklenemedi: '+em(e)}};
sec.appendChild(el('div',{class:'c'},[el('h3',{text:'Yedekleme'}),el('p',{class:'s',text:'Sohbetler, notlar, görevler ve bütçe yalnızca bu cihazda durur. Safari verileri silerse kaybolur; ara sıra yedek alın.'}),el('div',{class:'row wrap'},[bex,bim]),bf,bst]));
/* sürüm */
const ust=el('div',{class:'s',style:'margin-top:8px'});const ub=el('button',{text:'Güncellemeleri denetle'});
ub.onclick=async()=>{ust.textContent='Denetleniyor...';try{const r=await fetch('auth.js?ts='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('sunucu '+r.status);const m=(await r.text()).match(/const VER='([^']+)'/);const nv=m?m[1]:'';if(!nv)throw new Error('sürüm okunamadı');if(nv===Nida.VER){ust.textContent='Nida güncel ('+nv+').';return}ust.textContent='Yeni sürüm bulundu ('+nv+'), yükleniyor...';try{if(window.caches){const k=await caches.keys();await Promise.all(k.map(x=>caches.delete(x)))}}catch(e){}try{const g0=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(g0)await g0.update()}catch(e){}location.reload()}catch(e){ust.textContent='Denetlenemedi: '+em(e)}};
sec.appendChild(el('div',{class:'c'},[el('h3',{text:'Sürüm'}),el('div',{class:'o',style:'margin-top:0',text:'Nida '+(Nida.VER||'')}),ub,ust]));
nb.onclick=()=>{document.querySelectorAll('nav button,section').forEach(x=>x.classList.remove('on'));nb.classList.add('on');sec.classList.add('on');showCur();loadML()};
showCur();
/* model karşılaştırma listesi: önerilen sağlayıcılar */
window.loadModels=async function(){try{if(MD)return;MD=true;const l=await puter.ai.listModels();const a=(Array.isArray(l)?l:[]).filter(m=>m&&typeof m.id==='string'&&isText(m)&&DIRECT.indexOf(m.provider)>-1).sort((x,y)=>x.id.localeCompare(y.id,undefined,{numeric:true}));if(!a.length)throw new Error('liste boş');['ma','mb'].forEach(k=>{const s=$(k);s.textContent='';s.appendChild(el('option',{value:'',text:'Varsayılan'}));a.forEach(m=>s.appendChild(el('option',{value:m.puterId||m.id,text:m.id})))})}catch(e){try{MD=false}catch(x){}}};
});
})();
(function(){const s=document.createElement('script');s.src='extras.js';document.head.appendChild(s)})();
