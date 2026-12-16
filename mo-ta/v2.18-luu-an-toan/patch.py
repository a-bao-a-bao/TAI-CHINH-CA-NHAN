import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a)
    assert n==cnt,(n,a[:80])
    s=s.replace(a,b)

# 1. header label
rep('<div class="st" id="status">Đang mở…</div>','<div class="st" id="status">Bản 2.18 · Đang mở…</div>')

# 2. wait banner (before sample banner)
rep('<div class="banner" id="sample" hidden>','<div class="banner" id="wait" hidden><span id="wait-t"></span></div>\n<div class="banner" id="sample" hidden>')

# 3. auto-backup card in Sao lưu
rep(''' <div class="card" style="max-width:760px;margin-top:16px" id="impc">''',''' <div class="card" style="max-width:760px;margin-top:16px" id="abkc"><h2 style="margin-bottom:6px">Bản sao tự động</h2>
 <p style="margin-top:0">Mỗi ngày app tự giữ một bản sao dữ liệu: 7 ngày gần nhất trên máy này và 30 ngày gần nhất trên tài khoản Claude của bạn. Nếu dữ liệu bị sai hoặc mất, chọn một bản rồi bấm <b>Khôi phục</b> hai lần. Trước khi khôi phục, app giữ lại bản đang có để bạn quay lại được.</p>
 <div id="abk-list" class="abk"></div><p class="st" id="abk-msg" style="margin:8px 0 0"></p></div>
 <div class="card" style="max-width:760px;margin-top:16px" id="impc">''')
rep('/* v2.17: Bảng tính */\n','/* v2.18: bản sao tự động */\n.abk{display:grid;gap:6px}.abk-r{display:flex;gap:10px;align-items:center;justify-content:space-between;background:var(--soft);border-radius:12px;padding:10px 12px}.abk-r small{display:block;color:var(--mut)}\n/* v2.17: Bảng tính */\n')

# 4. sync core
old_core_start="function setStatus(s){$('status').textContent=s}"
i=s.index(old_core_start)
j=s.index("/* ---------- sự kiện ---------- */")
core=r'''const VER='2.18';function setStatus(s){$('status').textContent='Bản '+VER+' · '+s}
/* v2.18: CHỐNG MẤT DỮ LIỆU
 - Không ghi gì lên tài khoản trước khi nhận được bản xác nhận đầu tiên của máy chủ.
 - Máy chưa có dữ liệu không nạp dữ liệu mẫu, chỉ chờ dữ liệu tài khoản.
 - Mỗi lần ghi: đọc lại bản trên máy chủ, gộp 3 chiều theo từng khoản (base = bản máy chủ đã xác nhận lần cuối trên máy này).
   Chỉ xóa một khoản khi máy này đã thấy khoản đó trên máy chủ rồi tự xóa; máy cũ/máy trống không xóa được gì của máy khác.
 - Bản trên máy chủ không đọc được hoặc chưa có: không xóa gì. Khoản thuộc dữ liệu mẫu không bao giờ được thêm lại vào tài khoản đã có dữ liệu.
 - Bản sao tự động mỗi ngày: trên máy (7 ngày) và trên tài khoản (30 ngày). */
let infl=null,loaded=false,fresh=false,waitAcct=false,slow=false,R={},bkCol=null,lkCol=null,HOLD='t'+Math.random().toString(36).slice(2)+Date.now().toString(36),base=(()=>{try{const v=JSON.parse(localStorage.getItem('tccn-base')||'null');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch(e){return{}}})();
function setUnc(){try{localStorage.removeItem('tccn-unconf')}catch(e){}}
function saveBase(){try{localStorage.setItem('tccn-base',JSON.stringify(base))}catch(e){}}
function saveDirty(){try{localStorage.setItem('tccn-dirty',JSON.stringify([...new Set([...dirty,...(infl?[infl]:[])])]))}catch(e){}}
function mark(id){if(!LOCAL){dirty.add(id);saveDirty()}lsSave();clearTimeout(tmr);tmr=setTimeout(flush,400)}
function docBody(id){return id==='cfg'?{cfg:S.cfg}:id==='port'?{assets:S.assets}:id==='debts'?{list:S.debts}:{list:S.tx[id.slice(3)]||[]}}
const cp=x=>x===undefined?x:JSON.parse(JSON.stringify(x)),isO=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const stab=v=>JSON.stringify(v,(k,x)=>isO(x)?Object.keys(x).sort().reduce((o,kk)=>(o[kk]=x[kk],o),{}):x);
const eqv=(a,b)=>a===b||(a!==undefined&&b!==undefined&&stab(a)===stab(b));
const isMain=id=>id==='cfg'||id==='port'||id==='debts'||/^tx-\d{4}-\d\d$/.test(id);
const hasData=o=>!!(o&&(o.assets.length||o.debts.length||Object.keys(o.tx).some(m=>(o.tx[m]||[]).length)));
let PREIDS=null;function preIds(){if(!PREIDS){PREIDS=new Set();const pt=(window.PRE&&window.PRE.tx)||{};for(const m in pt)for(const t of pt[m])if(t&&t.id!=null)PREIDS.add(t.id)}return PREIDS}
function m3(b,l,r,nb,dp){if(eqv(l,r))return l;if(eqv(l,b))return r;if(eqv(r,b))return l;
 if(dp>0&&isO(l)&&isO(r)){const o={},bb=isO(b)?b:undefined;for(const k of new Set([...Object.keys(r),...Object.keys(l)])){const v=m3(bb?bb[k]:undefined,l[k],r[k],nb||!bb,dp-1);if(v!==undefined)o[k]=v}return o}
 return nb?r:l}
function mL(B,L,R0,nb,pre){const key=t=>t&&t.id!=null?'i'+t.id:'j'+stab(t),mb=new Map(),ml=new Map(),mr=new Map();for(const t of B||[])mb.set(key(t),t);for(const t of L||[])ml.set(key(t),t);for(const t of R0||[])mr.set(key(t),t);
 const out=[],seen=new Set(),one=k=>{if(seen.has(k))return;seen.add(k);const b=mb.get(k),l=ml.get(k),r=mr.get(k);let v=m3(b,l,r,nb,0);if(v!==undefined&&r===undefined&&b===undefined&&pre&&l&&pre.has(l.id))v=undefined;if(v!==undefined)out.push(v)};
 for(const k of mr.keys())one(k);for(const k of ml.keys())one(k);return out}
function mDoc(id,B,L,R0){L=L||{};if(!isO(R0))return L;const nb=!isO(B);
 if(id==='cfg'){const c=m3(nb?undefined:B.cfg,L.cfg,R0.cfg,nb,3);return{cfg:isO(c)?c:(L.cfg||{bud:{}})}}
 const k=id==='port'?'assets':'list';return{[k]:mL(nb?undefined:B[k],L[k],R0[k],nb,id.startsWith('tx-')?preIds():null)}}
function setPart(id,v){v=v||{};if(id==='cfg'){if(isO(v.cfg))S.cfg=v.cfg}else if(id==='port')S.assets=Array.isArray(v.assets)?v.assets:[];else if(id==='debts')S.debts=Array.isArray(v.list)?v.list:[];else S.tx[id.slice(3)]=Array.isArray(v.list)?v.list:[]}
function hasPart(id){return id==='cfg'?true:id==='port'?S.assets.length>0:id==='debts'?S.debts.length>0:(S.tx[id.slice(3)]||[]).length>0}
function reRender(){const s=JSON.stringify(S)+sample;if(s!==snapStr){snapStr=s;lsSave();const a=document.activeElement;if(!(a&&a.matches('input,textarea,select')))renderAll()}}
/* khóa ngắn theo từng mục để hai máy không ghi chồng lên nhau cùng lúc */
async function lockDoc(id){if(!lkCol)return;const ref=lkCol.doc(id);if(typeof ref.acquire!=='function')return;for(let i=0;i<8;i++){let r;try{r=await ref.acquire({holder:HOLD,ttlMs:5000})}catch(e){if(e&&/capability_removed|capability_disabled|invalid_argument|transform_error|not_granted/.test(e.code||''))return;throw e}
 if(r&&r.acquired)return;const w=Math.min(5000,Math.max(200,(Date.parse(r&&r.expiresAt)||0)-Date.now()+150));await new Promise(z=>setTimeout(z,w))}throw{code:'busy'}}
async function pushDoc(id){await lockDoc(id);const L0=cp(docBody(id));let rv;const g=await col.doc(id).get();
 if(g.metadata&&g.metadata.fromCache){if(!(id in R))throw{code:'nocheck'};rv=cp(R[id])}else rv=g.exists?cp(g.data()):null;if(!rv&&isO(R[id]))rv=cp(R[id]);
 const M=mDoc(id,base[id],L0,rv);if(!(rv&&eqv(M,rv)))await col.doc(id).set(cp(M));
 R[id]=cp(M);base[id]=cp(M);saveBase();const cur=cp(docBody(id));
 if(eqv(cur,L0))setPart(id,cp(M));else{setPart(id,cp(mDoc(id,L0,cur,M)));dirty.add(id)}S=clean(S)}
async function flush(){if(!col||busy||!loaded)return;if(!online){setStatus(offStatus());return}busy=true;setStatus('Đang lưu…');let err=null;
 while(dirty.size){const id=[...dirty][0];dirty.delete(id);infl=id;try{await pushDoc(id)}catch(e){err=e;dirty.add(id);infl=null;break}infl=null}saveDirty();
 busy=false;reRender();if(err&&!online){setStatus(offStatus());return}if(err){setStatus(err.code==='quota_exceeded'?'Hết dung lượng lưu trên máy chủ':'Chưa lưu được lên máy chủ, sẽ thử lại');tmr=setTimeout(flush,5000)}else{setStatus('Đã lưu vào tài khoản của bạn');autoBk()}}
function clearSample(){if(!sample)return;sample=false;S={cfg:{bud:{}},assets:[],debts:[],tx:{}};try{localStorage.removeItem(LS+'-s')}catch(e){}}
let undo=null;
function mut(fn,...ids){if(sample){clearSample();toast('Đã bỏ dữ liệu mẫu, bắt đầu sổ của bạn')}const before=JSON.stringify(S);fn();undo={s:before,ids:allIds()};for(const id of ids)if(id)mark(id);renderAll()}
function allIds(){return['cfg','port','debts',...Object.keys(S.tx).map(m=>'tx-'+m)]}
function addTx(t){const m=t.d.slice(0,7);(S.tx[m]=S.tx[m]||[]).push(t);mark('tx-'+m)}
function toast(msg,u){const el=$('toast');el.innerHTML=`<div class="toast"><span>${esc(msg)}</span>${u?'<button id="t-u">Hoàn tác</button>':''}</div>`;if(u)$('t-u').onclick=()=>{if(!undo)return;const ms=new Set([...Object.keys(S.tx)]);S=clean(JSON.parse(undo.s));for(const m of Object.keys(S.tx))ms.add(m);for(const id of['cfg','port','debts',...[...ms].map(m=>'tx-'+m)])mark(id);undo=null;renderAll();if($('dlg').querySelector('[data-ex]'))rEd();el.innerHTML=''};clearTimeout(toast.t);toast.t=setTimeout(()=>el.innerHTML='',u?7000:3000)}
function apply(snap){const conf=!(snap.metadata&&snap.metadata.fromCache);if(conf)clearTimeout(lt);let n=0;
 for(const d of snap.docs){if(!isMain(d.id))continue;n++;const v=d.data()||{};
  const dt=dirty.has(d.id)||infl===d.id;if(conf){R[d.id]=cp(v);if(!dt){base[d.id]=cp(v);setPart(d.id,cp(v))}}
  else if(!dt&&!(d.id in base)&&(fresh||!hasPart(d.id)))setPart(d.id,cp(v))}
 S=clean(S);
 if(conf){saveBase();if(!loaded){loaded=true;fresh=false;waitAcct=false;slow=false;setUnc();
   if(!n){if(hasData(S)){for(const id of allIds())dirty.add(id);saveDirty()}else loadSample()}
   migMark();wUI()}
  if(!busy&&!dirty.size)setStatus('Đã đồng bộ, lưu riêng cho tài khoản của bạn')}
 reRender();if(conf){if(dirty.size)flush();else autoBk()}}
function loadSample(nm){sample=false;if(window.PRE){S=clean(JSON.parse(JSON.stringify(window.PRE)));if(!nm)for(const id of allIds())mark(id);const ms=Object.keys(S.tx).sort();if(ms.length)mon=ms[ms.length-1];if(!nm)lsSave()}renderAll()}
function wUI(){const w=$('wait');if(!w)return;w.hidden=!waitAcct;if(waitAcct)$('wait-t').innerHTML=(slow||!online)?'<b>Cần kết nối mạng để tải dữ liệu tài khoản.</b> Máy này chưa có dữ liệu. Khoản bạn ghi bây giờ vẫn được giữ và sẽ tự gộp vào khi có mạng.':'<b>Đang tải dữ liệu từ tài khoản Claude…</b> Máy này chưa có dữ liệu. Khoản bạn ghi bây giờ vẫn được giữ và sẽ gộp vào dữ liệu tài khoản.'}
/* ---------- bản sao tự động (v2.18) ---------- */
const BKL='tccn-bk';
function lbkGet(){try{const a=JSON.parse(localStorage.getItem(BKL)||'[]');return Array.isArray(a)?a.filter(e=>e&&isO(e.s)&&e.t):[]}catch(e){return[]}}
function localBk(tag){if(!hasData(S))return;const d=today();let a=lbkGet();if(!tag&&a.some(e=>!e.g&&e.d===d))return;a.unshift({t:Date.now(),d,g:tag||'',s:cp(S)});
 a=[...a.filter(e=>!e.g).slice(0,7),...a.filter(e=>e.g).slice(0,3)].sort((x,y)=>y.t-x.t);
 while(a.length){try{localStorage.setItem(BKL,JSON.stringify(a));return}catch(e){a.pop()}}try{localStorage.removeItem(BKL)}catch(e){}}
let abkBusy=false;
async function acctBk(){if(!bkCol||!online||!loaded||dirty.size||abkBusy||!hasData(S))return;const d=today();try{if(localStorage.getItem('tccn-bkd')===d)return}catch(e){}
 abkBusy=true;try{const g=await bkCol.doc(d).get();if(!g.exists){const docs={};for(const id of allIds())docs[id]=docBody(id);const body=cp({t:Date.now(),v:VER,docs});if(JSON.stringify(body).length<240000)await bkCol.doc(d).set(body)}
  try{localStorage.setItem('tccn-bkd',d)}catch(e){}
  const q=await bkCol.get();const ids=q.docs.map(x=>x.id).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x)).sort().reverse();for(const id of ids.slice(30))await bkCol.doc(id).delete();abkA=null}catch(e){}abkBusy=false}
function autoBk(){localBk();acctBk()}
let abkA=null,abkLd=false,abkArm='',abkTm=0;
const fmtT=t=>{const d=new Date(t);return pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear()+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
const nTx=o=>Object.keys(o.tx||{}).reduce((n,m)=>n+((o.tx[m]||[]).length),0);
function fromDocs(D){const o={cfg:(D.cfg&&D.cfg.cfg)||{bud:{}},assets:(D.port&&D.port.assets)||[],debts:(D.debts&&D.debts.list)||[],tx:{}};for(const k in D)if(/^tx-\d{4}-\d\d$/.test(k))o.tx[k.slice(3)]=(D[k]&&D[k].list)||[];return o}
function abkRows(){const rows=lbkGet().map((e,i)=>({k:'l'+i,t:e.t,src:'Trên máy này'+(e.g?' · '+e.g:''),n:nTx(e.s)}));if(abkA)for(const e of abkA)rows.push({k:'a'+e.id,t:e.t,src:'Trên tài khoản',n:e.n});return rows.sort((a,b)=>b.t-a.t)}
async function rBkList(){const box=$('abk-list');if(!box)return;const rows=abkRows();
 box.innerHTML=rows.length?rows.map(r=>`<div class="abk-r"><div><b>${esc(fmtT(r.t))}</b><small>${esc(r.src)} · ${r.n} khoản ghi</small></div><button class="btn sm" data-rb="${esc(r.k)}">${abkArm===r.k?'Bấm lần nữa để khôi phục':'Khôi phục'}</button></div>`).join(''):'<p class="st" style="margin:0">Chưa có bản sao tự động nào. App tạo bản đầu tiên sau khi đồng bộ xong.</p>';
 $('abk-msg').textContent=!bkCol?(LOCAL?'Bản này chỉ giữ bản sao trên máy này.':''):!online?'Cần kết nối mạng để xem bản sao trên tài khoản.':abkLd?'Đang tải bản sao trên tài khoản…':'';
 if(bkCol&&online&&!abkA&&!abkLd){abkLd=true;try{const q=await bkCol.get();abkA=q.docs.filter(x=>/^\d{4}-\d\d-\d\d$/.test(x.id)).map(x=>{const v=x.data()||{},o=fromDocs(v.docs||{});return{id:x.id,t:+v.t||Date.parse(x.id),n:nTx(o),o}})}catch(e){abkA=null;abkLd=false;$('abk-msg').textContent='Chưa tải được bản sao trên tài khoản.';return}abkLd=false;rBkList()}}
function restoreTo(v,lab){localBk('trước khi khôi phục');const old=new Set(allIds());mut(()=>{S=clean(cp(v))});for(const id of[...old,...allIds()])mark(id);toast('Đã khôi phục bản sao '+lab,1)}
'''
s=s[:i]+core+s[j:]

# 5. events: auto-backup list clicks + before restore from paste
rep("let bkArm=0;$('bk-load').onclick=","$('abk-list').addEventListener('click',e=>{const b=e.target.closest('button[data-rb]');if(!b)return;const k=b.dataset.rb;if(abkArm!==k){abkArm=k;clearTimeout(abkTm);abkTm=setTimeout(()=>{abkArm='';rBkList()},5000);rBkList();return}abkArm='';clearTimeout(abkTm);\n let v=null,lab='';if(k[0]==='l'){const e2=lbkGet()[+k.slice(1)];if(e2){v=e2.s;lab=fmtT(e2.t)}}else if(abkA){const e2=abkA.find(x=>'a'+x.id===k);if(e2){v=e2.o;lab=fmtT(e2.t)}}\n if(!v){$('abk-msg').textContent='Không tìm thấy bản sao này, hãy mở lại mục Sao lưu.';return}restoreTo(v,lab);rBkList()});\nlet bkArm=0;$('bk-load').onclick=")
rep("bkArm=0;const old=new Set(allIds());mut(()=>{S=clean(v)});","bkArm=0;localBk('trước khi khôi phục');const old=new Set(allIds());mut(()=>{S=clean(v)});")

# 6. route: render backup list when opening Sao lưu
rep("for(const s of document.querySelectorAll('section'))s.hidden=s.id!=='v-'+view;","for(const s of document.querySelectorAll('section'))s.hidden=s.id!=='v-'+view;if(view==='sao-luu'){abkA=null;rBkList()}")

# 7. renderAll banners
rep("function renderAll(){$('sample').hidden=!!(S.assets.length||S.debts.length||Object.keys(S.tx).some(m=>(S.tx[m]||[]).length));","function renderAll(){$('sample').hidden=waitAcct||!!(S.assets.length||S.debts.length||Object.keys(S.tx).some(m=>(S.tx[m]||[]).length));wUI();")
rep("function netUI(){","function netUI(){wUI();")

# 8. lsSave: on quota, drop local backups first
rep("function lsSave(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}","function lsSave(){const j=JSON.stringify(S);try{localStorage.setItem(LS,j)}catch(e){try{localStorage.removeItem('tccn-bk');localStorage.setItem(LS,j)}catch(x){}}}")

# 9. startup
rep("route();if(!lsLoad()){setUnc(!LOCAL);loadSample(unconf)}else{try{if(!LOCAL&&localStorage.getItem('tccn-unconf'))unconf=true}catch(e){}migMark()}rBudF();renderAll();setStatus('Đang lưu trên trình duyệt này');netUI();if(LOCAL)movedChk();",
 "route();setUnc();if(!lsLoad()){if(LOCAL)loadSample();else{fresh=true;waitAcct=true}}else migMark();rBudF();renderAll();setStatus(LOCAL?'Đang lưu trên trình duyệt này':fresh?'Đang tải dữ liệu từ tài khoản…':'Đang mở dữ liệu trên máy này, chờ đồng bộ…');netUI();if(LOCAL){movedChk();localBk()}")
rep("if(OFF||!window.claude||!window.claude.use){setUnc(false);setStatus(","const noAcct=()=>{if(fresh&&!hasData(S))loadSample(true);fresh=false;waitAcct=false;renderAll()};if(OFF||!window.claude||!window.claude.use){noAcct();setStatus(")
rep("if(!db||!id){setUnc(false);setStatus(","if(!db||!id){noAcct();setStatus(")
rep("col=db.collection('data/users/'+id);setStatus('Đang tải…');lt=setTimeout(()=>setStatus('Chưa kết nối được máy chủ, đang ghi tạm trên máy này'),10000);",
 "col=db.collection('data/users/'+id);try{bkCol=db.doc('data/users/'+id+'/sao-luu').collection('ngay');lkCol=db.doc('data/users/'+id+'/khoa').collection('k')}catch(e){bkCol=null;lkCol=null}setStatus(fresh?'Đang tải dữ liệu từ tài khoản…':'Đang tải…');lt=setTimeout(()=>{slow=true;wUI();setStatus(fresh?'Chưa tải được dữ liệu tài khoản (cần mạng)':'Chưa kết nối được máy chủ, đang ghi tạm trên máy này')},10000);")
rep("}catch(e){setStatus('Dữ liệu lưu trên máy này')}})();","}catch(e){if(!col)noAcct();setStatus('Dữ liệu lưu trên máy này')}})();")
assert 'unconf' not in s.replace('tccn-unconf',''), 'unconf left'
open(dst,'w',encoding='utf-8').write(s)
print('ok',len(s))
