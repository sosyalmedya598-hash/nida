const LIBS={};
function loadScript(u){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(new Error('Kitaplık yüklenemedi (internet gerekli)'));document.head.appendChild(s)})}
function lib(k,u){if(!LIBS[k])LIBS[k]=loadScript(u).catch(e=>{delete LIBS[k];throw e});return LIBS[k]}
const U={pdf:'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',pdfw:'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js',mam:'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.13.0/mammoth.browser.min.js',xl:'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js',zip:'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',ocr:'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'};
const NL=String.fromCharCode(10);
const ent=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#([0-9]+);/g,(m,c)=>String.fromCharCode(+c)).replace(/&amp;/g,'&');
function decodeText(buf){const u=new Uint8Array(buf);if(u[0]==255&&u[1]==254)return new TextDecoder('utf-16le').decode(u.slice(2));if(u[0]==254&&u[1]==255)return new TextDecoder('utf-16be').decode(u.slice(2));try{return new TextDecoder('utf-8',{fatal:true}).decode(u)}catch(e){return new TextDecoder('windows-1254').decode(u)}}
const BLK='address,article,aside,blockquote,caption,dd,details,div,dl,dt,figcaption,figure,footer,form,h1,h2,h3,h4,h5,h6,header,hr,li,main,nav,ol,option,p,pre,section,summary,table,text,tr,ul';
function htmlText(t){const d=new DOMParser().parseFromString(t,'text/html');d.querySelectorAll('script,style,noscript,template').forEach(e=>e.remove());if(!d.body)return '';
const tn=x=>d.createTextNode(x);
d.body.querySelectorAll('td,th').forEach(e=>{if(e.nextElementSibling)e.appendChild(tn(String.fromCharCode(9)))});
d.body.querySelectorAll('br').forEach(e=>e.parentNode.insertBefore(tn(NL),e));
d.body.querySelectorAll(BLK).forEach(e=>{e.parentNode.insertBefore(tn(NL),e);e.parentNode.insertBefore(tn(NL),e.nextSibling)});
return d.body.textContent.split(NL).map(x=>x.replace(/[ ]*\t[ ]*/g,' | ').replace(/[ \u00a0]{2,}/g,' ').trim()).filter(Boolean).join(NL)}
function xmlText(t){let d=null;try{d=new DOMParser().parseFromString(t,'application/xml')}catch(e){}
if(!d||!d.documentElement||d.getElementsByTagName('parsererror').length)return htmlText(t);
const o=[];(function walk(e){const at=[].map.call(e.attributes||[],a=>a.name+'='+a.value).filter(x=>x.slice(0,5)!=='xmlns');let tx='';e.childNodes.forEach(c=>{if(c.nodeType===3||c.nodeType===4)tx+=c.nodeValue});tx=tx.replace(/\s+/g,' ').trim();
if(tx||at.length)o.push(e.localName+(at.length?' ('+at.join(', ')+')':'')+(tx?': '+tx:''));[].forEach.call(e.children,walk)})(d.documentElement);
return o.join(NL)}
function rtfText(t){
let cp='windows-1254';const cm=t.match(/\\ansicpg(\d+)/);if(cm){try{new TextDecoder('windows-'+cm[1]);cp='windows-'+cm[1]}catch(e){}}
const dec=new TextDecoder(cp);
const SKIP=/^(fonttbl|colortbl|stylesheet|info|pict|object|header|headerl|headerr|headerf|footer|footerl|footerr|footerf|footnote|generator|listtable|listoverridetable|rsidtbl|themedata|colorschememapping|latentstyles|datastore|xmlnstbl|fldinst|revtbl|filetbl|pgdsctbl|nonshppict)$/;
const SYM={emdash:'\u2014',endash:'\u2013',lquote:'\u2018',rquote:'\u2019',ldblquote:'\u201c',rdblquote:'\u201d',bullet:'\u2022'};
const BS=String.fromCharCode(92),TAB=String.fromCharCode(9);
let out='',i=0,skip=false,uc=1,pend=0,bytes=[];const st=[],n=t.length;
const flush=()=>{if(bytes.length){out+=dec.decode(Uint8Array.from(bytes));bytes=[]}};
const put=x=>{if(skip)return;flush();out+=x};
while(i<n){const c=t[i];
if(c==='{'){flush();st.push([skip,uc]);i++;continue}
if(c==='}'){flush();const s0=st.pop();if(s0){skip=s0[0];uc=s0[1]}pend=0;i++;continue}
if(c===BS){const d=t[i+1];
if(d===BS||d==='{'||d==='}'){if(pend>0)pend--;else put(d);i+=2;continue}
if(d==="'"){const h=parseInt(t.substr(i+2,2),16);i+=4;if(pend>0){pend--;continue}if(!skip&&!isNaN(h))bytes.push(h);continue}
if(d==='*'){skip=true;i+=2;continue}
if(d==='~'){put(' ');i+=2;continue}
if(d==='_'){put('-');i+=2;continue}
if(d===NL||d===String.fromCharCode(13)){put(NL);i+=2;continue}
const m=/^.([a-zA-Z]+)(-?[0-9]+)? ?/.exec(t.substr(i,48));if(!m){i+=2;continue}
i+=m[0].length;const w=m[1],a=m[2];
if(SKIP.test(w)){skip=true;continue}
if(w==='u'){let k=+a;if(k<0)k+=65536;put(String.fromCharCode(k));pend=uc;continue}
if(w==='uc'){uc=+a||0;continue}
if(w==='par'||w==='line'||w==='row'||w==='sect'||w==='page'){put(NL);continue}
if(w==='tab'||w==='cell'){put(TAB);continue}
if(SYM[w])put(SYM[w]);
continue}
if(c===NL||c===String.fromCharCode(13)){i++;continue}
if(pend>0){pend--;i++;continue}
if(!skip){flush();out+=c}i++}
flush();
return out.split(NL).map(x=>x.replace(/[ \t]+$/,'').replace(/\t/g,' | ')).join(NL).replace(/\n{3,}/g,NL+NL).trim()}
function looksBinary(t){const h=t.slice(0,4000);let bad=0;for(let k=0;k<h.length;k++){const c=h.charCodeAt(k);if((c<32&&c!==9&&c!==10&&c!==13&&c!==12&&c!==27)||(c>=127&&c<=159)||c===65533)bad++}return bad>Math.max(2,h.length*0.05)||h.split(String.fromCharCode(0)).length>21}
function odfText(x,sheet){const TB=String.fromCharCode(9);x=x.replace(/>\s+</g,'><').replace(/\s+/g,' ');if(sheet)x=x.replace(/<table:table\b[^>]*table:name="([^"]*)"[^>]*>/g,(m,n)=>'</text:p>## '+n+'</text:p>');return ent(x.replace(/<text:(tab|s)\b[^>]*\/>/g,' ').replace(/<text:line-break\s*\/>/g,NL).replace(/<\/text:p>\s*(?=<\/table:table-cell>)/g,'').replace(/<\/table:table-cell>|<table:table-cell\b[^>]*\/>/g,TB).replace(/<\/(text:p|text:h|table:table-row|draw:page)>/g,NL).replace(/<[^>]+>/g,'')).split(NL).map(l=>l.replace(/\t+$/,'').replace(/[ ]*\t[ ]*/g,sheet?',':' | ').replace(/[ \u00a0]+/g,' ').trim()).filter(Boolean).join(NL)}
function odfFlat(t){const a=t.indexOf('<office:body'),b=t.lastIndexOf('</office:body>');return odfText(a>-1&&b>a?t.slice(a,b):t)}
function wordXml(t){const a=t.indexOf('<w:body'),b=t.lastIndexOf('</w:body>');const x=(a>-1&&b>a?t.slice(a,b):t).replace(/<\/w:p>\s*(?=<\/w:tc>)/g,'');return ent(x.replace(/<w:t\b[^>]*>([^<]*)<\/w:t>|<\/w:(p|tr)>|<w:(br|cr)\b[^>]*\/>|<\/w:tc>|<w:tab\b[^>]*\/>|<[^>]+>|[^<]+/g,(m,g)=>g!==undefined?g:/^<\/w:(p|tr)>|^<w:(br|cr)/.test(m)?NL:m==='</w:tc>'?String.fromCharCode(9):m.slice(0,6)==='<w:tab'?' ':'')).split(NL).map(l=>l.replace(/\t+$/,'').replace(/[ ]*\t[ ]*/g,' | ').replace(/[ \u00a0]+/g,' ').trim()).filter(Boolean).join(NL)}
async function sheetText(data,type){await lib('xl',U.xl);const wb=XLSX.read(data,type=='string'?{type:type}:{type:type,codepage:1254});return wb.SheetNames.map(s=>'## '+s+NL+XLSX.utils.sheet_to_csv(wb.Sheets[s])).join(NL+NL)}
function bstr(u){let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return s}
function csDec(b,cs){const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i)&255;let d=null;if(cs){try{d=new TextDecoder(cs.trim().toLowerCase())}catch(e){}}return d?d.decode(u):decodeText(u.buffer)}
function qpDec(s){return s.replace(/=\r?\n/g,'').replace(/=([0-9A-Fa-f]{2})/g,(m,h)=>String.fromCharCode(parseInt(h,16)))}
function b64Dec(s){try{return atob(s.replace(/[^A-Za-z0-9+\/=]/g,''))}catch(e){return ''}}
function mimeWord(s,cs){if(!s)return '';const t=s.replace(/\?=\s+=\?/g,'?==?').replace(/=\?([^?]+)\?([bBqQ])\?([^?]*)\?=/g,(m,c,e,x)=>csDec(e.toLowerCase()=='b'?b64Dec(x):qpDec(x.replace(/_/g,' ')),c));return t===s?csDec(s,cs):t}
function mimePart(raw){const m=raw.match(/\r?\n\r?\n/);const head=m?raw.slice(0,m.index):raw;const body=m?raw.slice(m.index+m[0].length):'';const h={};head.replace(/\r?\n[ \t]+/g,' ').split(/\r?\n/).forEach(l=>{const i=l.indexOf(':');if(i>0){const k=l.slice(0,i).trim().toLowerCase();if(!(k in h))h[k]=l.slice(i+1).trim()}});return {h:h,body:body}}
function mimeLeaves(raw,out){const p=mimePart(raw);const ct=p.h['content-type']||'text/plain';const type=ct.split(';')[0].trim().toLowerCase();const bm=ct.match(/boundary\s*=\s*"?([^";]+)"?/i);
if(type.indexOf('multipart/')===0&&bm){p.body.split('--'+bm[1]).slice(1).forEach(x=>{if(x.slice(0,2)!=='--')mimeLeaves(x.replace(/^[ \t]*\r?\n/,''),out)})}
else if(type==='message/rfc822'){mimeLeaves(p.body,out)}
else{const cm=ct.match(/charset\s*=\s*"?([^";\s]+)"?/i);out.push({type:type,cs:cm?cm[1]:'',enc:(p.h['content-transfer-encoding']||'').toLowerCase(),body:p.body,att:/attachment/i.test(p.h['content-disposition']||''),name:((p.h['content-disposition']||'')+';'+ct).match(/name\*?\s*=\s*"?([^";]+)"?/i)})}
return p.h}
function mimeText(buf,web){const raw=bstr(new Uint8Array(buf));if(!/^[\s\S]{0,4000}?(^|\n)(content-type|mime-version|from|subject|received|date):/i.test(raw)){const t=decodeText(buf);return web||/<html|<body|<p[ >]/i.test(t)?htmlText(t):t}const leaves=[];const h=mimeLeaves(raw,leaves);
const txt=l=>{const b=l.enc==='base64'?b64Dec(l.body):l.enc==='quoted-printable'?qpDec(l.body):l.body;const s=csDec(b,l.cs);return l.type==='text/html'?htmlText(s):s.replace(/\r\n/g,NL).trim()};
const body=leaves.filter(l=>!l.att&&(l.type==='text/plain'||l.type==='text/html'));const pick=(web?null:body.find(l=>l.type==='text/plain'))||body.find(l=>l.type==='text/html')||body[0];
const o=[];if(!web){[['from','Kimden'],['to','Kime'],['cc','Bilgi'],['subject','Konu'],['date','Tarih']].forEach(k=>{if(h[k[0]])o.push(k[1]+': '+mimeWord(h[k[0]]))});
const at=leaves.filter(l=>l!==pick&&l.name&&(l.att||l.type.indexOf('text/')!==0)).map(l=>mimeWord(l.name[1]));if(at.length)o.push('Ekler: '+at.join(', '));if(o.length)o.push('')}
o.push(pick?txt(pick):'[İleti metni bulunamadı.]');return o.join(NL).trim()}
function crude(buf){const u=new Uint8Array(buf);const re=/[A-Za-z0-9ÇçĞğİıÖöŞşÜü.,;:!?()%\/'" -]{24,}/g;const a=(new TextDecoder('windows-1254').decode(u).match(re)||[]).join(NL);const b=(new TextDecoder('utf-16le').decode(u.slice(0,u.length&~1)).match(re)||[]).join(NL);return a.length>=b.length?a:b}
async function zipText(buf,rx,fn){await lib('zip',U.zip);const z=await JSZip.loadAsync(buf);const names=Object.keys(z.files).filter(n=>rx.test(n)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));const out=[];for(const n of names){out.push(await fn(await z.file(n).async('string'),n))}return out}
async function readOne(f){
const n=f.name.toLowerCase();const ext=n.indexOf('.')>-1?n.split('.').pop():'';const buf=await f.arrayBuffer();
if(ext=='pdf'){await lib('pdf',U.pdf);pdfjsLib.GlobalWorkerOptions.workerSrc=U.pdfw;const pdf=await pdfjsLib.getDocument({data:buf}).promise;const o=[];const max=Math.min(pdf.numPages,200);for(let p=1;p<=max;p++){const pg=await pdf.getPage(p);const tc=await pg.getTextContent();o.push(tc.items.map(i=>i.str).join(' '))}const t=o.join(NL+NL).trim();return t||'[PDF metin içermiyor; taranmış olabilir. Sayfayı görsel olarak yükleyip okutmayı deneyin.]'}
if(['docx','docm','dotx','dotm'].includes(ext)){await lib('mam',U.mam);return (await mammoth.extractRawText({arrayBuffer:buf})).value}
if(['xlsx','xlsm','xlsb','xltx','xltm','xls','xlt','xlw','ods','ots','fods','numbers','dbf','wk1','wks','wk3','wq1'].includes(ext))return sheetText(buf,'array');
if(['slk','sylk'].includes(ext))return sheetText(decodeText(buf),'string');
if(ext=='dif')return csDec(await sheetText(buf,'array'),'');
if(['pptx','pptm','ppsx','ppsm','potx','potm'].includes(ext)){const sl=await zipText(buf,/^ppt\/slides\/slide[0-9]+\.xml$/,x=>ent([...x.matchAll(/<a:t[^>]*>([^<]*)<\/a:t>/g)].map(m=>m[1]).join(' ')));return sl.map((s,i)=>'Slayt '+(i+1)+': '+s).join(NL)}
if(['odt','ott','odp','otp','odg','otg','sxw','stw','sxi','sti','sxd','sxc','stc'].includes(ext)){const r=await zipText(buf,/^content\.xml$/,x=>odfText(x,ext=='sxc'||ext=='stc'));return r.join(NL).trim()}
if(['eml','mht','mhtml'].includes(ext))return mimeText(buf,ext!='eml');
if(ext=='epub'){const r=await zipText(buf,/\.(xhtml|html|htm)$/i,x=>htmlText(x));return r.join(NL+NL)}
if(ext=='rtf')return rtfText(decodeText(buf));
if(['png','jpg','jpeg','webp','bmp','gif'].includes(ext)){await lib('ocr',U.ocr);const r=await Tesseract.recognize(f,'tur+eng');return r.data.text.trim()||'[Görselde okunabilir metin bulunamadı.]'}
if(['doc','dot','ppt','pps','pot','wps','wpd'].includes(ext))return '[Eski ikili biçim: metin yaklaşık çıkarıldı, eksik veya bozuk olabilir. Mümkünse docx veya pdf olarak kaydedin.]'+NL+crude(buf);
const t=decodeText(buf);
if(looksBinary(t))throw new Error('Desteklenmeyen dosya türü');
if(['fodt','fodp','fodg'].includes(ext))return odfFlat(t);
if(ext=='xml'&&t.indexOf('urn:schemas-microsoft-com:office:spreadsheet')>-1)return sheetText(t,'string');
if(ext=='xml'&&t.indexOf('<w:wordDocument')>-1)return wordXml(t);
if(ext=='xml')return xmlText(t);
if(['html','htm','xhtml','svg'].includes(ext))return htmlText(t);
return t}
async function loadFiles(files){const st=document.getElementById('fs'),box=document.getElementById('dt');const list=Array.from(files);const parts=[];for(let i=0;i<list.length;i++){const f=list[i];st.textContent='Okunuyor ('+(i+1)+'/'+list.length+'): '+f.name+' ...';try{const t=(await readOne(f)).trim();parts.push((list.length>1?'=== '+f.name+' ==='+NL:'')+t)}catch(e){parts.push('=== '+f.name+' ==='+NL+'[Okunamadı: '+((e&&e.message)||e)+']')}}box.value=parts.join(NL+NL);st.textContent=list.length+' dosya okundu, '+box.value.length.toLocaleString('tr-TR')+' karakter.'+(box.value.length>24000?' Analizde ilk 24.000 karakter kullanılır.':'')}
(function(){const s=document.createElement('script');s.src='auth.js';document.head.appendChild(s)})();
