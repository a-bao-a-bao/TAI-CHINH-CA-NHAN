/* v2.17: Bảng tính - lõi tính toán của 8 máy tính, tái hiện công thức 8 file Google Sheets trong thư mục "TÀI CHÍNH CÁ NHÂN". Không dùng mạng. */
const BTC=(()=>{
const nb=x=>x===null||x===undefined||x===''||(typeof x==='number'&&!isFinite(x));
const N=x=>nb(x)?null:+x;
/* RATE như Excel (fv=0, trả cuối kỳ): tìm r để pv*(1+r)^n + pmt*((1+r)^n-1)/r = 0 */
function RATE(n,pmt,pv){if(!(n>0))return null;const f=r=>{if(Math.abs(r)<1e-12)return pv+pmt*n;const q=Math.pow(1+r,n);return pv*q+pmt*(q-1)/r};
 let r=0.1;for(let i=0;i<200;i++){const y=f(r),h=Math.max(1e-9,Math.abs(r)*1e-7),d=(f(r+h)-f(r-h))/(2*h);if(!isFinite(d)||d===0)break;let nr=r-y/d;if(nr<=-1)nr=(r-1)/2;if(Math.abs(nr-r)<1e-15){r=nr;break}r=nr}
 if(!isFinite(r)||Math.abs(f(r))>Math.max(1e-6,Math.abs(pv)*1e-9)){/* chia đôi dự phòng */let lo=-0.99,hi=10;if(f(lo)*f(hi)>0)return null;for(let i=0;i<300;i++){const m=(lo+hi)/2;if(f(lo)*f(m)<=0)hi=m;else lo=m}r=(lo+hi)/2}
 return r}
/* 00. Lương hưu */
const P0={b20:5310000,b21:0.105,b22:0.215};
function c0(v){const o={},B2=N(v.b2),B3=N(v.b3),B4=v.b4||'',B9=N(v.b9);
 let B6=null;if(!(B2===null||B3===null||B4==='')){if(B3<15)B6='Chưa đủ 15 năm';else if(B4==='Nam')B6=B3<20?0.4+0.01*(B3-15):Math.min(0.75,0.45+0.02*(B3-20));else B6=Math.min(0.75,0.45+0.02*(B3-15))}
 const isn=typeof B6==='number';o['Luong huu!B6']=B6;const B7=isn?B6*B2:null;o['Luong huu!B7']=B7;
 const B10=isn&&B9!==null?B6*B9:null,B11=isn&&B9!==null?B10-B7:null;o['Luong huu!B10']=B10;o['Luong huu!B11']=B11;o['Luong huu!B12']=B11!==null?B11*12:null;
 const B14=B2!==null&&B9!==null?(B9-B2)*P0.b21:null,B15=B2!==null&&B9!==null?(B9-B2)*P0.b22:null;o['Luong huu!B14']=B14;o['Luong huu!B15']=B15;
 o['Luong huu!B16']=B11!==null&&B14!==null&&B14>0?B11/B14:null;
 /* Nếu tự đầu tư */
 const I3=B14,I4=N(v.n),I5=N(v.m),R=[N(v.r1),N(v.r2),N(v.r3)];o['Neu tu dau tu!B3']=I3;
 ['B','C','D'].forEach((c,i)=>{const r=R[i];let v8=null,v9=null;if(I3!==null&&r!==null&&I4!==null){const j=r/12;v8=j?I3*(Math.pow(1+j,I4*12)-1)/j:I3*I4*12}
  if(v8!==null&&I5!==null&&I5>0){const j=r/12;v9=j?v8*j/(1-Math.pow(1+j,-I5*12)):v8/(I5*12)}o['Neu tu dau tu!'+c+'8']=v8;o['Neu tu dau tu!'+c+'9']=v9});
 o['Neu tu dau tu!B10']=B11;
 /* bảng tra tỷ lệ */
 o.tab=[];for(let y=15;y<=35;y++)o.tab.push([y,y<20?0.4+0.01*(y-15):Math.min(0.75,0.45+0.02*(y-20)),Math.min(0.75,0.45+0.02*(y-15))]);
 return o}
/* 1. Thẻ tín dụng */
function c1(v){const o={},B4=N(v.b4),B5=N(v.b5),B6=N(v.b6),B7=N(v.b7),P=N(v.p);if([B4,B5,B6,B7].some(x=>x===null))return null;
 const B8=B5/365*B6;o['Trả tối thiểu 5%!B8']=B8;const T=[];let b=B4;
 for(let m=1;m<=60;m++){const C=b*B8,D=b+C,E=D*B7,F=E-C,G=E?C/E:0,H=D-E;T.push([m,b,C,D,E,F,G,H]);b=H}
 o.t1=T;const S=(a,i,j,k)=>a.slice(i,j).reduce((s,r)=>s+r[k],0);
 o['Trả tối thiểu 5%!B75']=S(T,0,60,4);o['Trả tối thiểu 5%!B76']=S(T,0,60,2);o['Trả tối thiểu 5%!B77']=S(T,0,60,5);o['Trả tối thiểu 5%!B78']=T[59][7];o['Trả tối thiểu 5%!B79']=S(T,0,60,4)+T[59][7];
 o['Trả tối thiểu 5%!B82']=S(T,0,12,4);o['Trả tối thiểu 5%!B83']=B4-T[11][7];
 /* trả cố định: chạy tới khi hết nợ (tối đa 600 tháng) */
 if(P!==null){const U=[];b=B4;let m=0;const mx=600;while(m<Math.max(15,0)||b>0.005){m++;if(m>mx)break;const C=b*B8,D=b+C,E=Math.min(P,D),F=E-C,G=E===0?0:C/E,H=D-E;U.push([m,b,C,D,E,F,G,H]);b=H;if(m>=15&&b<=0.005)break}
  o.t2=U;o.never=b>0.005;o['Trả 2 triệuthg!B27']=U.reduce((s,r)=>s+r[4],0);o['Trả 2 triệuthg!B28']=U.reduce((s,r)=>s+r[2],0);o['Trả 2 triệuthg!B29']=U.filter(r=>r[4]>0).length;
  o['SO SÁNH!C4']=U[0][4];o['SO SÁNH!C5']=U.length>=12?U[11][7]:0;o['SO SÁNH!C6']=o['Trả 2 triệuthg!B28'];o['SO SÁNH!C7']=o['Trả 2 triệuthg!B27'];o['SO SÁNH!C8']=U.length>=60?U[59][7]:0}
 o['SO SÁNH!B4']=T[0][4];o['SO SÁNH!B5']=T[11][7];o['SO SÁNH!B6']=o['Trả tối thiểu 5%!B76'];o['SO SÁNH!B7']=o['Trả tối thiểu 5%!B79'];o['SO SÁNH!B8']=T[59][7];
 if(P!==null){o['SO SÁNH!B10']=o['SO SÁNH!B6']-o['SO SÁNH!C6'];o['SO SÁNH!B12']=o['SO SÁNH!C4']-o['SO SÁNH!B4']}
 return o}
/* 2. Vay mua nhà */
function c2(v){const o={},C5=N(v.c5),C6=N(v.c6),C7=N(v.c7),C8=N(v.c8),C9=N(v.c9),C10=N(v.c10),C11=N(v.c11);if([C5,C6,C7,C8,C9].some(x=>x===null)||!(C6>=1))return null;
 const n=Math.round(C6),C13=C5/C6;o['1. Giả định!C13']=C13;const T=[];let c=C5;
 for(let m=1;m<=n;m++){const D=m<=C8?C7:C9,E=C13,F=c*D/12;T.push([m,c,D,E,F,E+F]);c=c-E}
 o.t=T;o['2. Bảng trả nợ!F244']=T.reduce((s,r)=>s+r[4],0);o['2. Bảng trả nợ!G244']=T.reduce((s,r)=>s+r[5],0);o['2. Bảng trả nợ!F245']=o['2. Bảng trả nợ!F244']/C5;
 const k=Math.round(C8);o.k=k;
 if(k>=1&&k<n){o.sw=T.slice(Math.max(0,k-3),Math.min(n,k+3));o['3. Chênh lệch!F12']=T[k][5]-T[k-1][5];o['3. Chênh lệch!F13']=T[k][5]/T[k-1][5]-1;
  o['4. Chi phí thoát!C4']=T[k][1];if(C10!==null)o['4. Chi phí thoát!C5']=T[k][1]*C10;if(C11!==null)o['4. Chi phí thoát!C6']=C5*C11;if(C10!==null&&C11!==null)o['4. Chi phí thoát!C8']=o['4. Chi phí thoát!C5']+o['4. Chi phí thoát!C6']}
 const fi=T.slice(0,Math.min(k,n)).reduce((s,r)=>s+r[4],0),cs=T.slice(Math.min(k,n)).reduce((s,r)=>s+r[1],0);
 const R=[N(v.r1),N(v.r2),N(v.r3)];o.bd=R.map(r=>r===null?null:fi+cs*r/12);o.bd.forEach((x,i)=>{o['5. Biên độ!C'+(5+i)]=x;o['5. Biên độ!D'+(5+i)]=x!==null&&o.bd[0]!==null?x-o.bd[0]:null});
 return o}
/* 3. Vàng (giá tính bằng triệu đồng/lượng) */
function c3(v){const o={},C6=N(v.c6),C7=N(v.c7),C8=N(v.c8),C9=N(v.c9),C10=N(v.c10),C11=N(v.c11),Q9=N(v.q9),H=x=>x===null;
 const C14=H(C6)||H(C7)?null:C6*C7,C15=H(C6)||H(C8)?null:C6*C8,C16=H(C14)||H(C15)?null:C15-C14;o['1. Mua đỉnh!C14']=C14;o['1. Mua đỉnh!C15']=C15;o['1. Mua đỉnh!C16']=C16;o['1. Mua đỉnh!C17']=H(C16)||!C14?null:C16/C14;
 const C20=H(C7)||H(C9)||H(C6)?null:C6*(C9-C7),C21=H(C8)||H(C9)||H(C6)?null:C6*(C8-C9);o['1. Mua đỉnh!C20']=C20;o['1. Mua đỉnh!C21']=C21;o['1. Mua đỉnh!C22']=H(C20)||H(C21)?null:C20+C21;
 const C26=H(C11)||H(C14)||H(C10)?null:C14*C11*C10/365;o['1. Mua đỉnh!C26']=C26;const C27=H(C26)?null:C14+C26;o['1. Mua đỉnh!C27']=C27;o['1. Mua đỉnh!C28']=H(C27)||H(C15)?null:C27-C15;
 const C5=C8,C10b=C5,D9=C7;const C11b=H(Q9)||H(C10b)?null:C10b-Q9,D11=H(D9)||H(C10b)?null:C10b-D9;
 o['2. So sánh thời điểm!C10']=C10b;o['2. So sánh thời điểm!D10']=C10b;o['2. So sánh thời điểm!C11']=C11b;o['2. So sánh thời điểm!D11']=D11;o['2. So sánh thời điểm!C12']=H(C11b)||!Q9?null:C11b/Q9;o['2. So sánh thời điểm!D12']=H(D11)||!D9?null:D11/D9;
 o['2. So sánh thời điểm!C14']=H(C11b)||H(D11)?null:C11b-D11;return o}
/* 4. Trả góp 0% */
const FEES=[0.009,0.02,0.03,0.05,0.08,0.12],TERMS=[3,6,9,12,18];
function c4(v){const o={},C6=N(v.c6),C7=N(v.c7),C8=N(v.c8),C23=N(v.c23);
 const ok=C6!==null&&C7!==null&&C8!==null&&C6>0&&C8>0;
 if(ok){const C11=C6*C7,C12=C6/C8,r=RATE(C8,-C12,C6-C11);o['Lãi suất thực!C11']=C11;o['Lãi suất thực!C12']=C12;o['Lãi suất thực!C13']=C6+C11;o['Lãi suất thực!C15']=C6*(C8+1)/(2*C8);
  o['Lãi suất thực!C18']=r===null?null:r*12;o['Lãi suất thực!C19']=r===null?null:Math.pow(1+r,12)-1;o['Lãi suất thực!C20']=C7>0&&r!==null?r*12/C7:null;o['Lãi suất thực!C24']=C23!==null&&r!==null?r*12-C23:null}
 o.tab=FEES.map(f=>[f,...TERMS.map(n=>{const r=RATE(n,-1/n,1-f);return r===null?null:r*12})]);return o}
/* 5. Ví trả sau */
const KY=[2,3,6,12,18,24];
function c5(v){const o={},C5=N(v.c5),C6=N(v.c6),C7=N(v.c7),C8=N(v.c8);
 if(C5!==null&&C6!==null&&C7!==null&&C6>0){const p=C5/C6+C5*C7,r=RATE(C6,-p,C5);o['Vi tra sau!C11']=C5*C7;o['Vi tra sau!C12']=p;o['Vi tra sau!C13']=p*C6;o['Vi tra sau!C14']=p*C6-C5;o['Vi tra sau!C15']=C5?(p*C6-C5)/C5:null;
  o['Vi tra sau!C19']=r;o['Vi tra sau!C20']=r===null?null:r*12;o['Vi tra sau!C21']=r===null?null:Math.pow(1+r,12)-1;o['Vi tra sau!C22']=r!==null&&C8?r*12/C8:null}
 if(C5!==null&&C7!==null&&C5>0){o.tab=KY.map(k=>{const p=C5/k+C5*C7,r=RATE(k,-p,C5);return[k,p,p*k-C5,(p*k-C5)/C5,r===null?null:r*12]})}
 return o}
/* 6. Gross sang Net */
const P6={b20:15500000,b21:6200000,b22:50600000,b23:106200000,b24:0.095,b25:0.01,b26:0.215};
const tax=x=>x<=10e6?x*0.05:x<=30e6?x*0.1-500000:x<=60e6?x*0.2-3500000:x<=100e6?x*0.3-9500000:x*0.35-14500000;
function c6(v){const o={},p={...P6};for(const k in P6){const x=N(v[k]);if(x!==null)p[k]=x}const B2=N(v.b2),B3=N(v.b3);
 if(B2!==null){const B5=Math.min(B2,p.b22)*p.b24+Math.min(B2,p.b23)*p.b25,B6=p.b20,B7=(B3===null?0:B3)*p.b21,B8=Math.max(0,B2-B5-B6-B7),B9=tax(B8),B11=B2-B5-B9;
  Object.assign(o,{'Tinh luong!B5':B5,'Tinh luong!B6':B6,'Tinh luong!B7':B7,'Tinh luong!B8':B8,'Tinh luong!B9':B9,'Tinh luong!B11':B11,'Tinh luong!B12':B2-B11,'Tinh luong!B13':B2?(B2-B11)/B2:null,'Tinh luong!B15':B2*(1+p.b26),'Tinh luong!B16':B2*(1+p.b26)-B11})}
 o.tab=[10e6,15e6,17318436,20e6,25e6,30e6,35e6,40e6,50e6,60e6,80e6,100e6].map(g=>{const bh=Math.min(g,p.b22)*p.b24+Math.min(g,p.b23)*p.b25,nt=g-bh-tax(Math.max(0,g-bh-p.b20));return[g,nt,g-nt,(g-nt)/g]});
 o.p=p;return o}
/* 7. 50-30-20 */
function c7(v){const o={},C3=N(v.c3),C=[N(v.c6),N(v.c7),N(v.c8),N(v.c9)],I3=N(v.i3)??30,I4=N(v.i4)??0.5,I5=N(v.i5)??0.2;
 const E=C.map((c,i)=>c===null?null:i===2?c*I3:c);let run=0;E.forEach((e,i)=>{run+=e||0;o['503020!E'+(6+i)]=e;o['503020!F'+(6+i)]=C3===null||C[i]===null||!C3?null:run/C3});
 const E11=C.every(x=>x!==null)?E.reduce((s,x)=>s+x,0):null;o['503020!E11']=E11;o['503020!F12']=E11===null||C3===null||!C3?null:E11/C3;
 const E15=E11===null||C3===null?null:C3*I4;o['503020!E15']=E15;o['503020!E16']=E15===null?null:E11-E15;o['503020!E18']=E11===null||!I4?null:E11/I4;
 const E20=E11===null||C3===null?null:C3-E11-C3*I5;o['503020!E20']=E20;o['503020!F20']=E20===null||!C3?null:E20/C3;return o}
return {RATE,c0,c1,c2,c3,c4,c5,c6,c7,P0,P6,FEES,TERMS,KY}})();
if(typeof module!=='undefined')module.exports=BTC;
