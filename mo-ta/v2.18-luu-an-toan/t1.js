const {Server,open,sleep,clone}=require('./h.js');
const P='data/users/u1/';let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('  ĐẠT',m)}else{fail++;console.log('  LỖI',m)}};
const tx=(id,d,a,extra={})=>({id,k:'chi',a,c:'Ăn uống',s:'Ăn trưa',d,n:'',ts:1,...extra});
function seed(srv){srv.set(P+'cfg',{cfg:{bud:{'Ăn uống':3000000},cats:{chi:[{n:'Ăn uống',s:['Ăn trưa']}],thu:[{n:'Lương',s:[]}]},mig:1}});srv.set(P+'port',{assets:[{id:'a1',t:'tm',n:'Vikki',cost:34600000}]});srv.set(P+'debts',{list:[]});srv.set(P+'tx-2026-12',{list:[tx('r1','2026-12-07',50000),tx('r2','2026-12-08',60000)]});srv.set(P+'tx-2026-11',{list:[tx('n1','2026-11-25',239500)]});srv.writes.length=0}
const appS=d=>d.ev('JSON.stringify({tx:S.tx,assets:S.assets,cfg:S.cfg})');
(async()=>{
console.log('1. Máy trống mở app (tài khoản có dữ liệu)');
{const srv=Server();seed(srv);const before=clone([...srv.docs].filter(x=>!/sao-luu/.test(x[0])));const d=await open(srv,{});
 ok(srv.writes.length===0,'không ghi gì lên tài khoản');ok(JSON.stringify([...srv.docs].filter(x=>!/sao-luu/.test(x[0])))===JSON.stringify(before),'dữ liệu tài khoản giữ nguyên');
 const st=JSON.parse(appS(d));ok(st.tx['2026-12'].length===2&&st.assets[0].n==='Vikki','app hiện đúng dữ liệu tài khoản');ok(!st.tx['2026-10'],'không nạp dữ liệu mẫu');
 ok(/Bản 2\.18/.test(d.status()),'đầu trang có nhãn phiên bản: '+d.status());ok(d.w.document.getElementById('wait').hidden,'đã ẩn thông báo đang tải');
 ok(!d.errs.length,'không lỗi JS '+d.errs.join('|'));d.close()}
console.log('2. Máy trống, mạng chậm/không có mạng: không ghi đè, báo cần mạng');
{const srv=Server();seed(srv);srv.online=false;const d=await open(srv,{},{wait:11000});
 ok(!d.w.document.getElementById('wait').hidden,'hiện thông báo');ok(/Cần kết nối mạng/.test(d.w.document.getElementById('wait-t').textContent),'báo cần mạng');
 // ghi 1 khoản khi offline
 d.ev("addTx({id:'off1',k:'chi',a:12000,c:'Ăn uống',s:'Ăn trưa',d:'2026-12-09',n:'',ts:2})");await sleep(600);ok(srv.writes.length===0,'chưa ghi gì khi chưa có mạng');
 const ls=d.dump();d.close();
 console.log('   ...mở lại máy đó khi có mạng');srv.online=true;const d2=await open(srv,ls,{wait:1500});
 const L=srv.docs.get(P+'tx-2026-12').list.map(t=>t.id).sort().join(',');ok(L==='off1,r1,r2','khoản ghi lúc offline được gộp, khoản cũ còn nguyên: '+L);
 ok(srv.docs.get(P+'tx-2026-11').list.length===1&&srv.docs.get(P+'port').assets.length===1,'tháng khác/tài sản không bị đụng');d2.close()}
console.log('3. Máy cũ giữ bản tháng 12 cũ chưa đồng bộ (như lỗi 12/12)');
{const srv=Server();seed(srv);const d=await open(srv,{});await sleep(300);const ls=d.dump();d.close();
 // máy khác thêm r3, xóa r1
 const L=srv.docs.get(P+'tx-2026-12').list.filter(t=>t.id!=='r1');L.push(tx('r3','2026-12-10',70000));srv.set(P+'tx-2026-12',{list:L});srv.writes.length=0;
 // máy cũ: sửa offline thêm k1 (dirty) rồi mở lại
 srv.online=false;const d1=await open(srv,ls,{wait:300});d1.ev("addTx({id:'k1',k:'chi',a:5000,c:'Ăn uống',s:'Ăn trưa',d:'2026-12-11',n:'',ts:3})");await sleep(500);const ls2=d1.dump();d1.close();srv.online=true;
 const d2=await open(srv,ls2,{wait:1500});const ids=srv.docs.get(P+'tx-2026-12').list.map(t=>t.id).sort().join(',');
 ok(ids==='k1,r2,r3','gộp đúng: giữ r3 của máy kia, r1 đã xóa không quay lại, thêm k1: '+ids);
 ok(JSON.parse(appS(d2)).tx['2026-12'].map(t=>t.id).sort().join(',')===ids,'màn hình máy cũ khớp tài khoản');d2.close()}
console.log('4. Hai máy cùng mở, cùng sửa một tháng');
{const srv=Server();seed(srv);const A=await open(srv,{}),B=await open(srv,{});
 A.ev("addTx({id:'A1',k:'chi',a:1000,c:'Ăn uống',s:'Ăn trưa',d:'2026-12-12',n:'',ts:4})");B.ev("addTx({id:'B1',k:'chi',a:2000,c:'Ăn uống',s:'Ăn trưa',d:'2026-12-12',n:'',ts:5})");
 await sleep(7000);const ids=srv.docs.get(P+'tx-2026-12').list.map(t=>t.id).sort().join(',');ok(ids==='A1,B1,r1,r2','cả hai khoản đều còn: '+ids);
 const a=JSON.parse(appS(A)).tx['2026-12'].length,b=JSON.parse(appS(B)).tx['2026-12'].length;ok(a===4&&b===4,'hai máy đều thấy 4 khoản ('+a+','+b+')');
 // A xóa r1, B sửa r2 cùng lúc
 A.ev("mut(()=>{S.tx['2026-12']=S.tx['2026-12'].filter(t=>t.id!=='r1')},'tx-2026-12')");B.ev("mut(()=>{S.tx['2026-12'].find(t=>t.id==='r2').a=65000},'tx-2026-12')");
 await sleep(7000);const L=srv.docs.get(P+'tx-2026-12').list;ok(!L.find(t=>t.id==='r1')&&L.find(t=>t.id==='r2').a===65000&&L.length===3,'xóa ở máy A và sửa ở máy B đều giữ: '+L.map(t=>t.id+':'+t.a).join(','));
 // cfg: A đổi hạn mức, B thêm hạng mục
 A.ev("mut(()=>{S.cfg.bud['Đi lại']=500000},'cfg')");B.ev("mut(()=>{S.cfg.cats.chi[0].s.push('Cafe')},'cfg')");await sleep(7000);const c=srv.docs.get(P+'cfg').cfg;
 ok(c.bud['Đi lại']===500000&&c.bud['Ăn uống']===3000000&&c.cats.chi[0].s.includes('Cafe'),'cài đặt hai máy sửa cùng lúc đều giữ');
 ok(!A.errs.length&&!B.errs.length,'không lỗi JS '+A.errs.concat(B.errs).join('|'));A.close();B.close()}
console.log('5. Tài khoản hoàn toàn trống (lần đầu dùng)');
{const srv=Server();const d=await open(srv,{},{wait:1500});ok(srv.docs.has(P+'cfg')&&srv.docs.get(P+'tx-2026-11'),'nạp dữ liệu đầu vào tài khoản trống');d.close()}
console.log('6. Tài khoản đã có tháng 11 (đã xóa 2 khoản mẫu) – máy trống không đưa khoản mẫu trở lại');
{const srv=Server();const d0=await open(srv,{},{wait:1500});d0.close();const pre=srv.docs.get(P+'tx-2026-11').list;const keep=pre.slice(2);srv.set(P+'tx-2026-11',{list:keep});srv.writes.length=0;
 const d=await open(srv,{},{wait:1200});d.ev("addTx({id:'z1',k:'chi',a:1000,c:'Ăn uống',s:'Ăn trưa',d:'2026-11-20',n:'',ts:6})");await sleep(7000);const L=srv.docs.get(P+'tx-2026-11').list;
 ok(L.length===keep.length+1&&!L.find(t=>t.id===pre[0].id),'tháng 11: '+L.length+' khoản, 2 khoản đã xóa không quay lại');d.close()}
console.log('7. Máy có dữ liệu cũ, tài khoản trống (vd. bị xóa) → đẩy dữ liệu máy lên');
{const srv=Server();seed(srv);const d=await open(srv,{});await sleep(200);const ls=d.dump();d.close();const srv2=Server();const d2=await open(srv2,ls,{wait:1500});ok(srv2.docs.get(P+'tx-2026-12')&&srv2.docs.get(P+'tx-2026-12').list.length===2,'dữ liệu máy được đưa lên tài khoản');d2.close()}
console.log('8. Bản sao tự động và khôi phục');
{const srv=Server();seed(srv);const d=await open(srv,{},{wait:1500});const bk=[...srv.docs.keys()].filter(k=>k.startsWith(P+'sao-luu/ngay/'));ok(bk.length===1,'có bản sao trên tài khoản: '+bk[0]);
 const lb=JSON.parse(d.w.localStorage.getItem('tccn-bk')||'[]');ok(lb.length===1,'có bản sao trên máy');
 // làm hỏng: xóa hết tháng 12
 d.ev("mut(()=>{S.tx['2026-12']=[]},'tx-2026-12')");await sleep(1000);ok(srv.docs.get(P+'tx-2026-12').list.length===0,'(giả lập lỡ xóa hết tháng 12)');
 d.w.location.hash='sao-luu';await sleep(300);const btns=[...d.w.document.querySelectorAll('#abk-list button[data-rb]')];ok(btns.length>=2,'mục Sao lưu liệt kê '+btns.length+' bản sao');
 const b=btns.find(x=>x.dataset.rb[0]==='a');b.click();await sleep(100);d.w.document.querySelector(`#abk-list button[data-rb="${b.dataset.rb}"]`).click();await sleep(1200);
 ok(srv.docs.get(P+'tx-2026-12').list.length===2,'khôi phục bản sao tài khoản: tháng 12 có lại 2 khoản');ok(JSON.parse(d.w.localStorage.getItem('tccn-bk')).some(e=>e.g),'đã giữ bản "trước khi khôi phục"');
 ok(!d.errs.length,'không lỗi JS '+d.errs.join('|'));d.close()}
console.log('9. Bản v2.17.1 cũ còn mục chờ đồng bộ, nâng cấp lên 2.18 (chưa có base)');
{const srv=Server();seed(srv);const ls={'tccn-v1':JSON.stringify({cfg:{bud:{},cats:{chi:[{n:'Ăn uống',s:['Ăn trưa']}],thu:[{n:'Lương',s:[]}]},mig:1},assets:[],debts:[],tx:{'2026-12':[tx('r1','2026-12-07',50000),tx('old','2026-12-01',1)]}}),'tccn-dirty':JSON.stringify(['tx-2026-12','cfg','port'])};
 const d=await open(srv,ls,{wait:1500});const L=srv.docs.get(P+'tx-2026-12').list.map(t=>t.id).sort().join(',');ok(L==='old,r1,r2','không mất r2 trên tài khoản, thêm khoản chờ của máy: '+L);
 ok(srv.docs.get(P+'port').assets.length===1,'tài sản trên tài khoản không bị mảng rỗng của máy cũ xóa');ok(srv.docs.get(P+'cfg').cfg.bud['Ăn uống']===3000000,'hạn mức tài khoản giữ nguyên');d.close()}
console.log('10. Bản cài trên máy (không có tài khoản Claude)');
{const srv=Server();const d=await open(srv,{},{local:true});ok(!d.errs.length&&/Bản 2\.18/.test(d.status()),'chạy được, có nhãn phiên bản: '+d.status());d.close()}
console.log('11. Mở từng mục của app không lỗi');
{const srv=Server();seed(srv);const d=await open(srv,{},{wait:1200});for(const h of['tong-quan','thu-chi','bao-cao','khuyen-nghi','dau-tu','no','sao-luu','bang-tinh','bang-tinh/3']){d.w.location.hash=h;await sleep(150)}ok(!d.errs.length,'9 mục mở được, không lỗi JS '+d.errs.join('|'));d.close()}
console.log('12. Máy trống, nhận bản lưu tạm (cũ) trước rồi mới nhận bản thật; ghi trong lúc đó');
{const srv=Server();seed(srv);const d=await open(srv,{},{wait:5,cache:{'tx-2026-12':{list:[tx('r1','2026-12-07',50000)]}},lat:600});await sleep(200);
 d.ev("addTx({id:'c1',k:'chi',a:3000,c:'Ăn uống',s:'Ăn trưa',d:'2026-12-13',n:'',ts:9})");await sleep(2000);const ids=srv.docs.get(P+'tx-2026-12').list.map(t=>t.id).sort().join(',');ok(ids==='c1,r1,r2','bản lưu tạm cũ không làm mất r2: '+ids);d.close()}
console.log('13. Đọc lại máy chủ báo "không có" tạm thời: không ghi đè');
{const srv=Server();seed(srv);const d=await open(srv,{},{wait:1200});const og=srv.docs.get.bind(srv.docs);let n=0;srv.docs.get=k=>{if(k===P+'tx-2026-12'&&n++<1)return undefined;return og(k)};
 d.ev("addTx({id:'e1',k:'chi',a:3000,c:'Ăn uống',s:'Ăn trưa',d:'2026-12-13',n:'',ts:9})");await sleep(1500);srv.docs.get=og;const ids=srv.docs.get(P+'tx-2026-12').list.map(t=>t.id).sort().join(',');ok(ids==='e1,r1,r2','vẫn đủ khoản: '+ids);d.close()}
console.log('14. Hoàn tác sau khi xóa');
{const srv=Server();seed(srv);const d=await open(srv,{},{wait:1200});d.ev("mut(()=>{S.tx['2026-12']=S.tx['2026-12'].filter(t=>t.id!=='r1')},'tx-2026-12');toast('x',1)");await sleep(1000);ok(srv.docs.get(P+'tx-2026-12').list.length===1,'đã xóa');
 d.w.document.getElementById('t-u').click();await sleep(1200);ok(srv.docs.get(P+'tx-2026-12').list.length===2,'hoàn tác đưa khoản trở lại tài khoản');d.close()}
console.log(`\nKết quả: ${pass} đạt, ${fail} lỗi`);process.exit(fail?1:0)})();
