(function(){
const VER='v4';
const $=id=>document.getElementById(id);
const em=e=>{try{if(!e)return'bilinmeyen hata';if(typeof e==='string')return e;const m=e.message||(e.error&&(e.error.message||e.error))||e.msg||e.code;if(m)return typeof m==='string'?m:JSON.stringify(m).slice(0,200);return JSON.stringify(e).slice(0,200)}catch(x){return'bilinmeyen hata'}};
const signed=()=>{try{return !!puter.auth.isSignedIn()}catch(e){return false}};
const bar=document.createElement('div');
bar.style.cssText='font-size:13px;padding:8px 20px;color:var(--mu);display:flex;gap:10px;align-items:center;flex-wrap:wrap';
const btn=document.createElement('button');
btn.style.cssText='font-size:13px;padding:6px 12px';
const msg=document.createElement('span');
const ver=document.createElement('span');
ver.textContent=VER;
bar.appendChild(btn);bar.appendChild(ver);bar.appendChild(msg);
const hd=document.querySelector('header');
if(hd)hd.after(bar);
function upd(){const s=signed();btn.textContent=s?'Puter: giriş yapıldı':'Puter ile giriş yap';btn.className=s?'':'pr'}
async function login(){try{await puter.auth.signIn();msg.textContent=''}catch(e){msg.textContent='Giriş tamamlanamadı: '+em(e)}upd()}
btn.onclick=()=>{if(signed()){msg.textContent='Zaten giriş yaptınız.';return}login()};
async function ensure(){if(signed())return;await puter.auth.signIn();upd()}
let DM=null;
async function defModel(){
if(DM)return DM;
let id='gpt-5.4-nano';
try{
const l=await puter.ai.listModels();
const a=Array.isArray(l)?l:[];
const f=a.find(x=>x&&x.id==='gpt-5.4-nano')||a.find(x=>x&&typeof x.id==='string'&&/nano|mini|flash|haiku/i.test(x.id));
if(f)id=f.puterId||f.id;
}catch(e){}
DM=id;return DM}
function install(){
window.aiS=async function(m,cb,model){
try{await ensure();const md=model||await defModel();const r=await puter.ai.chat(m,{stream:true,model:md});
if(r&&r[Symbol.asyncIterator]){let a='';for await(const p of r){a+=(p&&p.text)||'';cb(a)}if(!a)throw new Error('boş yanıt');return a}
return pick(r)}catch(e){msg.textContent='Son hata: '+em(e);upd();throw e}};
window.ai=function(m){return window.aiS(m,function(){})};
window.one=async function(o,q,m){
$(o).textContent='...';
try{$(o).textContent=await window.aiS(q,function(){},m||undefined)}
catch(e){$(o).textContent='Yanıt alınamadı: '+em(e)}};
window.gen=async function(o,sys,u){
$(o).textContent='Nida düşünüyor...';
try{$(o).textContent=await window.ai([{role:'system',content:SYS+' '+sys},{role:'user',content:u}])}
catch(e){$(o).textContent='Yanıt alınamadı: '+em(e)+(signed()?'':' Üstteki "Puter ile giriş yap" düğmesine basın.');msg.textContent='Son hata: '+em(e)}
upd()};
upd();
window.addEventListener('focus',upd);
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
}
if(typeof gen==='function'&&typeof pick==='function')install();else window.addEventListener('load',install);
})();
