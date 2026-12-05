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
if(looksBinary(t))throw new Error('Desteklenmeyen dosya türü');
if(ext=='xml')return xmlText(t);
if(['html','htm','xhtml','svg','mht'].includes(ext))return htmlText(t);
return t}
async function loadFiles(files){const st=document.getElementById('fs'),box=document.getElementById('dt');const list=Array.from(files);const parts=[];for(let i=0;i<list.length;i++){const f=list[i];st.textContent='Okunuyor ('+(i+1)+'/'+list.length+'): '+f.name+' ...';try{const t=(await readOne(f)).trim();parts.push((list.length>1?'=== '+f.name+' ==='+NL:'')+t)}catch(e){parts.push('=== '+f.name+' ==='+NL+'[Okunamadı: '+((e&&e.message)||e)+']')}}box.value=parts.join(NL+NL);st.textContent=list.length+' dosya okundu, '+box.value.length.toLocaleString('tr-TR')+' karakter.'+(box.value.length>24000?' Analizde ilk 24.000 karakter kullanılır.':'')}
(function(){const s=document.createElement('script');s.src='auth.js';document.head.appendChild(s)})();
