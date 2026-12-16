# Bản 2.19: thêm "Xuất dữ liệu ra file" và "Nhập dữ liệu từ file" (nhập = GỘP, chống trùng, không xóa gì).
# Chạy: python3 patch.py index-2.18.html index-2.19.html  (dùng cho cả bản Claude lẫn bản cài GitHub)
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a); assert n==cnt,(n,a[:90]); s=s.replace(a,b)

rep("const VER='2.18';","const VER='2.19';")
rep('<div class="st" id="status">Bản 2.18 · Đang mở…</div>','<div class="st" id="status">Bản 2.19 · Đang mở…</div>')
rep('Nếu muốn giữ thêm một bản, bấm <b>Chép dữ liệu</b> rồi dán vào ghi chú hoặc email gửi chính mình.</p>',
    'Nếu muốn giữ thêm một bản, bấm <b>Xuất dữ liệu ra file</b> để lưu thành file trên máy, hoặc <b>Chép dữ liệu</b> rồi dán vào ghi chú, email gửi chính mình.</p>')
rep('<button class="btn pri" id="bk-copy">Chép dữ liệu</button></div>',
    '<button class="btn pri" id="bk-exp">Xuất dữ liệu ra file</button><label class="btn" style="display:inline-flex;align-items:center;justify-content:center;cursor:pointer;width:auto;font-size:16px;color:inherit">Nhập dữ liệu từ file<input type="file" id="bk-imp" accept=".json,.txt,application/json,text/plain" style="display:none"></label><button class="btn" id="bk-copy">Chép dữ liệu</button></div>\n'
    ' <p class="lab" style="margin:8px 0 0"><b>Xuất dữ liệu ra file</b> lưu cả sổ (thu chi, tài sản, nợ, hạng mục, cài đặt) thành một file .json. <b>Nhập dữ liệu từ file</b> luôn <b>gộp</b> vào dữ liệu đang có: khoản trùng tự bỏ qua, không xóa gì. Dùng để chuyển dữ liệu giữa app trên Claude và bản cài trên máy.</p>')
rep('<button class="btn" id="moved-copy">Chép dữ liệu máy này</button>',
    '<button class="btn" id="moved-exp">Xuất dữ liệu ra file</button><button class="btn" id="moved-copy">Chép dữ liệu máy này</button>')
rep('<li>Chép dữ liệu, khôi phục, gộp</li>','<li>Chép dữ liệu, khôi phục, gộp</li><li>Xuất, nhập dữ liệu bằng file</li>')
anchor="$('abk-list').addEventListener('click',"
js=r'''/* v2.19: xuất / nhập dữ liệu bằng file. Nhập luôn GỘP (dùng đúng hàm gộp của nút "Gộp vào dữ liệu hiện tại"), giữ bản sao trên máy trước khi gộp. */
$('bk-exp').onclick=async()=>{const fn='tai-chinh-ca-nhan-'+today()+'.json',s=JSON.stringify({app:'tai-chinh-ca-nhan',v:1,ngay:today(),data:S}),msg=t=>{$('bk-msg').textContent=t};
 let dl=null;if(!LOCAL){try{dl=await window.claude.use('downloads')}catch(e){dl=null}}
 if(dl){try{await dl.save({filename:fn,data:s});toast('Đã xuất dữ liệu ra file '+fn);msg('Đã lưu file '+fn+'.')}catch(e){const c=e&&e.code;msg(c==='declined'?'Đã hủy lưu file.':c==='rate_limited'?'Đang có một hộp lưu file mở, hãy thử lại sau giây lát.':'Thiết bị này chưa lưu được file từ app. Hãy dùng nút Chép dữ liệu, hoặc mở app bằng trình duyệt hay máy tính.')}return}
 try{const b=new Blob([s],{type:'application/json'});let f=null;try{f=new File([b],fn,{type:'application/json'})}catch(x){}
  if(LOCAL&&f&&navigator.canShare&&window.matchMedia&&matchMedia('(pointer:coarse)').matches&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:fn});msg('Đã xuất file '+fn+'.');return}catch(e){if(e&&e.name==='AbortError'){msg('Đã hủy xuất file.');return}}}
  const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);toast('Đã xuất dữ liệu ra file '+fn);msg('Đã lưu file '+fn+' (thường nằm trong thư mục Tải về).')}catch(e){msg('Không xuất được file. Hãy dùng nút Chép dữ liệu.')}};
$('moved-exp').onclick=()=>$('bk-exp').click();
$('bk-imp').onchange=async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;const msg=t=>{$('bk-msg').textContent=t};let t='';
 try{t=await f.text()}catch(x){msg('Không đọc được file.');return}
 let v;try{v=JSON.parse(t.replace(/^﻿/,''))}catch(x){msg('File này không phải file dữ liệu của app (cần file .json đã xuất từ app Tài chính cá nhân).');return}
 const d=v&&typeof v==='object'?(v.data||v):null;if(!d||typeof d!=='object'||!(d.tx||d.assets||d.debts||d.cfg)){msg('File này không có dữ liệu sổ thu chi.');return}
 try{localBk('trước khi nhập file')}catch(x){}
 const keep=$('bk-in').value;$('bk-in').value=JSON.stringify(v);$('bk-merge').click();$('bk-in').value=keep;
 if(/^Đã gộp/.test($('bk-msg').textContent))msg('Đã nhập '+f.name+': '+$('bk-msg').textContent.replace(/^Đã gộp, /,'')) };
'''
rep(anchor,js+anchor)
open(dst,'w',encoding='utf-8').write(s);print('ok',len(s))
