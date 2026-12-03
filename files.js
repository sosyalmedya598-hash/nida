const LIBS={};
function loadScript(u){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(new Error('Kitaplık yüklenemedi (internet gerekli)'));document.head.appendChild(s)})}
function lib(k,u){if(!LIBS[k])LIBS[k]=loadScript(u).catch(e=>{delete LIBS[k];throw e});return LIBS[k]}
const U={pdf:'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',pdfw:'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js',mam:'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.13.0/mammoth.browser.min.js',xl:'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js',zip:'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',ocr:'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'};
const NL=String.fromCharCode(10);
const ent=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#([0-9]+);/g,(m,c)=>String.fromCharCode(+c)).replace(/&amp;/g,'&');
function decodeText(buf){const u=new Uint8Array(buf);if(u[0]==255&&u[1]==254)return new TextDecoder('utf-16le').decode(u.slice(2));if(u[0]==254&&u[1]==255)return new TextDecoder('utf-16be').decode(u.slice(2));try{return new TextDecoder('utf-8',{fatal:true}).decode(u)}catch(e){return new TextDecoder('windows-1254').decode(u)}}
function htmlText(t){const d=new DOMParser().parseFromString(t,'text/html');d.querySelectorAll('script,style').forEach(e=>e.remove());return (d.body?d.body.textContent:'').split(NL).map(x=>x.trim()).filter(Boolean).join(NL)}
function rtfText(t){const dec=new TextDecoder('windows-1254');return t.replace(/\{\\fonttbl.*?\}\}/g,'').replace(/\{\\colortbl[^}]*\}/g,'').replace(/\{\\\*[^{}]*\}/g,'').replace(/\\par[d]?/g,NL).replace(/\\tab/g,'\t').replace(/\\'([0-9a-fA-F]{2})/g,(m,h)=>dec.decode(Uint8Array.of(parseInt(h,16)))).replace(/\\u(-?[0-9]+)\??/g,(m,c)=>String.fromCharCode(c<0?+c+65536:+c)).replace(/\\[a-zA-Z]+-?[0-9]* ?/g,'').replace(/[{}]/g,'').trim()}
function crude(buf){const u=new Uint8Array(buf);const re=/[A-Za-z0-9ÇçĞğİıÖöŞşÜü.,;:!?()%\/'" -]{24,}/g;const a=(new TextDecoder('windows-1254').decode(u).match(re)||[]).join(NL);const b=(new TextDecoder('utf-16le').decode(u.slice(0,u.length&~1)).match(re)||[]).join(NL);return a.length>=b.length?a:b}
async function zipText(buf,rx,fn){await lib('zip',U.zip);const z=await JSZip.loadAsync(buf);const names=Object.keys(z.files).filter(n=>rx.test(n)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));const out=[];for(const n of names){out.push(await fn(await z.file(n).async('string'),n))}return out}
async function readOne(f){
const n=f.name.toLowerCase();const ext=n.indexOf('.')>-1?n.split('.').pop():'';const buf=await f.arrayBuffer();
if(ext=='pdf'){await lib('pdf',U.pdf);pdfjsLib.GlobalWorkerOptions.workerSrc=U.pdfw;const pdf=await pdfjsLib.getDocument({data:buf}).promise;const o=[];const max=Math.min(pdf.numPages,200);for(let p=1;p<=max;p++){const pg=await pdf.getPage(p);const tc=await pg.getTextContent();o.push(tc.items.map(i=>i.str).join(' '))}const t=o.join(NL+NL).trim();return t||'[PDF metin içermiyor; taranmış olabilir. Sayfayı görsel olarak yükleyip okutmayı deneyin.]'}
if(['docx','docm','dotx'].includes(ext)){await lib('mam',U.mam);return (await mammoth.extractRawText({arrayBuffer:buf})).value}
if(['xlsx','xlsm','xlsb','xls','xlt','ods','fods','numbers'].includes(ext)){await lib('xl',U.xl);const wb=XLSX.read(buf,{type:'array'});return wb.SheetNames.map(s=>'## '+s+NL+XLSX.utils.sheet_to_csv(wb.Sheets[s])).join(NL+NL)}
if(['pptx','pptm','ppsx'].includes(ext)){const sl=await zipText(buf,/^ppt\/slides\/slide[0-9]+\.xml$/,x=>ent([...x.matchAll(/<a:t[^>]*>([^<]*)<\/a:t>/g)].map(m=>m[1]).join(' ')));return sl.map((s,i)=>'Slayt '+(i+1)+': '+s).join(NL)}
if(['odt','odp','ott','sxw'].includes(ext)){const r=await zipText(buf,/^content\.xml$/,x=>ent(x.replace(/<\/text:(p|h)>/g,NL).replace(/<[^>]+>/g,'')));return r.join(NL).trim()}
if(ext=='epub'){const r=await zipText(buf,/\.(xhtml|html|htm)$/i,x=>htmlText(x));return r.join(NL+NL)}
if(ext=='rtf')return rtfText(decodeText(buf));
if(['png','jpg','jpeg','webp','bmp','gif'].includes(ext)){await lib('ocr',U.ocr);const r=await Tesseract.recognize(f,'tur+eng');return r.data.text.trim()||'[Görselde okunabilir metin bulunamadı.]'}
if(['doc','dot','ppt','pps','wps','wpd','sxi'].includes(ext))return '[Eski ikili biçim: metin yaklaşık çıkarıldı, eksik veya bozuk olabilir. Mümkünse docx veya pdf olarak kaydedin.]'+NL+crude(buf);
const t=decodeText(buf);
if(t.slice(0,4000).split(String.fromCharCode(0)).length>21)throw new Error('Desteklenmeyen dosya türü');
if(['html','htm','xhtml','xml','svg','mht'].includes(ext))return htmlText(t);
return t}
async function loadFiles(files){const st=document.getElementById('fs'),box=document.getElementById('dt');const list=Array.from(files);const parts=[];for(let i=0;i<list.length;i++){const f=list[i];st.textContent='Okunuyor ('+(i+1)+'/'+list.length+'): '+f.name+' ...';try{const t=(await readOne(f)).trim();parts.push((list.length>1?'=== '+f.name+' ==='+NL:'')+t)}catch(e){parts.push('=== '+f.name+' ==='+NL+'[Okunamadı: '+((e&&e.message)||e)+']')}}box.value=parts.join(NL+NL);st.textContent=list.length+' dosya okundu, '+box.value.length.toLocaleString('tr-TR')+' karakter.'+(box.value.length>24000?' Analizde ilk 24.000 karakter kullanılır.':'')}
(function(){const s=document.createElement('script');s.src='auth.js';document.head.appendChild(s)})();
