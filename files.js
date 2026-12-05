const LIBS={};
function loadScript(u){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(new Error('Kitaplık yüklenemedi (internet gerekli)'));document.head.appendChild(s)})}
function lib(k,u){if(!LIBS[k])LIBS[k]=loadScript(u).catch(e=>{delete LIBS[k];throw e});return LIBS[k]}
const U={pdf:'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',pdfw:'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js',mam:'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.13.0/mammoth.browser.min.js',xl:'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js',zip:'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',ocr:'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'};
const NL=String.fromCharCode(10);
const ent=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#([0-9]+);/g,(m,c)=>String.fromCharCode(+c)).replace(/&amp;/g,'&');
function decodeText(buf){const u=new Uint8Array(buf);if(u[0]==255&&u[1]==254)return new TextDecoder('utf-16le').decode(u.slice(2));if(u[0]==254&&u[1]==255)return new TextDecoder('utf-16be').decode(u.slice(2));try{return new TextDecoder('utf-8',{fatal:true}).decode(u)}catch(e){const l=new TextDecoder('utf-8').decode(u);let bad=0,good=0;const n=Math.min(l.length,200000);for(let i=0;i<n;i++){const c=l.charCodeAt(i);if(c===65533)bad++;else if(c>127)good++}return good>bad*4?l.replace(/\ufffd/g,''):new TextDecoder('windows-1254').decode(u)}}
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
function odfText(x,sheet){const TB=String.fromCharCode(9);x=x.replace(/<office:binary-data\b[\s\S]*?<\/office:binary-data>/g,'').replace(/>\s+</g,'><').replace(/\s+/g,' ');if(sheet)x=x.replace(/<table:table\b[^>]*table:name="([^"]*)"[^>]*>/g,(m,n)=>'</text:p>## '+n+'</text:p>');return ent(x.replace(/<text:(tab|s)\b[^>]*\/>/g,' ').replace(/<text:line-break\s*\/>/g,NL).replace(/<\/text:p>\s*(?=<\/table:table-cell>)/g,'').replace(/<\/table:table-cell>|<table:table-cell\b[^>]*\/>/g,TB).replace(/<\/(text:p|text:h|table:table-row|draw:page)>/g,NL).replace(/<[^>]+>/g,'')).split(NL).map(l=>l.replace(/\t+$/,'').replace(/[ ]*\t[ ]*/g,sheet?',':' | ').replace(/[ \u00a0]+/g,' ').trim()).filter(Boolean).join(NL)}
function odfFlat(t){const a=t.indexOf('<office:body'),b=t.lastIndexOf('</office:body>');return odfText(a>-1&&b>a?t.slice(a,b):t)}
function wordXml(t){const a=t.indexOf('<w:body'),b=t.lastIndexOf('</w:body>');const x=(a>-1&&b>a?t.slice(a,b):t).replace(/<\/w:p>\s*(?=<\/w:tc>)/g,'');return ent(x.replace(/<w:t\b[^>]*>([^<]*)<\/w:t>|<\/w:(p|tr)>|<w:(br|cr)\b[^>]*\/>|<\/w:tc>|<w:tab\b[^>]*\/>|<[^>]+>|[^<]+/g,(m,g)=>g!==undefined?g:/^<\/w:(p|tr)>|^<w:(br|cr)/.test(m)?NL:m==='</w:tc>'?String.fromCharCode(9):m.slice(0,6)==='<w:tab'?' ':'')).split(NL).map(l=>l.replace(/\t+$/,'').replace(/[ ]*\t[ ]*/g,' | ').replace(/[ \u00a0]+/g,' ').trim()).filter(Boolean).join(NL)}
async function sheetText(data,type,cp,raw){await lib('xl',U.xl);const wb=XLSX.read(data,type=='string'?{type:type}:{type:type,codepage:cp||1254});let t=wb.SheetNames.map(s=>'## '+s+NL+XLSX.utils.sheet_to_csv(wb.Sheets[s])).join(NL+NL);if(raw)t=csDec(t,'');if(looksBinary(t)||t.length>3000000)throw new Error('Tablo çözülemedi; dosyayı xlsx olarak kaydedip yeniden deneyin');return t}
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
function mimeText(buf,web){return mimeRaw(bstr(new Uint8Array(buf)),web)}
function mboxText(buf){const parts=bstr(new Uint8Array(buf)).split(/(?:^|\n)From [^\n]*\n/).filter(x=>x.trim());return parts.slice(0,100).map(x=>mimeRaw(x,false)).join(NL+NL+'----------'+NL+NL)+(parts.length>100?NL+NL+'[Yalnızca ilk 100 ileti gösterildi.]':'')}
function mimeRaw(raw,web){if(!/^[\s\S]{0,4000}?(^|\n)(content-type|mime-version|from|subject|received|date):/i.test(raw)){const t=csDec(raw,'');return web||/<html|<body|<p[ >]/i.test(t)?htmlText(t):t}const leaves=[];const h=mimeLeaves(raw,leaves);
const txt=l=>{const b=l.enc==='base64'?b64Dec(l.body):l.enc==='quoted-printable'?qpDec(l.body):l.body;const s=csDec(b,l.cs);return l.type==='text/html'?htmlText(s):s.replace(/\r\n/g,NL).trim()};
const body=leaves.filter(l=>!l.att&&(l.type==='text/plain'||l.type==='text/html'));const pick=(web?null:body.find(l=>l.type==='text/plain'))||body.find(l=>l.type==='text/html')||body[0];
const o=[];if(!web){[['from','Kimden'],['to','Kime'],['cc','Bilgi'],['subject','Konu'],['date','Tarih']].forEach(k=>{if(h[k[0]])o.push(k[1]+': '+mimeWord(h[k[0]]))});
const at=leaves.filter(l=>l!==pick&&l.name&&(l.att||l.type.indexOf('text/')!==0)).map(l=>mimeWord(l.name[1]));if(at.length)o.push('Ekler: '+at.join(', '));if(o.length)o.push('')}
o.push(pick?txt(pick):'[İleti metni bulunamadı.]');return o.join(NL).trim()}
function crude(buf){const u=new Uint8Array(buf);const re=/[A-Za-z0-9ÇçĞğİıÖöŞşÜü.,;:!?()%\/'" -]{24,}/g;const pick=d=>{const seen={};return (d.match(re)||[]).map(x=>x.trim()).filter(x=>{if(x.length<24||x.indexOf(' ')<0||seen[x])return false;if(/\.xml|\.rels|schemas\.|SummaryInformation|^Click to edit |^Microsoft (Office )?(Word|PowerPoint|Excel)|-Dokument$|^[0-9A-F-]{30,}$/.test(x))return false;if(new Set(x).size<8)return false;seen[x]=1;return true}).join(NL)};const a=pick(new TextDecoder('windows-1254').decode(u));const b=pick(new TextDecoder('utf-16le').decode(u.slice(0,u.length&~1)));return a.length>=b.length?a:b}
function crudeNote(buf){const t=crude(buf);if(!t)throw new Error('Bu eski biçimden metin çıkarılamadı; dosyayı docx veya pdf olarak kaydedip yeniden deneyin');return '[Eski ikili biçim: metin yaklaşık çıkarıldı, eksik veya bozuk olabilir. Mümkünse docx veya pdf olarak kaydedin.]'+NL+t}
async function oleOpen(buf){await lib('xl',U.xl);const c=XLSX.CFB.read(new Uint8Array(buf),{type:'array'});const m={};c.FullPaths.forEach((p,i)=>{const e=c.FileIndex[i];if(e&&e.content&&e.content.length)m[p.replace(/^[^\/]*\//,'')]=e.content});return m}
const u8=x=>x instanceof Uint8Array?x:new Uint8Array(x);
function docClean(t){const C=String.fromCharCode;let p;do{p=t;t=t.replace(/\x13[^\x13\x14\x15]*(?:\x14([^\x13\x14\x15]*))?\x15/g,(m,r)=>r||'')}while(t!==p);
return t.replace(/[\x13\x14\x15\x01\x02\x05\x08\x1f]/g,'').replace(/\x1e/g,'-').replace(/\t/g,' ').replace(/\x07\x07/g,NL).replace(/\x07/g,C(9)).replace(/[\r\x0b\x0c]/g,NL).split(NL).map(l=>l.replace(/\t+$/,'').replace(/[ ]*\t[ ]*/g,' | ').replace(/[ \u00a0]+/g,' ').trim()).join(NL).replace(/\n{3,}/g,NL+NL).trim()}
async function docText(buf){const o=await oleOpen(buf);if(!o.WordDocument)throw new Error('Word belgesi değil');const w=u8(o.WordDocument);const dv=new DataView(w.buffer,w.byteOffset,w.byteLength);
const nFib=dv.getUint16(2,true),fl=dv.getUint16(10,true);if(fl&0x100)throw new Error('Belge parola korumalı');let t='';
if(nFib<193){const a=dv.getUint32(0x18,true),b=dv.getUint32(0x1c,true),n=dv.getUint32(0x34,true);if(fl&4||b<=a||b>w.length)throw new Error('Eski Word biçimi çözülemedi');t=new TextDecoder(dv.getUint16(6,true)===0x41f?'windows-1254':'windows-1252').decode(w.subarray(a,b));if(n>0&&n<t.length)t=t.slice(0,n)}
else{const tb=o[(fl&0x200)?'1Table':'0Table'];if(!tb)throw new Error('Word tablosu bulunamadı');const T=u8(tb);const tv=new DataView(T.buffer,T.byteOffset,T.byteLength);let p=dv.getUint32(0x1a2,true);const end=p+dv.getUint32(0x1a6,true);const n0=dv.getInt32(0x4c,true);
while(p<end&&T[p]===1)p+=3+tv.getUint16(p+1,true);if(p>=end||T[p]!==2)throw new Error('Word metin haritası bulunamadı');const lcb=tv.getUint32(p+1,true);p+=5;const n=(lcb-4)/12;const d8=new TextDecoder('windows-1252'),d16=new TextDecoder('utf-16le');
for(let i=0;i<n;i++){const len=tv.getUint32(p+4*(i+1),true)-tv.getUint32(p+4*i,true);const fc=tv.getUint32(p+4*(n+1)+8*i+2,true);if(len<=0)continue;if(fc&0x40000000){const a=(fc&0x3fffffff)>>>1;t+=d8.decode(w.subarray(a,a+len))}else t+=d16.decode(w.subarray(fc,fc+2*len))}
if(n0>0&&n0<t.length)t=t.slice(0,n0)}
t=docClean(t);if(!t)throw new Error('Belgede metin bulunamadı');return t}
async function pptText(buf){const o=await oleOpen(buf);const raw=o['PowerPoint Document'];if(!raw)throw new Error('PowerPoint sunusu değil');const d=u8(raw);const dv=new DataView(d.buffer,d.byteOffset,d.byteLength);
const d16=new TextDecoder('utf-16le');const lat=b=>{let x='';for(let i=0;i<b.length;i++)x+=String.fromCharCode(b[i]);return x};
const fix=x=>x.replace(/[\r\x0b]/g,NL).split(NL).map(l=>l.replace(/[\x00-\x08\x0e-\x1f]/g,'').trim()).filter(l=>l&&l!=='*'&&!/^Click to edit Master /.test(l)).join(NL);
const rec=p=>({ver:dv.getUint16(p,true),type:dv.getUint16(p+2,true),b:p+8,e:Math.min(p+8+dv.getUint32(p+4,true),d.length),next:p+8+dv.getUint32(p+4,true)});
const txt=r=>r.type===0xfa0?fix(d16.decode(d.subarray(r.b,r.e))):r.type===0xfa8?fix(lat(d.subarray(r.b,r.e))):'';
const kids=(b,e,fn)=>{for(let p=b;p+8<=e;){const r=rec(p);fn(r);if(r.next<=p)break;p=r.next}};
const grab=(b,e,acc,dep)=>{kids(b,e,r=>{const x=txt(r);if(x){if(acc.indexOf(x)<0)acc.push(x)}else if(((r.ver&15)===15||r.type===0xf00d)&&dep<40)grab(r.b,r.e,acc,dep+1)});return acc};
const pers={};let doc=null;kids(0,d.length,r=>{if(r.type===0x1772){let q=r.b;while(q+4<=r.e){const x=dv.getUint32(q,true);const id=x&0xfffff,c=x>>>20;q+=4;for(let k=0;k<c&&q+4<=r.e;k++,q+=4)pers[id+k]=dv.getUint32(q,true)}}else if(r.type===0x3e8)doc=r});
const lists={0:[],2:[]};if(doc)kids(doc.b,doc.e,r=>{if(r.type!==0xff0)return;const L=lists[r.ver>>4];if(!L)return;let cur=null;kids(r.b,r.e,q=>{if(q.type===0x3f3){cur={ref:dv.getUint32(q.b,true),id:dv.getUint32(q.b+12,true),tx:[]};L.push(cur)}else{const x=txt(q);if(x&&cur&&cur.tx.indexOf(x)<0)cur.tx.push(x)}})});
const at=(ref,type)=>{const p=pers[ref];if(p===undefined||p+8>d.length)return null;const r=rec(p);return r.type===type?r:null};
const out=[];const slides=lists[0];slides.forEach((sl,i)=>{const r=at(sl.ref,0x3ee);if(r)grab(r.b,r.e,sl.tx,0);out.push('Slayt '+(i+1)+': '+sl.tx.join(NL))});
const nt=[];lists[2].forEach(n=>{const r=at(n.ref,0x3f0);if(!r)return;let sid=-1;kids(r.b,r.e,q=>{if(q.type===0x3f1)sid=dv.getUint32(q.b,true)});const tx=grab(r.b,r.e,n.tx,0);if(!tx.length)return;const k=slides.findIndex(x=>x.id===sid);nt.push((k>-1?'Slayt '+(k+1)+' notu: ':'Not: ')+tx.join(NL))});
if(!slides.length){const all=[];kids(0,d.length,r=>{if(r.type===0x3ee)all.push(grab(r.b,r.e,[],0))});all.filter(x=>x.length).forEach((x,i)=>out.push('Slayt '+(i+1)+': '+x.join(NL)))}
if(nt.length)out.push('Notlar:'+NL+nt.join(NL));
if(!out.join('').replace(/Slayt \d+: /g,'').trim())throw new Error('Sunuda metin bulunamadı');return out.join(NL)}
async function msgText(buf){const o=await oleOpen(buf);const d16=new TextDecoder('utf-16le');
const get=(pre,id)=>{let c=o[pre+'__substg1.0_'+id+'001F'];if(c)return d16.decode(u8(c)).replace(/\x00+$/,'');c=o[pre+'__substg1.0_'+id+'001E'];if(c)return decodeText(u8(c).slice().buffer).replace(/\x00+$/,'');return ''};
if(!Object.keys(o).some(k=>k.indexOf('__substg1.0_')===0))throw new Error('Outlook iletisi değil');
const out=[];const from=get('','0C1A'),mail=get('','5D01')||get('','0C1F');if(from||mail)out.push('Kimden: '+from+(mail&&mail.indexOf('@')>0&&mail!==from?' <'+mail+'>':''));
[['0E04','Kime'],['0E03','Bilgi'],['0037','Konu']].forEach(k=>{const v=get('',k[0]);if(v)out.push(k[1]+': '+v)});
const dm=get('','007D').match(/(?:^|\n)Date:\s*([^\r\n]+)/i);if(dm)out.push('Tarih: '+dm[1]);
const att=[];Object.keys(o).forEach(k=>{const m=k.match(/^(__attach_version1\.0_#[0-9A-Fa-f]+\/)__substg1\.0_3707001[FE]$/);if(m)att.push(get(m[1],'3707'))});
Object.keys(o).forEach(k=>{const m=k.match(/^(__attach_version1\.0_#[0-9A-Fa-f]+\/)__substg1\.0_3704001[FE]$/);if(m&&!o[m[1]+'__substg1.0_3707001F']&&!o[m[1]+'__substg1.0_3707001E'])att.push(get(m[1],'3704'))});
if(att.length)out.push('Ekler: '+att.filter(Boolean).join(', '));
let body=get('','1000').replace(/\r\n/g,NL).trim();if(!body){const h=o['__substg1.0_10130102']||o['__substg1.0_1013001F']||o['__substg1.0_1013001E'];if(h)body=htmlText(o['__substg1.0_1013001F']?d16.decode(u8(h)):decodeText(u8(h).slice().buffer))}
if(out.length)out.push('');out.push(body||'[İleti metni okunamadı.]');return out.join(NL).trim()}
function fb2Text(t){t=t.replace(/<binary\b[\s\S]*?<\/binary>/g,'').replace(/<stylesheet\b[\s\S]*?<\/stylesheet>/g,'').replace(/<!--[\s\S]*?-->/g,'');const g=n=>{const m=t.match(new RegExp('<'+n+'\\b[^>]*>([\\s\\S]*?)</'+n+'>'));return m?ent(m[1].replace(/<[^>]+>/g,' ')).replace(/\s+/g,' ').trim():''};
const head=[g('book-title'),g('author')].filter(Boolean).join(' - ');const a=t.indexOf('<body');const b=(a>-1?t.slice(a):t).replace(/>\s+</g,'><').replace(/\s+/g,' ').replace(/<\/(p|title|subtitle|v|stanza|text-author|cite|section)>|<empty-line\s*\/>/g,NL);
return ((head?head+NL+NL:'')+ent(b.replace(/<[^>]+>/g,'')).split(NL).map(l=>l.trim()).filter(Boolean).join(NL)).trim()}
async function xpsText(buf){await lib('zip',U.zip);const z=await JSZip.loadAsync(buf);const names=Object.keys(z.files).filter(n=>/\.fpage$/i.test(n)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));const out=[];
for(let i=0;i<names.length;i++){const x=decodeText((await z.file(names[i]).async('uint8array')).slice().buffer);const tx=[];let ly=null;[...x.matchAll(/<Glyphs\b[^>]*>/g)].forEach(m=>{const u=m[0].match(/UnicodeString\s*=\s*"([^"]*)"/);if(!u)return;const y=(m[0].match(/OriginY\s*=\s*"([^"]*)"/)||[])[1];const v=ent(u[1].replace(/^\{\}/,''));if(tx.length&&y!==undefined&&y===ly)tx[tx.length-1]+=v;else tx.push(v);ly=y});const pg=tx.map(y=>y.replace(/\s+/g,' ').trim()).filter(Boolean);if(pg.length)out.push((names.length>1?'Sayfa '+(i+1)+':'+NL:'')+pg.join(NL))}
if(!out.length)throw new Error('XPS belgesinde metin bulunamadı');return out.join(NL+NL)}
async function pdfText(buf){await lib('pdf',U.pdf);pdfjsLib.GlobalWorkerOptions.workerSrc=U.pdfw;const pdf=await pdfjsLib.getDocument({data:buf}).promise;const o=[];const max=Math.min(pdf.numPages,200);for(let p=1;p<=max;p++){const pg=await pdf.getPage(p);const tc=await pg.getTextContent();o.push(tc.items.map(i=>i.str).join(' '))}return o.join(NL+NL).trim()}
async function iworkText(buf,ext){const ad={pages:'Pages',key:'Keynote',numbers:'Numbers'}[ext];const alt={pages:'PDF veya Word',key:'PDF veya PowerPoint',numbers:'Excel veya CSV'}[ext];
const tip=new Error(ad+' dosyası doğrudan okunamadı. '+ad+' uygulamasında Paylaş > Dışa Aktar ile '+alt+' olarak kaydedip o dosyayı yükleyin');
await lib('zip',U.zip);let z;try{z=await JSZip.loadAsync(buf)}catch(e){throw tip}
const pv=z.file('QuickLook/Preview.pdf');if(pv){try{const t=await pdfText(await pv.async('arraybuffer'));if(t.replace(/\s/g,'').length>0)return t}catch(e){}}
const ix=z.file('index.xml')||z.file('index.apxl');if(ix){const x=await ix.async('string');const tx=[];x.replace(/<sf:p\b[^>]*>([\s\S]*?)<\/sf:p>/g,(m,g)=>{const y=ent(g.replace(/<sf:(br|lnbr|crbr|pgbr)\s*\/>/g,' ').replace(/<sf:tab\s*\/>/g,' ').replace(/<[^>]+>/g,'')).replace(/\s+/g,' ').trim();if(y)tx.push(y);return ''});
x.replace(/<sf:ct\b[^>]*sfa:s="([^"]*)"/g,(m,g)=>{const y=ent(g).trim();if(y)tx.push(y);return ''});const seen={};const r=tx.filter(y=>{if(seen[y])return false;seen[y]=1;return true}).join(NL);if(r)return r}
throw tip}
async function imgBlob(f,ext){const mt={heic:'image/heic',heif:'image/heif',avif:'image/avif',tif:'image/tiff',tiff:'image/tiff'}[ext]||'';const url=URL.createObjectURL(new Blob([await f.arrayBuffer()],{type:mt}));
try{const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=()=>no(new Error('x'));im.src=url});const k=Math.min(1,3200/Math.max(im.naturalWidth,im.naturalHeight,1));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);return await new Promise(ok=>c.toBlob(ok,'image/png'))}finally{URL.revokeObjectURL(url)}}
async function ocrText(x){await lib('ocr',U.ocr);const r=await Tesseract.recognize(x,'tur+eng');return r.data.text.trim()||'[Görselde okunabilir metin bulunamadı.]'}
async function zipText(buf,rx,fn){await lib('zip',U.zip);const z=await JSZip.loadAsync(buf);const names=Object.keys(z.files).filter(n=>rx.test(n)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));const out=[];for(const n of names){out.push(await fn(await z.file(n).async('string'),n))}return out}
async function readRaw(f){
const n=f.name.toLowerCase();const ext=n.indexOf('.')>-1?n.split('.').pop():'';const buf=await f.arrayBuffer();const hd=new Uint8Array(buf.slice(0,8));
const isOle=hd[0]===0xd0&&hd[1]===0xcf&&hd[2]===0x11&&hd[3]===0xe0,isZip=hd[0]===0x50&&hd[1]===0x4b;const head=bstr(new Uint8Array(buf.slice(0,64))).replace(/^\xef\xbb\xbf/,'').trim();
if(ext=='pdf')return (await pdfText(buf))||'[PDF metin içermiyor; taranmış olabilir. Sayfayı görsel olarak yükleyip okutmayı deneyin.]';
if(['docx','docm','dotx','dotm'].includes(ext)&&!isOle){await lib('mam',U.mam);return (await mammoth.extractRawText({arrayBuffer:buf})).value}
if(['docx','docm','dotx','dotm'].includes(ext)){try{return await docText(buf)}catch(e){throw new Error('Belge açılamadı; parola korumalı ya da bozuk olabilir')}}
if(['doc','dot','wps'].includes(ext)){if(isZip){await lib('mam',U.mam);return (await mammoth.extractRawText({arrayBuffer:buf})).value}if(head.indexOf('{\\rtf')===0)return rtfText(decodeText(buf));if(/^<(!doctype|html|\?xml|meta|head|body)/i.test(head))return htmlText(decodeText(buf));try{return await docText(buf)}catch(e){return crudeNote(buf)}}
if(['pages','key'].includes(ext))return iworkText(buf,ext);
if(ext=='numbers'){try{return await sheetText(buf,'array')}catch(e){return iworkText(buf,ext)}}
if(ext=='dbf')return hd.length>7&&new Uint8Array(buf.slice(29,30))[0]===0?sheetText(buf,'array',28591,1):sheetText(buf,'array');
if(['xlsx','xlsm','xlsb','xltx','xltm','xls','xlt','xlw','ods','ots','fods','wk1','wks','wk3','wk4','123','wq1','wq2','wb1','wb2','wb3','qpw'].includes(ext))return sheetText(buf,'array');
if(['slk','sylk'].includes(ext))return sheetText(decodeText(buf),'string');
if(ext=='dif'&&/^TABLE/.test(head))return sheetText(buf,'array',0,1);
if(['pptx','pptm','ppsx','ppsm','potx','potm'].includes(ext)||(['ppt','pps','pot'].includes(ext)&&isZip)){const sl=await zipText(buf,/^ppt\/slides\/slide[0-9]+\.xml$/,x=>ent([...x.matchAll(/<a:t[^>]*>([^<]*)<\/a:t>/g)].map(m=>m[1]).join(' ')));return sl.map((s,i)=>'Slayt '+(i+1)+': '+s).join(NL)}
if(['ppt','pps','pot'].includes(ext)){try{return await pptText(buf)}catch(e){return crudeNote(buf)}}
if(['odt','ott','odp','otp','odg','otg','sxw','stw','sxi','sti','sxd','sxc','stc'].includes(ext)){const r=await zipText(buf,/^content\.xml$/,x=>odfText(x,ext=='sxc'||ext=='stc'));return r.join(NL).trim()}
if(['eml','mht','mhtml'].includes(ext))return mimeText(buf,ext!='eml');
if(ext=='mbox')return mboxText(buf);
if(ext=='msg'&&isOle)return msgText(buf);
if(ext=='epub'){const r=await zipText(buf,/\.(xhtml|html|htm)$/i,x=>htmlText(x));return r.join(NL+NL)}
if(['xps','oxps'].includes(ext))return xpsText(buf);
if(ext=='rtf')return rtfText(decodeText(buf));
if(['png','jpg','jpeg','jpe','jfif','webp','bmp','gif'].includes(ext))return ocrText(f);
if(['heic','heif','avif','tif','tiff'].includes(ext)){let b=null;try{b=await imgBlob(f,ext)}catch(e){}if(b)return ocrText(b);if(ext.indexOf('tif')===0){try{return await ocrText(f)}catch(e){}}throw new Error('Bu görsel türü ('+ext.toUpperCase()+') bu tarayıcıda açılamadı; görseli JPEG veya PNG olarak kaydedip yeniden deneyin')}
if(['wpd','wri','sdw','sdc','sdd','sda','lwp','pub'].includes(ext))return crudeNote(buf);
const t=decodeText(buf);
if(looksBinary(t))throw new Error('Desteklenmeyen dosya türü');
if(['fodt','fodp','fodg'].includes(ext))return odfFlat(t);
if(ext=='fb2')return fb2Text(t);
if(ext=='xml'&&t.indexOf('urn:schemas-microsoft-com:office:spreadsheet')>-1)return sheetText(t,'string');
if(ext=='xml'&&t.indexOf('<w:wordDocument')>-1)return wordXml(t);
if(ext=='xml')return xmlText(t);
if(['html','htm','xhtml','svg'].includes(ext))return htmlText(t);
return t}
async function readOne(f){let t=await readRaw(f);t=t==null?'':String(t);if(f.size>0&&!t.trim())return '[Bu dosyada okunabilir metin bulunamadı.]';if(t.length>400000)t=t.slice(0,400000)+NL+'[Metin çok uzun olduğu için yalnızca ilk 400.000 karakter alındı.]';return t}
async function loadFiles(files){const st=document.getElementById('fs'),box=document.getElementById('dt');const list=Array.from(files);const parts=[];for(let i=0;i<list.length;i++){const f=list[i];st.textContent='Okunuyor ('+(i+1)+'/'+list.length+'): '+f.name+' ...';try{const t=(await readOne(f)).trim();parts.push((list.length>1?'=== '+f.name+' ==='+NL:'')+t)}catch(e){parts.push('=== '+f.name+' ==='+NL+'[Okunamadı: '+((e&&e.message)||e)+']')}}box.value=parts.join(NL+NL);st.textContent=list.length+' dosya okundu, '+box.value.length.toLocaleString('tr-TR')+' karakter.'+(box.value.length>24000?' Analizde ilk 24.000 karakter kullanılır.':'')}
(function(){const s=document.createElement('script');s.src='auth.js';document.head.appendChild(s)})();
