const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const br=await chromium.launch();let ok=0,bad=0;const chk=(c,m)=>{console.log((c?'ĐẠT ':'LỖI ')+m);c?ok++:bad++};
 // 1. bản cài (LOCAL): xuất file
 let ctx=await br.newContext({acceptDownloads:true});let p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file:///home/user/t/app.html#sao-luu');await p.waitForTimeout(1200);await p.click('#moved-x');
 const n0=await p.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('tccn-v1')).tx).flat().length);
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#bk-exp')]);await dl.saveAs('/tmp/x.json');
 const j=JSON.parse(fs.readFileSync('/tmp/x.json','utf8'));chk(j.app==='tai-chinh-ca-nhan'&&Object.values(j.data.tx).flat().length===n0,'xuất file: '+dl.suggestedFilename()+' có '+n0+' khoản');
 // thêm 2 khoản vào file để giả lập máy kia ghi thêm, 1 khoản trùng nội dung khác id
 const m='2026-12';j.data.tx[m]=j.data.tx[m]||[];const first=j.data.tx[m][0];
 j.data.tx[m].push({id:'new1',k:'chi',d:'2026-12-16',a:55000,c:'Ăn uống',s:'Cafe',n:'thử file'},{id:'new2',k:'thu',d:'2026-12-16',a:1000000,c:'Lương',s:'',n:'thử file'},{...first,id:'dupX'});
 fs.writeFileSync('/tmp/x2.json',JSON.stringify(j));
 await p.setInputFiles('#bk-imp','/tmp/x2.json');await p.waitForTimeout(600);
 const n1=await p.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('tccn-v1')).tx).flat().length);const msg=await p.textContent('#bk-msg');
 chk(n1===n0+2,'nhập file gộp: '+n0+' → '+n1+' (thêm 2, khoản trùng không nhân đôi). Thông báo: '+msg);
 await p.setInputFiles('#bk-imp','/tmp/x2.json');await p.waitForTimeout(600);
 chk(await p.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('tccn-v1')).tx).flat().length)===n1,'nhập lại cùng file lần 2 không thêm gì: '+await p.textContent('#bk-msg'));
 fs.writeFileSync('/tmp/bad.json','xin chào');await p.setInputFiles('#bk-imp','/tmp/bad.json');await p.waitForTimeout(300);
 chk((await p.textContent('#bk-msg')).includes('không phải file'),'file sai báo lỗi: '+await p.textContent('#bk-msg'));
 chk(await p.evaluate(()=>{try{return JSON.parse(localStorage.getItem('tccn-bk')).some(e=>e.g==='trước khi nhập file')}catch(e){return false}}),'đã giữ bản sao "trước khi nhập file"');
 chk(!errs.length,'không lỗi JS '+errs.join('|'));await ctx.close();
 // 2. bản Claude: dùng downloads.save
 ctx=await br.newContext();await ctx.addInitScript(()=>{window.__saved=null;window.claude={use:async n=>n==='downloads'?{save:async r=>{window.__saved=r;return{status:'saved'}}}:null}});
 p=await ctx.newPage();const e2=[];p.on('pageerror',e=>e2.push(e.message));await p.goto('file:///home/user/t/app.html#sao-luu');await p.waitForTimeout(1500);
 await p.click('#bk-exp');await p.waitForTimeout(300);const sv=await p.evaluate(()=>window.__saved&&{fn:window.__saved.filename,len:window.__saved.data.length});
 chk(sv&&/^tai-chinh-ca-nhan-\d{4}-\d\d-\d\d\.json$/.test(sv.fn),'bản Claude gọi downloads.save: '+JSON.stringify(sv)+' · '+await p.textContent('#bk-msg'));
 await p.evaluate(()=>{window.claude={use:async n=>n==='downloads'?{save:async()=>{throw{code:'declined'}}}:null}});
 chk(!e2.length,'không lỗi JS');
 console.log('Kết quả:',ok,'đạt,',bad,'lỗi');await br.close()})();
