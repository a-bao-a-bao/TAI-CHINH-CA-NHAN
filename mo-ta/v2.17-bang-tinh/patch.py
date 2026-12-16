import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf8').read()
core=open('src/core.js',encoding='utf8').read(); ui=open('src/ui.js',encoding='utf8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a)
    assert n==cnt,(n,a[:80])
    s=s.replace(a,b)
CALC_SVG='<svg class="i" viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6.5" x2="16" y2="6.5"/><line x1="8" y1="11" x2="8.01" y2="11"/><line x1="12" y1="11" x2="12.01" y2="11"/><line x1="16" y1="11" x2="16.01" y2="11"/><line x1="8" y1="14.5" x2="8.01" y2="14.5"/><line x1="12" y1="14.5" x2="12.01" y2="14.5"/><line x1="16" y1="14.5" x2="16" y2="18"/><line x1="8" y1="18" x2="12" y2="18"/></svg>'
# 1 route
rep("view=['tong-quan','thu-chi','bao-cao','khuyen-nghi','dau-tu','no','sao-luu'].includes(h)?h:'tong-quan';",
    "const btm=h.match(/^bang-tinh(?:\\/(\\d))?$/);if(btm)btSel=btm[1]?Math.min(7,Math.max(0,+btm[1]-1)):-1;view=btm?'bang-tinh':['tong-quan','thu-chi','bao-cao','khuyen-nghi','dau-tu','no','sao-luu'].includes(h)?h:'tong-quan';")
rep("if(view==='bao-cao')rBao();else if(view==='khuyen-nghi')rKn()}\n/* ---------- hộp thoại",
    "if(view==='bao-cao')rBao();else if(view==='khuyen-nghi')rKn();else if(view==='bang-tinh')rBt()}\n/* ---------- hộp thoại")
# 2 renderAll
rep("if(view==='bao-cao')rBao();else if(view==='khuyen-nghi')rKn();if(E&&",
    "if(view==='bao-cao')rBao();else if(view==='khuyen-nghi')rKn();else if(view==='bang-tinh'&&!(document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.bk))rBt();if(E&&")
# 3 clean
rep("for(const k in v.cfg.bud){const n=+v.cfg.bud[k];if(n>0)o.cfg.bud[k]=n}\n",
    "for(const k in v.cfg.bud){const n=+v.cfg.bud[k];if(n>0)o.cfg.bud[k]=n}\n /* v2.17: số đã nhập trong Bảng tính */if(v.cfg&&v.cfg.calc&&typeof v.cfg.calc==='object'){const c={};for(const k in v.cfg.calc){const x=v.cfg.calc[k];if(!/^c[0-7]$/.test(k)||!x||typeof x!=='object')continue;const y={};for(const f in x)if(/^[a-z0-9]{1,4}$/.test(f)&&typeof x[f]==='string'&&x[f].length<=40)y[f]=x[f];c[k]=y}o.cfg.calc=c}\n")
# 4 merge
rep("S.cfg.bud={...a.cfg.bud,...S.cfg.bud}}",
    "S.cfg.bud={...a.cfg.bud,...S.cfg.bud};if(a.cfg.calc){S.cfg.calc=S.cfg.calc||{};for(const k in a.cfg.calc)if(!S.cfg.calc[k])S.cfg.calc[k]=a.cfg.calc[k]}}")
# 5 go
rep("function go(w){if(w==='add')","function go(w){if(w==='calc'){location.hash='bang-tinh';return}if(w==='add')")
# 6 html
rep('<a class="icb" href="#sao-luu"','<a class="icb" href="#bang-tinh" aria-label="Bảng tính" title="Bảng tính">'+CALC_SVG+'</a><a class="icb" href="#sao-luu"')
rep('Lịch sử ghi chép</button></div></div>','Lịch sử ghi chép</button><button data-go="calc"><span class="ti" style="--tc:#f2a600">🧮</span>Bảng tính</button></div></div>')
SEC='''<section id="v-bang-tinh" hidden style="display:grid;gap:16px">
 <div class="card" id="bt-list"><div class="ch"><h2>Bảng tính</h2><span class="st">8 máy tính · dùng được khi không có mạng</span></div><p class="st" style="margin:-6px 0 10px">Tái hiện 8 bảng tính Excel trong thư mục "Tài chính cá nhân". Chọn một bảng, nhập số vào ô viền vàng, app tự chạy công thức và cho ra kết quả như file Excel. Số bạn nhập được app lưu lại cho lần sau.</p><div class="bt-l" id="bt-items"></div></div>
 <div id="bt-body" style="display:grid;gap:16px"></div>
</section>
'''
rep('<section id="v-sao-luu" hidden>',SEC+'<section id="v-sao-luu" hidden>')
rep('<li>Nhập từ Excel/CSV</li>','<li>Nhập từ Excel/CSV</li><li>Bảng tính (8 máy tính)</li>')
# 7 css
CSS='''
/* v2.17: Bảng tính */
.bt-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:8px}
.bt-it{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:12px;align-items:center;border:0;background:var(--soft);border-radius:14px;padding:12px;cursor:pointer;text-align:left;width:100%;font:inherit;color:inherit}
.bt-it:hover{background:var(--pris)}.bt-it b{display:block;font-weight:600;line-height:1.3}.bt-it small{display:block;color:var(--mut);font-size:13px;line-height:1.35;margin-top:3px}.bt-it .go{color:var(--pri);font-size:22px}
.bt-hd{display:flex;gap:12px;align-items:flex-start;margin:6px 0 4px}
.bt-gt{margin:16px 0 8px;font-size:15px}.bt-g{margin-top:12px}.bt-g .f{margin-top:6px}
.bt-in input,.bt-in select{border:1.5px solid light-dark(#e6c34a,#8a7322);background:light-dark(#fffbea,#2a2616)}
.bt-u{position:relative;display:block}.bt-u i{position:absolute;right:12px;top:50%;transform:translateY(-50%);font-style:normal;color:var(--mut);font-size:14px;pointer-events:none}.bt-u input{padding-right:54px}
.bt-pv{font-size:12px;color:var(--mut)}.bt-pv:empty{display:none}
.bt-act{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:14px}
.bt-r{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:9px 2px;border-bottom:1px solid var(--ln);font-size:15px}
.bt-r b{white-space:nowrap;font-variant-numeric:tabular-nums;text-align:right}.bt-r small{display:block;color:var(--mut);font-size:12px}
.bt-r.hl{background:light-dark(#fff6c7,#3a3214);border-radius:10px;padding:10px 12px;border-bottom:0;margin:4px 0;font-weight:700}
.bt-no{margin-top:10px}.bt-no p{margin:4px 0;font-size:13px;color:var(--mut)}
.bt-warn{background:light-dark(#fdecea,#3a1a18);color:var(--neg);border-radius:10px;padding:10px 12px;margin:0 0 8px;font-size:14px}
.dt.bt-wrap td{white-space:normal;text-align:left;min-width:110px;vertical-align:top}
.dt.bt-hl12 tbody tr:nth-child(4) td{background:light-dark(#fff0f0,#3a1d1d)}
#bt-out .scroll{overflow-x:auto;margin:6px 0}
@media(max-width:600px){.bt-l{grid-template-columns:minmax(0,1fr)}.bt-r{font-size:14px}}'''
rep('.rs[data-hs]:hover,.sct button:hover,.tpl button:hover{background:var(--soft)}','.rs[data-hs]:hover,.sct button:hover,.tpl button:hover{background:var(--soft)}'+CSS)
rep('.qk{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}','.qk{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}')
# 8 code
rep('\nroute();if(!lsLoad())','\n'+core+'\n'+ui+'\nroute();if(!lsLoad())')
# meta (artifact only)
if 'theo dõi đầu tư và khoản nợ.' in s:
    rep('theo dõi đầu tư và khoản nợ.','theo dõi đầu tư và khoản nợ, và mục Bảng tính với 8 máy tính tài chính.')
open(dst,'w',encoding='utf8').write(s)
print('ok',len(s))
