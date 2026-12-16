const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
let HTML=fs.readFileSync(process.argv[2]||'index.html','utf8');
const HK="setInterval(()=>{if(view==='tong-quan')rTong()},60000);";if(!HTML.includes(HK))throw 'no hook';HTML=HTML.replace(HK,HK+"window.__ev=c=>eval(c);");
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const clone=x=>x===undefined?x:JSON.parse(JSON.stringify(x));
function Server(){const docs=new Map();const L=[];let writes=[];
 const coll=p=>[...docs.keys()].filter(k=>k.slice(0,k.lastIndexOf('/'))===p).sort();
 const notify=()=>{for(const l of L)if(l.live)setTimeout(()=>l.fire(),5)};
 return {docs,writes,L,online:true,
  set(path,data){docs.set(path,clone(data));if(!/sao-luu/.test(path))writes.push(path);notify()},
  del(path){docs.delete(path);notify()},
  snap(p,fromCache,cache){const ids=cache?Object.keys(cache):coll(p).map(k=>k.slice(p.length+1));return{metadata:{fromCache,hasPendingWrites:false},docs:ids.map(id=>{const v=cache?cache[id]:docs.get(p+'/'+id);return{id,exists:true,data:()=>Object.freeze(clone(v)),metadata:{fromCache}}}),size:ids.length,empty:!ids.length}}}
}
function mkDb(srv,opt={}){const hang=()=>new Promise(()=>{});
 const mkDoc=path=>({id:path.split('/').pop(),path,
  async get(){if(opt.st.dead)return hang();if(!srv.online)throw{code:'unavailable'};await sleep(10);if(opt.st.dead)return hang();const v=srv.docs.get(path);return{id:this.id,exists:v!==undefined,data:()=>clone(v),metadata:{fromCache:false}}},
  async set(d){if(opt.st.dead)return hang();if(!srv.online)throw{code:'unavailable'};await sleep(opt.wlat||10);if(opt.st.dead)return hang();srv.set(path,d)},
  async delete(){srv.del(path)},
  async acquire(o){if(opt.st.dead)return hang();if(!srv.online)throw{code:'unavailable'};await sleep(5);srv.lease=srv.lease||{};const l=srv.lease[path],now=Date.now();if(l&&l.exp>now&&l.h!==o.holder)return{acquired:false,expiresAt:new Date(l.exp).toISOString()};const ttl=Math.min(600000,Math.max(1000,o.ttlMs||30000));srv.lease[path]={h:o.holder,exp:now+ttl};return{acquired:true,version:1,expiresAt:new Date(now+ttl).toISOString(),holder:o.holder}},
  collection(n){return mkCol(path+'/'+n)}});
 const mkCol=p=>({path:p,doc:id=>mkDoc(p+'/'+id),
  async get(){if(opt.st.dead)return hang();if(!srv.online)throw{code:'unavailable'};return srv.snap(p,false)},
  onSnapshot(next,err){const l={live:true,dev:opt.dev,fire:()=>{if(srv.online&&!opt.never)next(srv.snap(p,false))}};srv.L.push(l);
   if(opt.cache)setTimeout(()=>next(srv.snap(p,true,opt.cache)),5);setTimeout(()=>l.fire(),opt.lat||30);return()=>{l.live=false}}});
 return{doc:mkDoc,collection:mkCol}}
async function open(srv,ls,opt={}){opt=Object.assign({},opt,{dev:Symbol(),st:{dead:false}});const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>{if(!/getContext|Not implemented/.test(e.message))errs.push(e.message)});vc.on('error',e=>errs.push(String(e)));
 const dom=new JSDOM(HTML,{url:'https://claude.ai/artifact/x',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
  for(const k in (ls||{}))w.localStorage.setItem(k,ls[k]);w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}unobserve(){}disconnect(){}};w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){}});
  Object.defineProperty(w.navigator,'onLine',{get:()=>srv.online});
  if(!opt.local)w.claude={use:async n=>{await sleep(5);if(n==='db')return opt.nodb?null:mkDb(srv,opt);if(n==='user')return{id:async()=>'u1'};return null}};
 }});
 const w=dom.window;await sleep(opt.wait||800);const ev=c=>w.__ev(c);
 return{w,ev,errs,dump(){const o={};for(let i=0;i<w.localStorage.length;i++){const k=w.localStorage.key(i);o[k]=w.localStorage.getItem(k)}return o},status:()=>w.document.getElementById('status').textContent,close(){opt.st.dead=true;for(const l of srv.L)if(l.dev===opt.dev)l.live=false;w.close()}}}
module.exports={Server,open,sleep,clone};
