import { TP, tpHTML, buildTrapData, segEnds, calcInterLP, calcInterLL, interLPExtAnchor } from "./geometry3dExtras.js";
import { FNT_STACK, measureRichText, drawRichText, setupMathToolbar } from "./mathTextTools.js";

let __initialized = false;
export function initGeometryApp() {
  if (__initialized) return;
  __initialized = true;
const $=s=>document.querySelector(s),cv=$('#cv'),g=cv.getContext('2d');
let W=0,H=0,mode='2d',col={},opt={grid:true,len:true,axes:true,dm:'xy',skin:'def',snap:true,co:true,g3:true,fm:true,ms:true},org=null,LS=[],HVL=null;
const V=p=>[p.x,p.y,p.z],sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],cen=l=>mul(l.map(p=>Array.isArray(p)?p:V(p)).reduce(add),1/l.length);
function del(arr,x){const s=new Set([x]);let c=true;while(c){c=false;for(const o of arr)if(!s.has(o)&&o.refs&&o.refs.some(r=>s.has(r))){s.add(o);c=true}}return arr.filter(o=>!s.has(o))}
function nm(arr){const u=new Set(arr.map(o=>o.name));for(let n=0;;n++)for(let i=0;i<26;i++){const s=String.fromCharCode(65+i)+(n||'');if(!u.has(s))return s}}
function rs(){const r=$('#w').getBoundingClientRect(),d=devicePixelRatio||1;W=r.width;H=r.height;if(!org)org=[Math.round(W/80)*40,Math.round(H/80)*40];cv.width=W*d;cv.height=H*d;cv.style.width=W+'px';cv.style.height=H+'px';g.setTransform(d,0,0,d,0,0);draw()}
const FT=()=>opt.skin==='board'?'16px "Segoe Print","Comic Sans MS",cursive':'15px system-ui,sans-serif',ptDefFS=()=>opt.skin==='board'?16:15;
function ptText(o){const lb=lab(o);if(!lb)return'';if(!opt.co)return lb;return mode==='2d'?`${lb}(${vn((o.x-org[0])/40)}; ${vn((org[1]-o.y)/40)})`:`${lb}(${vn(o.x)}; ${vn(o.y)}; ${vn(o.z)})`}
function ptFont(o){const fs=o.lfs||ptDefFS(),fam=opt.skin==='board'?'"Segoe Print","Comic Sans MS",cursive':'system-ui,sans-serif';return`${o.lit?'italic ':''}${o.lbld?'bold ':''}${fs}px ${fam}`}
function ptLabBox(o){if(!o||o.k!=='p'||o.hid||!isFinite(o.x))return null;const txt=ptText(o);if(!txt)return null;const a=mode==='2d'?[o.x,o.y]:pr(o),dx=o.ldx!=null?o.ldx:7,dy=o.ldy!=null?o.ldy:-7,tx=a[0]+dx,ty=a[1]+dy,fs=o.lfs||ptDefFS();g.save();g.font=ptFont(o);const tw=Math.max(10,g.measureText(txt).width);g.restore();return{ax:a[0],ay:a[1],tx,ty,x:tx-3,y:ty-fs*.92-2,w:tw+6,h:fs*1.18+4,txt,fs}}
function drawPtLabel(o){const b=ptLabBox(o);if(!b)return;const sel=LS.includes(o),hov=HVL===o&&!sel;
if(sel||hov){g.save();g.strokeStyle=col.ac;g.lineWidth=sel?1.25:1;g.globalAlpha=sel?.95:.55;g.setLineDash(sel?[4,3]:[3,3]);g.strokeRect(b.x,b.y,b.w,b.h);
if(sel&&Math.hypot(b.tx-b.ax,b.ty-b.ay)>28){g.globalAlpha=.35;g.beginPath();g.moveTo(b.ax,b.ay);g.lineTo(b.x+b.w/2,b.y+b.h/2);g.stroke()}
g.restore()}
g.save();g.font=ptFont(o);g.fillStyle=o.lc||col.fg;g.fillText(b.txt,b.tx,b.ty);g.restore()}
function hitLab(x,y){if(mode!=='2d'&&mode!=='3d')return null;const arr=mode==='2d'?O2:O3;for(let i=arr.length-1;i>=0;i--){const o=arr[i],b=ptLabBox(o);if(b&&x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return o}return null}
function hitDotClose(x,y,rad=8){if(mode==='2d'){for(let i=O2.length-1;i>=0;i--){const o=O2[i];if(o.k==='p'&&!o.hid&&isFinite(o.x)&&Math.hypot(o.x-x,o.y-y)<rad)return o}}else if(mode==='3d'){let b=null,m=rad;for(const o of O3)if(o.k==='p'&&isFinite(o.x)&&!o.hid){const s=pr(o),d=Math.hypot(s[0]-x,s[1]-y);if(d<=m){m=d;b=o}}return b}return null}
function draw(){const s=getComputedStyle(document.documentElement),pv=n=>s.getPropertyValue(n).trim();col={fg:pv('--fg'),gr:pv('--gr'),ac:pv('--ac'),mut:pv('--mut'),bg:pv('--bg'),dp:opt.skin==='board'?'#ff9f80':'#e07b00'};g.fillStyle=col.bg;g.fillRect(0,0,W,H);g.setLineDash([]);g.font=FT();mode==='2d'?draw2():mode==='3d'?draw3():mode==='fn'?drawF():mode==='sol'?drawSol():drawI();drawAN();updFM()}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',draw);addEventListener('resize',rs);

/* ================= 2D ================= */
let O2=[],tool2='sel',pick2=[],drag2=null;
const T2=[['sel','Chọn / kéo','','Kéo các điểm tự do (màu xanh) để di chuyển. Điểm cam là điểm dựng, tự cập nhật.'],['pt','Điểm','','Nhấn vào vùng trống để đặt điểm.'],['seg','Đoạn thẳng','pp','Chọn 2 điểm (nhấn vùng trống sẽ tạo điểm mới).'],['vec','Vectơ','pp','Chọn điểm đầu rồi điểm cuối.'],['line','Đường thẳng','pp','Chọn 2 điểm.'],['circ','Đường tròn','pp','Chọn tâm rồi điểm trên đường tròn.'],['mid','Trung điểm','pp','Chọn 2 điểm.'],['pbis','Trung trực','pp','Chọn 2 đầu mút.'],['perp','Vuông góc','pl','Chọn điểm rồi đường (đoạn/đường thẳng) để dựng đường vuông góc.'],['par','Song song','pl','Chọn điểm rồi đường để dựng đường song song.'],['foot','Hình chiếu','pl','Chọn điểm rồi đường để lấy hình chiếu vuông góc.'],['int','Giao điểm','ll','Chọn 2 đường (đoạn/đường thẳng).'],['del','Xoá','','Nhấn vào điểm hoặc đường để xoá (kèm các hình phụ thuộc).']];
function L(l){const[a,b]=l.refs;if(l.f==='par')return{p:[a.x,a.y],d:L(b).d};if(l.f==='perp'){const d=L(b).d;return{p:[a.x,a.y],d:[-d[1],d[0]]}}
if(l.f==='pbis')return{p:[(a.x+b.x)/2,(a.y+b.y)/2],d:[-(b.y-a.y),b.x-a.x]};return{p:[a.x,a.y],d:[b.x-a.x,b.y-a.y]}}
function upd2(){for(const o of O2)if(o.k==='p'&&o.f){const r=o.refs;if(o.f==='mid'){o.x=(r[0].x+r[1].x)/2;o.y=(r[0].y+r[1].y)/2}
else if(SPF[o.f]){SPF[o.f](o,r)}else if(o.f==='foot'){const l=L(r[1]),p=r[0],t=((p.x-l.p[0])*l.d[0]+(p.y-l.p[1])*l.d[1])/(l.d[0]**2+l.d[1]**2);o.x=l.p[0]+t*l.d[0];o.y=l.p[1]+t*l.d[1]}
else{const a=L(r[0]),b=L(r[1]),c=a.d[0]*b.d[1]-a.d[1]*b.d[0];if(Math.abs(c)<1e-9){o.x=o.y=NaN}else{const t=((b.p[0]-a.p[0])*b.d[1]-(b.p[1]-a.p[1])*b.d[0])/c;o.x=a.p[0]+t*a.d[0];o.y=a.p[1]+t*a.d[1]}}}}
const sn=(v,o)=>opt.snap?o+Math.round((v-o)/40)*40:v,sn3=v=>opt.snap?Math.round(v):v,f2=n=>+n.toFixed(2);
function sk(){return '<label>Giao diện:<select id="sk">'+[['def','Mặc định'],['ly','Ô ly vở'],['board','Bảng từ xanh']].map(a=>`<option value="${a[0]}"${opt.skin===a[0]?' selected':''}>${a[1]}</option>`).join('')+'</select></label>'}
function newP(x,y){const o={k:'p',x:sn(x,org[0]),y:sn(y,org[1]),name:nm(O2.filter(o=>o.k==='p'))};O2.push(o);return o}
function hitP(x,y){for(let i=O2.length-1;i>=0;i--){const o=O2[i];if(o.k==='p'&&!o.hid&&Math.hypot(o.x-x,o.y-y)<12)return o}}
function dL(o,x,y){if(o.f==='circ'){const[c,r]=o.refs;return Math.abs(Math.hypot(x-c.x,y-c.y)-Math.hypot(r.x-c.x,r.y-c.y))}
const l=L(o),dd=l.d[0]**2+l.d[1]**2;let t=((x-l.p[0])*l.d[0]+(y-l.p[1])*l.d[1])/dd;if(o.f==='seg'||o.f==='vec')t=Math.max(0,Math.min(1,t));return Math.hypot(x-l.p[0]-t*l.d[0],y-l.p[1]-t*l.d[1])}
function hitL(x,y,nc){let b=null,m=8;for(const o of O2)if(o.k==='l'&&!(nc&&o.f==='circ')){const d=dL(o,x,y);if(d<m){m=d;b=o}}return b}
function click2(x,y){const t=tool2;if(t==='sel')return;if(t==='pt'){newP(x,y);return}
if(t==='del'){const o=hitP(x,y)||hitL(x,y);if(o)O2=del(O2,o);return}
const need=T2.find(a=>a[0]===t)[2],c=need[pick2.length];let o=c==='p'?(hitP(x,y)||newP(x,y)):hitL(x,y,true);if(!o)return;
if(c==='p'&&pick2.includes(o))return;pick2.push(o);if(pick2.length<need.length)return;const r=pick2;pick2=[];
if(['mid','foot','int'].includes(t))O2.push({k:'p',f:t,refs:r,name:nm(O2.filter(o=>o.k==='p'))});else if(SPF[t])spMake(t,r);else if(t==='right')O2.push({k:'R',refs:r});else O2.push({k:'l',f:t,refs:r})}
function draw2(){upd2();if(opt.grid){g.strokeStyle=col.gr;g.lineWidth=1;g.beginPath();for(let x=org[0]%40;x<W;x+=40){g.moveTo(x,0);g.lineTo(x,H)}for(let y=org[1]%40;y<H;y+=40){g.moveTo(0,y);g.lineTo(W,y)}g.stroke()}
if(opt.axes){g.strokeStyle=col.mut;g.fillStyle=col.mut;g.lineWidth=1.5;g.beginPath();g.moveTo(0,org[1]);g.lineTo(W,org[1]);g.moveTo(org[0],0);g.lineTo(org[0],H);g.stroke();g.font='12px system-ui,sans-serif';for(let x=org[0]%40;x<W;x+=40){const n=Math.round((x-org[0])/40);if(n)g.fillText(n,x-3,org[1]+14)}for(let y=org[1]%40;y<H;y+=40){const n=Math.round((org[1]-y)/40);if(n)g.fillText(n,org[0]+5,y+4)}g.fillText('O',org[0]-12,org[1]+14);g.fillText('x',W-12,org[1]-6);g.fillText('y',org[0]+7,12);g.font=FT()}
g.lineWidth=2;g.strokeStyle=col.fg;g.fillStyle=col.fg;
for(const o of O2)if(o.k==='l'){g.strokeStyle=o.c||col.fg;g.fillStyle=o.c||col.fg;g.setLineDash((o.dash!=null?o.dash:['par','perp','pbis'].includes(o.f))?[7,5]:[]);g.beginPath();
if(o.f==='circ'){const[c,r]=o.refs;g.arc(c.x,c.y,Math.hypot(r.x-c.x,r.y-c.y),0,7)}
else if(o.f==='seg'||o.f==='vec'){const[a,b]=o.refs;g.moveTo(a.x,a.y);g.lineTo(b.x,b.y)}
else{const l=L(o),k=4000/(Math.hypot(...l.d)||1);g.moveTo(l.p[0]-l.d[0]*k,l.p[1]-l.d[1]*k);g.lineTo(l.p[0]+l.d[0]*k,l.p[1]+l.d[1]*k)}
g.stroke();g.setLineDash([]);
if(o.f==='vec'){const[a,b]=o.refs,t=Math.atan2(b.y-a.y,b.x-a.x);g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x-13*Math.cos(t-.4),b.y-13*Math.sin(t-.4));g.lineTo(b.x-13*Math.cos(t+.4),b.y-13*Math.sin(t+.4));g.fill()}
if(opt.len&&(o.f==='seg'||o.f==='vec')){const[a,b]=o.refs;g.fillStyle=col.mut;g.fillText((Math.hypot(a.x-b.x,a.y-b.y)/40).toFixed(2),(a.x+b.x)/2+6,(a.y+b.y)/2-6);g.fillStyle=col.fg}}
drawR2();LS=LS.filter(p=>O2.includes(p)&&!p.hid);for(const o of O2)if(o.k==='p'&&isFinite(o.x)&&!o.hid){g.fillStyle=o.c||(o.f?col.dp:col.ac);g.beginPath();g.arc(o.x,o.y,4.5,0,7);g.fill();
if(pick2.includes(o)){g.strokeStyle=col.dp;g.beginPath();g.arc(o.x,o.y,9,0,7);g.stroke();g.strokeStyle=col.fg}
drawPtLabel(o)}}

/* ================= 3D ================= */
let yaw=.5,pit=.45,S=80,O3=[],tool3='sel',pick3=[],d3=null;
const T3=[['sel','Chọn / kéo','','Kéo điểm bất kỳ để di chuyển (mặc định trong mặt phẳng nằm ngang; chọn kiểu kéo ở thanh dưới, hoặc giữ Shift để kéo theo trục Z). Kéo điểm được ở mọi công cụ. Kéo vùng trống để xoay hình.'],['pt','Điểm','','Nhấn để đặt điểm trên mặt phẳng đáy (z = 0), sau đó chọn kiểu kéo “Trục Z” để nâng lên.'],['seg','Đoạn thẳng','pp','Chọn 2 điểm.'],['dash','Nét đứt','','Nhấn vào đoạn thẳng để đổi nét liền / nét đứt.'],['plane','Mặt phẳng','ppp','Chọn 3 điểm để tô mặt phẳng (tam giác).'],['mid','Trung điểm','pp','Chọn 2 điểm.'],['ratio','Điểm theo tỉ lệ','pp','Chọn A, B: lấy M thuộc AB với AM = k·AB (nhập k bên dưới, vd 1/3, 2/3, -1). Sau khi tạo, kéo điểm M để trượt dọc AB.'],['cent','Trọng tâm','ppp','Chọn 3 đỉnh của tam giác.'],['projL','Chiếu lên đường','ppp','Chọn điểm P, rồi 2 điểm A, B của đường thẳng.'],['projP','Chiếu lên mp','pppp','Chọn điểm P, rồi 3 điểm A, B, C của mặt phẳng.'],['inter','Giao 2 đường','pppp','Chọn đường 1 (2 điểm hoặc nhấn vào 1 đường thẳng) rồi chọn đường 2 (2 điểm hoặc 1 đường thẳng).'],['interLP','Giao đường – mp','ppppp','Chọn đường thẳng (2 điểm hoặc nhấn trực tiếp vào 1 đường thẳng), rồi chọn 3 điểm của mặt phẳng để dựng giao điểm.'],['interPP','Giao tuyến 2 mp','pppppp','Chọn 3 điểm của mặt phẳng 1 rồi 3 điểm của mặt phẳng 2 (có thể chọn lại điểm chung, vd (SAB) và (SCD)) để dựng giao tuyến.'],['parL','Đường song song','ppp','Chọn 1 điểm P, rồi chọn 2 điểm A, B (hoặc nhấn trực tiếp vào 1 đường thẳng) để dựng đường thẳng qua P song song đường đó.'],['del','Xoá','','Nhấn vào điểm hoặc đoạn thẳng để xoá.']];
const PRE=[['Tứ diện S.ABC',['A','B','C','S'],[[-1.6,-1,0],[1.6,-1,0],[0,1.8,0],[0,.3,2.6]],[[0,1,2],[3,0,1],[3,1,2],[3,2,0]]],
['Chóp S.ABCD',['A','B','C','D','S'],[[-1.6,-1.6,0],[1.6,-1.6,0],[1.6,1.6,0],[-1.6,1.6,0],[0,0,2.8]],[[0,1,2,3],[4,0,1],[4,1,2],[4,2,3],[4,3,0]]],
['Lăng trụ',['A','B','C',"A'","B'","C'"],[[-1.6,-1,0],[1.6,-1,0],[0,1.6,0],[-1.6,-1,2.4],[1.6,-1,2.4],[0,1.6,2.4]],[[0,1,2],[3,4,5],[0,1,4,3],[1,2,5,4],[2,0,3,5]]],
['Hình hộp',['A','B','C','D',"A'","B'","C'","D'"],[[-1.6,-1.2,0],[1.6,-1.2,0],[1.6,1.2,0],[-1.6,1.2,0],[-1.6,-1.2,2.4],[1.6,-1.2,2.4],[1.6,1.2,2.4],[-1.6,1.2,2.4]],[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]],
['Tứ diện đều',['A','B','C','D'],[[-1.5,-.866,0],[1.5,-.866,0],[0,1.732,0],[0,0,2.449]],[[0,1,2],[3,0,1],[3,1,2],[3,2,0]]],
['Hình lập phương',['A','B','C','D',"A'","B'","C'","D'"],[[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0],[-1,-1,2],[1,-1,2],[1,1,2],[-1,1,2]],[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]]];
function preset(i){const[,n,c,f]=PRE[i];O3=[];pick3=[];rstCam();const P=n.map((s,j)=>({k:'p',name:s,x:c[j][0],y:c[j][1],z:c[j][2]}));O3.push(...P);O3.push({k:'S',refs:P,faces:f.map(a=>a.map(j=>P[j])),kind:KIND[i][0],bases:KIND[i][1]})}
function mkTrap(){const d=buildTrapData();O3=[];pick3=[];rstCam();const P=d.names.map((s,j)=>({k:'p',name:s,x:d.coords[j][0],y:d.coords[j][1],z:d.coords[j][2]}));O3.push(...P);O3.push({k:'S',refs:P,faces:d.faces.map(a=>a.map(j=>P[j])),kind:d.kind,bases:d.bases,sub:d.sub})}
const vv=()=>{const c=Math.cos(pit);return[c*Math.sin(yaw),-c*Math.cos(yaw),Math.sin(pit)]},rr=()=>[Math.cos(yaw),Math.sin(yaw),0],uu=()=>{const v=vv(),r=rr();return[-v[2]*r[1],v[2]*r[0],v[0]*r[1]-v[1]*r[0]]};
const vec3=()=>({V,sub,add,mul,dot,cross,nl,cen});
function pr(p){const a=Array.isArray(p)?p:V(p),r=rr(),u=uu(),x=a[0]-CT[0],y=a[1]-CT[1],z=a[2]-CT[2];return[W/2+S*(x*r[0]+y*r[1]),H/2-S*(x*u[0]+y*u[1]+z*u[2])]}
function planePos(mx,my,z0){const r=rr(),u=uu(),a=(mx-W/2)/S,b=-(my-H/2)/S,c=b-u[2]*(z0-CT[2]),d=r[0]*u[1]-r[1]*u[0];return[(a*u[1]-r[1]*c)/d+CT[0],(r[0]*c-u[0]*a)/d+CT[1]]}
function upd3(){const vc=vec3();for(const o of O3)if(o.k==='p'&&o.f){let q;
if(o.f==='interLP')q=calcInterLP(o.refs,vc);
else if(o.f==='inter')q=calcInterLL(o.refs,vc);
else{const r=o.refs.map(V);
if(o.f==='mid')q=mul(add(r[0],r[1]),.5);else if(o.f==='ratio')q=add(r[0],mul(sub(r[1],r[0]),o.kv));else if(o.f==='cent')q=cen(r);
else if(o.f==='projL'){const d=sub(r[2],r[1]);q=add(r[1],mul(d,dot(sub(r[0],r[1]),d)/dot(d,d)))}
else if(o.f==='projP'){const n=cross(sub(r[2],r[1]),sub(r[3],r[1]));q=sub(r[0],mul(n,dot(sub(r[0],r[1]),n)/dot(n,n)))}
else q=calcInterLL(o.refs,vc)}
[o.x,o.y,o.z]=q}}
function hitP3(x,y){let b=null,m=13;for(const o of O3)if(o.k==='p'&&isFinite(o.x)&&!o.hid){const s=pr(o),d=Math.hypot(s[0]-x,s[1]-y);if(d<=m){m=d;b=o}}return b}
function hitS3(x,y){const vc=vec3();let b=null,m=8;for(const o of O3)if(o.k==='s'){const e=segEnds(o,vc);if(!e)continue;const a=pr(e[0]),c=pr(e[1]),dx=c[0]-a[0],dy=c[1]-a[1],t=(q=>o.inf?q:Math.max(0,Math.min(1,q)))(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)),d=Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy);if(d<m){m=d;b=o}}return b}
function click3(x,y){const t=tool3;if(t==='sel')return;
if(t==='pt'){const q=planePos(x,y,0);O3.push({k:'p',x:sn3(q[0]),y:sn3(q[1]),z:0,name:nm(O3.filter(o=>o.k==='p'))});return}
if(t==='asel')return;
if(t==='hide'){const p=hitP3(x,y);if(p)p.hid=true;return}
if(t==='ren'){const p=hitP3(x,y);if(p){const r=cv.getBoundingClientRect(),q=pr(p);showCM(r.left+q[0]+12,r.top+q[1]+12,'p',p,x,y);setTimeout(()=>{const i=$('#lb');if(i){i.focus();i.select()}},0)}return}
if(t==='dash'){const s=hitS3(x,y);if(s)s.dash=!s.dash;return}
if(t==='del'){const ms=O3.filter(o=>o.k==='M'),i=Math.floor((y-12)/18);if(false){O3=O3.filter(o=>o!==ms[i]);return}const o=hitP3(x,y)||hitS3(x,y);if(o)O3=del(O3,o);return}
if(t==='interPP'){const p=hitP3(x,y);if(!p)return;
if(pick3.length<3){if(pick3.includes(p))return;pick3.push(p);$('#st').textContent=pick3.length<3?`Mặt phẳng 1: ${pick3.map(q=>q.name).join(', ')} (${pick3.length}/3)`:`Đã chọn mp1 (${pick3.map(q=>q.name).join('')}) — chọn 3 điểm mặt phẳng 2 (0/3)`;return}
if(pick3.slice(3).includes(p))return;pick3.push(p);
if(pick3.length<6){$('#st').textContent=`mp1 (${pick3.slice(0,3).map(q=>q.name).join('')}), mp2: ${pick3.slice(3).map(q=>q.name).join(', ')} (${pick3.length-3}/3)`;return}
const r=pick3;pick3=[];const seg={k:'s',f:'interPP',inf:true,refs:r};
if(!segEnds(seg,vec3())){$('#st').textContent='Hai mặt phẳng song song, trùng nhau hoặc có 3 điểm thẳng hàng — không dựng được giao tuyến.';return}
O3.push(seg);$('#st').textContent=`Đã dựng giao tuyến của (${r.slice(0,3).map(q=>q.name).join('')}) và (${r.slice(3).map(q=>q.name).join('')}).`;return}
if(t==='interLP'){const hasLine=(pick3.length>=1&&pick3[0].k==='s')||pick3.length>=2,p=hitP3(x,y);
if(!hasLine){if(pick3.length===0&&!p){const s=hitS3(x,y);if(s){pick3.push(s);$('#st').textContent='Đã chọn đường thẳng — chọn 3 điểm của mặt phẳng (0/3)';return}}
if(!p||pick3.includes(p))return;pick3.push(p);$('#st').textContent=pick3.length===1?`Đường thẳng: ${p.name} (1/2) — chọn điểm thứ 2`:`Đã chọn đường ${pick3[0].name}${pick3[1].name} — chọn 3 điểm của mặt phẳng (0/3)`;return}
const off=pick3[0].k==='s'?1:2,pl=pick3.slice(off);if(!p||pl.includes(p))return;pick3.push(p);const pl2=pick3.slice(off);
if(pl2.length<3){$('#st').textContent=`Mặt phẳng: ${pl2.map(q=>q.name).join(', ')} (${pl2.length}/3)`;return}
const r=pick3;pick3=[];const q=calcInterLP(r,vec3());
if(!isFinite(q[0])){$('#st').textContent='Đường thẳng song song hoặc nằm trong mặt phẳng — không có giao điểm duy nhất.';return}
const pt={k:'p',f:'interLP',refs:r,x:q[0],y:q[1],z:q[2],name:nm(O3.filter(o=>o.k==='p'))};O3.push(pt);
$('#st').textContent=`Đã dựng giao điểm ${pt.name} với mặt phẳng (${pl2.map(w=>w.name).join('')}).`;return}
if(t==='parL'){const p=hitP3(x,y);
if(pick3.length===0){if(!p)return;pick3.push(p);$('#st').textContent=`Qua điểm ${p.name} — chọn 2 điểm (hoặc nhấn vào 1 đường thẳng) để dựng đường song song.`;return}
if(pick3.length===1&&!p){const s=hitS3(x,y);if(s){const r=[pick3[0],s];pick3=[];const seg={k:'s',f:'parL',inf:true,refs:r};if(!segEnds(seg,vec3())){$('#st').textContent='Đường thẳng tham chiếu không hợp lệ.';return}O3.push(seg);$('#st').textContent=`Đã dựng đường thẳng qua ${r[0].name} song song với đường đã chọn.`;return}}
if(!p||(pick3.length===2&&pick3[1]===p))return;pick3.push(p);
if(pick3.length<3){$('#st').textContent=`Qua ${pick3[0].name}, song song với đường qua ${pick3[1].name}… — chọn điểm thứ 2.`;return}
const r=pick3;pick3=[];O3.push({k:'s',f:'parL',inf:true,refs:r});$('#st').textContent=`Đã dựng đường thẳng qua ${r[0].name} song song với ${r[1].name}${r[2].name}.`;return}
if(t==='inter'){let cnt=0,curP=null;for(const x0 of pick3){if(x0.k==='s'){cnt++;curP=null}else if(curP){cnt++;curP=null}else curP=x0}
const p=hitP3(x,y);if(!curP&&!p){const s=hitS3(x,y);if(!s||pick3.includes(s))return;pick3.push(s);cnt++}
else if(p&&p!==curP){pick3.push(p);if(curP){cnt++;curP=null}else curP=p}else return;
if(cnt<2){$('#st').textContent=cnt===0?`Đường 1: ${curP.name} (1/2) — chọn điểm thứ 2`:curP?`Đường 2: ${curP.name} (1/2) — chọn điểm thứ 2`:'Đã chọn đường 1 — chọn đường 2 (2 điểm hoặc nhấn vào 1 đường thẳng)';return}
const r=pick3;pick3=[];const q=calcInterLL(r,vec3());if(!isFinite(q[0])){$('#st').textContent='Hai đường thẳng song song hoặc trùng nhau.';return}
const pt={k:'p',f:'inter',refs:r,x:q[0],y:q[1],z:q[2],name:nm(O3.filter(o=>o.k==='p'))};O3.push(pt);$('#st').textContent=`Đã dựng giao điểm ${pt.name}.`;return}
const need=T3.find(a=>a[0]===t)[2],p=hitP3(x,y);if(!p||(MT.includes(t)?pick3[pick3.length-1]===p:pick3.includes(p)))return;pick3.push(p);$('#st').textContent='Đã chọn: '+pick3.map(q=>q.name).join(', ')+' ('+pick3.length+'/'+need.length+')';if(pick3.length<need.length)return;const r=pick3;pick3=[];
if(t==='seg')O3.push({k:'s',refs:r});else if(t==='line2')O3.push({k:'s',inf:true,refs:r});else if(t==='plane')O3.push({k:'F',refs:r});else if(MT.includes(t))O3.push({k:'M',m:t,refs:r});else if(t==='right')O3.push({k:'R',refs:r});
else{let kv=1/2;if(t==='ratio'){const s=kStr.split('/').map(Number);kv=s.length>1?s[0]/s[1]:s[0];if(!isFinite(kv))kv=.5}
O3.push({k:'p',f:t,refs:r,kv,x:0,y:0,z:0,name:nm(O3.filter(o=>o.k==='p'))})}}
const MT=['dist','distL','distP','ang','angL','angLP','angPP'],nl=a=>Math.sqrt(dot(a,a)),dg=x=>Math.acos(Math.max(-1,Math.min(1,x)))*180/Math.PI;
T3.splice(T3.length-1,0,['dist','Khoảng cách','pp','Chọn 2 điểm: đo độ dài đoạn thẳng.'],['distL','Điểm → đường','ppp','Chọn điểm P, rồi 2 điểm A, B của đường thẳng: đo khoảng cách từ P đến AB.'],['distP','Điểm → mp','pppp','Chọn điểm P, rồi 3 điểm A, B, C của mặt phẳng: đo khoảng cách từ P đến (ABC).'],['ang','Góc ABC','ppp','Chọn A, B (đỉnh góc), C: đo góc ABC.'],['angL','Góc 2 đường','pppp','Chọn A, B (đường AB) rồi C, D (đường CD): đo góc giữa hai đường thẳng.'],['angLP','Góc đường–mp','ppppp','Chọn A, B (đường AB) rồi C, D, E (mặt phẳng): đo góc giữa đường thẳng và mặt phẳng.'],['angPP','Góc 2 mp','pppppp','Chọn A, B, C (mặt phẳng 1) rồi D, E, F (mặt phẳng 2): đo góc giữa hai mặt phẳng. Có thể chọn lại điểm chung.']);
function mval(o){const r=o.refs.map(V),n=o.refs.map(p=>p.name),d=(a,b)=>sub(r[b],r[a]);let v,s,x;
switch(o.m){
case'dist':v=nl(d(0,1));s=n[0]+n[1]+' = '+f2(v);break;
case'distL':{const u=d(1,2);v=nl(cross(d(1,0),u))/nl(u);s='d('+n[0]+', '+n[1]+n[2]+') = '+f2(v);x=add(r[1],mul(u,dot(d(1,0),u)/dot(u,u)));break}
case'distP':{const c=cross(d(1,2),d(1,3));v=Math.abs(dot(d(1,0),c))/nl(c);s='d('+n[0]+', ('+n[1]+n[2]+n[3]+')) = '+f2(v);x=sub(r[0],mul(c,dot(d(1,0),c)/dot(c,c)));break}
case'ang':v=dg(dot(d(1,0),d(1,2))/(nl(d(1,0))*nl(d(1,2))));s='∠'+n[0]+n[1]+n[2]+' = '+f2(v)+'°';break;
case'angL':{const a=d(0,1),b=d(2,3);v=dg(Math.abs(dot(a,b))/(nl(a)*nl(b)));s='('+n[0]+n[1]+', '+n[2]+n[3]+') = '+f2(v)+'°';break}
case'angLP':{const a=d(0,1),c=cross(d(2,3),d(2,4));v=90-dg(Math.abs(dot(a,c))/(nl(a)*nl(c)));s='('+n[0]+n[1]+', ('+n[2]+n[3]+n[4]+')) = '+f2(v)+'°';break}
default:{const a=cross(d(0,1),d(0,2)),b=cross(d(3,4),d(3,5));v=dg(Math.abs(dot(a,b))/(nl(a)*nl(b)));s='(('+n[0]+n[1]+n[2]+'), ('+n[3]+n[4]+n[5]+')) = '+f2(v)+'°'}}
return{v,s,x,r}}
function drawM(){const ms=O3.filter(o=>o.k==='M');g.lineWidth=1.8;g.strokeStyle=col.dp;g.fillStyle=col.dp;
ms.forEach((o,i)=>{const m=mval(o);let a,b;
if(o.m==='dist'){a=m.r[0];b=m.r[1]}else if(o.m==='distL'||o.m==='distP'){a=m.r[0];b=m.x}
if(a){line3(a,b,true);const s=pr(mul(add(a,b),.5));g.fillText(vn(m.v),s[0]+6,s[1]-6);if(m.x){const f=pr(b);g.fillRect(f[0]-3,f[1]-3,6,6)}}
if(o.m==='ang'){const B=m.r[1],u=sub(m.r[0],B),w=sub(m.r[2],B),lu=nl(u),lw=nl(w),R=Math.min(.6,lu/3,lw/3),pts=[];for(let k=0;k<=16;k++){const q=add(mul(u,(1-k/16)/lu),mul(w,k/16/lw));pts.push(add(B,mul(q,R/(nl(q)||1))))}
g.beginPath();pts.forEach((p,k)=>{const s=pr(p);k?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1])});g.stroke();const s=pr(pts[8]);g.fillText(vn(m.v)+'°',s[0]+6,s[1]-4)}
})}
function line3(a,b,dash){const p=pr(a),q=pr(b);g.setLineDash(dash?[7,5]:[]);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();g.setLineDash([])}
function poly3(l,al){g.globalAlpha=al;g.fillStyle=col.ac;g.beginPath();l.forEach((p,i)=>{const s=pr(p);i?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1])});g.fill();g.globalAlpha=1}
function draw3(){upd3();const vc=vec3();SEL=SEL.filter(p=>O3.includes(p)&&!p.hid);const v=vv();g.lineWidth=1.5;
if(opt.axes){g.strokeStyle=col.mut;g.fillStyle=col.mut;[[[1,0,0],'x'],[[0,1,0],'y'],[[0,0,1],'z']].forEach(([d,n])=>{line3([0,0,0],mul(d,3.4),false);const s=pr(mul(d,3.5));g.fillText(n,s[0]+3,s[1]-3)})}
if(opt.g3){g.strokeStyle=col.gr;g.lineWidth=1;for(let i=-5;i<=5;i++){line3([i,-5,0],[i,5,0],false);line3([-5,i,0],[5,i,0],false)}}
for(const o of O3){if(o.k==='F')poly3(o.refs,.16);if(o.k==='S')o.faces.forEach(f=>poly3(f,.05))}
if(tool3==='interPP'&&pick3.length>=3)poly3(pick3.slice(0,3),.13);
g.lineWidth=2;g.strokeStyle=col.fg;
for(const o of O3){if(o.k==='s'){const e=segEnds(o,vc);if(!e)continue;g.strokeStyle=o.c||(o.f==='interPP'?'#dc2626':o.f==='parL'?'#0891b2':col.fg);if(o.inf){const A=e[0],B=e[1],d=sub(B,A),ex=mul(d,12/(nl(d)||1));line3(sub(A,ex),add(B,ex),o.dash)}else line3(e[0],e[1],o.dash);g.strokeStyle=col.fg}
if(o.k==='F'){for(let i=0;i<3;i++)line3(o.refs[i],o.refs[(i+1)%3],false)}
if(o.k==='S'){const c=cen(o.refs),E=new Map();for(const f of o.faces){let n=cross(sub(V(f[1]),V(f[0])),sub(V(f[2]),V(f[0])));if(dot(n,sub(cen(f),c))<0)n=mul(n,-1);const fr=dot(n,v)>0;
for(let i=0;i<f.length;i++){const a=f[i],b=f[(i+1)%f.length],ia=o.refs.indexOf(a),ib=o.refs.indexOf(b),key=Math.min(ia,ib)+'-'+Math.max(ia,ib),e=E.get(key);E.set(key,{a,b,fr:(e&&e.fr)||fr})}}
for(const e of E.values())line3(e.a,e.b,!e.fr)}}
for(const o of O3){const anc=interLPExtAnchor(o,vc);if(anc){g.save();g.lineWidth=1.4;g.strokeStyle=o.c||col.dp;g.globalAlpha=.75;line3(anc,V(o),true);g.restore()}}
for(const pk of pick3)if(pk&&pk.k==='s'){const e=segEnds(pk,vc);if(e){g.save();g.lineWidth=3.2;g.strokeStyle=col.dp;if(pk.inf){const d=sub(e[1],e[0]),ex=mul(d,12/(nl(d)||1));line3(sub(e[0],ex),add(e[1],ex),false)}else line3(e[0],e[1],false);g.restore()}}
drawC3();drawM();drawR3();drawV3();LS=LS.filter(p=>O3.includes(p)&&!p.hid);for(const o of O3)if(o.k==='p'&&isFinite(o.x)&&!o.hid){const s=pr(o);g.fillStyle=o.c||(o.f?col.dp:col.ac);g.beginPath();g.arc(s[0],s[1],4.5,0,7);g.fill();
if(SEL.includes(o)){g.strokeStyle=col.ac;g.lineWidth=2.2;g.beginPath();g.arc(s[0],s[1],11,0,7);g.stroke();g.strokeStyle=col.fg}if(pick3.includes(o)){g.strokeStyle=col.dp;g.beginPath();g.arc(s[0],s[1],9,0,7);g.stroke();g.strokeStyle=col.fg}
drawPtLabel(o)}}

/* ================= UI ================= */
let kStr='1/2',pm=-1,cm=null,lp=null,lpx=0,lpy=0;
const TL=()=>mode==='2d'?T2:T3,cur=()=>mode==='2d'?tool2:tool3,COLS=['#2563eb','#dc2626','#16a34a','#e07b00','#9333ea','#0891b2','#111827','#ec4899'],lab=o=>o.hl?'':(o.lb!=null?o.lb:o.name);
const RT=['right','Góc vuông','ppp','Chọn A, B (đỉnh), C: đánh dấu góc vuông ABC (ô vuông nhỏ tại B; hiện nét đứt xám nếu góc không vuông).'];
T2.splice(T2.length-1,0,RT);T3.splice(T3.length-1,0,RT);
const ti=a=>a.map(i=>['t',i]),CK=[['c','snap','Bám điểm nguyên'],['c','co','Hiện toạ độ']];
const MN={'2d':[['Vẽ',ti(['sel','pt','seg','vec','line','circ','right'])],['Dựng hình',ti(['mid','pbis','perp','par','foot','int'])],['Chỉnh sửa',[...ti(['del']),['a','showall','Hiện tất cả điểm ẩn'],['a','clr','Xoá hết']]],['Điểm đặc biệt',[...ti(['par4','mid','cent','orth','ccen','icen']),['c','spc','Vẽ kèm đường tròn'],['c','spp','Hiện bảng cách giải']]],['Ghi chú',[...ti(['text']),['a','img','Chèn ảnh…'],['a','undo','Hoàn tác (Ctrl+Z)'],['a','redo','Làm lại (Ctrl+Y)'],['a','selall','Chọn tất cả (Ctrl+A)']]],['Hiển thị',[['s'],...CK,['c','axes','Trục Oxy'],['c','grid','Lưới'],['c','len','Độ dài']]]],
'3d':[['Vẽ',ti(['sel','pt','seg','line2','dash','plane','right'])],['Dựng hình',[...ti(['mid','ratio']),['k'],...ti(['cent','projL','projP','inter','interLP','interPP','parL'])]],['Đo',ti(['dist','distL','distP','ang','angL','angLP','angPP'])],['Hình mẫu',[...PRE.map((p,i)=>['a','p'+i,p[0]]),['tp']]],['Chóp cụt / Nón cụt',[['f']]],['Hình hộp (4 đỉnh)',[['h']]],['Toạ độ & Vectơ',[['a','cpc','Bảng toạ độ điểm'],['a','cpv','Tính vectơ, góc, diện tích']]],['Chỉnh sửa',[...ti(['ren','hide','del']),['a','hidsel','Ẩn điểm đang chọn'],['a','showall','Hiện tất cả điểm ẩn'],['a','clr','Xoá hết']]],['Ghi chú',[...ti(['text','asel']),['a','img','Chèn ảnh…'],['a','undo','Hoàn tác (Ctrl+Z)'],['a','redo','Làm lại (Ctrl+Y)'],['a','selall','Chọn tất cả (Ctrl+A)']]],['Hiển thị',[['s'],['d'],...CK,['c','axes','Trục toạ độ'],['c','g3','Lưới đáy'],['c','fm','Bảng công thức'],['c','ms','Bảng số đo'],['a','rstp','Đặt lại vị trí các bảng'],['a','rv','Đặt lại góc nhìn'],['a','zi','Phóng to'],['a','zo','Thu nhỏ']]]]};
const SKS=[['def','Mặc định'],['ly','Ô ly vở'],['board','Bảng từ xanh']],DMS=[['xy','Mặt ngang'],['z','Trục Z'],['screen','Song song màn hình']];
const rad=(k,l,L)=>`<b>${l}</b>`+L.map(a=>`<label class="it"><input type="radio" name="${k}" data-r="${k}" value="${a[0]}"${opt[k]===a[0]?' checked':''}> ${a[1]}</label>`).join('');
function hideP(){$('#pp').style.display='none';pm=-1}
function hideCM(){$('#cm').style.display='none';cm=null}
function showP(i,btn){pm=i;const r=btn.getBoundingClientRect(),el=$('#pp');
el.innerHTML=MN[mode][i][1].map(it=>{const k=it[0];
if(k==='t'){const t=TL().find(a=>a[0]===it[1]);return `<button class="it${cur()===it[1]?' on':''}" data-t="${it[1]}">${t[1]}</button>`}
if(k==='a')return `<button class="it" data-a="${it[1]}">${it[2]}</button>`;
if(k==='c')return `<label class="it"><input type="checkbox" data-o="${it[1]}"${opt[it[1]]?' checked':''}> ${it[2]}</label>`;
if(k==='k')return `<label class="it">Hệ số k = <input id="k" value="${kStr}" style="width:64px"></label>`;
if(k==='tp')return '<hr style="border:0;border-top:1px solid var(--bd);margin:6px 0">'+tpHTML();
if(k==='f')return fHTML();if(k==='h')return hHTML();return k==='s'?rad('skin','Giao diện',SKS):rad('dm','Kéo điểm',DMS)}).join('');
el.style.display='block';el.style.left=Math.max(4,Math.min(r.left,innerWidth-260))+'px';el.style.top=r.bottom+4+'px'}
function ui(){hideP();hideCM();const rb=$('#rs').style.display;$('#rs').style.display=mode==='int'&&!IP.big&&IP.rsv!==false?'block':'none';if(rb!==$('#rs').style.display)rs();if(mode==='sol'){uiSol();return}if(mode==='fn'){uiF();return}if(mode==='int'){uiI();return}const t=TL().find(a=>a[0]===cur());
$('#tb').innerHTML=MN[mode].map((m,i)=>`<button class="b" data-mn="${i}">${m[0]} ▾</button>`).join('')+`<span style="color:var(--mut);white-space:nowrap;margin-left:6px">Công cụ: <b style="color:var(--fg)">${t[1]}</b></span>`;$('#st').textContent=t[3];draw()}
function setTool(t){mode==='2d'?(tool2=t,pick2=[]):(tool3=t,pick3=[]);ui()}
function act(a){if(a==='clr'){mode==='2d'?(O2=[],pick2=[]):(O3=[],pick3=[])}else if(a==='rv'){yaw=.5;pit=.45}else if(a==='zi')S*=1.2;else if(a==='zo')S/=1.2;else if(/^ex\d$/.test(a)){doExport(a);return}else if(a==='img'){pickImg();return}else if(a==='undo'){undo();return}else if(a==='redo'){redo();return}else if(a==='selall'){selAll();return}else if(a==='rstp'){document.querySelectorAll('.pnl').forEach(p=>{p.style.left=p.style.top=p.style.right=p.style.bottom='';p.classList.remove('min')})}else if(a==='hidsel'){SEL.forEach(p=>p.hid=true);SEL=[]}else if(a==='showall'){(mode==='2d'?O2:O3).forEach(o=>{if(o.hid)o.hid=false})}else if(a==='cpc'||a==='cpv'){openCP(a==='cpc'?'c':'v');return}else if(a==='mktp'){mkTrap()}else if(a==='mkh'){try{mkBox()}catch(e){$('#st').textContent='⚠ '+e.message;draw();return}}else if(a==='mkf'){const q=FP;mkFrus(Math.max(3,Math.min(12,Math.round(q.n)||4)),Math.max(.2,q.a)||3,Math.max(.1,q.b)||1.5,Math.max(.2,q.h)||2.5)}else if(a==='mkc'){const q=FP;mkCone(Math.max(.2,q.R)||2,Math.max(0,q.r)||0,Math.max(.2,q.hc)||2.5)}else if(a[0]==='p')preset(+a.slice(1));draw()}
$('#top').onclick=e=>{const m=e.target.dataset.m;if(!m)return;mode=m;LS=[];HVL=null;document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.m===m));syncPr();ui()};
$('#tb').onclick=e=>{const b=e.target.closest('[data-mn]');if(!b)return;const open=$('#pp').style.display==='block'&&pm===+b.dataset.mn;hideP();if(!open)showP(+b.dataset.mn,b)};
$('#pp').onclick=e=>{const d=e.target.closest('[data-t],[data-a]');if(!d)return;d.dataset.t?setTool(d.dataset.t):act(d.dataset.a);hideP()};
$('#pp').onchange=e=>{const d=e.target.dataset;if(d.tp){TP[d.tp]=e.target.type==='number'?parseFloat(e.target.value):e.target.value;return}if(d.hs!==undefined){const t=e.target;BP[d.hs]=t.type==='checkbox'?t.checked:t.value;if(d.hs==='nm'){if(BP.nm==='oabc'){const i=BP.l.map(Number).indexOf(0);if(i>=0)BP.v[i]=['0','0','0']}hbSync()}return}if(d.hb!==undefined){hbSet(e.target);return}if(d.o)opt[d.o]=e.target.checked;else if(d.r){opt[d.r]=e.target.value;if(d.r==='skin')document.documentElement.dataset.skin=e.target.value}draw()};
$('#pp').oninput=e=>{if(e.target.id==='k')kStr=e.target.value;if(e.target.dataset.tp&&e.target.type==='number')TP[e.target.dataset.tp]=parseFloat(e.target.value);if(e.target.dataset.f)FP[e.target.dataset.f]=parseFloat(e.target.value);if(e.target.dataset.hb!==undefined)hbSet(e.target)};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#pp,#cm,#tb,#teb')){hideP();hideCM()}});
/* menu chuột phải / nhấn giữ */
const hitR2=(x,y)=>O2.find(o=>o.k==='R'&&Math.hypot(o.refs[1].x-x,o.refs[1].y-y)<16),hitR3=(x,y)=>O3.find(o=>{if(o.k!=='R')return false;const s=pr(o.refs[1]);return Math.hypot(s[0]-x,s[1]-y)<16});
function addAt(x,y){if(mode==='2d')newP(x,y);else{const q=planePos(x,y,0);O3.push({k:'p',x:sn3(q[0]),y:sn3(q[1]),z:0,name:nm(O3.filter(o=>o.k==='p'))})}}
function ctx(cx,cy){const r=cv.getBoundingClientRect(),x=cx-r.left,y=cy-r.top;let t='e',o=null;
if(mode==='2d'){if(o=hitP(x,y)||hitLab(x,y))t='p';else if(o=hitR2(x,y))t='x';else if(o=hitL(x,y))t='l'}
else{if(o=hitP3(x,y)||hitLab(x,y))t='p';else if(o=hitR3(x,y))t='x';else{const ms=O3.filter(q=>q.k==='M'),i=Math.floor((y-12)/18);if(false){o=ms[i];t='x'}else if(o=hitS3(x,y))t='l'}}
showCM(cx,cy,t,o,x,y)}
function showCM(cx,cy,t,o,x,y){cm={t,o,x,y};const sw=COLS.map(c=>`<span class="sw" data-c="${c}" style="background:${c}"></span>`).join('')+'<span class="sw" data-c="" title="Màu mặc định">↺</span><input type="color" id="cc" value="#2563eb" title="Chọn màu khác">';let h;
if(t==='p')h=`<b>Điểm ${o.name}</b><label>Nhãn <input id="lb" type="text" value="${lab(o).replace(/"/g,'&quot;')}" maxlength="14" style="width:90px"></label><label>Cỡ nhãn <input id="lfs" type="number" min="8" max="96" value="${Math.round(o.lfs||ptDefFS())}" style="width:54px"> <button type="button" class="b${o.lbld?' on':''}" id="lbd" style="padding:2px 8px" title="In đậm nhãn"><b>B</b></button></label><div>${sw}</div><label><input type="checkbox" id="sl"${o.hl?'':' checked'}> Hiện nhãn</label><button class="it" data-a="rstl">Đặt lại vị trí nhãn</button><button class="it" data-a="hide">Ẩn điểm</button><button class="it" data-a="del">Xoá điểm</button>`;
else if(t==='l')h=`<b>Đường / đoạn thẳng</b><div>${sw}</div><button class="it" data-a="d0">Nét liền</button><button class="it" data-a="d1">Nét đứt</button><button class="it" data-a="del">Xoá</button>`;
else if(t==='x')h='<b>'+(o.k==='R'?'Góc vuông':'Số đo')+'</b>'+(o.k==='R'?`<div>${sw}</div>`:'')+'<button class="it" data-a="del">Xoá</button>';
else h='<button class="it" data-a="addp">Thêm điểm tại đây</button><button class="it" data-a="showall">Hiện tất cả điểm ẩn</button><button class="it" data-a="clr">Xoá hết</button>'+(mode==='3d'?'<button class="it" data-a="rv">Đặt lại góc nhìn</button>':'');
const el=$('#cm');el.innerHTML=h;el.style.display='block';el.style.left=Math.max(4,Math.min(cx,innerWidth-250))+'px';el.style.top=Math.max(4,Math.min(cy,innerHeight-el.offsetHeight-8))+'px'}
$('#cm').onclick=e=>{const t=e.target,o=cm&&cm.o;const lbBtn=t.closest&&t.closest('#lbd');if(lbBtn&&o){o.lbld=!o.lbld;lbBtn.classList.toggle('on',o.lbld);$('#pr')._sig='';syncPr();draw();return}if(t.dataset.c!==undefined&&o){o.c=t.dataset.c||null;draw();return}const a=t.dataset.a;if(!a)return;
if(a==='del')mode==='2d'?O2=del(O2,o):O3=del(O3,o);else if(a==='hide')o.hid=true;else if(a==='rstl'&&o){o.ldx=7;o.ldy=-7}else if(a==='d0'||a==='d1')o.dash=a==='d1';else if(a==='addp')addAt(cm.x,cm.y);else act(a);hideCM();draw()};
$('#cm').oninput=e=>{const o=cm&&cm.o;if(!o)return;if(e.target.id==='lb'){if(mode==='2d')o.lb=e.target.value}else if(e.target.id==='lfs'){const v=parseFloat(e.target.value);if(v>=8&&v<=96){o.lfs=v;syncPr(true)}}else if(e.target.id==='cc')o.c=e.target.value;draw()};
$('#cm').onchange=e=>{const t=e.target,o=cm&&cm.o;if(t.id==='sl'&&o){o.hl=!t.checked;draw()}else if(t.id==='lb'&&o&&mode==='3d'){renameP(o,t.value);draw()}};
/* góc vuông */
function drawR2(){g.lineWidth=1.6;for(const o of O2)if(o.k==='R'){const[a,b,c]=o.refs,u=[a.x-b.x,a.y-b.y],w=[c.x-b.x,c.y-b.y],lu=Math.hypot(...u),lw=Math.hypot(...w);if(!lu||!lw)continue;const ok=Math.abs(u[0]*w[0]+u[1]*w[1])/(lu*lw)<.01,s=14,p=[b.x+u[0]/lu*s,b.y+u[1]/lu*s],q=[p[0]+w[0]/lw*s,p[1]+w[1]/lw*s],r=[b.x+w[0]/lw*s,b.y+w[1]/lw*s];
g.strokeStyle=o.c||(ok?col.dp:col.mut);g.setLineDash(ok?[]:[3,3]);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.lineTo(r[0],r[1]);g.stroke();g.setLineDash([])}g.strokeStyle=col.fg}
function drawR3(){g.lineWidth=1.8;for(const o of O3)if(o.k==='R'){const[a,b,c]=o.refs.map(V),u=sub(a,b),w=sub(c,b),lu=nl(u),lw=nl(w);if(!lu||!lw)continue;const ok=Math.abs(dot(u,w))/(lu*lw)<.01,s=.35,p=add(b,mul(u,s/lu)),q=add(p,mul(w,s/lw)),r=add(b,mul(w,s/lw));
g.strokeStyle=o.c||(ok?col.dp:col.mut);line3(p,q,!ok);line3(q,r,!ok)}g.strokeStyle=col.fg}
/* con trỏ */
function pos(e){const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
cv.oncontextmenu=e=>{e.preventDefault();clearTimeout(lp);drag2=null;d3=null;ctx(e.clientX,e.clientY)};
cv.onpointerdown=e=>{if(e.button)return;cv.setPointerCapture(e.pointerId);const[x,y]=pos(e);hideCM();hideP();if(mode==='int'||mode==='fn'||mode==='sol'){iDrag=[e.clientX,e.clientY];return}
if(e.pointerType==='touch'&&cur()==='sel'){clearTimeout(lp);lpx=e.clientX;lpy=e.clientY;lp=setTimeout(()=>{lp=null;drag2=null;d3=null;ctx(lpx,lpy)},600)}
if(mode==='2d'){if(tool2==='sel'){const p=hitP(x,y);if(p&&!p.f)drag2={p,dx:p.x-x,dy:p.y-y}}else click2(x,y)}
else{d3={x,y,sx:x,sy:y,mv:false,p:null};const p=hitP3(x,y);if(tool3==='sel'){d3.hit=!!p;if(p)SEL=e.shiftKey||e.ctrlKey?(SEL.includes(p)?SEL.filter(q=>q!==p):[...SEL,p]):[p];$('#st').textContent=SEL.length?'Đang chọn: '+SEL.map(q=>q.name).join(', ')+' (menu Chỉnh sửa → Ẩn điểm đang chọn; giữ Shift để chọn nhiều điểm)':''}if(p&&(!p.f||p.f==='ratio')){const q=planePos(x,y,p.z);d3.p=p;d3.o=[p.x-q[0],p.y-q[1]];d3.acc=V(p)}}draw()};
cv.onpointermove=e=>{if(mode==='int'||mode==='fn'||mode==='sol'){if(iDrag){(mode==='fn'?panF:mode==='sol'?panS:panI)(e.clientX-iDrag[0],e.clientY-iDrag[1]);iDrag=[e.clientX,e.clientY]}return}const[x,y]=pos(e);if(lp&&Math.hypot(e.clientX-lpx,e.clientY-lpy)>8){clearTimeout(lp);lp=null}
if(mode==='2d'){if(drag2){drag2.p.x=sn(x+drag2.dx,org[0]);drag2.p.y=sn(y+drag2.dy,org[1]);draw()}return}
if(!d3)return;const dx=x-d3.x,dy=y-d3.y;if(Math.hypot(x-d3.sx,y-d3.sy)>4)d3.mv=true;
if(d3.p){const p=d3.p;if(p.f==='ratio'){const a=pr(p.refs[0]),b=pr(p.refs[1]),w=[b[0]-a[0],b[1]-a[1]];p.kv=((x-a[0])*w[0]+(y-a[1])*w[1])/(w[0]*w[0]+w[1]*w[1]||1)}
else{const m=e.shiftKey?'z':opt.dm,c=d3.acc;if(m==='z')c[2]=Math.max(-5,Math.min(8,c[2]-dy/(S*Math.cos(pit))));else if(m==='screen'){const r=rr(),u=uu();c[0]+=(dx*r[0]-dy*u[0])/S;c[1]+=(dx*r[1]-dy*u[1])/S;c[2]+=-dy*u[2]/S}else{const q=planePos(x,y,c[2]);c[0]=q[0]+d3.o[0];c[1]=q[1]+d3.o[1]}p.x=sn3(c[0]);p.y=sn3(c[1]);p.z=sn3(c[2])}
$('#st').textContent=p.name+(p.f==='ratio'?`: k = ${vn(p.kv)}`:` (${vn(p.x)}; ${vn(p.y)}; ${vn(p.z)})`)}
else{yaw-=dx*.008;pit=Math.max(.1,Math.min(1.5,pit+dy*.008))}
d3.x=x;d3.y=y;draw()};
cv.onpointerup=e=>{iDrag=null;clearTimeout(lp);lp=null;drag2=null;if(mode==='3d'&&d3){if(!d3.mv&&tool3==='sel'&&!d3.hit)SEL=[];if(!d3.mv&&tool3!=='sel'&&!(tool3==='pt'&&d3.p))click3(...pos(e));if(d3.mv)$('#st').textContent=(T3.find(t=>t[0]===tool3)||[])[3]||'';d3=null;draw()}};
cv.addEventListener('wheel',e=>{if(mode==='sol'){e.preventDefault();zoomS(e);return}if(mode==='fn'){e.preventDefault();zoomF(e);return}if(mode==='int'){e.preventDefault();zoomI(e);return}if(mode==='3d'){e.preventDefault();S=Math.max(20,Math.min(300,S*Math.exp(-e.deltaY*.001)));draw()}},{passive:false});
/* ===== chóp cụt, nón cụt, công thức ===== */
const KIND=[['tet',[0]],['pyr',[0]],['prism',[0,1]],['box',[0,1]],['treg',[0]],['cube',[0,1]]],FP={n:4,a:3,b:1.5,h:2.5,R:2,r:1,hc:2.5};
const fin=(k,l,st)=>`<label class="it">${l} <input data-f="${k}" type="number" step="${st||.5}" min="0" value="${FP[k]}" style="width:70px"></label>`;
function fHTML(){return '<b>Chóp cụt đều</b>'+fin('n','Số cạnh đáy n',1)+fin('a','Cạnh đáy lớn a')+fin('b','Cạnh đáy nhỏ b')+fin('h','Chiều cao h')+'<button class="it" data-a="mkf">Vẽ chóp cụt đều</button><b>Nón cụt</b>'+fin('R','Bán kính đáy lớn R')+fin('r','Bán kính đáy nhỏ r (0 = nón)')+fin('hc','Chiều cao h')+'<button class="it" data-a="mkc">Vẽ nón cụt</button>'}
function mkFrus(n,a,b,h){O3=[];pick3=[];rstCam();const k=2*Math.sin(Math.PI/n),R=a/k,r=b/k,N='ABCDEFGHIJKL',P=[];
for(let j=0;j<2;j++)for(let i=0;i<n;i++){const t=-Math.PI/2-Math.PI/n+2*Math.PI*i/n,q=j?r:R;P.push({k:'p',name:N[i]+(j?"'":''),x:q*Math.cos(t),y:q*Math.sin(t),z:j?h:0})}
const F=[[...Array(n).keys()],[...Array(n).keys()].map(i=>n+i)];for(let i=0;i<n;i++)F.push([i,(i+1)%n,n+(i+1)%n,n+i]);
O3.push(...P);O3.push({k:'S',refs:P,faces:F.map(f=>f.map(j=>P[j])),kind:'frus',bases:[0,1]})}
function mkCone(R,r,h){O3=[];pick3=[];rstCam();const A={k:'p',name:'O',x:0,y:0,z:0},B={k:'p',name:"O'",x:0,y:0,z:h};O3.push(A,B,{k:'C',R,r,refs:[A,B]})}
function drawC3(){g.lineWidth=2;g.strokeStyle=col.fg;const v=vv();for(const o of O3)if(o.k==='C'){const[O,Q]=o.refs.map(V),ax=sub(Q,O),h=nl(ax);if(!h)continue;const a=mul(ax,1/h);let e1=cross(a,[0,0,1]);if(nl(e1)<1e-6)e1=[1,0,0];e1=mul(e1,1/nl(e1));const e2=cross(a,e1),N=64,da=dot(a,v),ev=dot(e1,v),fv=dot(e2,v);
const cr=(c,r,t)=>add(c,add(mul(e1,r*Math.cos(t)),mul(e2,r*Math.sin(t)))),nv=t=>h*(Math.cos(t)*ev+Math.sin(t)*fv)+(o.R-o.r)*da;
for(const[c,r,full]of[[O,o.R,da<0],[Q,o.r,da>0]]){const pt=[];for(let i=0;i<=N;i++)pt.push(cr(c,r,i/N*2*Math.PI));poly3(pt,.05);for(let i=0;i<N;i++)line3(pt[i],pt[i+1],!(full||nv((i+.5)/N*2*Math.PI)>0))}
const rho=Math.hypot(ev,fv),c=-(o.R-o.r)*da/h;if(rho>1e-9&&Math.abs(c)<=rho){const t0=Math.atan2(fv,ev),dt=Math.acos(c/rho);for(const t of[t0+dt,t0-dt])line3(cr(O,o.R,t),cr(Q,o.r,t),false)}
line3(O,Q,true)}}
const areaF=f=>{const p=f.map(V);let c=[0,0,0];for(let i=1;i<p.length-1;i++)c=add(c,cross(sub(p[i],p[0]),sub(p[i+1],p[0])));return nl(c)/2},
distPl=(pt,f)=>{const p=f.map(V),n=cross(sub(p[1],p[0]),sub(p[2],p[0]));return Math.abs(dot(sub(pt,p[0]),n))/nl(n)};
function stats(o){const A=o.faces.map(areaF),Sb=o.bases.map(i=>A[i]),tot=A.reduce((a,b)=>a+b,0),Sd=Sb.reduce((a,b)=>a+b,0),c=cen(o.refs);let V0=0;
for(const f of o.faces){const p=f.map(V);for(let i=1;i<p.length-1;i++)V0+=Math.abs(dot(sub(p[0],c),cross(sub(p[i],c),sub(p[i+1],c))))/6}
const b0=o.faces[o.bases[0]],pt=o.bases.length>1?V(o.faces[o.bases[1]][0]):V(o.refs.find(p=>!b0.includes(p)));
return{A,Sb,Sxq:tot-Sd,Stp:tot,V:V0,h:distPl(pt,b0)}}
/* ===== Bảng kết quả: kéo thả, ẩn/hiện; công thức viết bằng MathML ===== */
const m_i=s=>`<mi>${s}</mi>`,m_n=s=>`<mn>${s}</mn>`,m_o=s=>`<mo>${s}</mo>`,m_t=s=>`<mtext>${s}</mtext>`,m_f=(a,b)=>`<mfrac>${a}${b}</mfrac>`,m_sb=(a,b)=>`<msub>${a}${b}</msub>`,m_sp=(a,b)=>`<msup>${a}${b}</msup>`,m_sq=a=>`<msqrt>${a}</msqrt>`,m_ov=a=>`<mover>${a}<mo>→</mo></mover>`,m_pa=(...a)=>m_o('(')+a.join('')+m_o(')'),m_in=(lo,hi)=>`<msubsup><mo>∫</mo>${lo}${hi}</msubsup>`,ML=s=>`<math>${s}</math>`,Q=(...a)=>a.join(''),
vn=x=>{if(!isFinite(x))return '∞';const r=+(+x).toFixed(4);return String(Object.is(r,-0)?0:r).replace('.',',').replace('-','−')},
pn=s=>String(s).replace(/(\p{L}|\d)('?)/gu,(q,c,p)=>p?`<msup><mi>${c}</mi><mo>′</mo></msup>`:/\d/.test(c)?`<mn>${c}</mn>`:`<mi>${c}</mi>`),
UN=a=>a.in!==undefined?a.in:a.s,AS=a=>a.simple?a.s:m_pa(UN(a)),PAR=a=>a.simple?a.s:m_pa(UN(a)),FA='\u2061';
function toMLn(src){const T=tokenize(src);let p=0;const nx=()=>T[p++],isOp=o=>T[p]&&T[p].op===o,N=(s,x)=>Object.assign({s},x),NM={asin:'arcsin',acos:'arccos',atan:'arctan'};
function expr(){let l=term();while(isOp('+')||isOp('-')){const o=nx().op,r=term();l=N(l.s+m_o(o==='+'?'+':'−')+r.s)}return l}
function term(){let l=un();for(;;){const t=T[p];if(!t)break;if(t.op==='/'){nx();const r=un();l=N(m_f(UN(l),UN(r)));continue}let ex=false;if(t.op==='*'){nx();ex=true}else if(!(t.n!==undefined||t.id||t.op==='('))break;const r=un();l=N(l.s+(ex&&!(l.num&&!r.num)?m_o('·'):'')+r.s)}return l}
function un(){if(isOp('-')){nx();return N(m_o('−')+un().s)}if(isOp('+')){nx();return un()}return pw()}
function pw(){const b=po();if(isOp('^')){nx();const e=un();return b.fn?N(m_sp(m_i(b.fn),UN(e))+m_o(FA)+AS(b.arg)):N(m_sp(b.s,UN(e)))}return b}
function po(){const t=nx();if(!t)throw Error('Biểu thức chưa hoàn chỉnh');if(t.n!==undefined)return N(m_n(String(t.n).replace('.',',')),{num:true,simple:true});
if(t.id==='x')return N(m_i('x'),{simple:true});if(t.id==='pi')return N(m_i('π'),{simple:true});if(t.id==='e')return N(m_i('e'),{simple:true});
if(t.id){let a;if(isOp('(')){nx();a=expr();if(!isOp(')'))throw Error('Thiếu dấu )');nx()}else a=pw();const f=t.id;
if(f==='sqrt')return N(m_sq(UN(a)));if(f==='cbrt')return N(`<mroot>${UN(a)}${m_n(3)}</mroot>`);if(f==='abs')return N(m_o('|')+UN(a)+m_o('|'));if(f==='exp')return N(m_sp(m_i('e'),UN(a)));
const nm=NM[f]||f;return N(m_i(nm)+m_o(FA)+AS(a),{fn:nm,arg:a})}
if(t.op==='('){const a=expr();if(!isOp(')'))throw Error('Thiếu dấu )');nx();return N(m_o('(')+a.s+m_o(')'),{in:a.s})}
if(t.op==='|'){const a=expr();if(!isOp('|'))throw Error('Thiếu dấu |');nx();return N(m_o('|')+a.s+m_o('|'))}
throw Error('Biểu thức không hợp lệ')}
const r=expr();if(p<T.length)throw Error('Thừa ký tự');return r}
const toML=s=>{try{return toMLn(s).s}catch(e){return m_t(esc(s))}};
/* kéo thả, thu gọn, đóng bảng */
let pd=null;
document.addEventListener('pointerdown',e=>{const t=e.target,h=t.closest&&t.closest('.ph');if(!h||t.closest('button,input,select,label'))return;const P=h.closest('.pnl');if(!P)return;const r=P.getBoundingClientRect();pd={P,dx:e.clientX-r.left,dy:e.clientY-r.top};e.preventDefault()});
document.addEventListener('pointermove',e=>{if(!pd)return;const w=$('#w').getBoundingClientRect();let x=e.clientX-pd.dx-w.left,y=e.clientY-pd.dy-w.top;x=Math.max(0,Math.min(w.width-70,x));y=Math.max(0,Math.min(w.height-34,y));const s=pd.P.style;s.left=x+'px';s.top=y+'px';s.right='auto';s.bottom='auto'});
document.addEventListener('pointerup',()=>{pd=null});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pa]');if(!b)return;const P=b.closest('.pnl');if(b.dataset.pa==='min')P.classList.toggle('min');else{P.style.display='none';if(P.id==='fm')opt.fm=false;else if(P.id==='ms')opt.ms=false;else if(P.id==='rs')IP.rsv=false;else if(P.id==='gl')FO.gl=false;else if(P.id==='gk')FO.gk=false;else if(P.id==='gr')FO.gr=false;else if(P.id==='sv')opt.spp=false;else if(P.id==='so')SO.panel=false;else if(P.id==='s3')SO.s3=false}});
$('#msb').onclick=e=>{const i=e.target.dataset&&e.target.dataset.ms;if(i===undefined)return;const ms=O3.filter(q=>q.k==='M');if(ms[+i]){O3=O3.filter(q=>q!==ms[+i]);draw()}};
function mlab(o){const m=mval(o),n=o.refs.map(p=>pn(p.name)),I=m_i,eq=m_o('='),ap=m_o('≈'),dg_=m_o('°'),v=m_n(vn(m.v)),pr_=(...a)=>m_pa(a.join(m_o(',')));
switch(o.m){case'dist':return Q(n[0],n[1],ap,v);case'distL':return Q(I('d'),pr_(n[0],n[1]+n[2]),ap,v);case'distP':return Q(I('d'),pr_(n[0],m_pa(n[1]+n[2]+n[3])),ap,v);
case'ang':return Q(m_o('∠'),n[0],n[1],n[2],ap,v,dg_);case'angL':return Q(pr_(n[0]+n[1],n[2]+n[3]),ap,v,dg_);case'angLP':return Q(pr_(n[0]+n[1],m_pa(n[2]+n[3]+n[4])),ap,v,dg_);
default:return Q(pr_(m_pa(n[0]+n[1]+n[2]),m_pa(n[3]+n[4]+n[5])),ap,v,dg_)}}
function updMS(){const el=$('#ms'),ms=O3.filter(q=>q.k==='M');if(mode!=='3d'||!opt.ms||!ms.length){el.style.display='none';return}el.style.display='block';
const h=ms.map((o,k)=>`<div class="mrow">${ML(mlab(o))}<button class="b pm" data-ms="${k}" title="Xoá số đo">✕</button></div>`).join(''),b=$('#msb');if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}}
function updFM(){updCP();updMS();updF();updSV();updSol();const p3=$('#p3');if(p3)p3.style.display=mode==='int'&&IP.v3?'block':'none';const el=$('#fm');
if(mode!=='3d'||!opt.fm){el.style.display='none';return}const o=[...O3].reverse().find(q=>q.k==='S'||q.k==='C');if(!o){el.style.display='none';return}el.style.display='block';
const I=m_i,Nn=m_n,eq=m_o('='),dt=m_o('·'),pl=m_o('+'),mi_=m_o('−'),pi=I('π'),Vv=I('V'),hh=I('h'),sS=t=>m_sb(I('S'),/^\d$/.test(t)?Nn(t):m_t(t)),Sx=sS('xq'),St=sS('tp'),Sd=sS('đáy'),S1=sS('1'),S2=sS('2'),aa=I('a'),s2=x=>m_sp(x,Nn(2)),
row=(lb,v,u)=>`<div>${ML(lb+m_o(Math.abs(v-Math.round(v))<1e-9?'=':'≈')+Nn(vn(v)))}${u?` <span class="u">${u}</span>`:''}</div>`,L1=x=>`<div>${MD(x)}</div>`;let t,fl,rw;
if(o.k==='C'){const h=nl(sub(V(o.refs[1]),V(o.refs[0]))),R=o.R,r=o.r,l=Math.hypot(h,R-r),cy=Math.abs(R-r)<1e-9,no=r===0,Rr=I('R'),rr_=I('r'),ll=I('l'),Pi=Math.PI;
t=no?'Hình nón':cy?'Hình trụ':'Hình nón cụt';const Sxq=no?Pi*R*l:cy?2*Pi*R*h:Pi*(R+r)*l,Stp=Sxq+(no?Pi*R*R:cy?2*Pi*R*R:Pi*R*R+Pi*r*r),Vol=Pi*h/3*(R*R+R*r+r*r);
fl=no?[Q(Sx,eq,pi,Rr,ll),Q(St,eq,pi,Rr,m_pa(Rr,pl,ll)),Q(Vv,eq,m_f(Nn(1),Nn(3)),pi,s2(Rr),hh),Q(ll,eq,m_sq(Q(s2(hh),pl,s2(Rr))))]:
cy?[Q(Sx,eq,Nn(2),pi,Rr,hh),Q(St,eq,Nn(2),pi,Rr,m_pa(Rr,pl,hh)),Q(Vv,eq,pi,s2(Rr),hh)]:
[Q(Sx,eq,pi,m_pa(Rr,pl,rr_),ll),Q(ll,eq,m_sq(Q(s2(hh),pl,s2(m_pa(Rr,mi_,rr_))))),Q(St,eq,Sx,pl,pi,s2(Rr),pl,pi,s2(rr_)),Q(Vv,eq,m_f(Q(pi,hh),Nn(3)),m_pa(Q(s2(Rr),pl,Rr,rr_,pl,s2(rr_))))];
rw=[row(Rr,R),...(no?[]:[row(rr_,r)]),row(hh,h),row(ll,l),row(Sx,Sxq,'đvdt'),row(St,Stp,'đvdt'),row(Vv,Vol,'đvtt')]}
else{const s=stats(o),k=o.kind,a=nl(sub(V(o.refs[1]),V(o.refs[0]))),P1=sS('P').replace('<mtext>P</mtext>','<mi>P</mi>'),p1=m_sb(I('P'),Nn(1)),p2=m_sb(I('P'),Nn(2));
t={tet:'Hình chóp tam giác',pyr:'Hình chóp',prism:'Hình lăng trụ',cube:'Hình lập phương',treg:'Tứ diện đều',frus:'Hình chóp cụt đều (n = '+(o.faces.length-2)+')',box:'Hình hộp'}[k];if(k==='box')t+=boxType(o);if(o.sub)t+=' ('+o.sub+')';
fl={tet:[Q(Vv,eq,m_f(Nn(1),Nn(3)),dt,Sd,dt,hh),Q(St,eq,Sx,pl,Sd)],pyr:[Q(Vv,eq,m_f(Nn(1),Nn(3)),dt,Sd,dt,hh),Q(St,eq,Sx,pl,Sd)],prism:[Q(Vv,eq,Sd,dt,hh),Q(St,eq,Sx,pl,Nn(2),Sd)],
cube:[Q(Vv,eq,m_sp(aa,Nn(3))),Q(Sx,eq,Nn(4),s2(aa)),Q(St,eq,Nn(6),s2(aa))],treg:[Q(Vv,eq,m_f(Q(m_sp(aa,Nn(3)),m_sq(Nn(2))),Nn(12))),Q(St,eq,s2(aa),m_sq(Nn(3)))],
frus:[Q(Vv,eq,m_f(hh,Nn(3)),m_pa(Q(S1,pl,S2,pl,m_sq(Q(S1,S2))))),Q(Sx,eq,m_f(Q(m_pa(p1,pl,p2),I('d')),Nn(2))),Q(St,eq,Sx,pl,S1,pl,S2)],box:[Q(Vv,eq,Sd,dt,hh),Q(Vv,eq,m_o('|'),m_o('['),m_ov(pn(o.refs[0].name+o.refs[1].name)),m_o(','),m_ov(pn(o.refs[0].name+o.refs[3].name)),m_o(']'),dt,m_ov(pn(o.refs[0].name+o.refs[4].name)),m_o('|')),Q(St,eq,Sx,pl,Nn(2),Sd)]}[k];
rw=k==='frus'?(()=>{const p=o.faces[2].map(V),x=nl(sub(p[1],p[0])),y=nl(sub(p[2],p[3]));return[row(aa,x),row(I('b'),y),row(S1,s.Sb[0],'đvdt'),row(S2,s.Sb[1],'đvdt'),row(hh,s.h),row(I('d'),s.A[2]/((x+y)/2))]})():k==='cube'||k==='treg'?[row(aa,a)]:[row(Sd,s.Sb[0],'đvdt'),row(hh,s.h)];
rw.push(row(Sx,s.Sxq,'đvdt'),row(St,s.Stp,'đvdt'),row(Vv,s.V,'đvtt'))}
$('#fmb').innerHTML=`<b>${t}</b>`+fl.map(L1).join('')+'<hr style="border:0;border-top:1px solid var(--bd);margin:4px 0">'+rw.join('')}
/* ===== Tab Tích phân ===== */
const IP={f:'x^2',g:'0',a:'0',b:'2',mir:true,v3:false,th:360,au:false,lk:true,obj:'f',sty:'s',cf:'',ce:'',cb:'',fs:false,big:false},IV={x0:-1,x1:3,y0:-1,y1:5};
const EXS=[['y = x² trên [0; 2]','x^2','0','0','2'],['y = sin x trên [0; π]','sin(x)','0','0','pi'],['y = √x và y = x² trên [0; 1]','sqrt(x)','x^2','0','1'],['y = x² − 2x trên [0; 3] (cắt trục Ox)','x^2-2x','0','0','3'],['y = 4 − x² và y = x + 2 trên [−2; 1]','4-x^2','x+2','-2','1'],['y = eˣ trên [0; 1]','exp(x)','0','0','1']];
let iDrag=null,IR=null;
const FN={sin:Math.sin,cos:Math.cos,tan:Math.tan,cot:x=>1/Math.tan(x),asin:Math.asin,acos:Math.acos,atan:Math.atan,sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,sqrt:Math.sqrt,cbrt:Math.cbrt,abs:Math.abs,ln:Math.log,log:Math.log10,exp:Math.exp};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),f6=v=>String(+v.toFixed(6)),rat=v=>{if(!isFinite(v))return null;for(let q=1;q<=720;q++){const p=Math.round(v*q);if(Math.abs(p/q-v)<1e-8*Math.max(1,Math.abs(v)))return[p,q]}return null},fr=r=>r[1]===1?String(r[0]):r[0]+'/'+r[1];
function tokenize(src){const s=src.replace(/\s+/g,'').toLowerCase().replace(/π/g,'pi').replace(/√/g,'sqrt').replace(/\*\*/g,'^').replace(/[−–]/g,'-').replace(/×/g,'*').replace(/÷/g,'/').replace(/,/g,'.'),out=[],re=/(\d+\.?\d*|\.\d+)|([a-z]+)|([-+*/^()|])/y,names=[...Object.keys(FN),'pi','e','x'];let i=0;
while(i<s.length){re.lastIndex=i;const m=re.exec(s);if(!m)throw Error('Ký tự không hợp lệ: "'+s[i]+'"');i=re.lastIndex;
if(m[1]!==undefined)out.push({n:parseFloat(m[1])});else if(m[2]){let t=m[2];while(t){const nm=names.filter(n=>t.startsWith(n)).sort((a,b)=>b.length-a.length)[0];if(!nm)throw Error('Không nhận ra "'+t+'"');out.push({id:nm});t=t.slice(nm.length)}}else out.push({op:m[3]})}
return out}
function compile(src){const T=tokenize(src);if(!T.length)throw Error('Chưa nhập hàm');let p=0;const nx=()=>T[p++],isOp=o=>T[p]&&T[p].op===o;
function expr(){let l=term();while(isOp('+')||isOp('-')){const o=nx().op,r=term(),a=l;l=o==='+'?x=>a(x)+r(x):x=>a(x)-r(x)}return l}
function term(){let l=un();for(;;){const t=T[p];if(!t)break;let o;if(t.op==='*'||t.op==='/')o=nx().op;else if(t.n!==undefined||t.id||t.op==='(')o='*';else break;const r=un(),a=l;l=o==='*'?x=>a(x)*r(x):x=>a(x)/r(x)}return l}
function un(){if(isOp('-')){nx();const a=un();return x=>-a(x)}if(isOp('+')){nx();return un()}return pw()}
function pw(){const b=po();if(isOp('^')){nx();const e=un();return x=>Math.pow(b(x),e(x))}return b}
function po(){const t=nx();if(!t)throw Error('Biểu thức chưa hoàn chỉnh');if(t.n!==undefined)return()=>t.n;if(t.id==='x')return x=>x;if(t.id==='pi')return()=>Math.PI;if(t.id==='e')return()=>Math.E;
if(t.id){const f=FN[t.id];let a;if(isOp('(')){nx();a=expr();if(!isOp(')'))throw Error('Thiếu dấu )');nx()}else a=pw();return x=>f(a(x))}
if(t.op==='('){const a=expr();if(!isOp(')'))throw Error('Thiếu dấu )');nx();return a}
if(t.op==='|'){const a=expr();if(!isOp('|'))throw Error('Thiếu dấu |');nx();return x=>Math.abs(a(x))}
throw Error('Biểu thức không hợp lệ gần "'+(t.op||'')+'"')}
const f=expr();if(p<T.length)throw Error('Thừa ký tự trong biểu thức');return f}
function simp(h0,a,b){if(!(b>a))return 0;let cnt=0;const bad='Hàm không xác định hoặc không liên tục trên đoạn đã chọn (tích phân suy rộng chưa được hỗ trợ).',h=x=>{if(++cnt>3e6)throw Error(bad);return h0(x)};
const ad=(a,b,fa,fm,fb,w,eps,dp)=>{const m=(a+b)/2,flm=h((a+m)/2),frm=h((m+b)/2);if(!isFinite(flm+frm))throw Error(bad);const wl=(m-a)/6*(fa+4*flm+fm),wr=(b-m)/6*(fm+4*frm+fb),d=wl+wr-w;if(dp<=0||Math.abs(d)<=15*eps)return wl+wr+d/15;return ad(a,m,fa,flm,fm,wl,eps/2,dp-1)+ad(m,b,fm,frm,fb,wr,eps/2,dp-1)};
let v=0;const K=8;for(let i=0;i<K;i++){const x=a+(b-a)*i/K,y=a+(b-a)*(i+1)/K,fa=h(x),fb=h(y),fm=h((x+y)/2);if(!isFinite(fa+fb+fm))throw Error(bad);v+=ad(x,y,fa,fm,fb,(y-x)/6*(fa+4*fm+fb),1e-12,40)}
if(!isFinite(v))throw Error(bad);return v}
function roots(h,a,b){const N=2000,R=[];let pv=h(a),px=a;if(pv===0)R.push(a);
for(let i=1;i<=N;i++){const x=a+(b-a)*i/N,v=h(x);if(v===0)R.push(x);else if(pv!==0&&pv*v<0){let l=px,r=x,fl=pv;for(let k=0;k<60;k++){const m=(l+r)/2,fm=h(m);if(fm===0){l=r=m;break}if(fl*fm<0)r=m;else{l=m;fl=fm}}R.push((l+r)/2)}pv=v;px=x}
return R.filter((r,i)=>i===0||Math.abs(r-R[i-1])>1e-9)}
const LM=(lo,hi)=>`<span class="lim"><sup>${hi}</sup><sub>${lo}</sub></span>`;
function calcI(){IP.f=$('#fi').value;IP.g=$('#gi').value;IP.a=$('#ai').value;IP.b=$('#bi').value;IP.mir=$('#mir').checked;const box=$('#rsb');
try{const F=compile(IP.f),G=compile(IP.g.trim()||'0'),a=compile(IP.a)(0),b=compile(IP.b)(0);if(!isFinite(a)||!isFinite(b))throw Error('Cận a, b không hợp lệ');if(a>=b)throw Error('Cần a < b');
const d=x=>F(x)-G(x),inn=r=>r.filter(t=>t>a+1e-9&&t<b-1e-9);let gz=true,mixed=false;for(let i=0;i<=400;i++){const x=a+(b-a)*i/400,u=F(x),v=G(x);if(v!==0)gz=false;if(u*v<0)mixed=true}
const rd=inn(roots(d,a,b)),pts=[a,...rd,b],pcs=[];let S=0;for(let i=0;i<pts.length-1;i++){const I=simp(d,pts[i],pts[i+1],1000);pcs.push([pts[i],pts[i+1],I]);S+=Math.abs(I)}
const W=x=>{const u=F(x),v=G(x);return Math.PI*(u*v<0?Math.max(u*u,v*v):Math.abs(u*u-v*v))},p2=[...new Set([a,b,...rd,...inn(roots(F,a,b)),...inn(roots(G,a,b))].map(t=>+t.toFixed(10)))].sort((x,y)=>x-y);let V=0;for(let i=0;i<p2.length-1;i++)V+=simp(W,p2[i],p2[i+1],1000);
IR={F,G,a,b,gz};
const fn=toMLn(IP.f),gn=toMLn(IP.g.trim()||'0'),A_=toML(IP.a),B_=toML(IP.b),X=m_i('x'),fx=m_i('f')+m_pa(X),gx=m_i('g')+m_pa(X),dx=`<mi mathvariant="normal">d</mi>`+X,S_=m_i('S'),V_=m_i('V'),pi=m_i('π'),eq=m_o('='),ap=m_o('≈'),mi_=m_o('−'),ab=x=>m_o('|')+x+m_o('|'),bk=x=>m_o('[')+x+m_o(']'),it=(lo,hi)=>m_in(lo,hi),N=m_n,ia=it(m_i('a'),m_i('b')),ib=it(A_,B_),sc=x=>m_sp(x,N(2)),
D=x=>`<div>${MD(x)}</div>`,yy=(l,r)=>ML(Q(m_i(l),eq,r));
let h=`<div>Miền D giới hạn bởi ${gz?`đồ thị ${yy('y',fn.s)}, trục Ox (${yy('y',N(0))})`:`hai đồ thị ${yy('y',fn.s)} và ${yy('y',gn.s)}`}, các đường thẳng ${ML(Q(X,eq,A_))} và ${ML(Q(X,eq,B_))}.</div>`;
h+='<div style="margin-top:6px"><b>1) Diện tích hình phẳng</b></div>';
h+=D(gz?Q(S_,eq,ia,ab(fx),dx,eq,ib,ab(fn.s),dx):Q(S_,eq,ia,ab(Q(fx,mi_,gx)),dx,eq,ib,ab(Q(fn.s,mi_,PAR(gn))),dx));
if(rd.length){h+=`<div>Nghiệm của phương trình ${ML(gz?Q(fx,eq,N(0)):Q(fx,eq,gx))} trong khoảng ${ML(m_pa(Q(m_i('a'),m_o(';'),m_i('b'))))}: ${ML(Q(X,ap,rd.map(r=>N(vn(r))).join(m_o(';'))))}. Chia đoạn tích phân:</div>`;
for(const c of pcs){const ex=gz?(c[2]>=0?fx:Q(mi_,fx)):(c[2]>=0?Q(fx,mi_,gx):Q(gx,mi_,fx));h+=D(Q(it(N(vn(c[0])),N(vn(c[1]))),m_pa(ex),dx,ap,N(vn(Math.abs(c[2])))))}
h+=D(Q(S_,eq,pcs.map(c=>N(vn(Math.abs(c[2])))).join(m_o('+'))))}
const rs1=rat(S),sres=rs1?(rs1[1]===1?Q(S_,eq,N(rs1[0])):Q(S_,eq,m_f(N(rs1[0]),N(rs1[1])),ap,N(vn(S)))):Q(S_,ap,N(vn(S)));
h+=`<div>Kết quả: <span class="res">${ML(sres)}</span> <span class="u">(đvdt)</span></div>`;
h+='<div style="margin-top:6px"><b>2) Thể tích khối tròn xoay khi quay D quanh trục Ox</b></div>';
h+=D(gz?Q(V_,eq,pi,ia,sc(bk(fx)),dx,eq,pi,ib,sc(PAR(fn)),dx):Q(V_,eq,pi,ia,ab(Q(sc(bk(fx)),mi_,sc(bk(gx)))),dx,eq,pi,ib,ab(Q(sc(PAR(fn)),mi_,sc(PAR(gn)))),dx));
if(!gz&&mixed)h+='<div class="u">Trên các khoảng mà f(x)·g(x) &lt; 0, miền chứa trục Ox nên bán kính trong bằng 0: lấy max{f²; g²} thay cho |f² − g²|.</div>';
const rv=rat(V/Math.PI);let vres;if(rv&&rv[0]!==0){const co=rv[1]===1?(rv[0]===1?'':N(rv[0])):m_f(N(rv[0]),N(rv[1]));vres=Q(V_,eq,co,pi,ap,N(vn(V)))}else vres=Q(V_,rv?eq:ap,N(rv?0:vn(V)));
h+=`<div>Kết quả: <span class="res">${ML(vres)}</span> <span class="u">(đvtt)</span></div><div class="u" style="margin-top:6px">Tích phân tính số (Simpson thích nghi); dấu ≈ là giá trị gần đúng, làm tròn đến 4 chữ số thập phân, dùng dấu phẩy thập phân.</div>`;
box.innerHTML=h;fitI()}catch(e){IR=null;box.innerHTML=`<div style="color:#dc2626">⚠ ${esc(e.message)}</div>`}draw()}
function fitI(){if(!IR)return;const{F,G,a,b}=IR;let lo=0,hi=0;for(let i=0;i<=240;i++){const x=a+(b-a)*i/240;for(const h of[F,G]){const y=h(x);if(isFinite(y)&&Math.abs(y)<1e6){lo=Math.min(lo,y);hi=Math.max(hi,y)}}}
if(IP.mir){const m=Math.max(-lo,hi);lo=-m;hi=m}const dy=(hi-lo)||1,dx=b-a;let x0=a-.2*dx,x1=b+.2*dx;if(x0>0&&x0<1.5*dx)x0=-.1*dx;if(x1<0&&x1>-1.5*dx)x1=.1*dx;Object.assign(IV,{x0,x1,y0:lo-.15*dy,y1:hi+.15*dy})}
function panI(dx,dy){if(IP.v3){if(IP.lk)SP-=dx*.012;else IY-=dx*.01;IPt=Math.max(-1.5,Math.min(1.5,IPt+dy*.01));draw();return}const w=IV.x1-IV.x0,h=IV.y1-IV.y0;IV.x0-=dx/W*w;IV.x1-=dx/W*w;IV.y0+=dy/H*h;IV.y1+=dy/H*h;draw()}
function zoomK(k,mx,my){if(IP.v3){IS=Math.max(.3,Math.min(5,IS/k));draw();return}const w=IV.x1-IV.x0,h=IV.y1-IV.y0,cx=IV.x0+mx*w,cy=IV.y0+my*h;IV.x0=cx-mx*w*k;IV.x1=cx+(1-mx)*w*k;IV.y0=cy-my*h*k;IV.y1=cy+(1-my)*h*k;draw()}
function zoomI(e){if(IP.v3){IS=Math.max(.3,Math.min(5,IS*Math.exp(-e.deltaY*.001)));draw();return}const r=cv.getBoundingClientRect();zoomK(Math.exp(e.deltaY*.0015),(e.clientX-r.left)/W,1-(e.clientY-r.top)/H)}
function drawI(){if(IP.v3){drawS3();return}const{x0,x1,y0,y1}=IV,X=x=>(x-x0)/(x1-x0)*W,Y=y=>H-(y-y0)/(y1-y0)*H,nz=n=>+n.toPrecision(6);
const st=(r,k)=>{const raw=r/k,m=10**Math.floor(Math.log10(raw)),u=raw/m;return(u<1.5?1:u<3.5?2:u<7.5?5:10)*m},sx=st(x1-x0,Math.max(3,W/80)),sy=st(y1-y0,Math.max(3,H/55));
g.lineWidth=1;g.strokeStyle=col.gr;g.beginPath();for(let k=Math.ceil(x0/sx);k*sx<=x1;k++){g.moveTo(X(k*sx),0);g.lineTo(X(k*sx),H)}for(let k=Math.ceil(y0/sy);k*sy<=y1;k++){g.moveTo(0,Y(k*sy));g.lineTo(W,Y(k*sy))}g.stroke();
const Y0=Y(0),ay=Math.max(14,Math.min(H-6,Y0+14)),ax=Math.max(4,Math.min(W-30,X(0)+5));
g.strokeStyle=col.mut;g.fillStyle=col.mut;g.lineWidth=1.5;g.beginPath();if(y0<=0&&y1>=0){g.moveTo(0,Y0);g.lineTo(W,Y0)}if(x0<=0&&x1>=0){g.moveTo(X(0),0);g.lineTo(X(0),H)}g.stroke();g.font='12px system-ui,sans-serif';
for(let k=Math.ceil(x0/sx);k*sx<=x1;k++)if(k)g.fillText(nz(k*sx),X(k*sx)-8,ay);for(let k=Math.ceil(y0/sy);k*sy<=y1;k++)if(k)g.fillText(nz(k*sy),ax,Y(k*sy)-3);
g.fillText('x',W-12,Math.max(12,Y0-6));g.fillText('y',Math.min(W-10,X(0)+6),12);g.fillStyle=col.dp;g.fillText('Ox: trục quay',W-86,Math.max(26,Y0-20));g.font=FT();
if(!IR)return;const{F,G,a,b,gz}=IR;
for(let px=Math.max(0,Math.floor(X(a)));px<Math.min(W,X(b));px++){const x=x0+(px+.5)/W*(x1-x0),u=F(x),v=G(x);if(!isFinite(u)||!isFinite(v))continue;const A=Y(u),B=Y(v);g.globalAlpha=.3;g.fillStyle=col.ac;g.fillRect(px,Math.min(A,B),1.2,Math.abs(A-B)+.5);if(IP.mir){g.globalAlpha=.18;g.fillStyle=col.dp;g.fillRect(px,Math.min(2*Y0-A,2*Y0-B),1.2,Math.abs(A-B)+.5)}}g.globalAlpha=1;
const cv2=(h,c,mir)=>{g.strokeStyle=c;g.lineWidth=mir?1.2:2.4;g.setLineDash(mir?[5,4]:[]);g.beginPath();let pen=false;for(let px=0;px<=W;px++){const y=h(x0+px/W*(x1-x0));if(!isFinite(y)||Math.abs(y)>1e7){pen=false;continue}const yy=mir?2*Y0-Y(y):Y(y);pen?g.lineTo(px,yy):g.moveTo(px,yy);pen=true}g.stroke();g.setLineDash([])};
cv2(F,col.ac);if(!gz)cv2(G,col.dp);if(IP.mir){cv2(F,col.ac,true);if(!gz)cv2(G,col.dp,true)}
g.strokeStyle=col.fg;g.lineWidth=1.2;g.setLineDash([6,4]);g.beginPath();for(const x of[a,b]){g.moveTo(X(x),0);g.lineTo(X(x),H)}g.stroke();g.setLineDash([]);g.fillStyle=col.fg;g.fillText('x = a',X(a)+4,H-8);g.fillText('x = b',X(b)+4,H-8);
g.fillStyle=col.ac;g.fillText('f(x) = '+IP.f,10,20);if(!gz){g.fillStyle=col.dp;g.fillText('g(x) = '+IP.g,10,38)}}
let IY=0,SP=0,IPt=.35,IS=1,tk=false,H2='';const H3='Trục Ox được cố định nằm ngang: kéo ngang để quay khối quanh Ox, kéo dọc để nghiêng góc nhìn (bỏ chọn "Cố định trục Ox" để xoay tự do). Lăn chuột hoặc ＋/－ để thu phóng. Kéo thanh "Góc quay" để cắt khối và xem mặt cắt, hoặc bật "Tự xoay".';
function tickI(){if(tk)return;tk=true;const f=()=>{if(mode==='int'&&IP.v3&&IP.au){if(IP.lk)SP+=.02;else IY+=.012;draw();requestAnimationFrame(f)}else tk=false};f()}
function drawS3(){if(!IR)return;const{F,a,b}=IR,G=IP.obj==='d'?IR.G:()=>0,gzz=IP.obj!=='d'||IR.gz,M=56,K=48,th=(IP.th||360)*Math.PI/180,xs=[],ro=[],ri=[],ua=[],wa=[];
for(let i=0;i<=M;i++){const x=a+(b-a)*i/M,u=F(x),w=G(x);if(!isFinite(u)||!isFinite(w))return;const lo=Math.min(u,w),hi=Math.max(u,w);xs.push(x);ua.push(u);wa.push(w);if(lo>=0){ro.push(hi);ri.push(lo)}else if(hi<=0){ro.push(-lo);ri.push(-hi)}else{ro.push(Math.max(hi,-lo));ri.push(0)}}
const Rm=Math.max(...ro,1e-9),xc=(a+b)/2,E=Math.max((b-a)/2,Rm),sc=Math.min(W,H)*.4/E*IS,c=Math.cos(IPt),ev=[c*Math.sin(IY),-c*Math.cos(IY),Math.sin(IPt)],rx=[Math.cos(IY),Math.sin(IY),0],uy=[-ev[2]*rx[1],ev[2]*rx[0],ev[0]*rx[1]-ev[1]*rx[0]];
const P=(i,R,t)=>[xs[i]-xc,R*Math.cos(t),R*Math.sin(t)],S2=p=>[W/2+sc*dot(p,rx),H/2-sc*dot(p,uy)],hx=h=>{const m=/^#([0-9a-f]{6})$/i.exec(h);return m?[0,2,4].map(k=>parseInt(m[1].substr(k,2),16)):[37,99,235]},cA=hx(IP.cf||col.ac),cB=cA.map(v=>v*.7),cD=cA.map(v=>v*.55+255*.45),Q=[];
const l0=[ev[0]+uy[0]*.6,ev[1]+uy[1]*.6,ev[2]+uy[2]*.6],ln=nl(l0),lt=l0.map(x=>x/ln),dth=th/K;
const add4=(p,cl,nm)=>{const m=[0,1,2].map(k=>(p[0][k]+p[1][k]+p[2][k]+p[3][k])/4);Q.push({p,cl,sh:.45+.55*Math.abs(dot(nm,lt)),d:dot(m,ev)})};
for(let i=0;i<M;i++)for(let k=0;k<K;k++){const t0=k*dth+SP,t1=t0+dth,tm=(t0+t1)/2,nm=[0,Math.cos(tm),Math.sin(tm)];add4([P(i,ro[i],t0),P(i+1,ro[i+1],t0),P(i+1,ro[i+1],t1),P(i,ro[i],t1)],cA,nm);if(ri[i]>1e-9||ri[i+1]>1e-9)add4([P(i,ri[i],t0),P(i+1,ri[i+1],t0),P(i+1,ri[i+1],t1),P(i,ri[i],t1)],cB,nm)}
for(const i of[0,M])for(let k=0;k<K;k++){const t0=k*dth+SP,t1=t0+dth;add4([P(i,ri[i],t0),P(i,ro[i],t0),P(i,ro[i],t1),P(i,ri[i],t1)],cD,[i?1:-1,0,0])}
if(th<2*Math.PI-.01)for(const t of[SP,SP+th])for(let i=0;i<M;i++)add4([P(i,ri[i],t),P(i,ro[i],t),P(i+1,ro[i+1],t),P(i+1,ri[i+1],t)],cD,[0,-Math.sin(t),Math.cos(t)]);
const bgc=IP.cb||col.bg,bgr=hx(bgc),lum=(.299*bgr[0]+.587*bgr[1]+.114*bgr[2])/255,sv=col.fg;col.fg=lum<.5?'#f3f4f6':'#111827';g.fillStyle=bgc;g.fillRect(0,0,W,H);const ec=IP.ce||col.fg,wf=IP.sty==='w';Q.sort((p,q)=>p.d-q.d);g.lineWidth=wf?.9:.6;g.strokeStyle=ec;g.setLineDash([]);
for(const q of Q){const s=q.sh;g.fillStyle=wf?bgc:`rgb(${q.cl[0]*s|0},${q.cl[1]*s|0},${q.cl[2]*s|0})`;g.beginPath();q.p.forEach((p,k)=>{const o=S2(p);k?g.lineTo(o[0],o[1]):g.moveTo(o[0],o[1])});g.closePath();g.fill();g.globalAlpha=wf?1:.5;g.stroke();g.globalAlpha=1}
g.globalAlpha=.5;g.fillStyle=col.dp;for(let i=0;i<M;i++){g.beginPath();[[i,ua],[i+1,ua],[i+1,wa],[i,wa]].forEach(([j,arr],k)=>{const o=S2([xs[j]-xc,arr[j]*Math.cos(SP),arr[j]*Math.sin(SP)]);k?g.lineTo(o[0],o[1]):g.moveTo(o[0],o[1])});g.fill()}g.globalAlpha=1;
g.strokeStyle=ec;g.lineWidth=2.4;for(const arr of gzz?[ua]:[ua,wa]){g.beginPath();arr.forEach((y,i)=>{const o=S2([xs[i]-xc,y*Math.cos(SP),y*Math.sin(SP)]);i?g.lineTo(o[0],o[1]):g.moveTo(o[0],o[1])});g.stroke()}
const o1=S2([a-xc-(b-a)*.15,0,0]),o2=S2([b-xc+(b-a)*.2,0,0]);g.lineWidth=1.6;g.beginPath();g.moveTo(o1[0],o1[1]);g.lineTo(o2[0],o2[1]);g.stroke();g.fillStyle=col.fg;g.font='13px system-ui,sans-serif';g.fillText('x',o2[0]+5,o2[1]+4);g.fillText('Ox: trục quay',o2[0]-30,o2[1]-9);
g.fillText((IP.obj==='d'?'Quay miền D (f, g) quanh Ox':'Quay đồ thị y = f(x) quanh Ox')+' · góc quay '+Math.round(th*180/Math.PI)+'°',10,H-12);col.fg=sv;g.font=FT()}
function setFS(on){IP.fs=on;const w=$('#w');w.classList.toggle('fs',on);if(on){try{const p=w.requestFullscreen&&w.requestFullscreen();p&&p.catch&&p.catch(()=>{})}catch(e){}}else if(document.fullscreenElement){try{document.exitFullscreen()}catch(e){}}mkP3();rs()}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&IP.fs)setFS(false);else rs()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&IP.fs)setFS(false)});
function mkP3(){const el=$('#p3');if(IP.pc===undefined)IP.pc=innerWidth<600;const cf=IP.cf||col.ac,ce=IP.ce||'#111827',cb=IP.cb||col.bg,sel=(v,k)=>IP[k]===v?' selected':'';
el.innerHTML=`<div class="ph"><b>Khung 3D</b><button class="b" id="p3f">${IP.fs?'✕ Thoát':'⛶ Toàn màn hình'}</button><button class="b" id="p3c">${IP.pc?'▸':'▾'}</button></div><div style="display:${IP.pc?'none':'block'}">
<label>Đối tượng quay<select id="obj"><option value="f"${sel('f','obj')}>Đồ thị y = f(x)</option><option value="d"${sel('d','obj')}>Miền D (f và g)</option></select></label>
<label>Hiển thị<select id="sty"><option value="s"${sel('s','sty')}>Khối đặc</option><option value="w"${sel('w','sty')}>Khung lưới</option></select></label>
<label>Màu nền (mặt khối)<input type="color" id="cf" value="${cf}"></label><label>Màu biên<input type="color" id="ce" value="${ce}"></label><label>Nền khung<span><input type="color" id="cb" value="${cb}"> <button class="b" id="cbr" title="Tự động theo giao diện">↺</button></span></label>
<label>Góc quay<span><input type="range" id="th" min="30" max="360" step="10" value="${IP.th}" style="width:80px"> <span id="thv">${IP.th}°</span></span></label>
<label><span><input type="checkbox" id="lk"${IP.lk?' checked':''}> Cố định trục Ox</span></label><label><span><input type="checkbox" id="au"${IP.au?' checked':''}> Tự xoay</span></label>
<label>Kích thước khung<select id="vsz"><option value="n"${IP.big?'':' selected'}>Cân đối</option><option value="l"${IP.big?' selected':''}>Lớn (ẩn kết quả)</option></select></label></div>`;
el.style.display=mode==='int'&&IP.v3?'block':'none';
$('#p3c').onclick=()=>{IP.pc=!IP.pc;mkP3()};$('#p3f').onclick=()=>setFS(!IP.fs);
$('#obj').onchange=e=>{IP.obj=e.target.value;draw()};$('#sty').onchange=e=>{IP.sty=e.target.value;draw()};
$('#cf').oninput=e=>{IP.cf=e.target.value;draw()};$('#ce').oninput=e=>{IP.ce=e.target.value;draw()};$('#cb').oninput=e=>{IP.cb=e.target.value;draw()};$('#cbr').onclick=()=>{IP.cb='';mkP3();draw()};
$('#th').oninput=e=>{IP.th=+e.target.value;$('#thv').textContent=IP.th+'°';draw()};
$('#lk').onchange=e=>{IP.lk=e.target.checked;if(IP.lk)IY=0;draw()};$('#au').onchange=e=>{IP.au=e.target.checked;if(IP.au&&IP.v3)tickI()};
$('#vsz').onchange=e=>{IP.big=e.target.value==='l';$('#rs').style.display=IP.big?'none':'block';rs()}}
/* ===== Bảng toạ độ & Vectơ ===== */
const CP={open:false,tab:'c',sig:'',v:{u:'',v:'',w:'',k:'2',poly:''},vs:[],html:'',init:false};let CPL=[];
const f4=x=>+(+x).toFixed(4),fvec=a=>'('+a.map(f4).join('; ')+')',VC=['#dc2626','#16a34a','#9333ea'];
function parseVec(s,pl){s=s.trim();if(!s)return null;for(const q of[s,s.toUpperCase()])for(let i=1;i<q.length;i++){const pa=pl.find(p=>p.name===q.slice(0,i)),pb=pl.find(p=>p.name===q.slice(i));if(pa&&pb)return{v:sub(V(pb),V(pa)),from:pa}}
const m=s.replace(/^\(|\)$/g,''),parts=m.includes(';')?m.split(';'):m.split(',');if(parts.length!==3)throw Error('nhập tên 2 điểm (vd AB) hoặc toạ độ (x; y; z)');
return{v:parts.map(t=>{const r=compile(t)(0);if(!isFinite(r))throw Error('toạ độ không hợp lệ');return r}),from:null}}
function parsePoly(s,pl){s=s.replace(/[\s,;-]/g,'').toUpperCase();const out=[];while(s){let f=null;for(const p of pl)if(s.startsWith(p.name)&&(!f||p.name.length>f.name.length))f=p;if(!f)throw Error('không nhận ra "'+s+'"');out.push(f);s=s.slice(f.name.length)}return out}
function calcV(){const pl=O3.filter(o=>o.k==='p'),vs=[],er=[];
for(const k of['u','v','w']){const s=CP.v[k];if(!s.trim())continue;try{const r=parseVec(s,pl);vs.push({k,v:r.v,from:r.from})}catch(e){er.push(k+': '+e.message)}}
CP.vs=vs;let h=er.map(e=>`<div style="color:#dc2626">⚠ ${esc(e)}</div>`).join('');const U=vs.find(o=>o.k==='u'),Vv=vs.find(o=>o.k==='v'),Wv=vs.find(o=>o.k==='w');
const eq=m_o('='),ap=m_o('≈'),N=m_n,vec=k=>m_ov(m_i(k)),nrm=k=>m_o('|')+vec(k)+m_o('|'),tup=a=>m_o('(')+a.map(x=>N(vn(x))).join(m_o(';'))+m_o(')'),dt=m_o('⋅'),cm=m_o(','),br=(...a)=>m_o('[')+a.join(cm)+m_o(']'),mi_=m_o('−'),pl_=m_o('+'),S_=m_i('S'),
D=x=>`<div>${MD(x)}</div>`,R=x=>`<span class="res">${ML(x)}</span>`,sS=t=>m_sb(S_,m_t(t)),sec=(a,x)=>x;
for(const o of vs)h+=D(Q(vec(o.k),eq,tup(o.v),cm,nrm(o.k),ap,N(vn(nl(o.v)))));
let kk=NaN;try{kk=compile(CP.v.k||'1')(0)}catch(e){}
if(U&&isFinite(kk))h+=D(Q(N(vn(kk)),dt,vec('u'),eq,tup(mul(U.v,kk))));
if(U&&Vv){const a=U.v,b=Vv.v,d=dot(a,b),c=cross(a,b),n=nl(c),la=nl(a),lb=nl(b);
h+=D(Q(vec('u'),pl_,vec('v'),eq,tup(add(a,b))))+D(Q(vec('u'),mi_,vec('v'),eq,tup(sub(a,b))));
h+=`<div>${R(Q(vec('u'),dt,vec('v'),ap,N(vn(d))))}</div>`+D(Q(br(vec('u'),vec('v')),eq,tup(c)));
if(la&&lb){const co=d/(la*lb);h+=D(Q(m_i('cos'),m_o('\u2061'),m_pa(vec('u'),cm,vec('v')),eq,m_f(Q(vec('u'),dt,vec('v')),Q(nrm('u'),dt,nrm('v'))),ap,N(vn(co))))+`<div>${R(Q(m_pa(vec('u'),cm,vec('v')),ap,N(vn(dg(co))),m_o('°')))}</div>`}
h+=D(Q(sS('hbh'),eq,m_o('|')+br(vec('u'),vec('v'))+m_o('|'),ap,N(vn(n))))+D(Q(sS('tam giác'),eq,m_f(N(1),N(2)),m_o('|')+br(vec('u'),vec('v'))+m_o('|'),ap,N(vn(n/2))));
h+=Math.abs(d)<1e-9?D(Q(vec('u'),m_o('⊥'),vec('v'))):n<1e-9?D(Q(vec('u'),m_o('∥'),vec('v')))+'<div class="u">u, v cùng phương</div>':''}
if(U&&Vv&&Wv){const t=dot(cross(U.v,Vv.v),Wv.v),mx=Q(br(vec('u'),vec('v')),dt,vec('w'));h+=D(Q(mx,ap,N(vn(t))))+D(Q(sS('hộp'),eq,m_o('|')+mx+m_o('|'),ap,N(vn(Math.abs(t)))))+D(Q(sS('tứ diện'),eq,m_f(N(1),N(6)),m_o('|')+mx+m_o('|'),ap,N(vn(Math.abs(t)/6))))+(Math.abs(t)<1e-9?'<div class="u">u, v, w đồng phẳng</div>':'')}
if(CP.v.poly.trim()){try{const q=parsePoly(CP.v.poly,pl);if(q.length<3)throw Error('cần ít nhất 3 đỉnh');const P0=V(q[0]);let c=[0,0,0],per=0,fl=true;for(let i=1;i<q.length-1;i++)c=add(c,cross(sub(V(q[i]),P0),sub(V(q[i+1]),P0)));for(let i=0;i<q.length;i++)per+=nl(sub(V(q[(i+1)%q.length]),V(q[i])));
const n0=cross(sub(V(q[1]),P0),sub(V(q[2]),P0));if(nl(n0)>1e-9)for(const p of q)if(Math.abs(dot(sub(V(p),P0),n0))/nl(n0)>1e-6)fl=false;const nmL=q.map(p=>pn(p.name)).join('');
h+=D(Q(m_sb(S_,nmL),ap,N(vn(nl(c)/2))))+D(Q(m_sb(m_i('P'),nmL),ap,N(vn(per))))+(fl?'':'<div style="color:#dc2626">Các điểm không đồng phẳng</div>')}catch(e){h+=`<div style="color:#dc2626">⚠ Đa giác: ${esc(e.message)}</div>`}}
CP.html=h||'<div style="color:var(--mut)">Nhập vectơ u, v (và w) để tính.</div>'}
function drawV3(){if(!CP.open||CP.tab!=='v')return;calcV();g.lineWidth=2.6;g.setLineDash([]);
for(const o of CP.vs){const a=o.from?V(o.from):[0,0,0],A=pr(a),B=pr(add(a,o.v)),c=VC['uvw'.indexOf(o.k)],t=Math.atan2(B[1]-A[1],B[0]-A[0]);g.strokeStyle=c;g.fillStyle=c;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke();g.beginPath();g.moveTo(B[0],B[1]);g.lineTo(B[0]-12*Math.cos(t-.4),B[1]-12*Math.sin(t-.4));g.lineTo(B[0]-12*Math.cos(t+.4),B[1]-12*Math.sin(t+.4));g.fill();g.fillText(o.k,(A[0]+B[0])/2+6,(A[1]+B[1])/2-6)}
g.strokeStyle=col.fg;g.fillStyle=col.fg}
function buildCP(pl){const el=$('#cp');
const hd=`<div class="ph" style="margin-bottom:6px"><button class="b${CP.tab==='c'?' on':''}" id="cpc">Toạ độ</button><button class="b${CP.tab==='v'?' on':''}" id="cpv">Vectơ</button><span style="flex:1"></span><button class="b" id="cpx">✕</button></div>`;let body;
if(CP.tab==='c')body=`<table><tr><th></th><th>x</th><th>y</th><th>z</th><th>Hiện</th></tr>`+pl.map((p,i)=>`<tr><td><b>${esc(p.name)}</b></td>`+['x','y','z'].map(c=>`<td><input data-i="${i}" data-c="${c}" value="${f4(p[c])}"${p.f?' disabled title="Điểm dựng, tự tính"':''}></td>`).join('')+`<td><input type="checkbox" data-h="${i}"${p.hid?'':' checked'} title="Hiện/ẩn điểm"></td></tr>`).join('')+`</table><div style="margin-top:6px">Thêm điểm: <input id="an" placeholder="Tên" style="width:38px"> <input id="ax" placeholder="x" style="width:40px"> <input id="ay" placeholder="y" style="width:40px"> <input id="az" placeholder="z" style="width:40px"> <button class="b" id="aa">Thêm</button></div><div style="color:var(--mut);margin-top:4px">Nhập số hoặc biểu thức (vd sqrt(3)/2, 2*pi). Điểm dựng (màu cam) tự tính nên không sửa được.</div>`;
else{if(!CP.init&&pl.length>2){CP.init=true;CP.v.u=pl[0].name+pl[1].name;CP.v.v=pl[0].name+pl[2].name}
body=`<div style="color:var(--mut)">Vectơ: tên 2 điểm (AB, A'B) hoặc toạ độ (x; y; z).</div>`+['u','v','w'].map((k,i)=>`<div style="margin:4px 0"><b style="color:${VC[i]}">${k}</b> = <input data-v="${k}" value="${esc(CP.v[k])}" style="width:160px"></div>`).join('')+`<div>k = <input data-v="k" value="${esc(CP.v.k)}" style="width:44px"> · Đa giác <input data-v="poly" value="${esc(CP.v.poly)}" placeholder="ABCD" style="width:70px"></div><div id="vres" style="margin-top:6px;line-height:1.65"></div>`}
el.innerHTML=hd+body;if(CP.tab==='v'){calcV();const r=$('#vres');r.dataset.h=CP.html;r.innerHTML=CP.html}}
function updCP(){const el=$('#cp');if(mode!=='3d'||!CP.open){el.style.display='none';return}el.style.display='block';const pl=O3.filter(o=>o.k==='p'),sig=CP.tab+'|'+pl.map(p=>p.name+(p.f?'*':'')+(p.hid?'~':'')).join(',');
if(sig!==CP.sig||pl.length!==CPL.length||pl.some((p,i)=>CPL[i]!==p)){CP.sig=sig;CPL=pl;buildCP(pl);return}
if(CP.tab==='c')el.querySelectorAll('input[data-i]').forEach(inp=>{if(document.activeElement!==inp){const v=''+f4(CPL[+inp.dataset.i][inp.dataset.c]);if(inp.value!==v)inp.value=v}});
else{const r=$('#vres');if(r&&r.dataset.h!==CP.html){r.dataset.h=CP.html;r.innerHTML=CP.html}}}
function openCP(t){CP.open=true;CP.tab=t;CP.sig='';draw()}
$('#cp').onclick=e=>{const id=e.target.id;if(id==='cpc')openCP('c');else if(id==='cpv')openCP('v');else if(id==='cpx'){CP.open=false;draw()}
else if(id==='aa'){const pl=O3.filter(o=>o.k==='p'),name=$('#an').value.trim()||nm(pl);if(pl.some(p=>p.name===name)){$('#st').textContent='Tên điểm "'+name+'" đã tồn tại.';return}
try{const c=['#ax','#ay','#az'].map(s=>{const t=$(s).value.trim();return t?compile(t)(0):0});if(c.some(v=>!isFinite(v)))throw 0;O3.push({k:'p',name,x:c[0],y:c[1],z:c[2]});draw()}catch(err){$('#st').textContent='Toạ độ không hợp lệ.'}}};
$('#cp').onchange=e=>{const t=e.target;if(t.dataset.h!==undefined){CPL[+t.dataset.h].hid=!t.checked;draw();return}if(t.dataset.i===undefined)return;const p=CPL[+t.dataset.i];try{const v=compile(t.value)(0);if(!isFinite(v))throw 0;p[t.dataset.c]=v}catch(err){t.value=f4(p[t.dataset.c])}draw()};
$('#cp').oninput=e=>{const k=e.target.dataset.v;if(k){CP.v[k]=e.target.value;draw()}};
/* ===== đổi nhãn, ẩn điểm, đường thẳng qua 2 điểm ===== */
let SEL=[];
T3.splice(T3.length-1,0,['line2','Đường thẳng','pp','Chọn 2 điểm: vẽ đường thẳng kéo dài về hai phía qua A và B.'],['ren','Đổi nhãn','','Nhấn vào điểm để đổi tên/nhãn, nhập xong nhấn Enter.'],['hide','Ẩn điểm','','Nhấn vào điểm để ẩn. Hiện lại: Chỉnh sửa → Hiện tất cả điểm ẩn, hoặc cột "Hiện" trong bảng Toạ độ.']);
function renameP(o,v){v=v.trim();if(!v)return;if(O3.some(q=>q!==o&&q.k==='p'&&q.name===v)){$('#st').textContent='Tên điểm "'+v+'" đã tồn tại.';return}o.name=v;o.lb=null}
$('#cm').onkeydown=e=>{if(e.key==='Enter'&&e.target.id==='lb'){e.target.blur();hideCM()}};
/* ===== Ghi chú: chữ, ảnh; chọn, di chuyển, xoay, đổi cỡ; hoàn tác ===== */
const ANN={'2d':[],'3d':[],'int':[],'fn':[]},IMG=new Map(),UST={},TT=['text','Chữ','','Nhấn vào bảng vẽ để thêm chữ, nhấn đúp vào chữ để sửa. Với "Chọn / kéo": kéo để di chuyển, kéo góc để đổi cỡ, kéo chấm tròn để xoay.'];
let ASL=[],GS=[],AD=null,imgId=0,uid=0;
T2.splice(T2.length-1,0,TT);T3.splice(T3.length-1,0,TT);
const AL=()=>ANN[mode],FNT=o=>`${o.i?'italic ':''}${o.b?'bold ':''}${o.fs}px ${FNT_STACK}`;
function aSize(o){if(o.k==='T')measureRichText(g,o,FNT)}
const toL=(o,x,y)=>{const c=Math.cos(-(o.r||0)),s=Math.sin(-(o.r||0)),dx=x-o.cx,dy=y-o.cy;return[dx*c-dy*s,dx*s+dy*c]},fromL=(o,lx,ly)=>{const c=Math.cos(o.r||0),s=Math.sin(o.r||0);return[o.cx+lx*c-ly*s,o.cy+lx*s+ly*c]};
function aHit(x,y){const l=AL();for(let i=l.length-1;i>=0;i--){const o=l[i];aSize(o);const[lx,ly]=toL(o,x,y);if(Math.abs(lx)<=o.w/2&&Math.abs(ly)<=o.h/2)return o}}
function aHandle(x,y){if(ASL.length!==1||!AL().includes(ASL[0]))return null;const o=ASL[0];aSize(o);for(const[n,lx,ly]of[['rot',0,-o.h/2-24],['nw',-o.w/2,-o.h/2],['ne',o.w/2,-o.h/2],['se',o.w/2,o.h/2],['sw',-o.w/2,o.h/2]]){const p=fromL(o,lx,ly);if(Math.hypot(p[0]-x,p[1]-y)<=9)return n}return null}
function tr2(o){g.beginPath();if(o.f==='circ'){const[c,r]=o.refs;g.arc(c.x,c.y,Math.hypot(r.x-c.x,r.y-c.y),0,7)}else if(o.f==='seg'||o.f==='vec'){const[a,b]=o.refs;g.moveTo(a.x,a.y);g.lineTo(b.x,b.y)}else{const l=L(o),k=4000/(Math.hypot(...l.d)||1);g.moveTo(l.p[0]-l.d[0]*k,l.p[1]-l.d[1]*k);g.lineTo(l.p[0]+l.d[0]*k,l.p[1]+l.d[1]*k)}g.stroke()}
function drawAN(){const l=AL();ASL=ASL.filter(o=>l.includes(o));
for(const o of l){if(o.ed)continue;aSize(o);g.save();g.translate(o.cx,o.cy);g.rotate(o.r||0);
if(o.k==='T'){drawRichText(g,o,FNT,col.fg)}
else{const im=IMG.get(o.iid);if(im&&im.el.complete){g.globalAlpha=o.op==null?1:o.op;g.drawImage(im.el,-o.w/2,-o.h/2,o.w,o.h);g.globalAlpha=1}}g.restore()}
g.textBaseline='alphabetic';g.font=FT();
if(HV&&l.includes(HV)&&!ASL.includes(HV)){g.save();g.translate(HV.cx,HV.cy);g.rotate(HV.r||0);g.strokeStyle=col.ac;g.globalAlpha=.5;g.lineWidth=1;g.setLineDash([3,3]);g.strokeRect(-HV.w/2-2,-HV.h/2-2,HV.w+4,HV.h+4);g.restore()}
for(const o of ASL){g.save();g.translate(o.cx,o.cy);g.rotate(o.r||0);g.strokeStyle=col.ac;g.lineWidth=1.2;g.setLineDash([5,4]);g.strokeRect(-o.w/2,-o.h/2,o.w,o.h);g.restore()}
if(ASL.length===1){const o=ASL[0];g.setLineDash([]);g.fillStyle=col.bg;g.strokeStyle=col.ac;g.lineWidth=1.5;const p0=fromL(o,0,-o.h/2),p1=fromL(o,0,-o.h/2-24);g.beginPath();g.moveTo(p0[0],p0[1]);g.lineTo(p1[0],p1[1]);g.stroke();
for(const[lx,ly,r]of[[0,-o.h/2-24,1],[-o.w/2,-o.h/2],[o.w/2,-o.h/2],[o.w/2,o.h/2],[-o.w/2,o.h/2]]){const p=fromL(o,lx,ly);g.beginPath();r?g.arc(p[0],p[1],6,0,7):g.rect(p[0]-5,p[1]-5,10,10);g.fill();g.stroke()}}
if(mode==='2d'){GS=GS.filter(o=>O2.includes(o));for(const o of GS){g.save();g.strokeStyle=col.ac;g.globalAlpha=.4;g.lineWidth=7;g.lineCap='round';g.setLineDash([]);if(o.k==='p'){if(isFinite(o.x)&&!o.hid){g.beginPath();g.arc(o.x,o.y,9,0,7);g.stroke()}}else if(o.k==='l')tr2(o);g.restore()}}
if(AD&&AD.t==='marq'){g.save();g.setLineDash([4,3]);g.strokeStyle=col.ac;g.fillStyle=col.ac;g.globalAlpha=.1;g.fillRect(AD.x0,AD.y0,AD.x1-AD.x0,AD.y1-AD.y0);g.globalAlpha=1;g.lineWidth=1;g.strokeRect(AD.x0,AD.y0,AD.x1-AD.x0,AD.y1-AD.y0);g.restore()}
g.setLineDash([]);g.lineWidth=2}
/* hoàn tác / làm lại */
function ser(arr){const ix=new Map(arr.map((o,i)=>[o,i]));return arr.map(o=>{const c={};for(const k in o){if(k[0]==='_'||typeof o[k]==='function')continue;const v=o[k];if(k==='refs')c[k]=v.map(r=>ix.get(r));else if(k==='faces')c[k]=v.map(f=>f.map(r=>ix.get(r)));else c[k]=v}return c})}
function deser(a){const arr=a.map(()=>({}));a.forEach((c,i)=>{const o=arr[i];for(const k in c){const v=c[k];if(k==='refs')o[k]=v.map(j=>arr[j]);else if(k==='faces')o[k]=v.map(f=>f.map(j=>arr[j]));else o[k]=Array.isArray(v)?v.slice():v}});return arr}
const snap=()=>JSON.stringify({g:mode==='2d'?ser(O2):mode==='3d'?ser(O3):null,a:ser(AL())}),us=()=>UST[mode]||(UST[mode]={u:[],i:-1});
function pushU(){const s=snap(),S=us();if(S.u[S.i]!==s){S.u.length=S.i+1;S.u.push(s);S.i++;if(S.u.length>60){S.u.shift();S.i--}}}
function restore(str){const d=JSON.parse(str);if(d.g){const arr=deser(d.g);if(mode==='2d')O2=arr;else O3=arr}ANN[mode]=deser(d.a);ASL=[];GS=[];SEL=[];LS=[];HVL=null;pick2=[];pick3=[];CP.sig='';syncPr();draw()}
function undo(){const S=us();pushU();if(S.i>0){S.i--;restore(S.u[S.i])}}
function redo(){const S=us();if(S.i<S.u.length-1){S.i++;restore(S.u[S.i])}}
/* chọn, di chuyển */
function frOf(o,s=new Set()){if(!o||s.has(o))return[];s.add(o);if(o.k==='p'&&!o.f)return[o];return(o.refs||[]).flatMap(r=>frOf(r,s))}
function startMove(x,y){const pts=new Set();for(const o of GS)for(const p of frOf(o))pts.add(p);AD={t:'move',x0:x,y0:y,an:ASL.map(o=>[o,o.cx,o.cy]),pts:[...pts].map(p=>[p,p.x,p.y])}}
function annDown(e){const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,tl=mode==='2d'?tool2:mode==='3d'?tool3:'sel',sh=e.shiftKey||e.ctrlKey||e.metaKey;
if(!['sel','text','del','asel'].includes(tl))return false;const h=tl==='sel'||tl==='asel'?aHandle(x,y):null,o=aHit(x,y);
if(tl==='del'){if(o){cv.setPointerCapture(e.pointerId);ANN[mode]=AL().filter(q=>q!==o);ASL=ASL.filter(q=>q!==o);draw();return true}return false}
hideCM();hideP();cv.setPointerCapture(e.pointerId);
if(tl==='text'){e.preventDefault&&e.preventDefault();LS=[];if(o&&o.k==='T'){ASL=[o];GS=[];syncPr();editT(o)}else addText(x,y);return true}
if(h){LS=[];AD={t:h==='rot'?'rot':'res',o:ASL[0],o0:{...ASL[0]}};return true}
if(o){LS=[];if(sh)ASL=ASL.includes(o)?ASL.filter(q=>q!==o):[...ASL,o];else if(!ASL.includes(o)){ASL=[o];GS=[]}startMove(x,y);syncPr();draw();return true}
if((mode==='2d'||mode==='3d')&&(tl==='sel'||tl==='asel')){const lb=hitDotClose(x,y,8)?null:hitLab(x,y);
if(lb){ASL=[];GS=[];SEL=[];if(sh)LS=LS.includes(lb)?LS.filter(q=>q!==lb):[...LS,lb];else if(!LS.includes(lb))LS=[lb];
AD={t:'lab',x0:x,y0:y,items:LS.map(p=>[p,p.ldx!=null?p.ldx:7,p.ldy!=null?p.ldy:-7])};
$('#st').textContent='Đang chọn nhãn '+LS.map(p=>p.name).join(', ')+' — kéo chuột hoặc nhấn phím mũi tên (↑ ↓ ← →) để di chuyển, chỉnh cỡ/đậm ở bảng Thuộc tính.';
syncPr();draw();return true}}
if(mode==='2d'){const gp=hitP(x,y),gl=gp?null:hitL(x,y),t=gp||gl;
if(t){LS=[];if(sh)GS=GS.includes(t)?GS.filter(q=>q!==t):[...GS,t];else if(!GS.includes(t))GS=[t];ASL=[];startMove(x,y);syncPr();draw();return true}
AD={t:'marq',x0:x,y0:y,x1:x,y1:y,add:sh};if(!sh){GS=[];ASL=[];LS=[]}syncPr();draw();return true}
if((sh||tl==='asel'||(mode==='int'&&IP.msel))&&!(mode==='3d'&&hitP3(x,y))){AD={t:'marq',x0:x,y0:y,x1:x,y1:y,add:sh};if(!sh){ASL=[];LS=[];if(mode==='3d')SEL=[]}syncPr();draw();return true}
if(!sh){ASL=[];LS=[];syncPr()}draw();return false}
function annMove(e){const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,d=AD;
if(d.t==='move'){let dx=x-d.x0,dy=y-d.y0;if(d.pts.length&&opt.snap){const[,px,py]=d.pts[0];dx=sn(px+dx,org[0])-px;dy=sn(py+dy,org[1])-py}for(const[o,cx,cy]of d.an){o.cx=cx+dx;o.cy=cy+dy}for(const[p,px,py]of d.pts){p.x=px+dx;p.y=py+dy}}
else if(d.t==='lab'){const dx=x-d.x0,dy=y-d.y0;for(const[p,ox,oy]of d.items){p.ldx=Math.round(ox+dx);p.ldy=Math.round(oy+dy)}}
else if(d.t==='rot'){const o=d.o;let a=Math.atan2(y-o.cy,x-o.cx)+Math.PI/2;if(e.shiftKey)a=Math.round(a/(Math.PI/12))*Math.PI/12;o.r=a}
else if(d.t==='res'){const o=d.o,[lx,ly]=toL(o,x,y),k=Math.max(Math.abs(lx)/(d.o0.w/2),Math.abs(ly)/(d.o0.h/2),.05);if(o.k==='T')o.fs=Math.max(8,Math.min(300,d.o0.fs*k));else{o.w=d.o0.w*k;o.h=d.o0.h*k}}
else if(d.t==='marq'){d.x1=x;d.y1=y}
syncPr(true);draw()}
function annUp(){const d=AD;AD=null;if(d&&d.t==='marq'){const x0=Math.min(d.x0,d.x1),x1=Math.max(d.x0,d.x1),y0=Math.min(d.y0,d.y1),y1=Math.max(d.y0,d.y1),ins=(x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1;
if(x1-x0>3||y1-y0>3){const ps=new Set(O2.filter(o=>o.k==='p'&&!o.hid&&isFinite(o.x)&&ins(o.x,o.y))),gs=O2.filter(o=>ps.has(o)||(o.k==='l'&&o.refs.some(r=>r.k==='p')&&o.refs.every(r=>r.k!=='p'||ps.has(r))));GS=mode==='2d'?(d.add?[...new Set([...GS,...gs])]:gs):[];const an=AL().filter(o=>ins(o.cx,o.cy));ASL=d.add?[...new Set([...ASL,...an])]:an;if(mode==='3d'){const sp=O3.filter(o=>{if(o.k!=='p'||o.hid||!isFinite(o.x))return false;const q=pr(o);return ins(q[0],q[1])});SEL=d.add?[...new Set([...SEL,...sp])]:sp}}}syncPr();draw()}
/* chữ, ảnh */
const mathBar=setupMathToolbar($('#w'),()=>$('#te'));
function addText(x,y){const o={k:'T',cx:x,cy:y,txt:'Nhập văn bản',fs:18,c:'',b:false,i:false,r:0};aSize(o);o.cx=x+o.w/2;o.cy=y+o.h/2;AL().push(o);ASL=[o];GS=[];syncPr();draw();editT(o,true)}
function placeT(t,o){const s=t.style,tw=Math.max(o.w+14,88),th=Math.max(o.h+4,o.fs*1.3+6);s.left=(o.cx-o.w/2)+'px';s.top=(o.cy-o.h/2)+'px';s.width=tw+'px';s.height=th+'px';s.font=FNT(o);s.color=o.c||col.fg;s.transform=`rotate(${o.r||0}rad)`;mathBar.position()}
function editT(o,isNew){let t=$('#te');if(!t){t=document.createElement('textarea');t.id='te';$('#w').appendChild(t);
t.oninput=()=>{const q=t._o;if(q){q.txt=t.value;aSize(q);placeT(t,q);draw()}};
t.onblur=()=>{const q=t._o;t._o=null;t.style.display='none';mathBar.hide();if(q){q.ed=false;if(!q.txt.trim()){for(const m in ANN)ANN[m]=ANN[m].filter(z=>z!==q);ASL=ASL.filter(z=>z!==q);syncPr()}draw()}};
t.onkeydown=e=>{if(e.key==='Escape')t.blur();e.stopPropagation()}}
if(t._o&&t._o!==o)t.blur();t._o=o;o.ed=true;t.value=o.txt;aSize(o);placeT(t,o);t.style.display='block';mathBar.show();draw();setTimeout(()=>{t.focus();if(isNew)t.select();mathBar.position()},40)}
function addImg(src,x,y){const im=new Image();im.onload=()=>{const id=++imgId;IMG.set(id,{el:im,src});const k=Math.min(1,W*.4/im.naturalWidth,H*.4/im.naturalHeight);pushU();const o={k:'I',iid:id,cx:x==null?W/2:x,cy:y==null?H/2:y,w:im.naturalWidth*k,h:im.naturalHeight*k,r:0,op:1};AL().push(o);ASL=[o];GS=[];syncPr();draw()};im.src=src}
function readImg(fl,x,y){if(!/^image\//.test(fl.type))return;const r=new FileReader();r.onload=()=>addImg(r.result,x,y);r.readAsDataURL(fl)}
function pickImg(){let f=$('#fimg');if(!f){f=document.createElement('input');f.type='file';f.accept='image/*';f.id='fimg';f.style.display='none';document.body.appendChild(f);f.onchange=()=>{const fl=f.files&&f.files[0];if(fl)readImg(fl);f.value=''}}f.click()}
$('#w').addEventListener('dragover',e=>e.preventDefault());
$('#w').addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(f){const r=cv.getBoundingClientRect();readImg(f,e.clientX-r.left,e.clientY-r.top)}});
document.addEventListener('paste',e=>{const it=[...(e.clipboardData&&e.clipboardData.items||[])].find(i=>i.type.startsWith('image/'));if(it&&!/INPUT|TEXTAREA/.test((document.activeElement&&document.activeElement.tagName)||'')){readImg(it.getAsFile());e.preventDefault()}});
/* thao tác trên lựa chọn */
function delSel(){pushU();ANN[mode]=AL().filter(o=>!ASL.includes(o));if(mode==='2d')for(const o of GS)O2=del(O2,o);ASL=[];GS=[];syncPr();draw()}
function dupSel(){pushU();const n=ASL.map(o=>({...o,cx:o.cx+20,cy:o.cy+20,ed:false,_id:0}));AL().push(...n);ASL=n;syncPr();draw()}
function selAll(){ASL=AL().slice();GS=mode==='2d'?O2.filter(o=>o.k==='p'||o.k==='l'):[];syncPr();draw()}
function qa(a){pushU();if(a==='edit'&&ASL[0])editT(ASL[0]);else if(a==='dup')dupSel();else if(a==='del')delSel();else if(a==='front'||a==='back'){const l=AL(),s=ASL.filter(o=>l.includes(o)),rest=l.filter(o=>!s.includes(o));ANN[mode]=a==='front'?[...rest,...s]:[...s,...rest];draw()}}
function nudge(dx,dy){for(const o of ASL){o.cx+=dx;o.cy+=dy}for(const p of new Set(GS.flatMap(o=>frOf(o)))){p.x+=dx;p.y+=dy}for(const p of LS){p.ldx=(p.ldx!=null?p.ldx:7)+dx;p.ldy=(p.ldy!=null?p.ldy:-7)+dy}syncPr(true);draw()}
document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test((document.activeElement&&document.activeElement.tagName)||''))return;const k=e.key,c=e.ctrlKey||e.metaKey;
if(k==='Delete'||k==='Backspace'){if(ASL.length||GS.length){delSel();e.preventDefault()}}else if(c&&/^z$/i.test(k)){e.shiftKey?redo():undo();e.preventDefault()}else if(c&&/^y$/i.test(k)){redo();e.preventDefault()}else if(c&&/^d$/i.test(k)){dupSel();e.preventDefault()}else if(c&&/^a$/i.test(k)){selAll();e.preventDefault()}
else if(c&&/^b$/i.test(k)&&LS.length){pushU();for(const p of LS)p.lbld=!p.lbld;$('#pr')._sig='';syncPr();draw();e.preventDefault()}
else if((k==='+'||k==='='||k==='-')&&LS.length){pushU();const s=k==='-'?-1:1;for(const p of LS)p.lfs=Math.max(8,Math.min(96,(p.lfs||ptDefFS())+s));syncPr(true);draw();e.preventDefault()}
else if(k==='Escape'){ASL=[];GS=[];LS=[];syncPr();draw()}else if(/^Arrow/.test(k)&&(ASL.length||GS.length||LS.length)){pushU();const s=e.shiftKey?10:1;nudge(k==='ArrowLeft'?-s:k==='ArrowRight'?s:0,k==='ArrowUp'?-s:k==='ArrowDown'?s:0);e.preventDefault()}});
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#pp,#cm,#cp,#pr,#tb,#p3'))pushU()},true);
/* bảng thuộc tính */
function syncPr(live){const P=$('#pr'),B=$('#prb');
if(LS.length){const arr=mode==='2d'?O2:mode==='3d'?O3:[];LS=LS.filter(o=>arr.includes(o)&&!o.hid)}
if(!ASL.length&&!LS.length){P.style.display='none';P._sig='';return}
if(LS.length&&!ASL.length){const sig='L:'+LS.map(o=>o._id||(o._id=++uid)).join(',');
if(P._sig!==sig){P._sig=sig;P.style.display='block';const one=LS.length===1,o=LS[0],fs=Math.round(o.lfs||ptDefFS());
B.innerHTML=`<div style="color:var(--mut)">${one?'Nhãn điểm '+esc(o.name):'Đã chọn '+LS.length+' nhãn điểm'}</div>`+(one?`<label>Tên nhãn<input type="text" data-lp="lb" value="${esc(lab(o))}" maxlength="14" style="width:86px"></label>`:'')+`<label>Cỡ chữ<span style="display:flex;gap:3px;align-items:center"><button type="button" class="b" data-lq="f-" title="Giảm cỡ (−)">A−</button><input type="number" data-lp="lfs" min="8" max="96" value="${fs}" style="width:48px"><button type="button" class="b" data-lq="f+" title="Tăng cỡ (+)">A+</button></span></label><label>Kiểu chữ<span><button type="button" class="b${o.lbld?' on':''}" data-lt="lbld" title="In đậm (Ctrl+B)"><b>B</b></button> <button type="button" class="b${o.lit?' on':''}" data-lt="lit" title="In nghiêng"><i>I</i></button></span></label><label>Màu nhãn<span><input type="color" data-lp="lc" value="${o.lc||'#111827'}"> <button type="button" class="b" data-lq="lc0" title="Màu mặc định">↺</button></span></label><div style="margin-top:4px;display:flex;flex-wrap:wrap;gap:4px"><button type="button" class="b" data-lq="rst">Đặt lại vị trí</button><button type="button" class="b" data-lq="all" title="Áp dụng cỡ chữ và kiểu đậm/nghiêng cho tất cả nhãn điểm">Áp dụng tất cả</button></div><div class="u" style="margin-top:4px">Kéo chuột hoặc phím ↑ ↓ ← → để dịch nhãn (Shift + mũi tên đi nhanh).</div>`}
else if(live&&LS.length===1){const o=LS[0],i=B.querySelector('[data-lp="lfs"]');if(i&&document.activeElement!==i)i.value=Math.round(o.lfs||ptDefFS())}return}
const sig=ASL.map(o=>o._id||(o._id=++uid)).join(',');
if(P._sig!==sig){P._sig=sig;P.style.display='block';const one=ASL.length===1,o=ASL[0],T=one&&o.k==='T',I=one&&o.k==='I';
B.innerHTML=`<div style="color:var(--mut)">${one?(T?'Chữ':'Hình ảnh'):'Đã chọn '+ASL.length+' đối tượng'}</div>`+(T?`<div style="margin:4px 0"><button class="b on" data-q="edit" style="width:100%">Sửa chữ &amp; chèn kí hiệu</button></div><label>Cỡ chữ<input type="number" data-p="fs" min="6" max="300" value="${Math.round(o.fs)}"></label><label>Màu<input type="color" data-p="c" value="${o.c||'#111827'}"></label><label>Kiểu<span><button class="b${o.b?' on':''}" data-t="b"><b>B</b></button> <button class="b${o.i?' on':''}" data-t="i"><i>I</i></button></span></label>`:'')+(I?`<label>Rộng (px)<input type="number" data-p="w" min="10" value="${Math.round(o.w)}"></label><label>Độ mờ<input type="range" data-p="op" min="0.1" max="1" step="0.05" value="${o.op==null?1:o.op}" style="width:90px"></label>`:'')+(one?`<label>Xoay (°)<input type="number" data-p="r" step="5" value="${Math.round((o.r||0)*180/Math.PI)}"></label>`:'')+'<div style="margin-top:4px"><button class="b" data-q="dup">Nhân đôi</button> <button class="b" data-q="front">Lên trên</button> <button class="b" data-q="back">Xuống dưới</button> <button class="b" data-q="del">Xoá</button></div>'}
else if(live&&ASL.length===1){const o=ASL[0];for(const k of['r','fs','w']){const i=B.querySelector(`[data-p="${k}"]`);if(i&&document.activeElement!==i)i.value=k==='r'?Math.round((o.r||0)*180/Math.PI):k==='w'?Math.round(o.w||0):Math.round(o.fs||0)}}}
$('#prb').oninput=e=>{const lp=e.target.dataset.lp;if(lp&&LS.length){const v=parseFloat(e.target.value);for(const o of LS){if(lp==='lfs'&&v>=8&&v<=96)o.lfs=v;else if(lp==='lc')o.lc=e.target.value;else if(lp==='lb'&&mode==='2d')o.lb=e.target.value}draw();return}const k=e.target.dataset.p;if(!k||!ASL.length)return;const v=parseFloat(e.target.value);for(const o of ASL){if(k==='r'&&isFinite(v))o.r=v*Math.PI/180;else if(k==='fs'&&o.k==='T'&&v>0)o.fs=v;else if(k==='c'&&o.k==='T')o.c=e.target.value;else if(k==='op'&&o.k==='I')o.op=v;else if(k==='w'&&o.k==='I'&&v>=10){const q=o.h/o.w;o.w=v;o.h=v*q}}draw()};
$('#prb').onchange=e=>{if(e.target.dataset.lp==='lb'&&LS.length===1&&mode==='3d'){renameP(LS[0],e.target.value);$('#pr')._sig='';syncPr();draw()}};
$('#prb').onclick=e=>{const lb=e.target.closest('[data-lt],[data-lq]');if(lb&&LS.length){if(lb.dataset.lt){const k=lb.dataset.lt;for(const o of LS)o[k]=!o[k];$('#pr')._sig='';syncPr();draw();return}const q=lb.dataset.lq;if(q==='f-'||q==='f+'){const s=q==='f-'?-1:1;for(const o of LS)o.lfs=Math.max(8,Math.min(96,(o.lfs||ptDefFS())+s));syncPr(true)}else if(q==='lc0'){for(const o of LS)o.lc=null}else if(q==='rst'){for(const o of LS){o.ldx=7;o.ldy=-7}}else if(q==='all'){const src=LS[0],arr=mode==='2d'?O2:O3;for(const p of arr)if(p.k==='p'){p.lfs=src.lfs||ptDefFS();p.lbld=!!src.lbld;p.lit=!!src.lit;if(src.lc!==undefined)p.lc=src.lc}}draw();return}const b=e.target.closest('[data-t],[data-q]');if(!b)return;if(b.dataset.t){for(const o of ASL)if(o.k==='T')o[b.dataset.t]=!o[b.dataset.t];$('#pr')._sig='';syncPr();draw()}else qa(b.dataset.q)};
/* menu chuột phải cho ghi chú */
const ctx0=ctx;ctx=function(cx,cy){const r=cv.getBoundingClientRect(),o=aHit(cx-r.left,cy-r.top);if(o){if(!ASL.includes(o)){ASL=[o];GS=[];LS=[];syncPr();draw()}const el=$('#cm');cm={t:'a',o,x:cx,y:cy};
el.innerHTML=(o.k==='T'?'<button class="it" data-an="edit">Sửa nội dung</button>':'')+'<button class="it" data-an="dup">Nhân đôi</button><button class="it" data-an="front">Đưa lên trên</button><button class="it" data-an="back">Đưa xuống dưới</button><button class="it" data-an="del">Xoá</button>';
el.style.display='block';el.style.left=Math.max(4,Math.min(cx,innerWidth-250))+'px';el.style.top=Math.max(4,Math.min(cy,innerHeight-el.offsetHeight-8))+'px'}else if(mode!=='int'&&mode!=='fn'&&mode!=='sol')ctx0(cx,cy)};
$('#cm').addEventListener('click',e=>{const a=e.target.dataset&&e.target.dataset.an;if(!a)return;qa(a);hideCM()});
/* móc vào các sự kiện con trỏ */
const od=cv.onpointerdown,om=cv.onpointermove,ou=cv.onpointerup;
cv.onpointerdown=e=>{if(!e.button)pushU();if(annDown(e))return;od(e)};
cv.onpointermove=e=>{if(AD){annMove(e);return}om(e)};
cv.onpointerup=e=>{if(AD){annUp(e);return}ou(e)};
cv.ondblclick=e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,o=aHit(x,y);if(o&&o.k==='T'){ASL=[o];GS=[];LS=[];syncPr();editT(o);return}const lb=hitLab(x,y);if(lb){showCM(e.clientX,e.clientY,'p',lb,x,y);setTimeout(()=>{const i=$('#lb');if(i){i.focus();i.select()}},0)}};
/* ===== chọn bằng khung ở mọi tab, thu phóng bằng chuột / cảm ứng, hiệu ứng rê chuột ===== */
let HV=null,PN=null,WT=0;const PTR=new Map();
T3.splice(T3.length-1,0,['asel','Chọn bằng khung','','Kéo trên vùng trống để vẽ khung chọn ghi chú và điểm (giữ Shift + kéo ở chế độ "Chọn / kéo" cũng được). Lăn chuột trên ghi chú để phóng to / thu nhỏ.']);
function hover(e){if(e.buttons)return;const tl=mode==='2d'?tool2:mode==='3d'?tool3:'sel';if(!['sel','text','asel'].includes(tl)){if(cv.style.cursor)cv.style.cursor='';if(HVL){HVL=null;draw()}return}
const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,h=tl==='text'?null:aHandle(x,y),o=aHit(x,y),lb=(!h&&!o&&tl!=='text'&&!hitDotClose(x,y,8))?hitLab(x,y):null;
cv.style.cursor=h?(h==='rot'?'crosshair':'nwse-resize'):o?(tl==='text'&&o.k==='T'?'text':'move'):lb?'move':'';if(o!==HV||lb!==HVL){HV=o;HVL=lb;draw()}}
cv.addEventListener('wheel',e=>{const r=cv.getBoundingClientRect(),o=aHit(e.clientX-r.left,e.clientY-r.top);if(!o&&!(e.altKey&&ASL.length))return;const tg=o?(ASL.includes(o)?ASL:[o]):ASL;if(!tg.length)return;
const t=Date.now();if(t-WT>500)pushU();WT=t;const k=Math.exp(-e.deltaY*.0015);for(const q of tg){if(q.k==='T')q.fs=Math.max(6,Math.min(300,q.fs*k));else{q.w=Math.max(10,q.w*k);q.h=Math.max(10,q.h*k)}}
if(o&&!ASL.includes(o)){ASL=[o];GS=[]}e.preventDefault();e.stopImmediatePropagation();syncPr(true);draw()},{passive:false,capture:true});
const od2=cv.onpointerdown,om2=cv.onpointermove,ou2=cv.onpointerup;
cv.onpointerdown=e=>{PTR.set(e.pointerId,[e.clientX,e.clientY]);if(PTR.size===2&&ASL.length){const v=[...PTR.values()];PN={d:Math.hypot(v[1][0]-v[0][0],v[1][1]-v[0][1])||1,a:Math.atan2(v[1][1]-v[0][1],v[1][0]-v[0][0]),items:ASL.map(o=>({o,fs:o.fs,w:o.w,h:o.h,r:o.r||0}))};AD=null;pushU();return}if(PN)return;od2(e)};
cv.onpointermove=e=>{if(PTR.has(e.pointerId))PTR.set(e.pointerId,[e.clientX,e.clientY]);
if(PN){const v=[...PTR.values()];if(v.length>=2){const d=Math.hypot(v[1][0]-v[0][0],v[1][1]-v[0][1]),a=Math.atan2(v[1][1]-v[0][1],v[1][0]-v[0][0]),k=d/PN.d;for(const it of PN.items){const o=it.o;if(o.k==='T')o.fs=Math.max(6,Math.min(300,it.fs*k));else{o.w=Math.max(10,it.w*k);o.h=Math.max(10,it.h*k)}o.r=it.r+(a-PN.a)}syncPr(true);draw()}return}
if(!AD)hover(e);om2(e)};
cv.onpointerup=e=>{PTR.delete(e.pointerId);if(PN){if(PTR.size<2)PN=null;return}ou2(e)};
cv.addEventListener('pointercancel',e=>{PTR.delete(e.pointerId);PN=null});
/* ===== Hình hộp theo 4 đỉnh bất kỳ ===== */
const BL=['A','B','C','D',"A'","B'","C'","D'"],BCF=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]],BP={l:[0,1,3,4],v:[['-1.5','-1.5','0'],['1.5','-1.5','0'],['-0.5','1.5','0'],['-1','-1','2.6']]};
let CT=[0,0,1.2];
function rstCam(){if(CT[0]||CT[1]||CT[2]!==1.2){CT=[0,0,1.2];S=80}}
function inv4(M){const n=4,A=M.map((r,i)=>[...r,...[0,1,2,3].map(j=>i===j?1:0)]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;if(Math.abs(A[p][c])<1e-9)return null;[A[c],A[p]]=[A[p],A[c]];const d=A[c][c];A[c]=A[c].map(x=>x/d);for(let r=0;r<n;r++)if(r!==c){const f=A[r][c];A[r]=A[r].map((x,j)=>x-f*A[c][j])}}return A.map(r=>r.slice(n))}
Object.assign(BP,{nm:'abcd',o:true,kd:'gen',int:true,rl:false});
const BLO=['O','A','B','C',"O'","A'","B'","C'"],bnames=()=>BP.nm==='oabc'?BLO:BL,pm_=s=>s.replace("'",'′');
function hbSet(t){const m=t.dataset.hb,i=+m[1];if(m[0]==='l')BP.l[i]=+t.value;else BP.v[i][+m[2]]=t.value}
function hbSync(){document.querySelectorAll('#pp [data-hb]').forEach(el=>{const m=el.dataset.hb,i=+m[1];if(m[0]==='l')el.value=String(BP.l[i]);else el.value=BP.v[i][+m[2]]});document.querySelectorAll('#pp select[data-hb]').forEach(sel=>{[...sel.options].forEach((o,j)=>{o.textContent=pm_(bnames()[j])})})}
function hHTML(){const nm=bnames(),row=i=>`<div style="display:flex;gap:3px;align-items:center;margin:3px 6px"><select data-hb="l${i}">${nm.map((n,j)=>`<option value="${j}"${+BP.l[i]===j?' selected':''}>${pm_(n)}</option>`).join('')}</select>${['x','y','z'].map((c,k)=>`<input data-hb="v${i}${k}" value="${esc(BP.v[i][k])}" placeholder="${c}" style="width:50px">`).join('')}</div>`,ck=(k,l)=>`<label class="it" style="padding:3px 10px"><input type="checkbox" data-hs="${k}"${BP[k]?' checked':''}> ${l}</label>`;
return`<b>Hình hộp theo 4 đỉnh</b><div style="padding:0 8px;color:var(--mut);font-size:11px;max-width:260px">Chọn nhãn của 4 đỉnh bất kỳ và nhập toạ độ x, y, z (số hoặc biểu thức). App tự tính 4 đỉnh còn lại rồi vẽ hình hộp.</div>
<label class="it" style="padding:3px 10px">Tên đỉnh <select data-hs="nm"><option value="abcd"${BP.nm==='abcd'?' selected':''}>ABCD.A′B′C′D′</option><option value="oabc"${BP.nm==='oabc'?' selected':''}>OABC.O′A′B′C′ (O là gốc)</option></select></label>`+ck('o','Thêm điểm O(0; 0; 0) (gốc toạ độ)')+[0,1,2,3].map(row).join('')+
`<b>Toạ độ ngẫu nhiên</b><label class="it" style="padding:3px 10px">Dạng <select data-hs="kd"><option value="gen"${BP.kd==='gen'?' selected':''}>Hình hộp bất kỳ</option><option value="cuboid"${BP.kd==='cuboid'?' selected':''}>Hình hộp chữ nhật</option><option value="cube"${BP.kd==='cube'?' selected':''}>Hình lập phương</option></select></label>`+ck('int','Toạ độ là số nguyên')+ck('rl','Chọn ngẫu nhiên cả nhãn 4 đỉnh')+
'<button class="it" data-hbr="1">🎲 Tạo toạ độ ngẫu nhiên</button><button class="it" data-a="mkh">Vẽ hình hộp</button>'}
function rndBox(){const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),f=BP.int,rv=(a,b)=>f?R(a,b):+(a+Math.random()*(b-a)).toFixed(1),sg=()=>Math.random()<.5?-1:1;let idx=BP.l.map(Number);
if(BP.rl){for(let t=0;t<300;t++){const c=[];while(c.length<4){const i=R(0,7);if(!c.includes(i))c.push(i)}if(inv4(c.map(i=>[1,...BCF[i]]))){idx=c;break}}BP.l=idx}
const A=BP.nm==='oabc'?[0,0,0]:[rv(-3,3),rv(-3,3),rv(-3,3)];let u,w,v;
if(BP.kd==='cube'){const a=Math.max(1,rv(2,5));u=[sg()*a,0,0];w=[0,sg()*a,0];v=[0,0,sg()*a]}else if(BP.kd==='cuboid'){u=[sg()*rv(2,6),0,0];w=[0,sg()*rv(2,6),0];v=[0,0,sg()*rv(2,6)]}
else for(let t=0;t<400;t++){const g=()=>[rv(-4,4),rv(-4,4),rv(-4,4)];u=g();w=g();v=g();if(Math.abs(dot(cross(u,w),v))>=(f?6:4)&&[u,w,v].every(x=>nl(x)>1.2))break}
BP.v=idx.map(i=>{const c=BCF[i];return[0,1,2].map(k=>String(+(A[k]+c[0]*u[k]+c[1]*w[k]+c[2]*v[k]).toFixed(2)))});hbSync()}
function mkBox(){const idx=BP.l.map(Number),BN=bnames();if(new Set(idx).size<4)throw Error('4 đỉnh phải có nhãn khác nhau.');
const inv=inv4(idx.map(i=>[1,...BCF[i]]));if(!inv)throw Error('4 đỉnh đã chọn không xác định duy nhất một hình hộp (ví dụ chúng cùng thuộc một mặt hoặc một cạnh). Hãy chọn chẳng hạn '+BN[0]+', '+BN[1]+', '+BN[3]+', '+BN[4]+'.');
const pts=BP.v.map(r=>r.map(s=>{const t=compile(String(s).trim()||'0')(0);if(!isFinite(t))throw Error('Toạ độ không hợp lệ.');return t}));
const sol=[0,1,2].map(c=>inv.map(row=>row.reduce((a,x,j)=>a+x*pts[j][c],0))),ed=k=>[sol[0][k],sol[1][k],sol[2][k]];
if(Math.abs(dot(cross(ed(1),ed(2)),ed(3)))<1e-9)throw Error('Hình hộp suy biến (thể tích bằng 0): các đỉnh đã nhập đồng phẳng.');
O3=[];pick3=[];CP.sig='';const P=BN.map((n,i)=>{const c=BCF[i],q=[0,1,2].map(k=>sol[k][0]+c[0]*sol[k][1]+c[1]*sol[k][2]+c[2]*sol[k][3]),o={k:'p',name:n,x:q[0],y:q[1],z:q[2]};if(idx.includes(i))o.c='#dc2626';return o});
const F=[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];O3.push(...P,{k:'S',refs:P,faces:F.map(f=>f.map(j=>P[j])),kind:'box',bases:[0,1]});
const extra=[];if(BP.o&&BP.nm!=='oabc'&&!P.some(q=>Math.hypot(q.x,q.y,q.z)<1e-9)){const O={k:'p',name:'O',x:0,y:0,z:0,c:'#6b7280'};O3.push(O);extra.push(O)}
const cc=cen([...P,...extra]),R=Math.max(...[...P,...extra].map(p=>nl(sub(V(p),cc))))||1;CT=cc;S=Math.max(15,Math.min(200,Math.min(W,H)*.36/R))}
$('#pp').addEventListener('click',e=>{if(e.target.dataset&&e.target.dataset.hbr){rndBox()}});
function boxType(o){const P=o.refs.map(V),u=sub(P[1],P[0]),w=sub(P[3],P[0]),v=sub(P[4],P[0]);if(![[u,w],[u,v],[w,v]].every(([a,b])=>Math.abs(dot(a,b))<1e-6*nl(a)*nl(b)))return'';return Math.abs(nl(u)-nl(w))<1e-6*nl(u)&&Math.abs(nl(u)-nl(v))<1e-6*nl(u)?' – hình lập phương':' – hình hộp chữ nhật'}
/* ===== Tab Đồ thị hàm số ===== */
const FTY={lin:'Bậc nhất: y = ax + b',cub:'Bậc ba: y = ax³ + bx² + cx + d',qua:'Bậc bốn: y = ax⁴ + bx³ + cx² + dx + e',bq:'Trùng phương: y = ax⁴ + bx² + c',hom:'Phân thức nhất biến: y = (ax + b)/(cx + d)',rat:'Phân thức bậc 2 / bậc 2: y = (ax² + bx + c)/(dx² + ex + f)',cus:'Hàm tuỳ ý: y = f(x)'};
const FLB={lin:'ab',cub:'abcd',qua:'abcde',bq:'abc',hom:'abcd',rat:'abcdef'},FDEF={lin:['2','1'],cub:['1','0','-3','0'],qua:['1','-2','-1','2','0'],bq:['1','-3','2'],hom:['2','1','1','-1'],rat:['1','0','-1','1','0','-4']},FPAL=['#2563eb','#dc2626','#16a34a','#e07b00','#9333ea','#0891b2'],FDASH={solid:[],dash:[9,6],dot:[1.5,6],dashdot:[10,5,2,5]};
const FO={grid:true,asym:true,pts:true,gl:true,gk:true};let FV={cx:0,cy:0,s:40},FNS=[],fid=0;ANN.fn=[];
function qroots(a,b,c){if(Math.abs(a)<1e-12)return Math.abs(b)<1e-12?[]:[-c/b];const d=b*b-4*a*c;if(d<-1e-12)return[];if(Math.abs(d)<1e-12)return[-b/(2*a)];const s=Math.sqrt(d);return[(-b-s)/(2*a),(-b+s)/(2*a)].sort((x,y)=>x-y)}
function fnBuild(F){const n=F.p.map(s=>{try{const v=compile(String(s).trim()||'0')(0);return isFinite(v)?v:NaN}catch(e){return NaN}});F._n=n;F._ok=!n.some(isNaN);const[a,b,c,d,e,f]=n;
switch(F.t){case'lin':F._f=x=>a*x+b;F._df=()=>a;break;case'cub':F._f=x=>((a*x+b)*x+c)*x+d;F._df=x=>(3*a*x+2*b)*x+c;break;case'qua':F._f=x=>(((a*x+b)*x+c)*x+d)*x+e;F._df=x=>((4*a*x+3*b)*x+2*c)*x+d;break;case'bq':F._f=x=>(a*x*x+b)*x*x+c;F._df=x=>(4*a*x*x+2*b)*x;break;
case'hom':F._f=x=>(a*x+b)/(c*x+d);F._df=x=>(a*d-b*c)/((c*x+d)*(c*x+d));break;case'rat':F._f=x=>((a*x+b)*x+c)/((d*x+e)*x+f);F._df=x=>{const q=(d*x+e)*x+f;return((a*e-b*d)*x*x+2*(a*f-c*d)*x+(b*f-c*e))/(q*q)};break;
default:try{const g=compile(F.expr);F._f=g;F._df=x=>(g(x+1e-6)-g(x-1e-6))/2e-6;F._ok=true}catch(e){F._ok=false;F._f=()=>NaN;F._df=()=>NaN}}
F._sig=F.t+'|'+F.p.join(',')+'|'+F.expr;F._an=null}
function addFn(t,quiet){const F={id:++fid,t,p:[...(FDEF[t]||[])],expr:'sin(x)/x',c:FPAL[(fid-1)%FPAL.length],w:2.5,st:'solid',vis:true};fnBuild(F);FNS.push(F);if(!quiet){renderGL();draw()}}
function polyML(c){let out='',first=true;const n=c.length-1;c.forEach((a,i)=>{const p=n-i;if(isNaN(a)){out+=m_t('?');first=false;return}if(Math.abs(a)<1e-12)return;const neg=a<0,A=Math.abs(a);let t='';if(!(Math.abs(A-1)<1e-12&&p>0))t+=m_n(vn(A));if(p>=1)t+=p===1?m_i('x'):m_sp(m_i('x'),m_n(p));out+=(first?(neg?m_o('−'):''):m_o(neg?'−':'+'))+t;first=false});return out||m_n(0)}
function fnFormula(F){const n=F._n,P=polyML;switch(F.t){case'lin':return P(n.slice(0,2));case'cub':return P(n.slice(0,4));case'qua':return P(n.slice(0,5));case'bq':return P([n[0],0,n[1],0,n[2]]);case'hom':return m_f(P(n.slice(0,2)),P(n.slice(2,4)));case'rat':return m_f(P(n.slice(0,3)),P(n.slice(3,6)));default:return toML(F.expr)}}
function fnDeriv(F){const n=F._n,P=polyML,dp=c=>c.slice(0,-1).map((a,i)=>a*(c.length-1-i));switch(F.t){case'lin':return m_n(vn(n[0]));case'cub':return P(dp(n.slice(0,4)));case'qua':return P(dp(n.slice(0,5)));case'bq':return P(dp([n[0],0,n[1],0,n[2]]));
case'hom':return m_f(m_n(vn(n[0]*n[3]-n[1]*n[2])),m_sp(m_pa(P(n.slice(2,4))),m_n(2)));case'rat':{const[a,b,c,d,e,f]=n;return m_f(P([a*e-b*d,2*(a*f-c*d),b*f-c*e]),m_sp(m_pa(P([d,e,f])),m_n(2)))}default:return null}}
function ratAna(n){const[a,b,c,d,e,f]=n,num=x=>(a*x+b)*x+c,dnum=x=>2*a*x+b,dden=x=>2*d*x+e,sc=1+Math.abs(a)+Math.abs(b)+Math.abs(c),r={va:[],ha:[],ob:[],holes:[],excl:qroots(d,e,f)};
for(const x of r.excl){if(Math.abs(num(x))<1e-9*sc){const dd=dden(x);r.holes.push([x,Math.abs(dd)>1e-12?dnum(x)/dd:NaN])}else r.va.push(x)}
if(Math.abs(d)>1e-12)r.ha.push(a/d);else if(Math.abs(e)>1e-12){if(Math.abs(a)>1e-12){const m=a/e;r.ob.push([m,(b-m*f)/e])}else r.ha.push(b/e)}return r}
function anaFn(F,xa,xb){const key=F._sig+'|'+xa+'|'+xb;if(F._an&&F._an.key===key)return F._an;const A={key,ext:[],ix:[],oy:NaN,va:[],ha:[],ob:[],holes:[],excl:[],infl:null};F._an=A;if(!F._ok)return A;const f=F._f,df=F._df,n=F._n;
try{for(const r of roots(df,xa,xb)){if(!isFinite(f(r)))continue;const sc=1+Math.abs(df(r-.01))+Math.abs(df(r+.01));if(Math.abs(df(r))>1e-6*sc)continue;const dl=1e-4*(1+Math.abs(r)),l=df(r-dl),q=df(r+dl);if(l>0&&q<0)A.ext.push({x:r,y:f(r),t:'max'});else if(l<0&&q>0)A.ext.push({x:r,y:f(r),t:'min'})}
for(const r of roots(f,xa,xb))if(Math.abs(f(r))<1e-5)A.ix.push(r)}catch(e){}
A.oy=f(0);if(F.t==='hom'){const[a,b,c,d]=n;if(Math.abs(c)>1e-12){A.excl=[-d/c];if(Math.abs(a*d-b*c)>1e-9){A.va=[-d/c];A.ha=[a/c]}else A.holes=[[-d/c,a/c]]}}else if(F.t==='rat')Object.assign(A,ratAna(n));else if(F.t==='cub'&&Math.abs(n[0])>1e-12){const x=-n[1]/(3*n[0]);A.infl=[x,f(x)]}
return A}
const fRange=()=>{const h=W/2/FV.s;return[Math.floor((FV.cx-h)/5)*5-5,Math.ceil((FV.cx+h)/5)*5+5]};
function panF(dx,dy){FV.cx-=dx/FV.s;FV.cy+=dy/FV.s;draw()}
function zoomFk(k,px,py){const s2=Math.max(2,Math.min(3000,FV.s/k)),wx=FV.cx+(px-W/2)/FV.s,wy=FV.cy-(py-H/2)/FV.s;FV.s=s2;FV.cx=wx-(px-W/2)/s2;FV.cy=wy+(py-H/2)/s2;draw()}
function zoomF(e){const r=cv.getBoundingClientRect();zoomFk(Math.exp(e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)}
function drawF(){const s=FV.s,X=x=>W/2+(x-FV.cx)*s,Y=y=>H/2-(y-FV.cy)*s,xa=FV.cx-W/2/s,xb=FV.cx+W/2/s,ya=FV.cy-H/2/s,yb=FV.cy+H/2/s,
st=(r,k)=>{const raw=r/k,m=10**Math.floor(Math.log10(raw)),u=raw/m;return(u<1.5?1:u<3.5?2:u<7.5?5:10)*m},sx=st(xb-xa,Math.max(3,W/80)),sy=st(yb-ya,Math.max(3,H/55)),X0=X(0),Y0=Y(0);
if(FO.grid){g.lineWidth=1;g.strokeStyle=col.gr;g.beginPath();for(let k=Math.ceil(xa/sx);k*sx<=xb;k++){g.moveTo(X(k*sx),0);g.lineTo(X(k*sx),H)}for(let k=Math.ceil(ya/sy);k*sy<=yb;k++){g.moveTo(0,Y(k*sy));g.lineTo(W,Y(k*sy))}g.stroke()}
g.strokeStyle=col.mut;g.fillStyle=col.mut;g.lineWidth=1.5;g.beginPath();if(ya<=0&&yb>=0){g.moveTo(0,Y0);g.lineTo(W,Y0)}if(xa<=0&&xb>=0){g.moveTo(X0,0);g.lineTo(X0,H)}g.stroke();g.font='12px system-ui,sans-serif';
const ay=Math.max(14,Math.min(H-6,Y0+14)),ax=Math.max(4,Math.min(W-40,X0+5));for(let k=Math.ceil(xa/sx);k*sx<=xb;k++)if(k)g.fillText(vn(k*sx),X(k*sx)-8,ay);for(let k=Math.ceil(ya/sy);k*sy<=yb;k++)if(k)g.fillText(vn(k*sy),ax,Y(k*sy)-3);
g.fillText('x',W-12,Math.max(12,Y0-6));g.fillText('y',Math.min(W-10,X0+6),12);if(xa<=0&&xb>=0&&ya<=0&&yb>=0)g.fillText('O',X0-12,Y0+14);
const[ra,rb]=fRange();drawRegs(X,Y,xa,xb,s);
for(const F of FNS){if(!F.vis||!F._ok)continue;const an=anaFn(F,ra,rb);
if(FO.asym){g.save();g.strokeStyle=F.c;g.globalAlpha=.65;g.lineWidth=1.3;g.setLineDash([6,5]);g.beginPath();for(const x of an.va){g.moveTo(X(x),0);g.lineTo(X(x),H)}for(const y of an.ha){g.moveTo(0,Y(y));g.lineTo(W,Y(y))}for(const[m,k]of an.ob){g.moveTo(0,Y(m*xa+k));g.lineTo(W,Y(m*xb+k))}g.stroke();g.restore()}
g.strokeStyle=F.c;g.lineWidth=F.w;g.setLineDash(FDASH[F.st]||[]);g.lineCap=F.st==='dot'?'round':'butt';g.lineJoin='round';g.beginPath();let pen=false,py=0;
for(let px=0;px<=W;px++){const y=F._f(xa+px/s);if(!isFinite(y)){pen=false;continue}const yy=Y(y);if(Math.abs(yy)>1e5){pen=false;continue}if(pen&&Math.abs(yy-py)>H*2)pen=false;pen?g.lineTo(px,yy):g.moveTo(px,yy);pen=true;py=yy}g.stroke();g.setLineDash([]);g.lineCap='butt';
if(FO.pts){g.font='11px system-ui,sans-serif';const dot=(x,y,fill)=>{if(!isFinite(x)||!isFinite(y))return;const px=X(x),qy=Y(y);if(px<-20||px>W+20||qy<-20||qy>H+20)return;g.beginPath();g.arc(px,qy,4,0,7);g.fillStyle=fill?F.c:col.bg;g.strokeStyle=F.c;g.lineWidth=1.8;g.fill();g.stroke();g.fillStyle=F.c;g.fillText('('+vn(x)+'; '+vn(y)+')',px+6,qy-6)};
for(const e of an.ext)dot(e.x,e.y,true);for(const x of an.ix)dot(x,0,false);if(isFinite(an.oy)&&Math.abs(an.oy)<1e8)dot(0,an.oy,false);if(an.infl)dot(an.infl[0],an.infl[1],true);for(const h of an.holes)dot(h[0],h[1],false);g.font=FT()}}
g.lineWidth=2;g.font=FT()}
/* bảng hàm số */
const FSEL=(k,F,L)=>`<select data-fk="${k}">${L.map(a=>`<option value="${a[0]}"${String(F[k])===String(a[0])?' selected':''}>${a[1]}</option>`).join('')}</select>`;
function fnPrev(F){return ML(Q(m_i('y'),m_o('='),fnFormula(F)))}
function renderGL(){$('#glb').innerHTML=FNS.map(F=>`<div class="fc" data-id="${F.id}" style="border-left:4px solid ${F.c};padding:4px 6px;margin:6px 0;background:var(--bg);border-radius:6px"><div class="fr" style="display:flex;gap:4px;align-items:center"><input type="checkbox" data-fk="vis" title="Hiện / ẩn đồ thị"${F.vis?' checked':''}><select data-fk="t" style="flex:1;min-width:0">${Object.entries(FTY).map(([k,v])=>`<option value="${k}"${F.t===k?' selected':''}>${v}</option>`).join('')}</select><button class="b pm" data-fk="del" title="Xoá hàm">✕</button></div><div data-pv="${F.id}" style="margin:3px 0">${fnPrev(F)}</div>`+
(F.t==='cus'?`<input data-fk="expr" value="${esc(F.expr)}" style="width:100%;box-sizing:border-box" placeholder="vd: sin(x)/x, sqrt(x), |x-1|">`:`<div style="display:flex;flex-wrap:wrap;gap:4px">${FLB[F.t].split('').map((k,i)=>`<label>${k} <input data-fk="p${i}" value="${esc(F.p[i]||'0')}" style="width:52px"></label>`).join('')}</div>`)+
`<div class="fr" style="display:flex;gap:4px;align-items:center;margin-top:4px"><input type="color" data-fk="c" value="${F.c}" title="Màu đường">${FSEL('w',F,[[1.5,'Mảnh'],[2.5,'Vừa'],[4,'Đậm']])}${FSEL('st',F,[['solid','Nét liền'],['dash','Nét đứt'],['dot','Nét chấm'],['dashdot','Chấm gạch']])}</div></div>`).join('')||'<div style="color:var(--mut)">Chưa có hàm số. Chọn "+ Thêm hàm…" trên thanh công cụ.</div>'}
const fnOf=e=>{const t=e.target,k=t.dataset&&t.dataset.fk,c=k&&t.closest('.fc');if(!c)return null;const F=FNS.find(q=>q.id===+c.dataset.id);return F?[F,k,t,c]:null};
$('#glb').addEventListener('input',e=>{const r=fnOf(e);if(!r)return;const[F,k,t,c]=r;if(/^p\d$/.test(k))F.p[+k[1]]=t.value;else if(k==='expr')F.expr=t.value;else if(k==='c'){F.c=t.value;c.style.borderLeftColor=F.c}else return;fnBuild(F);const pv=c.querySelector('[data-pv]');if(pv)pv.innerHTML=fnPrev(F);draw()});
$('#glb').addEventListener('change',e=>{const r=fnOf(e);if(!r)return;const[F,k,t]=r;if(k==='vis')F.vis=t.checked;else if(k==='t'){F.t=t.value;F.p=[...(FDEF[F.t]||[])];fnBuild(F);renderGL()}else if(k==='w')F.w=+t.value;else if(k==='st')F.st=t.value;draw()});
$('#glb').addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fk="del"]');if(!b)return;const c=b.closest('.fc');FNS=FNS.filter(q=>q.id!==+c.dataset.id);renderGL();draw()});
/* bảng khảo sát */
let gkSig='';
function updF(){const on=mode==='fn';updGR(on);$('#gl').style.display=on&&FO.gl?'block':'none';const K=$('#gk');K.style.display=on&&FO.gk?'block':'none';if(!on||!FO.gk)return;
const[ra,rb]=fRange(),sig=FNS.map(F=>F._sig+(F.vis?1:0)+F.c).join('#')+'|'+ra+'|'+rb;if(sig===gkSig)return;gkSig=sig;
const eq=m_o('='),T=a=>m_o('(')+a.map(v=>m_n(vn(v))).join(m_o(';'))+m_o(')'),lst=a=>a.map(v=>m_n(vn(v))).join(m_o(';')),X=m_i('x'),Y=m_i('y');let h='';
for(const F of FNS){if(!F.vis)continue;h+=`<div style="border-left:4px solid ${F.c};padding-left:6px;margin:6px 0"><div>${ML(Q(Y,eq,fnFormula(F)))}</div>`;if(!F._ok){h+='<div style="color:#dc2626">Hệ số chưa hợp lệ.</div></div>';continue}
const an=anaFn(F,ra,rb),R=m_i('ℝ'),D=Q(m_i('D'),eq,R,an.excl.length?Q(m_o('∖'),m_o('{'),lst(an.excl),m_o('}')):'');
if(F.t!=='cus')h+=`<div>Tập xác định: ${ML(D)}</div>`;const dv=fnDeriv(F);if(dv)h+=`<div>Đạo hàm: ${ML(Q(m_sp(Y,m_o('′')),eq,dv))}</div>`;
h+=an.ext.length?an.ext.map(e=>`<div>Cực ${e.t==='max'?'đại':'tiểu'}: ${ML(T([e.x,e.y]))}</div>`).join(''):'<div style="color:var(--mut)">Không có cực trị trong khung nhìn.</div>';
if(an.infl)h+=`<div>Điểm uốn: ${ML(T(an.infl))}</div>`;
if(isFinite(an.oy))h+=`<div>Giao với Oy: ${ML(T([0,an.oy]))}</div>`;h+=an.ix.length?`<div>Giao với Ox: ${an.ix.map(x=>ML(T([x,0]))).join(' ')}</div>`:'<div style="color:var(--mut)">Không cắt Ox trong khung nhìn.</div>';
if(an.va.length)h+=`<div>Tiệm cận đứng: ${an.va.map(x=>ML(Q(X,eq,m_n(vn(x))))).join(', ')}</div>`;if(an.ha.length)h+=`<div>Tiệm cận ngang: ${an.ha.map(y=>ML(Q(Y,eq,m_n(vn(y))))).join(', ')}</div>`;
if(an.ob.length)h+=`<div>Tiệm cận xiên: ${an.ob.map(o=>ML(Q(Y,eq,polyML(o)))).join(', ')}</div>`;if(an.holes.length)h+=`<div>Điểm gián đoạn (lỗ): ${an.holes.map(o=>ML(T(o))).join(' ')}</div>`;h+='</div>'}
$('#gkb').innerHTML=h||'<div style="color:var(--mut)">Chưa có hàm số nào đang hiện.</div>'}
function uiF(){hideP();hideCM();$('#tb').innerHTML=`<select id="fadd"><option value="">+ Thêm hàm…</option>${Object.entries(FTY).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><label><input type="checkbox" id="fg"${FO.grid?' checked':''}> Lưới</label><label><input type="checkbox" id="fas"${FO.asym?' checked':''}> Tiệm cận</label><label><input type="checkbox" id="fpt"${FO.pts?' checked':''}> Điểm đặc biệt</label><button class="b" id="fgl">Hàm số</button><button class="b" id="fgk">Khảo sát</button><button class="b" id="fgr">Miền phẳng</button><button class="b" id="ffit">Vừa khung</button><button class="b" id="fz1">＋</button><button class="b" id="fz2">－</button><button class="b" id="fexb">Xuất ▾</button><button class="b" id="fatx">T Chữ</button><button class="b" id="faim">Ảnh</button>`;
$('#fadd').onchange=e=>{const v=e.target.value;if(v)addFn(v);e.target.value=''};$('#fg').onchange=e=>{FO.grid=e.target.checked;draw()};$('#fas').onchange=e=>{FO.asym=e.target.checked;draw()};$('#fpt').onchange=e=>{FO.pts=e.target.checked;draw()};
$('#fgr').onclick=()=>{FO.gr=!FO.gr;$('#gr').classList.remove('min');draw()};$('#fgl').onclick=()=>{FO.gl=!FO.gl;$('#gl').classList.remove('min');draw()};$('#fgk').onclick=()=>{FO.gk=!FO.gk;gkSig='';$('#gk').classList.remove('min');draw()};$('#ffit').onclick=()=>{FV={cx:0,cy:0,s:40};draw()};
$('#fz1').onclick=()=>zoomFk(.8,W/2,H/2);$('#fz2').onclick=()=>zoomFk(1.25,W/2,H/2);$('#fexb').onclick=e=>{const o=$('#pp').style.display==='block'&&pm===0;hideP();if(!o)showP(0,e.currentTarget||e.target)};$('#fatx').onclick=()=>addText(40,60);$('#faim').onclick=pickImg;
$('#st').textContent='Thêm hàm bằng "+ Thêm hàm…" rồi sửa hệ số trong bảng "Hàm số" (nhập số hoặc biểu thức như 1/2). Kéo để dịch chuyển, lăn chuột để thu phóng.';renderGL();gkSig='';draw()}
addFn('cub',true);
/* ===== Tô màu miền phẳng và tính diện tích ===== */
const REGS=[],PATS={},FTSHORT={lin:'bậc nhất',cub:'bậc ba',qua:'bậc bốn',bq:'trùng phương',hom:'nhất biến',rat:'bậc 2 / bậc 2',cus:'tuỳ ý'},RPAL=['#2563eb','#dc2626','#16a34a','#e07b00','#9333ea'];let rid=0;FO.gr=true;
const ZERO={t:'zero',_f:()=>0,_ok:true,_sig:'0',_n:[],expr:'0'},fnById=id=>String(id)==='0'?ZERO:FNS.find(q=>q.id===+id);
function addReg(quiet){const R={id:++rid,f:FNS[0]?String(FNS[0].id):'0',g:'0',a:'-2',b:'2',auto:true,c:RPAL[(rid-1)%RPAL.length],al:.35,pat:'solid',vis:true,lab:true};REGS.push(R);if(!quiet){renderGR();draw()}}
function hasPole(F,a,b){if(F.t==='zero')return false;if(F.t==='hom'||F.t==='rat')return anaFn(F,-100,100).va.some(x=>x>=a-1e-9&&x<=b+1e-9);if(F.t==='cus'){for(let i=0;i<=600;i++){const y=F._f(a+(b-a)*i/600);if(!isFinite(y)||Math.abs(y)>1e7)return true}}return false}
function regCalc(R){const F=fnById(R.f),G=fnById(R.g),key=JSON.stringify([R.f,R.g,R.a,R.b,R.auto])+'|'+(F&&F._sig)+'|'+(G&&G._sig);if(R._r&&R._r.key===key)return R._r;const res={key};R._r=res;
try{if(!F||!G)throw Error('Hàm số đã bị xoá, hãy chọn lại.');if(!F._ok||!G._ok)throw Error('Hệ số của hàm số chưa hợp lệ.');if(F===G)throw Error('Hai biên trùng nhau, hãy chọn hai hàm khác nhau.');
const f=F._f,g=G._f,d=x=>f(x)-g(x);let a,b;if(R.auto){const rt=roots(d,-100,100).filter(x=>Math.abs(d(x))<1e-6);if(rt.length<2)throw Error('Chưa đủ 2 giao điểm để tự lấy cận. Hãy tắt "Cận là giao điểm" và nhập a, b.');a=rt[0];b=rt[rt.length-1]}else{a=compile(R.a||'0')(0);b=compile(R.b||'0')(0)}
if(!isFinite(a)||!isFinite(b))throw Error('Cận a, b không hợp lệ.');if(a>=b)throw Error('Cần a < b.');
if(hasPole(F,a,b)||hasPole(G,a,b))throw Error('Có tiệm cận đứng hoặc điểm không xác định trong [a; b]: miền không bị chặn nên không tính được diện tích.');
const rd=roots(d,a,b).filter(t=>t>a+1e-9&&t<b-1e-9&&Math.abs(d(t))<1e-6),pts=[a,...rd,b],pcs=[];let S=0;for(let i=0;i<pts.length-1;i++){const I=simp(d,pts[i],pts[i+1],1000);pcs.push([pts[i],pts[i+1],I]);S+=Math.abs(I)}
Object.assign(res,{a,b,rd,pcs,S,F,G})}catch(e){res.err=e.message}return res}
function patFor(c){let p=PATS[c];if(!p){const k=document.createElement('canvas');k.width=k.height=10;const x=k.getContext('2d');x.strokeStyle=c;x.lineWidth=1.4;x.beginPath();x.moveTo(-2,12);x.lineTo(12,-2);x.moveTo(-2,6);x.lineTo(6,-2);x.moveTo(4,12);x.lineTo(12,4);x.stroke();p=PATS[c]=g.createPattern(k,'repeat')}return p}
function drawRegs(X,Y,xa,xb,s){for(const R of REGS){if(!R.vis)continue;const r=regCalc(R);if(r.err)continue;const f=r.F._f,gg=r.G._f;g.save();g.globalAlpha=R.pat==='hatch'?.9:R.al;g.fillStyle=R.pat==='hatch'?(patFor(R.c)||R.c):R.c;
for(let px=Math.max(0,Math.floor(X(r.a)));px<Math.min(W,X(r.b));px++){const x=xa+(px+.5)/s,u=f(x),v=gg(x);if(!isFinite(u)||!isFinite(v))continue;const A=Y(u),B=Y(v);g.fillRect(px,Math.min(A,B),1.3,Math.abs(A-B)+.6)}g.restore();
g.save();g.strokeStyle=R.c;g.lineWidth=1.3;g.setLineDash([5,4]);g.beginPath();for(const x of[r.a,r.b]){g.moveTo(X(x),Y(f(x)));g.lineTo(X(x),Y(gg(x)))}g.stroke();g.restore();
if(R.lab){const xm=(r.a+r.b)/2,ym=(f(xm)+gg(xm))/2;if(isFinite(ym)){g.fillStyle=R.c;g.font='bold 13px system-ui,sans-serif';g.fillText('S ≈ '+vn(r.S),X(xm)-24,Y(ym)+4);g.font=FT()}}}}
function regHTML(R,r){if(r.err)return`<div style="color:#dc2626">⚠ ${esc(r.err)}</div>`;const eq=m_o('='),ap=m_o('≈'),mi=m_o('−'),ab=x=>m_o('|')+x+m_o('|'),N=m_n,S_=m_i('S'),dx=`<mi mathvariant="normal">d</mi>`+m_i('x'),D=x=>`<div>${MD(x)}</div>`,oz=R.f==='0',gz=R.g==='0',
fx=m_i('f')+m_pa(m_i('x')),gx=m_i('g')+m_pa(m_i('x')),A_=R.auto?N(vn(r.a)):toML(R.a),B_=R.auto?N(vn(r.b)):toML(R.b),Y=m_i('y');let h='';
if(!oz)h+=D(Q(fx,eq,fnFormula(r.F)));if(!gz)h+=D(Q(gx,eq,fnFormula(r.G)));
h+=D(Q(S_,eq,m_in(m_i('a'),m_i('b')),ab(oz?gx:gz?fx:Q(fx,mi,gx)),dx));h+=`<div>Cận: ${ML(Q(m_i('a'),R.auto?ap:eq,A_,m_o(','),m_i('b'),R.auto?ap:eq,B_))}</div>`;
if(r.rd.length){h+=`<div>Đồ thị đổi vị trí tại ${ML(Q(m_i('x'),ap,r.rd.map(t=>N(vn(t))).join(m_o(';'))))}, chia đoạn:</div>`;for(const c of r.pcs){const ex=c[2]>=0?(oz?m_n(0):gz?fx:Q(fx,mi,gx)):(gz?Q(mi,fx):oz?gx:Q(gx,mi,fx));h+=D(Q(m_in(N(vn(c[0])),N(vn(c[1]))),m_pa(ex),dx,ap,N(vn(Math.abs(c[2])))))}}
const rs1=rat(r.S),sres=rs1?(rs1[1]===1?Q(S_,eq,N(rs1[0])):Q(S_,eq,m_f(N(rs1[0]),N(rs1[1])),ap,N(vn(r.S)))):Q(S_,ap,N(vn(r.S)));
return h+`<div>Kết quả: <span class="res">${ML(sres)}</span> <span class="u">(đvdt)</span></div>`}
const fOpts=sel=>`<option value="0"${String(sel)==='0'?' selected':''}>Trục Ox (y = 0)</option>`+FNS.map((F,i)=>`<option value="${F.id}"${String(sel)===String(F.id)?' selected':''}>Hàm ${i+1} (${FTSHORT[F.t]})</option>`).join(''),
rSel=(k,R,L)=>`<select data-rk="${k}">${L.map(a=>`<option value="${a[0]}"${String(R[k])===String(a[0])?' selected':''}>${a[1]}</option>`).join('')}</select>`;
function renderGR(){const B=$('#grb');B.innerHTML=REGS.map((R,k)=>`<div class="rcx" data-rid="${R.id}" style="border-left:4px solid ${R.c};padding:4px 6px;margin:6px 0;background:var(--bg);border-radius:6px"><div style="display:flex;gap:4px;align-items:center"><input type="checkbox" data-rk="vis" title="Hiện / ẩn miền"${R.vis?' checked':''}><b style="flex:1">Miền ${k+1}</b><button class="b pm" data-rk="del" title="Xoá miền">✕</button></div>`+
`<div style="margin:3px 0"><label>f(x): <select data-rk="f">${fOpts(R.f)}</select></label></div><div style="margin:3px 0"><label>g(x): <select data-rk="g">${fOpts(R.g)}</select></label></div><div><label><input type="checkbox" data-rk="auto"${R.auto?' checked':''}> Cận là giao điểm của hai đồ thị</label></div>`+
`<div style="display:flex;gap:8px;align-items:center;margin:3px 0"><label>a <input data-rk="a" value="${esc(R.a)}"${R.auto?' disabled':''} style="width:60px"></label><label>b <input data-rk="b" value="${esc(R.b)}"${R.auto?' disabled':''} style="width:60px"></label></div>`+
`<div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap"><input type="color" data-rk="c" value="${R.c}" title="Màu miền">${rSel('pat',R,[['solid','Tô đặc'],['hatch','Tô gạch chéo']])}${rSel('al',R,[[.2,'Nhạt'],[.35,'Vừa'],[.6,'Đậm']])}<label><input type="checkbox" data-rk="lab"${R.lab?' checked':''}> Hiện S</label></div><div id="grr${R.id}" style="margin-top:4px;line-height:1.7"></div></div>`).join('')+'<button class="b" id="gradd">+ Thêm miền</button>';
$('#gradd').onclick=()=>addReg()}
const rgOf=e=>{const t=e.target,k=t.dataset&&t.dataset.rk,c=k&&t.closest('.rcx');if(!c)return null;const R=REGS.find(q=>q.id===+c.dataset.rid);return R?[R,k,t,c]:null};
$('#grb').addEventListener('input',e=>{const r=rgOf(e);if(!r)return;const[R,k,t,c]=r;if(k==='a'||k==='b')R[k]=t.value;else if(k==='c'){R.c=t.value;c.style.borderLeftColor=R.c}else return;draw()});
$('#grb').addEventListener('change',e=>{const r=rgOf(e);if(!r)return;const[R,k,t]=r;if(k==='vis'||k==='lab'||k==='auto'){R[k]=t.checked;if(k==='auto')renderGR()}else if(k==='f'||k==='g'||k==='pat')R[k]=t.value;else if(k==='al')R.al=+t.value;draw()});
$('#grb').addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rk="del"]');if(!b)return;const c=b.closest('.rcx');const i=REGS.findIndex(q=>q.id===+c.dataset.rid);if(i>=0)REGS.splice(i,1);renderGR();draw()});
function updGR(on){const P=$('#gr');P.style.display=on&&FO.gr?'block':'none';if(!on||!FO.gr)return;for(const R of REGS){const el=$('#grr'+R.id);if(!el)continue;const h=regHTML(R,regCalc(R));if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}}}
const _rgl=renderGL;renderGL=function(){_rgl();renderGR()};
addReg(true);
/* ===== Điểm đặc biệt của tam giác, hình bình hành và cách giải ===== */
opt.spc=true;opt.spp=true;
const SPF={par4:(o,r)=>{o.x=r[0].x+r[2].x-r[1].x;o.y=r[0].y+r[2].y-r[1].y},cent:(o,r)=>{o.x=(r[0].x+r[1].x+r[2].x)/3;o.y=(r[0].y+r[1].y+r[2].y)/3},
ccen:(o,r)=>{const[A,B,C]=r,D=2*(A.x*(B.y-C.y)+B.x*(C.y-A.y)+C.x*(A.y-B.y));if(Math.abs(D)<1e-9){o.x=o.y=NaN;return}const a2=A.x*A.x+A.y*A.y,b2=B.x*B.x+B.y*B.y,c2=C.x*C.x+C.y*C.y;o.x=(a2*(B.y-C.y)+b2*(C.y-A.y)+c2*(A.y-B.y))/D;o.y=(a2*(C.x-B.x)+b2*(A.x-C.x)+c2*(B.x-A.x))/D},
orth:(o,r)=>{const t={};SPF.ccen(t,r);o.x=r[0].x+r[1].x+r[2].x-2*t.x;o.y=r[0].y+r[1].y+r[2].y-2*t.y},
icen:(o,r)=>{const[A,B,C]=r,a=Math.hypot(B.x-C.x,B.y-C.y),b=Math.hypot(C.x-A.x,C.y-A.y),c=Math.hypot(A.x-B.x,A.y-B.y),s=a+b+c;o.x=(a*A.x+b*B.x+c*C.x)/s;o.y=(a*A.y+b*B.y+c*C.y)/s},
pfoot:(o,r)=>{const[P,B,C]=r,dx=C.x-B.x,dy=C.y-B.y,t=((P.x-B.x)*dx+(P.y-B.y)*dy)/(dx*dx+dy*dy||1);o.x=B.x+t*dx;o.y=B.y+t*dy}};
T2.splice(T2.length-1,0,['par4','Đỉnh thứ 4 hình bình hành','ppp','Chọn lần lượt A, B, C: tìm D sao cho ABCD là hình bình hành (D đối diện B).'],['cent','Trọng tâm','ppp','Chọn 3 đỉnh của tam giác.'],['orth','Trực tâm','ppp','Chọn 3 đỉnh của tam giác.'],['ccen','Tâm ngoại tiếp','ppp','Chọn 3 đỉnh của tam giác (vẽ kèm đường tròn ngoại tiếp nếu bật).'],['icen','Tâm nội tiếp','ppp','Chọn 3 đỉnh của tam giác (vẽ kèm đường tròn nội tiếp nếu bật).']);
function spMake(t,r){const P={k:'p',f:t,refs:r,name:nm(O2.filter(o=>o.k==='p'))};O2.push(P);
if(opt.spc&&t==='ccen')O2.push({k:'l',f:'circ',refs:[P,r[0]]});
if(opt.spc&&t==='icen'){const T={k:'p',f:'pfoot',refs:[P,r[1],r[2]],name:nm(O2.filter(o=>o.k==='p')),hid:true};O2.push(T);O2.push({k:'l',f:'circ',refs:[P,T]})}}
const mc=p=>[(p.x-org[0])/40,(org[1]-p.y)/40],SOLK=['mid','par4','cent','orth','ccen','icen'],SID=new WeakMap(),SVO=new Set();let sidn=0;
function cram(p1,q1,r1,p2,q2,r2){const D=p1*q2-p2*q1;if(Math.abs(D)<1e-9)return null;return{D,Dx:r1*q2-r2*q1,Dy:p1*r2-p2*r1,x:(r1*q2-r2*q1)/D,y:(p1*r2-p2*r1)/D}}
function solCard(o){let id=SID.get(o);if(!id){id=++sidn;SID.set(o,id);SVO.add(id)}
const r=o.refs,P=r.map(mc),N=m_n,nv=vn,nb=v=>v<0?m_pa(N(nv(v))):N(nv(v)),eq=m_o('='),ap=m_o('≈'),pl=m_o('+'),mi=m_o('−'),dt=m_o('·'),xs=(c,p)=>m_sb(m_i(c),pn(p.name)),D=x=>`<div>${MD(x)}</div>`,st=(k,t)=>`<div style="margin-top:5px"><b>Bước ${k}.</b> ${t}</div>`,X=m_i('x'),Y=m_i('y'),
pt=(p,c)=>Q(pn(p.name),m_o('('),N(nv(c[0])),m_o(';'),N(nv(c[1])),m_o(')')),pts=ps=>ps.map((p,i)=>pt(p,mc(p))).join(m_o(',')),
sm=ts=>{let s='';for(const[c,x]of ts){if(Math.abs(c)<1e-12)continue;const neg=c<0,A=Math.abs(c),co=(Math.abs(A-1)<1e-12&&x)?'':N(nv(A));s+=(s?m_o(neg?'−':'+'):(neg?m_o('−'):''))+co+(x||'')}return s||N(0)},
sh=(v,a)=>Math.abs(a)<1e-12?v:m_pa(Q(v,m_o(a<0?'+':'−'),N(nv(Math.abs(a))))),lin=(p,q,rr)=>Q(sm([[p,X],[q,Y]]),eq,N(nv(rr))),res=c=>D(pt(o,c)),
cr=(c)=>{const[p1,q1,r1,p2,q2,r2]=c,k=cram(...c);if(!k)return null;return{k,h:D(lin(p1,q1,r1))+D(lin(p2,q2,r2))+D(Q(m_i('D'),eq,nb(p1),dt,nb(q2),mi,nb(p2),dt,nb(q1),eq,N(nv(k.D))))+D(Q(sb2('D','x'),eq,nb(r1),dt,nb(q2),mi,nb(r2),dt,nb(q1),eq,N(nv(k.Dx))))+D(Q(sb2('D','y'),eq,nb(p1),dt,nb(r2),mi,nb(p2),dt,nb(r1),eq,N(nv(k.Dy))))+D(Q(X,eq,m_f(sb2('D','x'),m_i('D')),eq,N(nv(k.x)),m_o(','),Y,eq,m_f(sb2('D','y'),m_i('D')),eq,N(nv(k.y))))}},
sb2=(a,b)=>m_sb(m_i(a),m_i(b));
const nmz=r.map(p=>esc(p.name)),V3=o.f==='mid'?'':nmz.join('');let title='',body='';
const known=o.f==='mid'?r.slice(0,2):r.slice(0,3);
body+=st(0,'Cho:')+D(pts(known));
if(o.f==='mid'){const[a,b]=P,m=[(a[0]+b[0])/2,(a[1]+b[1])/2];title=`Trung điểm ${esc(o.name)} của đoạn thẳng ${nmz[0]}${nmz[1]}`;
body+=st(1,'Công thức toạ độ trung điểm:')+D(Q(xs('x',o),eq,m_f(Q(xs('x',r[0]),pl,xs('x',r[1])),N(2)),m_o(','),xs('y',o),eq,m_f(Q(xs('y',r[0]),pl,xs('y',r[1])),N(2))))+
st(2,'Thay số:')+D(Q(xs('x',o),eq,m_f(Q(N(nv(a[0])),pl,nb(b[0])),N(2)),eq,N(nv(m[0])),m_o(','),xs('y',o),eq,m_f(Q(N(nv(a[1])),pl,nb(b[1])),N(2)),eq,N(nv(m[1]))))+st(3,'Kết luận:')+res(m)}
else if(o.f==='cent'){const m=[(P[0][0]+P[1][0]+P[2][0])/3,(P[0][1]+P[1][1]+P[2][1])/3];title=`Trọng tâm ${esc(o.name)} của tam giác ${V3.slice(0,nmz.slice(0,3).join('').length)}`;
body+=st(1,'Công thức toạ độ trọng tâm:')+D(Q(xs('x',o),eq,m_f(Q(xs('x',r[0]),pl,xs('x',r[1]),pl,xs('x',r[2])),N(3)),m_o(','),xs('y',o),eq,m_f(Q(xs('y',r[0]),pl,xs('y',r[1]),pl,xs('y',r[2])),N(3))))+
st(2,'Thay số:')+D(Q(xs('x',o),eq,m_f(Q(N(nv(P[0][0])),pl,nb(P[1][0]),pl,nb(P[2][0])),N(3)),eq,N(nv(m[0]))))+D(Q(xs('y',o),eq,m_f(Q(N(nv(P[0][1])),pl,nb(P[1][1]),pl,nb(P[2][1])),N(3)),eq,N(nv(m[1]))))+st(3,'Kết luận:')+res(m)}
else if(o.f==='par4'){const d=[P[0][0]+P[2][0]-P[1][0],P[0][1]+P[2][1]-P[1][1]],ab=pn(r[0].name)+pn(r[1].name),dc=pn(o.name)+pn(r[2].name),nm4=r[0].name+r[1].name+r[2].name+o.name;title=`Đỉnh ${esc(o.name)} để ${esc(nm4)} là hình bình hành`;
body+=st(1,`${esc(nm4)} là hình bình hành ⇔ `)+D(Q(m_ov(ab),eq,m_ov(dc)))+
st(2,'Viết theo toạ độ:')+D(Q(m_o('('),xs('x',r[1]),mi,xs('x',r[0]),m_o(';'),xs('y',r[1]),mi,xs('y',r[0]),m_o(')'),eq,m_o('('),xs('x',r[2]),mi,xs('x',o),m_o(';'),xs('y',r[2]),mi,xs('y',o),m_o(')')))+
D(Q(xs('x',o),eq,xs('x',r[0]),pl,xs('x',r[2]),mi,xs('x',r[1]),m_o(','),xs('y',o),eq,xs('y',r[0]),pl,xs('y',r[2]),mi,xs('y',r[1])))+
st(3,'Thay số:')+D(Q(xs('x',o),eq,N(nv(P[0][0])),pl,nb(P[2][0]),mi,nb(P[1][0]),eq,N(nv(d[0]))))+D(Q(xs('y',o),eq,N(nv(P[0][1])),pl,nb(P[2][1]),mi,nb(P[1][1]),eq,N(nv(d[1]))))+st(4,'Kết luận:')+res(d)+
`<div class="u">Kiểm tra: trung điểm của ${nmz[0]}${nmz[2]} và ${esc(r[1].name)}${esc(o.name)} cùng là (${nv((P[0][0]+P[2][0])/2)}; ${nv((P[0][1]+P[2][1])/2)}).</div>`}
else if(o.f==='orth'){const[a,b,c]=P,u=[c[0]-b[0],c[1]-b[1]],v=[c[0]-a[0],c[1]-a[1]],t=cr([u[0],u[1],u[0]*a[0]+u[1]*a[1],v[0],v[1],v[0]*b[0]+v[1]*b[1]]);title=`Trực tâm ${esc(o.name)} của tam giác ${nmz.slice(0,3).join('')}`;
const A=pn(r[0].name),B=pn(r[1].name),C=pn(r[2].name),H=pn(o.name);
body+=st(1,`${esc(o.name)} là trực tâm ⇔ `)+D(Q(m_ov(A+H),m_o('⊥'),m_ov(B+C),m_o(','),m_ov(B+H),m_o('⊥'),m_ov(A+C)))+
st(2,'Toạ độ các vectơ:')+D(Q(m_ov(B+C),eq,m_o('('),N(nv(u[0])),m_o(';'),N(nv(u[1])),m_o(')'),m_o(','),m_ov(A+C),eq,m_o('('),N(nv(v[0])),m_o(';'),N(nv(v[1])),m_o(')')))+
st(3,'Điều kiện vuông góc (tích vô hướng bằng 0):')+D(Q(sm([[u[0],sh(X,a[0])],[u[1],sh(Y,a[1])]]),eq,N(0)))+D(Q(sm([[v[0],sh(X,b[0])],[v[1],sh(Y,b[1])]]),eq,N(0)))+
(t?st(4,'Đưa về hệ phương trình và giải bằng định thức:')+t.h+st(5,'Kết luận:')+res([t.k.x,t.k.y]):'<div style="color:#dc2626">Ba điểm thẳng hàng nên không có trực tâm.</div>')}
else if(o.f==='ccen'){const[a,b,c]=P,t=cr([2*(b[0]-a[0]),2*(b[1]-a[1]),b[0]*b[0]+b[1]*b[1]-a[0]*a[0]-a[1]*a[1],2*(c[0]-a[0]),2*(c[1]-a[1]),c[0]*c[0]+c[1]*c[1]-a[0]*a[0]-a[1]*a[1]]);title=`Tâm đường tròn ngoại tiếp ${esc(o.name)} của tam giác ${nmz.slice(0,3).join('')}`;
const A=pn(r[0].name),B=pn(r[1].name),C=pn(r[2].name),O=pn(o.name);
body+=st(1,`${esc(o.name)} là tâm ngoại tiếp ⇔ `)+D(Q(O,A,eq,O,B,eq,O,C))+st(2,'Lấy bình phương, rút gọn thành hệ bậc nhất:')+D(Q(m_sp(m_o('(')+Q(X,mi,xs('x',r[0]))+m_o(')'),N(2)),pl,m_sp(m_o('(')+Q(Y,mi,xs('y',r[0]))+m_o(')'),N(2)),eq,m_sp(m_o('(')+Q(X,mi,xs('x',r[1]))+m_o(')'),N(2)),pl,m_sp(m_o('(')+Q(Y,mi,xs('y',r[1]))+m_o(')'),N(2))))+
(t?st(3,'Thay số, ta được hệ:')+t.h+st(4,'Kết luận:')+res([t.k.x,t.k.y])+D(Q(m_i('R'),eq,O,A,eq,m_sq(Q(m_sp(m_o('(')+Q(N(nv(t.k.x)),mi,nb(a[0]))+m_o(')'),N(2)),pl,m_sp(m_o('(')+Q(N(nv(t.k.y)),mi,nb(a[1]))+m_o(')'),N(2)))),ap,N(nv(Math.hypot(t.k.x-a[0],t.k.y-a[1]))))):'<div style="color:#dc2626">Ba điểm thẳng hàng nên không có đường tròn ngoại tiếp.</div>')}
else if(o.f==='icen'){const[a,b,c]=P,la=Math.hypot(b[0]-c[0],b[1]-c[1]),lb=Math.hypot(c[0]-a[0],c[1]-a[1]),lc=Math.hypot(a[0]-b[0],a[1]-b[1]),s=la+lb+lc,I=[(la*a[0]+lb*b[0]+lc*c[0])/s,(la*a[1]+lb*b[1]+lc*c[1])/s],S=Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2,
A=r[0].name,B=r[1].name,C=r[2].name;title=`Tâm đường tròn nội tiếp ${esc(o.name)} của tam giác ${nmz.slice(0,3).join('')}`;
const sd=(n,v)=>D(Q(m_i(n),eq,m_sq(Q('')),ap,N(nv(v))));
body+=st(1,'Độ dài ba cạnh:')+D(Q(m_i('a'),eq,pn(B+C),eq,N(nv(la)),m_o(','),m_i('b'),eq,pn(C+A),eq,N(nv(lb)),m_o(','),m_i('c'),eq,pn(A+B),eq,N(nv(lc))))+
st(2,'Công thức tâm nội tiếp:')+D(Q(xs('x',o),eq,m_f(Q(m_i('a'),xs('x',r[0]),pl,m_i('b'),xs('x',r[1]),pl,m_i('c'),xs('x',r[2])),Q(m_i('a'),pl,m_i('b'),pl,m_i('c'))),m_o(','),xs('y',o),eq,m_f(Q(m_i('a'),xs('y',r[0]),pl,m_i('b'),xs('y',r[1]),pl,m_i('c'),xs('y',r[2])),Q(m_i('a'),pl,m_i('b'),pl,m_i('c')))))+
st(3,'Thay số:')+D(Q(xs('x',o),eq,m_f(Q(N(nv(la)),dt,nb(a[0]),pl,N(nv(lb)),dt,nb(b[0]),pl,N(nv(lc)),dt,nb(c[0])),N(nv(s))),ap,N(nv(I[0]))))+D(Q(xs('y',o),eq,m_f(Q(N(nv(la)),dt,nb(a[1]),pl,N(nv(lb)),dt,nb(b[1]),pl,N(nv(lc)),dt,nb(c[1])),N(nv(s))),ap,N(nv(I[1]))))+
st(4,'Kết luận:')+res(I)+D(Q(m_i('S'),eq,m_f(N(1),N(2)),m_o('|'),m_o('('),xs('x',r[1]),mi,xs('x',r[0]),m_o(')'),m_o('('),xs('y',r[2]),mi,xs('y',r[0]),m_o(')'),mi,m_o('('),xs('x',r[2]),mi,xs('x',r[0]),m_o(')'),m_o('('),xs('y',r[1]),mi,xs('y',r[0]),m_o(')'),m_o('|'),ap,N(nv(S))))+D(Q(m_i('r'),eq,m_f(Q(N(2),m_i('S')),Q(m_i('a'),pl,m_i('b'),pl,m_i('c'))),ap,N(nv(2*S/s))))}
const hc=SVC.c||SVCOL[o.f]||'#2563eb',fg=lumOf(hc)<.6?'#fff':'#111827';return`<details data-sid="${id}"${SVO.has(id)?' open':''} style="margin:8px 0;border:1px solid ${hc};border-radius:8px;overflow:hidden;background:var(--bg)"><summary style="cursor:pointer;font-weight:600;padding:6px 10px;background:${hc};color:${fg}">${title}</summary><div class="bd" style="padding:2px 10px 8px">${body}</div></details>`}
function updSV(){const el=$('#sv');if(mode!=='2d'||!opt.spp){el.style.display='none';return}el.style.display='block';
const cs=O2.filter(o=>o.k==='p'&&SOLK.includes(o.f)&&o.refs.every(p=>isFinite(p.x))),h=cs.length?cs.slice().reverse().map(solCard).join(''):'<div style="color:var(--mut)">Dùng menu "Điểm đặc biệt" (đỉnh thứ 4 hình bình hành, trung điểm, trọng tâm, trực tâm, tâm ngoại tiếp, tâm nội tiếp). Cách giải từng bài sẽ hiện ở đây.</div>',b=$('#svb');if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}}
$('#svb').addEventListener('toggle',e=>{const d=e.target;if(d.dataset&&d.dataset.sid){d.open?SVO.add(+d.dataset.sid):SVO.delete(+d.dataset.sid)}},true);
$('#svadd').onclick=()=>{const nmv=$('#svn').value.trim()||nm(O2.filter(o=>o.k==='p'));if(O2.some(o=>o.k==='p'&&o.name===nmv)){$('#st').textContent='Tên điểm "'+nmv+'" đã tồn tại.';return}try{const x=compile($('#svx').value||'0')(0),y=compile($('#svy').value||'0')(0);if(!isFinite(x)||!isFinite(y))throw 0;O2.push({k:'p',x:org[0]+x*40,y:org[1]-y*40,name:nmv});$('#svn').value=$('#svx').value=$('#svy').value='';draw()}catch(e){$('#st').textContent='Toạ độ không hợp lệ.'}};
/* ===== Màu tiêu đề thẻ lời giải, xuất ảnh / PDF ===== */
const MD=s=>`<math display="block">${s}</math>`,SVC={c:''},SVCOL={mid:'#0ea5e9',par4:'#9333ea',cent:'#16a34a',orth:'#dc2626',ccen:'#e07b00',icen:'#0891b2'},XNAMES={'2d':'hinh-hoc-phang','3d':'hinh-khong-gian','int':'tich-phan','fn':'do-thi-ham-so'};
const lumOf=h=>{const m=/^#([0-9a-f]{6})$/i.exec(h||'');if(!m)return .5;const c=[0,2,4].map(k=>parseInt(m[1].substr(k,2),16));return(.299*c[0]+.587*c[1]+.114*c[2])/255};
$('#svc').oninput=e=>{SVC.c=e.target.value;draw()};$('#svcr').onclick=()=>{SVC.c='';draw()};
const XG=['Xuất',[['a','ex1','Ảnh bảng vẽ (PNG)'],['a','ex2','PDF bảng vẽ'],['a','ex3','Ảnh lời giải / kết quả (PNG)'],['a','ex4','PDF lời giải / kết quả'],['a','ex5','PDF đầy đủ: hình + lời giải']]];
MN['2d'].push(XG);MN['3d'].push(XG);MN.int=[XG];MN.fn=[XG];
async function dl(blob,name){if(window.claude&&window.claude.use){try{const d=await window.claude.use('downloads');if(d){await d.save({filename:name,data:blob});$('#st').textContent='Đã gửi tệp '+name+' để lưu.';return}}catch(e){$('#st').textContent=e&&e.code==='declined'?'Bạn đã huỷ lưu tệp.':'Không lưu được tệp ('+((e&&e.code)||'lỗi')+').';return}}
try{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();document.body.removeChild(a);setTimeout(()=>URL.revokeObjectURL(url),1000);$('#st').textContent='Đã tải xuống tệp '+name+'.'}catch(e){$('#st').textContent='Không tải xuống được tệp.'}}
function boardCanvas(){const sv=[ASL,GS,SEL,HV,LS,HVL];ASL=[];GS=[];SEL=[];HV=null;LS=[];HVL=null;draw();const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);[ASL,GS,SEL,HV,LS,HVL]=sv;draw();return c}
const strip=h=>h.replace(/<button[\s\S]*?<\/button>/g,'').replace(/<input[^>]*>/g,'').replace(/<details /g,'<details open ');
function expBody(){let t,h;const vis=id=>$(id).style.display!=='none';
if(mode==='2d'){t='Cách giải';h=$('#svb').innerHTML}else if(mode==='3d'){t='Công thức, số đo và vectơ';h=(vis('#fm')?$('#fmb').innerHTML:'')+(vis('#ms')?$('#msb').innerHTML:'')+(CP.open&&CP.tab==='v'&&$('#vres')?$('#vres').innerHTML:'')}
else if(mode==='int'){t='Kết quả tính toán';h=$('#rsb').innerHTML}else if(mode==='sol'){t='Công thức và cách tính thể tích';h=$('#sob').innerHTML}else{t='Khảo sát hàm số và diện tích miền phẳng';h=$('#gkb').innerHTML+REGS.map((R,k)=>{const e=$('#grr'+R.id);return e?`<div style="border-left:4px solid ${R.c};padding-left:6px;margin:8px 0"><b>Miền ${k+1}</b>${e.innerHTML}</div>`:''}).join('')}
return`<h3>${t}</h3>`+strip(h)}
const XCSS='.xp{font:14px/1.75 system-ui,"Segoe UI",Roboto,sans-serif;color:#111;background:#fff;padding:18px;box-sizing:border-box}.xp math{font-size:1.12em;font-family:"Latin Modern Math","STIX Two Math","Cambria Math",serif}.xp math[display="block"]{display:block math;text-align:left;margin:.2em 0}.xp h3{margin:0 0 8px}.xp .u{color:#6b7385;font-size:11px}.xp .res{font-weight:700;color:#2563eb}.xp details{margin:8px 0;border:1px solid #d9dde6;border-radius:6px;overflow:hidden}.xp .bd{padding:2px 10px 8px}';
const expDoc=b=>`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Lời giải</title><style>${XCSS}body{margin:0}</style></head><body><div class="xp" style="max-width:760px;margin:auto">${b}</div></body></html>`;
function htmlCanvas(inner,w){return new Promise((res,rej)=>{try{const host=document.createElement('div');host.style.cssText=`position:fixed;left:-99999px;top:0;width:${w}px`;const st=document.createElement('style');st.textContent=XCSS;host.appendChild(st);const box=document.createElement('div');box.className='xp';box.style.width=w+'px';box.innerHTML=inner;host.appendChild(box);document.body.appendChild(host);
const h=Math.ceil(box.scrollHeight)+4,xml=new XMLSerializer().serializeToString(box);document.body.removeChild(host);
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><style>${XCSS}</style><foreignObject x="0" y="0" width="${w}" height="${h}">${xml}</foreignObject></svg>`,im=new Image(),sc=Math.max(1,Math.min(2,15000/h));
im.onload=()=>{try{const c=document.createElement('canvas');c.width=Math.round(w*sc);c.height=Math.round(h*sc);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);c.toDataURL('image/png');res(c)}catch(e){rej(e)}};im.onerror=()=>rej(Error('svg'));im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}catch(e){rej(e)}})}
const jpegOf=c=>{const b=atob(c.toDataURL('image/jpeg',.92).split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const boardPage=c=>{const w=c.width*.75/(devicePixelRatio||1),h=c.height*.75/(devicePixelRatio||1);return{w,h,iw:w,ih:h,pw:c.width,ph:c.height,jpeg:jpegOf(c)}};
function solPages(c){const out=[],pw=595,ph=842,s=pw/c.width,sh=Math.floor(ph/s);for(let y=0;y<c.height;y+=sh){const hh=Math.min(sh,c.height-y),k=document.createElement('canvas');k.width=c.width;k.height=hh;const x=k.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,k.width,hh);x.drawImage(c,0,y,c.width,hh,0,0,c.width,hh);out.push({w:pw,h:ph,iw:pw,ih:hh*s,pw:k.width,ph:hh,jpeg:jpegOf(k)})}return out}
function mkPDF(pgs){const enc=new TextEncoder(),parts=[],off=[];let len=0;const push=b=>{const u=typeof b==='string'?enc.encode(b):b;parts.push(u);len+=u.length},obj=(n,body)=>{off[n]=len;push(n+' 0 obj\n'+body+'\nendobj\n')};
push(new Uint8Array([37,80,68,70,45,49,46,52,10,37,226,227,207,211,10]));obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,`<< /Type /Pages /Kids [${pgs.map((_,i)=>(3+3*i)+' 0 R').join(' ')}] /Count ${pgs.length} >>`);
pgs.forEach((p,i)=>{const pn=3+3*i,cn=4+3*i,im=5+3*i,f=v=>v.toFixed(2);obj(pn,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(p.w)} ${f(p.h)}] /Resources << /XObject << /Im${i} ${im} 0 R >> >> /Contents ${cn} 0 R >>`);
const cs=`q ${f(p.iw)} 0 0 ${f(p.ih)} 0 ${f(p.h-p.ih)} cm /Im${i} Do Q`;obj(cn,`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
off[im]=len;push(`${im} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.pw} /Height ${p.ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>\nstream\n`);push(p.jpeg);push('\nendstream\nendobj\n')});
const xo=len,n=3+3*pgs.length;push(`xref\n0 ${n}\n0000000000 65535 f \n`);for(let i=1;i<n;i++)push(String(off[i]).padStart(10,'0')+' 00000 n \n');push(`trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${xo}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}
async function doExport(a){const st=$('#st'),nm=XNAMES[mode]||'ban-ve';try{st.textContent='Đang xuất…';
if(a==='ex1'){const c=boardCanvas(),b=await new Promise(r=>c.toBlob(r,'image/png'));await dl(b,nm+'.png')}
else if(a==='ex2')await dl(mkPDF([boardPage(boardCanvas())]),nm+'.pdf');
else{const body=expBody();if(!body.replace(/<[^>]*>/g,'').trim()||body.replace(/<[^>]*>/g,'').trim().length<12){st.textContent='Chưa có nội dung lời giải hoặc kết quả để xuất.';return}
let c;try{c=await htmlCanvas(body,720)}catch(e){await dl(new Blob([expDoc(body)],{type:'text/html'}),nm+'-loi-giai.html');st.textContent='Trình duyệt không cho chuyển công thức thành ảnh, nên đã xuất dạng HTML (mở bằng trình duyệt rồi in ra PDF).';return}
if(a==='ex3'){const b=await new Promise(r=>c.toBlob(r,'image/png'));await dl(b,nm+'-loi-giai.png')}else{const pgs=solPages(c);if(a==='ex5')pgs.unshift(boardPage(boardCanvas()));await dl(mkPDF(pgs),nm+(a==='ex5'?'-day-du':'-loi-giai')+'.pdf')}}}catch(e){st.textContent='Không xuất được: '+((e&&e.message)||e)}}
/* ===== Tab Khối đặc biệt: công thức và cách tính thể tích bằng tích phân ===== */
const rw=String.raw,PI=Math.PI,SQ=Math.sqrt;ANN.sol=[];XNAMES.sol='khoi-dac-biet';
function tex(s){let i=0;const O=m_o,SYM={pi:'π',alpha:'α',beta:'β',theta:'θ',cdot:'·',times:'×',approx:'≈',Rightarrow:'⇒',Leftrightarrow:'⇔',le:'≤',ge:'≥',infty:'∞',pm:'±',in:'∈',ne:'≠',triangle:'△'},GK=['pi','alpha','beta','theta'];
const raw=()=>{if(s[i]!=='{')return'';i++;let t='';while(i<s.length&&s[i]!=='}')t+=s[i++];i++;return t};
function seq(){let o='';while(i<s.length&&s[i]!=='}')o+=term();i++;return o}
function arg(){if(s[i]==='{'){i++;return`<mrow>${seq()}</mrow>`}return atom()}
function term(){let a=atom(),sb=null,sp=null;while(s[i]==='^'||s[i]==='_'){const k=s[i++],g=arg();k==='^'?sp=g:sb=g}return sb!==null&&sp!==null?`<msubsup>${a}${sb}${sp}</msubsup>`:sb!==null?`<msub>${a}${sb}</msub>`:sp!==null?`<msup>${a}${sp}</msup>`:a}
function atom(){const c=s[i];if(c==='{'){i++;return`<mrow>${seq()}</mrow>`}
if(c==='\\'){i++;let n='';while(/[A-Za-z]/.test(s[i]||''))n+=s[i++];if(!n){const x=s[i++];return x===' '?'<mspace width=".45em"/>':x===','||x===';'?'<mspace width=".2em"/>':O(x)}
if(n==='frac'){const a=arg(),b=arg();return`<mfrac>${a}${b}</mfrac>`}if(n==='sqrt'){if(s[i]==='['){i++;let t='';while(s[i]!==']')t+=s[i++];i++;const a=arg();return`<mroot>${a}<mn>${t}</mn></mroot>`}return`<msqrt>${arg()}</msqrt>`}
if(n==='int')return O('∫');if(n==='iint')return O('∬');if(n==='left'||n==='right'){const d=s[i++];return d==='.'?'':O(d)}if(n==='mathrm')return`<mi mathvariant="normal">${raw()}</mi>`;if(n==='text')return`<mtext>${raw()}</mtext>`;if(n==='quad')return'<mspace width="1em"/>';
if(['sin','cos','tan','arcsin','arccos','ln'].includes(n))return m_i(n)+O('\u2061');if(n==='widehat')return`<mover>${arg()}<mo>^</mo></mover>`;return GK.includes(n)?m_i(SYM[n]):SYM[n]?O(SYM[n]):m_i(n)}
i++;if(/[0-9]/.test(c)){let t=c;while(/[0-9.,]/.test(s[i]||'')&&!(s[i]===','&&!/[0-9]/.test(s[i+1]||'')))t+=s[i++];return m_n(t.replace('.',','))}
if(/[A-Za-z]/.test(c))return m_i(c);if(c==="'")return O('′');if(c==='-')return O('−');if(c===' ')return'';return O(c)}
let o='';while(i<s.length)o+=term();return o}
const cycT={};function cycY(a){let T=cycT[a];if(!T){const xs=[],ys=[];for(let k=0;k<=800;k++){const t=2*PI*k/800;xs.push(a*(t-Math.sin(t)));ys.push(a*(1-Math.cos(t)))}T=cycT[a]={xs,ys}}return x=>{const{xs,ys}=T;if(x<=0)return 0;if(x>=xs[800])return 0;let lo=0,hi=800;while(hi-lo>1){const m=(lo+hi)>>1;xs[m]<=x?lo=m:hi=m}const u=(x-xs[lo])/(xs[hi]-xs[lo]||1);return ys[lo]+u*(ys[hi]-ys[lo])}}
const ASTR=(x,a)=>Math.pow(Math.max(0,Math.pow(a,2/3)-Math.pow(Math.abs(x),2/3)),1.5);
const poly=(nm,a,fn)=>fn;
const SOLS=[
{id:'sphere',g:'Khối tròn xoay',n:'Khối cầu',d:'Bán kính R, đường kính d = 2R.',P:[['R','Bán kính R',3]],F:[rw`S=4\pi R^2=\pi d^2`,rw`V=\frac{4}{3}\pi R^3`],V:p=>4/3*PI*p.R**3,X:[[rw`S`,p=>4*PI*p.R**2,'đvdt']],
A:{v:'x',a:p=>-p.R,b:p=>p.R,f:(x,p)=>PI*(p.R*p.R-x*x),t:rw`A(x)=\pi\left(R^2-x^2\right)`},T:[rw`V=\int_{-R}^{R}\pi\left(R^2-x^2\right)\mathrm{d}x=\pi\left[R^2x-\frac{x^3}{3}\right]_{-R}^{R}`,rw`V=\pi\left[\left(R^3-\frac{R^3}{3}\right)-\left(-R^3+\frac{R^3}{3}\right)\right]=\frac{4}{3}\pi R^3`],R:{f:(x,p)=>SQ(Math.max(0,p.R*p.R-x*x))}},
{id:'cap',g:'Khối tròn xoay',n:'Khối chỏm cầu',d:'r: bán kính đáy của chỏm cầu; R: bán kính khối cầu; h: chiều cao phần bị cắt (tính từ đỉnh chỏm đến mặt cắt).',P:[['R','Bán kính cầu R',3],['h','Chiều cao chỏm h',1.5]],F:[rw`S=2\pi R h`,rw`V=\pi h^2\left(R-\frac{h}{3}\right)`,rw`V=\frac{1}{6}\pi h\left(3r^2+h^2\right)`,rw`r^2=h\left(2R-h\right)`],V:p=>PI*p.h*p.h*(p.R-p.h/3),X:[[rw`S`,p=>2*PI*p.R*p.h,'đvdt'],[rw`r`,p=>SQ(p.h*(2*p.R-p.h)),'']],
A:{v:'x',a:p=>p.R-p.h,b:p=>p.R,f:(x,p)=>PI*(p.R*p.R-x*x),t:rw`A(x)=\pi\left(R^2-x^2\right)`},T:[rw`V=\int_{R-h}^{R}\pi\left(R^2-x^2\right)\mathrm{d}x=\pi\left[R^2x-\frac{x^3}{3}\right]_{R-h}^{R}`,rw`V=\pi\left[\left(R^3-\frac{R^3}{3}\right)-\left(R^2(R-h)-\frac{(R-h)^3}{3}\right)\right]=\pi h^2\left(R-\frac{h}{3}\right)`],R:{f:(x,p)=>SQ(Math.max(0,p.R*p.R-x*x))}},
{id:'zone',g:'Khối tròn xoay',n:'Khối đới cầu',d:'h: chiều cao của đới cầu (khoảng cách giữa hai mặt phẳng cắt). r₁, r₂: bán kính của hai đường tròn đáy (hai mặt cắt).',P:[['R','Bán kính cầu R',3],['d1','Mặt cắt thứ nhất x = ',-1],['d2','Mặt cắt thứ hai x = ',2]],F:[rw`V=\frac{1}{6}\pi h\left(3r_1^2+3r_2^2+h^2\right)`,rw`h=d_2-d_1,\ r_i^2=R^2-d_i^2`],V:p=>{const r1=p.R**2-p.d1**2,r2=p.R**2-p.d2**2,h=p.d2-p.d1;return PI*h*(3*r1+3*r2+h*h)/6},X:[[rw`h`,p=>p.d2-p.d1,''],[rw`r_1`,p=>SQ(p.R**2-p.d1**2),''],[rw`r_2`,p=>SQ(p.R**2-p.d2**2),'']],
A:{v:'x',a:p=>p.d1,b:p=>p.d2,f:(x,p)=>PI*(p.R*p.R-x*x),t:rw`A(x)=\pi\left(R^2-x^2\right)`},T:[rw`V=\int_{d_1}^{d_2}\pi\left(R^2-x^2\right)\mathrm{d}x=\pi\left[R^2x-\frac{x^3}{3}\right]_{d_1}^{d_2}`,rw`V=\pi\left[R^2\left(d_2-d_1\right)-\frac{d_2^3-d_1^3}{3}\right]=\frac{1}{6}\pi h\left(3r_1^2+3r_2^2+h^2\right)`],R:{f:(x,p)=>SQ(Math.max(0,p.R*p.R-x*x))}},
{id:'cone',g:'Khối tròn xoay',n:'Khối nón',d:'Mối liên hệ giữa r, h, l: l² = r² + h². Chu vi đáy C = 2πr.',P:[['r','Bán kính đáy r',3],['h','Chiều cao h',4]],F:[rw`S_d=\pi r^2`,rw`S_{xq}=\pi r l`,rw`S_{tp}=S_{xq}+S_d=\pi r l+\pi r^2`,rw`V=\frac{1}{3}\pi r^2h`,rw`l^2=r^2+h^2`,rw`C=2\pi r`],V:p=>PI*p.r*p.r*p.h/3,X:[[rw`l`,p=>SQ(p.r*p.r+p.h*p.h),''],[rw`S_d`,p=>PI*p.r*p.r,'đvdt'],[rw`S_{xq}`,p=>PI*p.r*SQ(p.r*p.r+p.h*p.h),'đvdt'],[rw`S_{tp}`,p=>PI*p.r*SQ(p.r*p.r+p.h*p.h)+PI*p.r*p.r,'đvdt']],
A:{v:'x',a:p=>0,b:p=>p.h,f:(x,p)=>PI*(p.r*x/p.h)**2,t:rw`A(x)=\pi\left(\frac{r x}{h}\right)^2`},T:[rw`V=\int_0^h\pi\frac{r^2}{h^2}x^2\mathrm{d}x=\pi\frac{r^2}{h^2}\cdot\frac{h^3}{3}`,rw`V=\frac{1}{3}\pi r^2h`],R:{f:(x,p)=>p.r*x/p.h}},
{id:'cyl',g:'Khối tròn xoay',n:'Khối trụ',d:'r: bán kính đường tròn đáy; h: chiều cao khối trụ; l: độ dài đường sinh (h = l).',P:[['r','Bán kính đáy r',3],['h','Chiều cao h',5]],F:[rw`S_d=\pi r^2`,rw`S_{xq}=2\pi r l`,rw`S_{tp}=2\pi r l+2\pi r^2=2\pi r(l+r)`,rw`V=\pi r^2h`,rw`h=l`],V:p=>PI*p.r*p.r*p.h,X:[[rw`S_d`,p=>PI*p.r*p.r,'đvdt'],[rw`S_{xq}`,p=>2*PI*p.r*p.h,'đvdt'],[rw`S_{tp}`,p=>2*PI*p.r*(p.h+p.r),'đvdt']],
A:{v:'x',a:p=>0,b:p=>p.h,f:(x,p)=>PI*p.r*p.r,t:rw`A(x)=\pi r^2`},T:[rw`V=\int_0^h\pi r^2\mathrm{d}x=\pi r^2h`],R:{f:(x,p)=>p.r}},
{id:'cfr',g:'Khối tròn xoay',n:'Khối nón cụt',d:'Đường sinh l² = h² + (R − r)².',P:[['R','Bán kính đáy lớn R',4],['r','Bán kính đáy nhỏ r',2],['h','Chiều cao h',3]],F:[rw`l^2=h^2+(R-r)^2`,rw`S_{xq}=\pi(R+r)l`,rw`V=\frac{1}{3}\pi h\left(R^2+r^2+Rr\right)`],V:p=>PI*p.h*(p.R*p.R+p.r*p.r+p.R*p.r)/3,X:[[rw`l`,p=>SQ(p.h*p.h+(p.R-p.r)**2),''],[rw`S_{xq}`,p=>PI*(p.R+p.r)*SQ(p.h*p.h+(p.R-p.r)**2),'đvdt']],
A:{v:'x',a:p=>0,b:p=>p.h,f:(x,p)=>PI*(p.R-(p.R-p.r)*x/p.h)**2,t:rw`A(x)=\pi\left(R-\frac{(R-r)x}{h}\right)^2`},T:[rw`V=\int_0^h\pi\left(R-\frac{(R-r)x}{h}\right)^2\mathrm{d}x`,rw`\text{Đặt }u=R-\frac{(R-r)x}{h}\ \Rightarrow\ V=\frac{\pi h}{R-r}\int_r^Ru^2\mathrm{d}u=\frac{\pi h}{3}\cdot\frac{R^3-r^3}{R-r}`,rw`V=\frac{1}{3}\pi h\left(R^2+r^2+Rr\right)`],R:{f:(x,p)=>p.R-(p.R-p.r)*x/p.h}},
{id:'tcyl',g:'Khối tròn xoay',n:'Khối trụ cụt',d:'h₁: chiều cao thấp nhất; h₂: chiều cao cao nhất.',P:[['R','Bán kính R',3],['h1','Chiều cao thấp nhất h₁',2],['h2','Chiều cao cao nhất h₂',5]],F:[rw`S_{xq}=\pi R\left(h_1+h_2\right)`,rw`V=\pi R^2\left(\frac{h_1+h_2}{2}\right)`],V:p=>PI*p.R*p.R*(p.h1+p.h2)/2,X:[[rw`S_{xq}`,p=>PI*p.R*(p.h1+p.h2),'đvdt']],
A:{v:'t',a:p=>-p.R,b:p=>p.R,f:(t,p)=>2*SQ(Math.max(0,p.R*p.R-t*t))*(p.h1+(p.h2-p.h1)*(t+p.R)/(2*p.R)),t:rw`A(t)=2\sqrt{R^2-t^2}\cdot\left(h_1+\frac{\left(h_2-h_1\right)(t+R)}{2R}\right)`},T:[rw`V=\int_{-R}^{R}A(t)\mathrm{d}t=\frac{h_1+h_2}{2}\int_{-R}^{R}2\sqrt{R^2-t^2}\mathrm{d}t+\frac{h_2-h_1}{2R}\int_{-R}^{R}2t\sqrt{R^2-t^2}\mathrm{d}t`,rw`\text{Tích phân thứ nhất là diện tích hình tròn }\pi R^2;\ \text{tích phân thứ hai bằng }0\ \text{(hàm lẻ)}`,rw`V=\pi R^2\cdot\frac{h_1+h_2}{2}`]},
{id:'ellipsoid',g:'Khối tròn xoay',n:'Khối elip (ellipsoid)',d:'Ba bán trục a, b, c.',P:[['a','Bán trục a',3],['b','Bán trục b',2],['c','Bán trục c',1.5]],F:[rw`V=\frac{4}{3}\pi abc`],V:p=>4/3*PI*p.a*p.b*p.c,X:[],
A:{v:'x',a:p=>-p.a,b:p=>p.a,f:(x,p)=>PI*p.b*p.c*(1-x*x/(p.a*p.a)),t:rw`A(x)=\pi bc\left(1-\frac{x^2}{a^2}\right)`},T:[rw`V=\pi bc\int_{-a}^{a}\left(1-\frac{x^2}{a^2}\right)\mathrm{d}x=\pi bc\left[x-\frac{x^3}{3a^2}\right]_{-a}^{a}`,rw`V=\pi bc\cdot\frac{4a}{3}=\frac{4}{3}\pi abc`],R:{f:(x,p)=>SQ(p.b*p.c*Math.max(0,1-x*x/(p.a*p.a)))}},
{id:'epyr',g:'Khối tròn xoay',n:'Khối chóp có đáy là hình elip',d:'a: nửa trục lớn; b: nửa trục bé; h: chiều cao khối.',P:[['a','Nửa trục lớn a',3],['b','Nửa trục bé b',2],['h','Chiều cao h',4]],F:[rw`V=\frac{1}{3}\pi abh`],V:p=>PI*p.a*p.b*p.h/3,X:[],
A:{v:'x',a:p=>0,b:p=>p.h,f:(x,p)=>PI*p.a*p.b*(1-x/p.h)**2,t:rw`A(x)=\pi ab\left(1-\frac{x}{h}\right)^2`},T:[rw`V=\pi ab\int_0^h\left(1-\frac{x}{h}\right)^2\mathrm{d}x=\pi ab\cdot\frac{h}{3}`,rw`V=\frac{1}{3}\pi abh`],R:{f:(x,p)=>SQ(p.a*p.b)*(1-x/p.h)}},
{id:'hyp',g:'Khối tròn xoay',n:'Chóp cụt hyperbol',d:'Phương trình dương hyperbol x² = a²(1 + y²/b²), quay quanh trục y.',P:[['a','Hằng số a',2],['b','Hằng số b',3],['h','Phần trên h',2],['k','Phần dưới k',2]],F:[rw`x^2=a^2\left(1+\frac{y^2}{b^2}\right)`,rw`V=\pi a^2\left[(h+k)+\frac{h^3+k^3}{3b^2}\right]`],V:p=>PI*p.a*p.a*((p.h+p.k)+(p.h**3+p.k**3)/(3*p.b*p.b)),X:[],
A:{v:'y',a:p=>-p.k,b:p=>p.h,f:(y,p)=>PI*p.a*p.a*(1+y*y/(p.b*p.b)),t:rw`A(y)=\pi x^2=\pi a^2\left(1+\frac{y^2}{b^2}\right)`},T:[rw`V=\int_{-k}^{h}\pi a^2\left(1+\frac{y^2}{b^2}\right)\mathrm{d}y=\pi a^2\left[y+\frac{y^3}{3b^2}\right]_{-k}^{h}`,rw`V=\pi a^2\left[(h+k)+\frac{h^3+k^3}{3b^2}\right]`],R:{f:(y,p)=>p.a*SQ(1+y*y/(p.b*p.b))}},
{id:'viv',g:'Vật thể đặc biệt (tích phân)',n:'Khối vật thể Viviani',d:'Đáy là phần không gian nằm bên trong một mặt cầu và đồng thời nằm bên trong một mặt trụ, với điều kiện mặt trụ đi qua tâm của mặt cầu và có đường kính bằng bán kính mặt cầu.',P:[['R','Bán kính mặt cầu R',3]],F:[rw`V=\frac{2}{3}R^3\left(\pi-\frac{4}{3}\right)`],V:p=>2/3*p.R**3*(PI-4/3),X:[],
A:{v:'x',a:p=>0,b:p=>p.R,f:(x,p)=>{const R=p.R;return 2*((R-x)*SQ(Math.max(0,R*x))+(R*R-x*x)*Math.asin(Math.min(1,SQ(Math.max(0,x/(R+x))))))},t:rw`A(x)=\int_{-y_0}^{y_0}2\sqrt{R^2-x^2-y^2}\,\mathrm{d}y,\ \ y_0=\sqrt{Rx-x^2}`},
T:[rw`\text{Mặt trụ: }\left(x-\frac{R}{2}\right)^2+y^2=\frac{R^2}{4}\ \Leftrightarrow\ y^2=Rx-x^2;\ \ \text{mặt cầu: }x^2+y^2+z^2=R^2`,rw`A(x)=2\left[(R-x)\sqrt{Rx}+\left(R^2-x^2\right)\arcsin\sqrt{\frac{x}{R+x}}\right],\ \ 0\le x\le R`,rw`V=\int_0^RA(x)\mathrm{d}x=\frac{2}{3}R^3\left(\pi-\frac{4}{3}\right)`]},
{id:'tri',g:'Vật thể đặc biệt (tích phân)',n:'Giao của 3 hình trụ (Tricylinder)',d:'3 hình trụ cùng bán kính r cắt nhau vuông góc tại tâm.',P:[['r','Bán kính r',2]],F:[rw`V=8\left(2-\sqrt{2}\right)r^3`],V:p=>8*(2-SQ(2))*p.r**3,X:[],
A:{v:'t',a:p=>-p.r,b:p=>p.r,f:(t,p)=>{const r=p.r,s2=r*r-t*t,s=SQ(Math.max(0,s2)),at=Math.abs(t);if(at>=r/SQ(2))return 4*s2;const F=y=>.5*(y*SQ(Math.max(0,r*r-y*y))+r*r*Math.asin(Math.min(1,y/r)));return 4*(s*at+F(s)-F(at))},t:rw`A(t)=\text{diện tích thiết diện tại }x=t`},
T:[rw`\text{Thiết diện tại }x=t\text{ là giao của hình vuông cạnh }2\sqrt{r^2-t^2}\text{ và hình tròn bán kính }r`,rw`A(t)=4\left(r^2-t^2\right)\quad\text{khi }|t|\ge\frac{r}{\sqrt{2}}`,rw`A(t)=4\left[|t|\sqrt{r^2-t^2}+\int_{|t|}^{\sqrt{r^2-t^2}}\sqrt{r^2-y^2}\,\mathrm{d}y\right]\quad\text{khi }|t|<\frac{r}{\sqrt{2}}`,rw`V=\int_{-r}^{r}A(t)\mathrm{d}t=8\left(2-\sqrt{2}\right)r^3`]},
{id:'sqs',g:'Vật thể đặc biệt (tích phân)',n:'Vật thể có mặt cắt hình vuông biến thiên',d:'Vật thể nằm giữa hai mặt phẳng x = a và x = b. Tại mỗi điểm x ∈ [a, b], mặt cắt vuông góc với trục Ox là một hình vuông có cạnh dài s(x). Diện tích mặt cắt: S(x) = [s(x)]².',P:[['s','Cạnh s(x) =','1+x/2','e'],['a','Cận a',0],['b','Cận b',4]],F:[rw`S(x)=\left[s(x)\right]^2`,rw`V=\int_a^b\left[s(x)\right]^2\mathrm{d}x`],X:[],
A:{v:'x',a:p=>p.a,b:p=>p.b,f:(x,p)=>p._s(x)**2,t:rw`S(x)=\left[s(x)\right]^2`},T:[p=>({ml:Q(tex(rw`S(x)=\left[s(x)\right]^2=`),m_sp(m_o('(')+toML(p.s)+m_o(')'),m_n(2)))}),p=>({ml:Q(tex(rw`V=\int_a^b`),m_sp(m_o('(')+toML(p.s)+m_o(')'),m_n(2)),tex(rw`\mathrm{d}x`))})]},
{id:'simp',g:'Vật thể đặc biệt (tích phân)',n:'Khối lăng trụ có đáy biến đổi (công thức Simpson)',d:'Khối đa diện có tất cả các đỉnh nằm trong hai mặt phẳng song song. Các mặt bên có thể là hình tam giác, hình thang hoặc hình bình hành. Aₘ là diện tích thiết diện ở chính giữa chiều cao.',P:[['h','Chiều cao h',6],['A1','Diện tích đáy A₁',4],['Am','Thiết diện giữa Aₘ',10],['A2','Diện tích đáy A₂',18]],F:[rw`V=\frac{h}{6}\left(A_1+4A_m+A_2\right)`],V:p=>p.h/6*(p.A1+4*p.Am+p.A2),X:[],
A:{v:'x',a:p=>0,b:p=>p.h,f:(x,p)=>{const h=p.h,u=x/h;return p.A1*(1-u)*(1-2*u)+4*p.Am*u*(1-u)+p.A2*u*(2*u-1)},t:rw`A(x)\ \text{bậc hai qua }(0,A_1),\left(\frac{h}{2},A_m\right),(h,A_2)`},T:[rw`A(x)=A_1(1-u)(1-2u)+4A_mu(1-u)+A_2u(2u-1),\ \ u=\frac{x}{h}`,rw`V=\int_0^hA(x)\mathrm{d}x=h\int_0^1A\,\mathrm{d}u=\frac{h}{6}\left(A_1+4A_m+A_2\right)`]},
{id:'roof',g:'Vật thể đặc biệt (tích phân)',n:'Khối lăng trụ cụt "mái nhà"',d:'Khối có đáy là hình chữ nhật nhưng mặt trên chỉ là một đoạn thẳng (cạnh mái nhà) song song với đáy. a là chiều rộng đáy, a₁ là chiều dài cạnh đỉnh.',P:[['L','Chiều dài L',6],['a','Chiều rộng đáy a',4],['a1','Cạnh đỉnh a₁',2],['h','Chiều cao h',3]],F:[rw`V=\frac{L\cdot h}{6}\left(2a+a_1\right)`],V:p=>p.L*p.h*(2*p.a+p.a1)/6,X:[],
A:{v:'z',a:p=>0,b:p=>p.h,f:(z,p)=>p.L*(1-z/p.h)*(p.a+(p.a1-p.a)*z/p.h),t:rw`A(z)=L\left(1-\frac{z}{h}\right)\left(a+\frac{\left(a_1-a\right)z}{h}\right)`},T:[rw`\text{Thiết diện song song đáy ở độ cao }z\text{ là hình chữ nhật }\left[a+\frac{(a_1-a)z}{h}\right]\times\left[L\left(1-\frac{z}{h}\right)\right]`,rw`V=Lh\int_0^1(1-u)\left(a+(a_1-a)u\right)\mathrm{d}u=Lh\left[\frac{a}{2}+\frac{a_1-a}{6}\right]`,rw`V=\frac{L\cdot h}{6}\left(2a+a_1\right)`]},
{id:'card',g:'Vật thể đặc biệt (tích phân)',n:'Khối trái anh đào (Cardioid quay quanh trục đối xứng)',d:'Xoay một đường hình Cardioid r = a(1 + cos θ) quanh trục đối xứng của nó.',P:[['a','Tham số a',2]],F:[rw`r=a(1+\cos\theta)`,rw`V=\frac{8}{3}\pi a^3`],V:p=>8/3*PI*p.a**3,N:p=>simp(t=>2*PI/3*(p.a*(1+Math.cos(t)))**3*Math.sin(t),0,PI),X:[],
C:{pts:p=>{const o=[];for(let k=0;k<=200;k++){const t=PI*k/200,r=p.a*(1+Math.cos(t));o.push([r*Math.cos(t),r*Math.sin(t)])}return o}},T:[rw`V=\frac{2\pi}{3}\int_0^{\pi}r^3\sin\theta\,\mathrm{d}\theta=\frac{2\pi a^3}{3}\int_0^{\pi}(1+\cos\theta)^3\sin\theta\,\mathrm{d}\theta`,rw`\text{Đặt }u=1+\cos\theta\ \Rightarrow\ \int_0^{\pi}(1+\cos\theta)^3\sin\theta\,\mathrm{d}\theta=\int_0^2u^3\mathrm{d}u=4`,rw`V=\frac{2\pi a^3}{3}\cdot4=\frac{8}{3}\pi a^3`]},
{id:'astr',g:'Vật thể đặc biệt (tích phân)',n:'Hình xuyến hình sao 4 cánh (Astroid quay quanh trục hoành)',d:'Quay xuyến hình sao 4 cánh astroid x = a·cos³t, y = a·sin³t quanh trục hoành.',P:[['a','Tham số a',2]],F:[rw`V=\frac{32}{105}\pi a^3`],V:p=>32/105*PI*p.a**3,X:[],
A:{v:'x',a:p=>-p.a,b:p=>p.a,f:(x,p)=>PI*ASTR(x,p.a)**2,t:rw`A(x)=\pi y^2=\pi\left(a^{2/3}-|x|^{2/3}\right)^3`},T:[rw`V=\pi\int_{-a}^{a}y^2\mathrm{d}x=2\pi\int_0^{a}y^2\mathrm{d}x`,rw`x=a\cos^3t,\ y=a\sin^3t\ \Rightarrow\ \mathrm{d}x=-3a\cos^2t\sin t\,\mathrm{d}t`,rw`V=2\pi\int_0^{\pi/2}a^2\sin^6t\cdot3a\cos^2t\sin t\,\mathrm{d}t=6\pi a^3\int_0^{\pi/2}\sin^7t\cos^2t\,\mathrm{d}t`,rw`V=\frac{32}{105}\pi a^3`],R:{f:(x,p)=>ASTR(x,p.a)}},
{id:'pir',g:'Vật thể đặc biệt (tích phân)',n:'Giọt nước (đường cong Piriform)',d:'h: chiều cao của giọt nước; a: tham số điều chỉnh độ "béo" của phần bụng. Dùng dạng y² = a²x³(h − x)/h⁴ (cho kết quả V = πa²h/20 như trong bảng).',P:[['a','Tham số a',2],['h','Chiều cao h',4]],F:[rw`y^2=a^2\frac{x^3(h-x)}{h^4}`,rw`V=\frac{1}{20}\pi a^2h`],V:p=>PI*p.a*p.a*p.h/20,X:[],
A:{v:'x',a:p=>0,b:p=>p.h,f:(x,p)=>PI*p.a*p.a*x**3*(p.h-x)/p.h**4,t:rw`A(x)=\pi y^2=\pi a^2\frac{x^3(h-x)}{h^4}`},T:[rw`V=\pi\int_0^hy^2\mathrm{d}x=\frac{\pi a^2}{h^4}\int_0^hx^3(h-x)\mathrm{d}x`,rw`\int_0^hx^3(h-x)\mathrm{d}x=\frac{h^5}{4}-\frac{h^5}{5}=\frac{h^5}{20}`,rw`V=\frac{1}{20}\pi a^2h`],R:{f:(x,p)=>SQ(Math.max(0,p.a*p.a*x**3*(p.h-x)/p.h**4))}},
{id:'cyc',g:'Vật thể đặc biệt (tích phân)',n:'Thể tích vật thể xoay của đường Cycloid',d:'Cho một bánh xe lăn trên trục hoành, một điểm trên vành bánh xe vẽ nên đường Cycloid. Xoay cung Cycloid này quanh trục hoành. Phương trình tham số x = a(t − sin t), y = a(1 − cos t).',P:[['a','Tham số a',1]],F:[rw`V=5\pi^2a^3`],V:p=>5*PI*PI*p.a**3,N:p=>simp(t=>PI*(p.a*(1-Math.cos(t)))**2*p.a*(1-Math.cos(t)),0,2*PI),X:[],
A:{v:'x',a:p=>0,b:p=>2*PI*p.a,f:(x,p)=>PI*cycY(p.a)(x)**2,t:rw`A(x)=\pi y^2`},T:[rw`V=\pi\int_0^{2\pi a}y^2\mathrm{d}x=\pi\int_0^{2\pi}a^2(1-\cos t)^2\cdot a(1-\cos t)\,\mathrm{d}t`,rw`V=\pi a^3\int_0^{2\pi}(1-\cos t)^3\mathrm{d}t=\pi a^3\cdot5\pi`,rw`V=5\pi^2a^3`],R:{f:(x,p)=>cycY(p.a)(x)}},
{id:'prism',g:'Đa diện',n:'Khối lăng trụ',d:'S là diện tích mặt đáy, h là chiều cao của khối.',P:[['S','Diện tích đáy S',12],['h','Chiều cao h',5]],F:[rw`V=S\cdot h`],V:p=>p.S*p.h,X:[],A:{v:'x',a:p=>0,b:p=>p.h,f:(x,p)=>p.S,t:rw`A(x)=S`},T:[rw`V=\int_0^hS\,\mathrm{d}x=S\cdot h`]},
{id:'cuboid',g:'Đa diện',n:'Hình hộp chữ nhật',d:'Ba kích thước a, b, c.',P:[['a','a',3],['b','b',4],['c','c',5]],F:[rw`V=a\cdot b\cdot c`,rw`d=\sqrt{a^2+b^2+c^2}`],V:p=>p.a*p.b*p.c,X:[[rw`d`,p=>SQ(p.a**2+p.b**2+p.c**2),'']],A:{v:'x',a:p=>0,b:p=>p.c,f:(x,p)=>p.a*p.b,t:rw`A(x)=ab`},T:[rw`V=\int_0^cab\,\mathrm{d}x=abc`]},
{id:'cube',g:'Đa diện',n:'Khối lập phương cạnh a',d:'a là cạnh của khối.',P:[['a','Cạnh a',3]],F:[rw`V=a^3`,rw`d=a\sqrt{3}`],V:p=>p.a**3,X:[[rw`d`,p=>p.a*SQ(3),'']],A:{v:'x',a:p=>0,b:p=>p.a,f:(x,p)=>p.a*p.a,t:rw`A(x)=a^2`},T:[rw`V=\int_0^aa^2\mathrm{d}x=a^3`]},
{id:'pyr',g:'Đa diện',n:'Khối chóp',d:'S là diện tích đáy, h là chiều cao.',P:[['S','Diện tích đáy S',12],['h','Chiều cao h',5]],F:[rw`V=\frac{1}{3}S\cdot h`],V:p=>p.S*p.h/3,X:[],A:{v:'x',a:p=>0,b:p=>p.h,f:(x,p)=>p.S*(1-x/p.h)**2,t:rw`A(x)=S\left(1-\frac{x}{h}\right)^2`},T:[rw`V=S\int_0^h\left(1-\frac{x}{h}\right)^2\mathrm{d}x=S\cdot\frac{h}{3}`,rw`V=\frac{1}{3}S\cdot h`]},
{id:'pfr',g:'Đa diện',n:'Khối chóp cụt',d:'h: chiều cao khối chóp cụt; S₁: diện tích đáy lớn; S₂: diện tích đáy nhỏ.',P:[['S1','Diện tích đáy lớn S₁',16],['S2','Diện tích đáy nhỏ S₂',4],['h','Chiều cao h',3]],F:[rw`V=\frac{1}{3}h\left(S_1+S_2+\sqrt{S_1S_2}\right)`],V:p=>p.h/3*(p.S1+p.S2+SQ(p.S1*p.S2)),X:[],
A:{v:'x',a:p=>0,b:p=>p.h,f:(x,p)=>(SQ(p.S1)+(SQ(p.S2)-SQ(p.S1))*x/p.h)**2,t:rw`A(x)=\left(\sqrt{S_1}+\frac{\left(\sqrt{S_2}-\sqrt{S_1}\right)x}{h}\right)^2`},T:[rw`\text{Đặt }u=\sqrt{S_1}+\frac{\left(\sqrt{S_2}-\sqrt{S_1}\right)x}{h}`,rw`V=\int_0^hu^2\mathrm{d}x=\frac{h}{\sqrt{S_2}-\sqrt{S_1}}\int_{\sqrt{S_1}}^{\sqrt{S_2}}u^2\mathrm{d}u=\frac{h}{3}\cdot\frac{S_2\sqrt{S_2}-S_1\sqrt{S_1}}{\sqrt{S_2}-\sqrt{S_1}}`,rw`V=\frac{1}{3}h\left(S_1+S_2+\sqrt{S_1S_2}\right)`]},
{id:'tet',g:'Đa diện',n:'Khối tứ diện đều',d:'Có 4 mặt là 4 tam giác đều bằng nhau.',P:[['a','Cạnh a',3]],F:[rw`V=\frac{a^3\sqrt{2}}{12}`,rw`h=a\sqrt{\frac{2}{3}}`],V:p=>p.a**3*SQ(2)/12,X:[[rw`h`,p=>p.a*SQ(2/3),'']],A:{v:'x',a:p=>0,b:p=>p.a*SQ(2/3),f:(x,p)=>SQ(3)/4*p.a*p.a*(1-x/(p.a*SQ(2/3)))**2,t:rw`A(x)=\frac{\sqrt{3}}{4}a^2\left(1-\frac{x}{h}\right)^2`},T:[rw`S_d=\frac{\sqrt{3}}{4}a^2,\ \ h=a\sqrt{\frac{2}{3}}`,rw`V=\frac{1}{3}S_d\cdot h=\frac{1}{3}\cdot\frac{\sqrt{3}}{4}a^2\cdot a\sqrt{\frac{2}{3}}=\frac{a^3\sqrt{2}}{12}`]},
{id:'oct',g:'Đa diện',n:'Khối bát diện đều',d:'Có 8 mặt là 8 tam giác đều.',P:[['a','Cạnh a',3]],F:[rw`V=\frac{a^3\sqrt{2}}{3}`],V:p=>p.a**3*SQ(2)/3,X:[],A:{v:'x',a:p=>-p.a/SQ(2),b:p=>p.a/SQ(2),f:(x,p)=>p.a*p.a*(1-Math.abs(x)/(p.a/SQ(2)))**2,t:rw`A(x)=a^2\left(1-\frac{|x|}{a/\sqrt{2}}\right)^2`},T:[rw`\text{Bát diện đều gồm 2 hình chóp tứ giác đều: đáy là hình vuông cạnh }a\text{, chiều cao }\frac{a}{\sqrt{2}}`,rw`V=2\cdot\frac{1}{3}a^2\cdot\frac{a}{\sqrt{2}}=\frac{a^3\sqrt{2}}{3}`]},
{id:'dod',g:'Đa diện',n:'Khối mười hai mặt đều',d:'Các mặt của khối mười hai mặt đều là các hình ngũ giác đều.',P:[['a','Cạnh a',2]],F:[rw`V=\frac{a^3\left(15+7\sqrt{5}\right)}{4}`],V:p=>p.a**3*(15+7*SQ(5))/4,X:[],T:[rw`\text{Chia khối thành 12 hình chóp có đỉnh là tâm, đáy là ngũ giác đều: }V=12\cdot\frac{1}{3}\cdot S_5\cdot r_i`,rw`S_5=\frac{1}{4}\sqrt{25+10\sqrt{5}}\,a^2,\ \ r_i=\frac{a}{2}\sqrt{\frac{25+11\sqrt{5}}{10}}`,p=>{const S5=SQ(25+10*SQ(5))/4*p.a*p.a,ri=p.a/2*SQ((25+11*SQ(5))/10);return String.raw`V=12\cdot\frac{1}{3}\cdot${vn(S5)}\cdot${vn(ri)}\approx${vn(4*S5*ri)}`}]},
{id:'ico',g:'Đa diện',n:'Khối hai mươi mặt đều',d:'Gồm 20 mặt là các tam giác đều.',P:[['a','Cạnh a',2]],F:[rw`V=\frac{5a^3\left(3+\sqrt{5}\right)}{12}`],V:p=>5*p.a**3*(3+SQ(5))/12,X:[],T:[rw`\text{Chia khối thành 20 hình chóp có đỉnh là tâm, đáy là tam giác đều: }V=20\cdot\frac{1}{3}\cdot S_3\cdot r_i`,rw`S_3=\frac{\sqrt{3}}{4}a^2,\ \ r_i=\frac{3\sqrt{3}+\sqrt{15}}{12}a`,p=>{const S3=SQ(3)/4*p.a*p.a,ri=(3*SQ(3)+SQ(15))/12*p.a;return String.raw`V=20\cdot\frac{1}{3}\cdot${vn(S3)}\cdot${vn(ri)}\approx${vn(20/3*S3*ri)}`}]},
{id:'toct',g:'Đa diện',n:'Bát diện cụt',d:'Cạnh a.',P:[['a','Cạnh a',2]],F:[rw`V=8\sqrt{2}\,a^3`],V:p=>8*SQ(2)*p.a**3,X:[],T:[rw`\text{Cắt 6 chóp tứ giác đều (đáy cạnh }a\text{, cao }\frac{a}{\sqrt{2}}\text{) khỏi bát diện đều cạnh }3a`,rw`V=\frac{(3a)^3\sqrt{2}}{3}-6\cdot\frac{1}{3}a^2\cdot\frac{a}{\sqrt{2}}=9\sqrt{2}\,a^3-\sqrt{2}\,a^3`,rw`V=8\sqrt{2}\,a^3`]},
{id:'rdod',g:'Đa diện',n:'Khối 12 mặt hình thoi',d:'Các mặt là 12 hình thoi bằng nhau.',P:[['a','Cạnh a',2]],F:[rw`V=\frac{16\sqrt{3}}{9}a^3`],V:p=>16*SQ(3)/9*p.a**3,X:[],T:[rw`\text{Ghép khối lập phương cạnh }\frac{2a}{\sqrt{3}}\text{ với 6 hình chóp tứ giác đều (đáy là các mặt của hình lập phương, cao }\frac{a}{\sqrt{3}}\text{)}`,rw`V=\left(\frac{2a}{\sqrt{3}}\right)^3+6\cdot\frac{1}{3}\left(\frac{2a}{\sqrt{3}}\right)^2\cdot\frac{a}{\sqrt{3}}=\frac{8\sqrt{3}}{9}a^3+\frac{8\sqrt{3}}{9}a^3`,rw`V=\frac{16\sqrt{3}}{9}a^3`]},
{id:'ratio',g:'Đa diện',n:'Định lí tỉ lệ thể tích (khối chóp tam giác)',d:'A\u2019, B\u2019, C\u2019 lần lượt thuộc các cạnh SA, SB, SC.',P:[['k1','SA\u2019/SA',0.5],['k2','SB\u2019/SB',0.6],['k3','SC\u2019/SC',0.4],['V0','Thể tích V(S.ABC)',30]],F:[rw`\frac{V_{S.A'B'C'}}{V_{S.ABC}}=\frac{SA'}{SA}\cdot\frac{SB'}{SB}\cdot\frac{SC'}{SC}`],V:p=>p.k1*p.k2*p.k3*p.V0,X:[[rw`\frac{V_{S.A'B'C'}}{V_{S.ABC}}`,p=>p.k1*p.k2*p.k3,'']],T:[rw`V_{S.ABC}=\frac{1}{3}S_{\triangle SBC}\cdot d\left(A,(SBC)\right),\ \ V_{S.A'B'C'}=\frac{1}{3}S_{\triangle SB'C'}\cdot d\left(A',(SB'C')\right)`,rw`\frac{S_{\triangle SB'C'}}{S_{\triangle SBC}}=\frac{SB'}{SB}\cdot\frac{SC'}{SC}\quad(\text{cùng góc }\widehat{BSC}),\quad\frac{d(A',(SB'C'))}{d(A,(SBC))}=\frac{SA'}{SA}`,rw`\Rightarrow\ \frac{V_{S.A'B'C'}}{V_{S.ABC}}=\frac{SA'}{SA}\cdot\frac{SB'}{SB}\cdot\frac{SC'}{SC}`,p=>String.raw`V_{S.A'B'C'}=${vn(p.k1)}\cdot${vn(p.k2)}\cdot${vn(p.k3)}\cdot${vn(p.V0)}=${vn(p.k1*p.k2*p.k3*p.V0)}`]},
{id:'wcyl',g:'Khối nêm',n:'Nêm hình trụ (khúc gỗ cắt bởi mặt phẳng)',d:'Khối nêm cắt từ hình trụ bán kính R bởi một mặt phẳng đi qua đường kính của đáy và nghiêng góc θ so với đáy.',P:[['R','Bán kính R',3],['th','Góc nghiêng θ (độ)',45]],F:[rw`V=\frac{2}{3}R^3\tan\theta`],V:p=>2/3*p.R**3*Math.tan(p.th*PI/180),X:[],
A:{v:'x',a:p=>-p.R,b:p=>p.R,f:(x,p)=>.5*(p.R*p.R-x*x)*Math.tan(p.th*PI/180),t:rw`A(x)=\frac{1}{2}\left(R^2-x^2\right)\tan\theta`},T:[rw`\text{Thiết diện vuông góc với đường kính tại }x\text{ là tam giác vuông: cạnh đáy }y=\sqrt{R^2-x^2},\ \text{chiều cao }y\tan\theta`,rw`A(x)=\frac{1}{2}\cdot y\cdot y\tan\theta=\frac{1}{2}\left(R^2-x^2\right)\tan\theta`,rw`V=\int_{-R}^{R}\frac{1}{2}\tan\theta\left(R^2-x^2\right)\mathrm{d}x=\frac{1}{2}\tan\theta\cdot\frac{4R^3}{3}`,rw`V=\frac{2}{3}R^3\tan\theta`]},
{id:'wsph',g:'Khối nêm',n:'Nêm cầu (múi cầu)',d:'Phần khối cầu bán kính R nằm giữa hai nửa mặt phẳng có chung bờ là một đường kính, góc nhị diện α.',P:[['R','Bán kính R',3],['al','Góc nhị diện α (độ)',60]],F:[rw`V=\frac{\alpha}{2\pi}\cdot\frac{4}{3}\pi R^3=\frac{2}{3}\alpha R^3\quad(\alpha\text{ tính bằng radian})`,rw`S_{\text{cong}}=2\alpha R^2`],V:p=>2/3*(p.al*PI/180)*p.R**3,X:[[rw`\alpha`,p=>p.al*PI/180,'rad'],[rw`S_{\text{cong}}`,p=>2*(p.al*PI/180)*p.R*p.R,'đvdt']],
A:{v:'x',a:p=>-p.R,b:p=>p.R,f:(x,p)=>.5*(p.al*PI/180)*(p.R*p.R-x*x),t:rw`A(x)=\frac{1}{2}\alpha\left(R^2-x^2\right)`},T:[rw`\text{Thiết diện vuông góc với bờ (trục }x\text{) là hình quạt tròn bán kính }\sqrt{R^2-x^2},\ \text{góc ở tâm }\alpha`,rw`A(x)=\frac{1}{2}\alpha\left(R^2-x^2\right)`,rw`V=\frac{\alpha}{2}\int_{-R}^{R}\left(R^2-x^2\right)\mathrm{d}x=\frac{\alpha}{2}\cdot\frac{4R^3}{3}=\frac{2}{3}\alpha R^3`],R:{f:(x,p)=>SQ(Math.max(0,p.R*p.R-x*x)),ang:p=>p.al}},
{id:'wcone',g:'Khối nêm',n:'Nêm nón (múi nón)',d:'Phần khối nón bán kính đáy r, chiều cao h nằm giữa hai nửa mặt phẳng chứa trục, góc nhị diện α.',P:[['r','Bán kính đáy r',3],['h','Chiều cao h',4],['al','Góc nhị diện α (độ)',90]],F:[rw`V=\frac{\alpha}{2\pi}\cdot\frac{1}{3}\pi r^2h=\frac{1}{6}\alpha r^2h`],V:p=>(p.al*PI/180)*p.r*p.r*p.h/6,X:[],
A:{v:'x',a:p=>0,b:p=>p.h,f:(x,p)=>.5*(p.al*PI/180)*(p.r*x/p.h)**2,t:rw`A(x)=\frac{1}{2}\alpha\left(\frac{rx}{h}\right)^2`},T:[rw`\text{Thiết diện vuông góc với trục tại }x\text{ là hình quạt bán kính }\frac{rx}{h},\ \text{góc }\alpha`,rw`V=\frac{\alpha}{2}\int_0^h\frac{r^2x^2}{h^2}\mathrm{d}x=\frac{\alpha}{2}\cdot\frac{r^2}{h^2}\cdot\frac{h^3}{3}`,rw`V=\frac{1}{6}\alpha r^2h`],R:{f:(x,p)=>p.r*x/p.h,ang:p=>p.al}},
{id:'wtri',g:'Khối nêm',n:'Nêm tam giác (nửa hình hộp chữ nhật)',d:'Khối lăng trụ đứng có đáy là tam giác vuông với hai cạnh góc vuông b, c và chiều dài a (cắt hình hộp chữ nhật bởi mặt phẳng chéo).',P:[['a','Chiều dài a',5],['b','Cạnh góc vuông b',3],['c','Cạnh góc vuông c',4]],F:[rw`V=\frac{1}{2}abc`],V:p=>p.a*p.b*p.c/2,X:[],
A:{v:'x',a:p=>0,b:p=>p.a,f:(x,p)=>p.b*p.c/2,t:rw`A(x)=\frac{1}{2}bc`},T:[rw`\text{Thiết diện vuông góc với cạnh }a\text{ là tam giác vuông có hai cạnh góc vuông }b,\ c`,rw`V=\int_0^a\frac{1}{2}bc\,\mathrm{d}x=\frac{1}{2}abc`]},
{id:'wtp',g:'Khối nêm',n:'Lăng trụ tam giác cụt (nêm ba chiều cao)',d:'Khối cắt từ lăng trụ tam giác đứng bởi một mặt phẳng không song song với đáy. S: diện tích đáy; h₁, h₂, h₃: độ dài ba cạnh bên.',P:[['S','Diện tích đáy S',6],['h1','Cạnh bên h₁',2],['h2','Cạnh bên h₂',3],['h3','Cạnh bên h₃',4]],F:[rw`V=\frac{S\left(h_1+h_2+h_3\right)}{3}`],V:p=>p.S*(p.h1+p.h2+p.h3)/3,X:[],
T:[rw`\text{Mặt cắt là mặt phẳng nên độ cao }h(x,y)\text{ là hàm bậc nhất của }(x,y)`,rw`V=\iint_{D}h(x,y)\,\mathrm{d}A=S\cdot h(G)\quad(G\text{ là trọng tâm tam giác đáy})`,rw`h(G)=\frac{h_1+h_2+h_3}{3}\ \Rightarrow\ V=\frac{S\left(h_1+h_2+h_3\right)}{3}`]},
{id:'wbox',g:'Khối nêm',n:'Hình hộp cụt (nêm bốn chiều cao)',d:'Khối cắt từ lăng trụ đứng có đáy là hình bình hành bởi một mặt phẳng. S: diện tích đáy; h₁, h₂, h₃, h₄: độ dài bốn cạnh bên (h₁ + h₃ = h₂ + h₄).',P:[['S','Diện tích đáy S',8],['h1','Cạnh bên h₁',2],['h2','Cạnh bên h₂',3],['h3','Cạnh bên h₃',4],['h4','Cạnh bên h₄',3]],F:[rw`V=\frac{S\left(h_1+h_2+h_3+h_4\right)}{4}`],V:p=>p.S*(p.h1+p.h2+p.h3+p.h4)/4,X:[],
T:[rw`\text{Độ cao }h(x,y)\text{ là hàm bậc nhất trên hình bình hành đáy, nên }V=\iint_{D}h\,\mathrm{d}A=S\cdot h(O)`,rw`O\text{ là tâm hình bình hành: }h(O)=\frac{h_1+h_3}{2}=\frac{h_2+h_4}{2}=\frac{h_1+h_2+h_3+h_4}{4}`,rw`V=\frac{S\left(h_1+h_2+h_3+h_4\right)}{4}`]}

];
const SO={id:'sphere',v3:false,panel:true},SOP={};
const curSol=()=>SOLS.find(s=>s.id===SO.id)||SOLS[0];
function getP(S){const v=SOP[S.id]||(SOP[S.id]={});const p={};for(const[k,,def,ty]of S.P){const raw=v[k]!==undefined?v[k]:String(def);v[k]=raw;if(ty==='e'){p[k]=raw;try{p['_'+k]=compile(raw)}catch(e){p['_'+k]=()=>NaN}}else{let n=NaN;try{n=compile(String(raw).trim()||'0')(0)}catch(e){}p[k]=n}}return p}
const okP=(S,p)=>S.P.every(([k,,,ty])=>ty==='e'||isFinite(p[k]));
function volOf(S,p){if(S.V)return S.V(p);return simp(x=>S.A.f(x,p),S.A.a(p),S.A.b(p))}
function numOf(S,p){try{if(S.N)return S.N(p);if(S.A)return simp(x=>S.A.f(x,p),S.A.a(p),S.A.b(p))}catch(e){}return NaN}
function soRes(){const S=curSol(),p=getP(S),el=$('#sor');if(!okP(S,p)){el.innerHTML='<div style="color:#dc2626">⚠ Hãy nhập tham số hợp lệ (số hoặc biểu thức).</div>';return}
let V,err='';try{V=volOf(S,p)}catch(e){err=e.message}if(err||!isFinite(V)){el.innerHTML=`<div style="color:#dc2626">⚠ ${esc(err||'Không tính được thể tích với tham số này.')}</div>`;return}
const D=s=>MD(typeof s==='string'?tex(s):s.ml),Nn=m_n,vnum=v=>Nn(vn(v));let h='<div style="margin-top:6px"><b>Công thức</b></div>'+S.F.map(f=>`<div>${MD(tex(f))}</div>`).join('');
if(S.X&&S.X.length)h+=S.X.map(x=>{const v=x[1](p);return`<div>${ML(tex(x[0])+m_o('≈')+vnum(v))}${x[2]?` <span class="u">(${x[2]})</span>`:''}</div>`}).join('');
h+=`<div style="margin-top:6px"><b>Kết quả với số liệu đã nhập</b></div><div><span class="res">${ML(m_i('V')+m_o('≈')+vnum(V))}</span> <span class="u">(đvtt)</span></div>`;
h+='<div style="margin-top:8px;padding:2px 6px;background:var(--bg);border-left:4px solid var(--ac);border-radius:4px"><b>Cách tính bằng tích phân</b></div>';
if(S.A){const a=S.A.a(p),b=S.A.b(p);h+=`<div>Chọn trục ${ML(m_i(S.A.v))} và mặt cắt vuông góc với trục, ${ML(tex(S.A.v+rw`\in\left[${vn(a)};\ ${vn(b)}\right]`))}:</div><div>${MD(tex(S.A.t))}</div>`}
else if(S.C)h+='<div>Quay miền giới hạn bởi đường cong quanh trục (dạng cực / tham số):</div>';
h+=(S.T||[]).map(t=>{const r=typeof t==='function'?t(p):t;return`<div>${typeof r==='string'?MD(tex(r)):MD(r.ml)}</div>`}).join('');
const Nv=numOf(S,p);if(isFinite(Nv)&&S.V)h+=`<div style="margin-top:6px" class="u">Kiểm tra bằng tích phân số (Simpson thích nghi): ${ML(m_i('V')+m_o('≈')+vnum(Nv))}, sai khác với công thức ${vn(Math.abs(Nv-V))}.</div>`;
el.innerHTML=h}
function renderSo(){const S=curSol(),p=getP(S),v=SOP[S.id];$('#sob').innerHTML=`<img alt="" src="${thumbURL(S)}" style="float:right;width:110px;margin:0 0 4px 8px;border:1px solid var(--bd);border-radius:6px;background:var(--bg)"><div><b>${esc(S.n)}</b></div><div class="u" style="margin:2px 0 6px">${esc(S.d||'')}</div><div style="display:flex;flex-wrap:wrap;gap:6px">${S.P.map(([k,l,,ty])=>`<label style="white-space:nowrap">${esc(l)} <input data-so="${k}" value="${esc(v[k])}" style="width:${ty==='e'?120:58}px"></label>`).join('')}</div><div id="sor"></div>`;soRes()}
$('#sob').addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.so;if(!k)return;SOP[SO.id][k]=e.target.value;soRes();draw()});
function updSol(){$('#so').style.display=mode==='sol'&&SO.panel?'block':'none';$('#s3').style.display=mode==='sol'&&SO.v3&&SO.s3!==false?'block':'none';if(mode!=='sol')$('#sg').style.display='none'}
function drawSol(){const S=curSol(),p=getP(S);g.font=FT();
if(!okP(S,p)){g.fillStyle=col.mut;g.fillText('Hãy nhập tham số hợp lệ.',20,40);return}
if(SO.v3){drawSolMesh(S,p);return}
const ml=64,mr=330,mt=46,mb=46,pw=Math.max(120,W-ml-Math.min(mr,W*.45)),ph=H-mt-mb;
if(S.A){const a=S.A.a(p),b=S.A.b(p);if(!(b>a)){g.fillText('Cận không hợp lệ.',20,40);return}const N=300,ys=[];let ym=0;for(let i=0;i<=N;i++){const y=S.A.f(a+(b-a)*i/N,p);ys.push(y);if(isFinite(y))ym=Math.max(ym,y)}ym=ym||1;
const X=x=>ml+(x-a)/(b-a)*pw,Y=y=>H-mb-y/(ym*1.15)*ph;g.lineWidth=1;g.strokeStyle=col.gr;g.fillStyle=col.mut;g.font='12px system-ui,sans-serif';
const st=(r,k)=>{const raw=r/k,m=10**Math.floor(Math.log10(raw)),u=raw/m;return(u<1.5?1:u<3.5?2:u<7.5?5:10)*m},sx=st(b-a,6),sy=st(ym*1.15,5);g.beginPath();for(let k=Math.ceil(a/sx);k*sx<=b+1e-9;k++){g.moveTo(X(k*sx),mt);g.lineTo(X(k*sx),H-mb);g.fillText(vn(k*sx),X(k*sx)-8,H-mb+16)}for(let k=0;k*sy<=ym*1.15;k++){g.moveTo(ml,Y(k*sy));g.lineTo(ml+pw,Y(k*sy));g.fillText(vn(k*sy),6,Y(k*sy)+4)}g.stroke();
g.strokeStyle=col.mut;g.lineWidth=1.5;g.beginPath();g.moveTo(ml,mt);g.lineTo(ml,H-mb);g.lineTo(ml+pw,H-mb);g.stroke();
g.beginPath();g.moveTo(X(a),Y(0));ys.forEach((y,i)=>{if(isFinite(y))g.lineTo(X(a+(b-a)*i/N),Y(y))});g.lineTo(X(b),Y(0));g.closePath();g.globalAlpha=.28;g.fillStyle=col.ac;g.fill();g.globalAlpha=1;
g.strokeStyle=col.ac;g.lineWidth=2.6;g.beginPath();ys.forEach((y,i)=>{const x=X(a+(b-a)*i/N);i?g.lineTo(x,Y(y)):g.moveTo(x,Y(y))});g.stroke();
g.font='bold 14px system-ui,sans-serif';g.fillStyle=col.fg;g.fillText(`A(${S.A.v}): diện tích thiết diện theo ${S.A.v}`,ml,24);g.fillStyle=col.ac;g.fillText('V = ∫ A('+S.A.v+') d'+S.A.v+' ≈ '+vn(volOf(S,p)),ml+8,Y(ym*.45));g.font=FT();g.fillStyle=col.mut;g.fillText(S.A.v,ml+pw+8,H-mb+4);return}
if(S.C){const pts=S.C.pts(p);let x0=1e9,x1=-1e9,y1=0;for(const[x,y]of pts){x0=Math.min(x0,x);x1=Math.max(x1,x);y1=Math.max(y1,Math.abs(y))}const s=Math.min(pw/(x1-x0||1),(H-mt-mb)/(2*y1||1))*.9,cx=ml+pw/2-(x0+x1)/2*s,cy=H/2,X=x=>cx+x*s,Y=y=>cy-y*s;
g.strokeStyle=col.mut;g.lineWidth=1.3;g.beginPath();g.moveTo(ml,cy);g.lineTo(ml+pw,cy);g.stroke();
g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.closePath();g.globalAlpha=.28;g.fillStyle=col.ac;g.fill();g.globalAlpha=1;g.strokeStyle=col.ac;g.lineWidth=2.6;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke();
g.setLineDash([6,4]);g.lineWidth=1.4;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(-y)):g.moveTo(X(x),Y(-y)));g.stroke();g.setLineDash([]);g.font='bold 14px system-ui,sans-serif';g.fillStyle=col.fg;g.fillText('Đường cong sinh (quay quanh trục hoành) và phần đối xứng',ml,24);g.fillStyle=col.ac;g.fillText('V ≈ '+vn(volOf(S,p)),ml+8,cy-20);g.font=FT();return}
g.fillStyle=col.mut;g.font='14px system-ui,sans-serif';g.fillText('Khối này không có thiết diện đơn giản: thể tích tính bằng cách chia khối thành các khối quen thuộc (xem bảng bên phải).',24,48);g.font=FT()}
function uiSol(){hideP();hideCM();const S=curSol();
$('#tb').innerHTML=`<button class="b" id="sog" title="Mở bảng chọn khối có ảnh minh hoạ"><img alt="" src="${thumbURL(S)}" style="height:26px;vertical-align:middle;margin-right:6px">▦ ${esc(S.n)} ▾</button><button class="b" id="sov">${SO.v3?'Xem mặt cắt A(x)':'Xem khối 3D'}</button><button class="b" id="sopn">Công thức</button><button class="b" id="so3o" title="Tuỳ chọn xem khối 3D">Tuỳ chọn 3D</button><button class="b" id="soexb">Xuất ▾</button><button class="b" id="soatx">T Chữ</button><button class="b" id="soaim">Ảnh</button>`;
$('#sog').onclick=()=>{const G=$('#sg');if(G.style.display==='block'){G.style.display='none';return}buildSG();G.style.display='block'};
$('#sov').onclick=()=>{SO.v3=!SO.v3;SO.s3=true;$('#sov').textContent=SO.v3?'Xem mặt cắt A(x)':'Xem khối 3D';if(SO.v3&&SV.auto)tickS();draw()};
$('#so3o').onclick=()=>{SO.s3=!(SO.s3!==false&&SO.v3);if(!SO.v3){SO.v3=true;SO.s3=true;$('#sov').textContent='Xem mặt cắt A(x)'}$('#s3').classList.remove('min');draw()};$('#sopn').onclick=()=>{SO.panel=!SO.panel;$('#so').classList.remove('min');draw()};$('#soexb').onclick=e=>{const o=$('#pp').style.display==='block'&&pm===0;hideP();if(!o)showP(0,e.currentTarget||e.target)};$('#soatx').onclick=()=>addText(40,60);$('#soaim').onclick=pickImg;
$('#st').textContent='Bấm nút "▦" để chọn khối trong bảng có ảnh minh hoạ, sửa tham số trong bảng công thức. "Xem khối 3D" (nếu có) cho phép kéo chuột để xoay.';renderSo();draw()}
/* ===== Ảnh minh hoạ từng khối (vẽ bằng mã, không cần tệp ảnh) ===== */
const PHI=(1+SQ(5))/2,THC={},GCOL={'Khối tròn xoay':[79,140,255],'Vật thể đặc biệt (tích phân)':[168,107,255],'Đa diện':[52,178,123],'Khối nêm':[245,158,11]},C2=[[240,110,80],[250,200,70]];
function defP(S){const p={};for(const[k,,def,ty]of S.P){if(ty==='e'){p[k]=String(def);try{p['_'+k]=compile(String(def))}catch(e){p['_'+k]=()=>NaN}}else p[k]=+def}return p}
function hull(P){const F=[],n=P.length,key=new Set(),eps=1e-6;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++){const a=P[i],nn=cross(sub(P[j],a),sub(P[k],a)),L=nl(nn);if(L<1e-9)continue;const nu=mul(nn,1/L);let pos=0,neg=0;const on=[];for(let m=0;m<n;m++){const d=dot(sub(P[m],a),nu);if(d>eps)pos++;else if(d<-eps)neg++;else on.push(m)}
if(pos&&neg)continue;const kk=on.join(',');if(key.has(kk))continue;key.add(kk);const pts=on.map(m=>P[m]),c=cen(pts),u0=sub(pts[0],c),u=mul(u0,1/(nl(u0)||1)),v=cross(nu,u),ang=q=>Math.atan2(dot(sub(q,c),v),dot(sub(q,c),u));pts.sort((p,q)=>ang(p)-ang(q));F.push(pts)}return F}
const sg=(...a)=>a.reduce((r,s)=>r.flatMap(x=>[-1,1].map(t=>[...x,t*s])),[[]]);
const prof=(f,a,b,N=28)=>Array.from({length:N+1},(_,i)=>{const x=a+(b-a)*i/N;return[x,f(x)]});
function rev(pts,n=40,ang=2*PI){const F=[],q=(pt,t)=>[pt[0],pt[1]*Math.cos(t),pt[1]*Math.sin(t)];for(let i=0;i<pts.length-1;i++)for(let k=0;k<n;k++){const t0=ang*k/n,t1=ang*(k+1)/n;F.push(Object.assign([q(pts[i],t0),q(pts[i+1],t0),q(pts[i+1],t1),q(pts[i],t1)],{ij:[i,k]}))}
const L=pts.length-1;for(const i of[0,L])if(Math.abs(pts[i][1])>1e-9)F.push(Array.from({length:n},(_,k)=>q(pts[i],ang*k/n)));
if(ang<2*PI-1e-6)for(const t of[0,ang])F.push([...pts.map(pt=>q(pt,t)),...pts.slice().reverse().map(pt=>[pt[0],0,0])]);return F}
function grid(fn,nu,nv){const F=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)F.push(Object.assign([fn(i/nu,j/nv),fn((i+1)/nu,j/nv),fn((i+1)/nu,(j+1)/nv),fn(i/nu,(j+1)/nv)],{ij:[i,j]}));return F}
const AXIS={tcyl:1,pyr:2,pfr:2,prism:2,cuboid:2,cube:2,tet:2,oct:2,roof:2};
function meshOf(S,p){p=p||defP(S);const G=[],add=(fs,c,al)=>fs.forEach(f=>G.push({pts:f,c:c||0,al,ij:f.ij})),lift=(V,z)=>V.map(v=>[v[0],v[1],v[2]+z]);
const loft=(f,a,b,N)=>{const sq=i=>{const x=a+(b-a)*i/N,s=SQ(Math.max(0,f(x)))/2;return[[x,-s,-s],[x,s,-s],[x,s,s],[x,-s,s]]};for(let i=0;i<N;i++){const A=sq(i),B=sq(i+1);for(let k=0;k<4;k++)add([[A[k],A[(k+1)%4],B[(k+1)%4],B[k]]])}add([sq(0),sq(N)])};
switch(S.id){
case'ellipsoid':add(grid((u,v)=>[p.a*Math.sin(PI*(u-.5)),p.b*Math.cos(PI*(u-.5))*Math.cos(2*PI*v),p.c*Math.cos(PI*(u-.5))*Math.sin(2*PI*v)],18,40));break;
case'epyr':add(grid((t,v)=>[p.h*t,p.a*(1-t)*Math.cos(2*PI*v),p.b*(1-t)*Math.sin(2*PI*v)],12,40));add([Array.from({length:40},(_,k)=>[0,p.a*Math.cos(2*PI*k/40),p.b*Math.sin(2*PI*k/40)])]);break;
case'viv':{const R=p.R,sp=s=>grid((r,v)=>{const x=R/2+r*R/2*Math.cos(2*PI*v),y=r*R/2*Math.sin(2*PI*v);return[x,y,s*SQ(Math.max(0,R*R-x*x-y*y))]},10,40);add(sp(1));add(sp(-1));add(grid((s,v)=>{const x=R/2+R/2*Math.cos(2*PI*v),y=R/2*Math.sin(2*PI*v),zm=SQ(Math.max(0,R*R-R*x));return[x,y,(2*s-1)*zm]},12,56),1);break}
case'tri':for(let a=0;a<3;a++)add(grid((s,v)=>{const f=2*PI*v,c=Math.cos(f),sn=Math.sin(f),P=[p.r*c,p.r*sn,(2*s-1)*p.r*Math.min(Math.abs(c),Math.abs(sn))];return[P[a%3],P[(a+1)%3],P[(a+2)%3]]},10,72),a);break;
case'sqs':loft(x=>p._s(x)**2,p.a,p.b,24);break;
case'simp':loft(x=>S.A.f(x,p),0,p.h,24);break;
case'card':add(rev(S.C.pts(p).filter((_,i)=>i%2===0),48));break;
case'cyc':{const f=cycY(p.a);add(rev(prof(f,0,2*PI*p.a,60),48));break}
case'cube':add(hull(lift(sg(p.a/2,p.a/2,p.a/2),p.a/2)));break;
case'cuboid':add(hull(lift(sg(p.a/2,p.b/2,p.c/2),p.c/2)));break;
case'prism':{const r=SQ(2*p.S/(5*Math.sin(2*PI/5)));add(hull(Array.from({length:10},(_,k)=>{const a=2*PI*(k%5)/5;return[r*Math.cos(a),r*Math.sin(a),k<5?0:p.h]})));break}
case'pyr':{const s=SQ(p.S)/2;add(hull([...sg(s,s).map(a=>[a[0],a[1],0]),[0,0,p.h]]));break}
case'pfr':{const s1=SQ(p.S1)/2,s2=SQ(p.S2)/2;add(hull([...sg(s1,s1).map(a=>[a[0],a[1],0]),...sg(s2,s2).map(a=>[a[0],a[1],p.h])]));break}
case'tet':{const r=p.a/SQ(3),h=p.a*SQ(2/3);add(hull([0,1,2].map(k=>[r*Math.cos(2*PI*k/3),r*Math.sin(2*PI*k/3),0]).concat([[0,0,h]])));break}
case'oct':{const k=p.a/SQ(2);add(hull([[k,0,0],[-k,0,0],[0,k,0],[0,-k,0],[0,0,k],[0,0,-k]]));break}
case'dod':{const k=p.a*PHI/2;add(hull([...sg(1,1,1),...sg(1/PHI,PHI).flatMap(a=>[[0,a[0],a[1]],[a[0],a[1],0],[a[1],0,a[0]]])].map(v=>mul(v,k))));break}
case'ico':add(hull(sg(1,PHI).flatMap(a=>[[0,a[0],a[1]],[a[0],a[1],0],[a[1],0,a[0]]]).map(v=>mul(v,p.a/2))));break;
case'toct':{const V=[];for(const a of sg(1,2))V.push([0,a[0],a[1]],[a[0],0,a[1]],[a[0],a[1],0],[0,a[1],a[0]],[a[1],0,a[0]],[a[1],a[0],0]);const u=new Map();V.forEach(v=>u.set(v.join(','),v));add(hull([...u.values()].map(v=>mul(v,p.a/SQ(2)))));break}
case'rdod':add(hull([...sg(1,1,1),[2,0,0],[-2,0,0],[0,2,0],[0,-2,0],[0,0,2],[0,0,-2]].map(v=>mul(v,p.a/SQ(3)))));break;
case'roof':add(hull([...sg(p.a/2,p.L/2).map(a=>[a[0],a[1],0]),[-p.a1/2,0,p.h],[p.a1/2,0,p.h]]));break;
case'wtri':add(hull([0,p.a].flatMap(x=>[[x,0,0],[x,p.b,0],[x,0,p.c]])));break;
case'wtp':{const l=SQ(2*p.S);add(hull([[0,0,0],[l,0,0],[0,l,0],[0,0,p.h1],[l,0,p.h2],[0,l,p.h3]]));break}
case'wbox':{const s=SQ(p.S);add(hull([[0,0,0],[s,0,0],[s,s,0],[0,s,0],[0,0,p.h1],[s,0,p.h2],[s,s,p.h3],[0,s,p.h4]]));break}
case'ratio':{const S0=[0,0,1.5],A=[-1.3,-.8,0],B=[1.3,-.5,0],C=[0,1.4,0],k=(P,t)=>add3(S0,mul(sub(P,S0),t));add(hull([S0,A,B,C]),0,.3);add(hull([S0,k(A,p.k1),k(B,p.k2),k(C,p.k3)]),1);break}
case'wcyl':{const R=p.R,n=28,th=p.th*PI/180,top=i=>[R*Math.cos(PI*i/n),R*Math.sin(PI*i/n),R*Math.sin(PI*i/n)*Math.tan(th)],bot=i=>[R*Math.cos(PI*i/n),R*Math.sin(PI*i/n),0];add([Array.from({length:n+1},(_,i)=>bot(i))]);add([Array.from({length:n+1},(_,i)=>top(i))],1);for(let i=0;i<n;i++)add([Object.assign([bot(i),bot(i+1),top(i+1),top(i)],{ij:[0,i]})]);break}
case'tcyl':{const R=p.R,n=40,P=(i,tp)=>{const t=2*PI*i/n,x=R*Math.cos(t),y=R*Math.sin(t);return[x,y,tp?p.h1+(p.h2-p.h1)*(y+R)/(2*R):0]};add([Array.from({length:n},(_,i)=>P(i,0))]);add([Array.from({length:n},(_,i)=>P(i,1))],1);for(let i=0;i<n;i++)add([Object.assign([P(i,0),P(i+1,0),P(i+1,1),P(i,1)],{ij:[0,i]})]);break}
default:if(S.R&&S.A){const ang=S.R.ang?S.R.ang(p)*PI/180:2*PI;add(rev(prof(x=>S.R.f(x,p),S.A.a(p),S.A.b(p),32),48,ang))}}
return G}
const add3=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
function thumbURL(S){if(THC[S.id])return THC[S.id];const G=meshOf(S,defP(S)),W0=160,H0=120,c=document.createElement('canvas');c.width=W0;c.height=H0;const x=c.getContext('2d');
const all=G.flatMap(f=>f.pts);if(!all.length){return THC[S.id]=c.toDataURL('image/png')}
const mn=[0,1,2].map(k=>Math.min(...all.map(p=>p[k]))),mx=[0,1,2].map(k=>Math.max(...all.map(p=>p[k]))),ct=mn.map((v,k)=>(v+mx[k])/2),R=Math.max(...all.map(p=>nl(sub(p,ct))))||1,sc=50/R,
yw=-.75,pt=.5,cp=Math.cos(pt),v=[cp*Math.sin(yw),-cp*Math.cos(yw),Math.sin(pt)],r=[Math.cos(yw),Math.sin(yw),0],u=[-v[2]*r[1],v[2]*r[0],v[0]*r[1]-v[1]*r[0]],L0=add3(v,[.3,.2,.6]),Ll=nl(L0),L=L0.map(q=>q/Ll),
base=GCOL[S.g]||[100,100,100];
const F=G.map(f=>{const P=f.pts.map(q=>sub(q,ct));let n=cross(sub(P[1],P[0]),sub(P[2],P[0]));const nn=nl(n)||1;n=mul(n,1/nn);return{P,n,c:f.c,al:f.al,d:dot(cen(P),v)}}).sort((a,b)=>a.d-b.d);
x.lineJoin='round';x.lineWidth=.8;for(const f of F){const col=f.c===0?base:C2[f.c-1]||C2[0],sh=.5+.5*Math.abs(dot(f.n,L));x.globalAlpha=f.al==null?1:f.al;x.fillStyle=`rgb(${col[0]*sh|0},${col[1]*sh|0},${col[2]*sh|0})`;x.strokeStyle='rgba(0,0,0,.3)';x.beginPath();f.P.forEach((q,i)=>{const X=W0/2+sc*dot(q,r),Y=H0/2-sc*dot(q,u);i?x.lineTo(X,Y):x.moveTo(X,Y)});x.closePath();x.fill();x.stroke()}x.globalAlpha=1;
return THC[S.id]=c.toDataURL('image/png')}
function buildSG(){const gs={};for(const s of SOLS)(gs[s.g]=gs[s.g]||[]).push(s);$('#sgb').innerHTML=Object.entries(gs).map(([k,a])=>`<div style="font-weight:600;margin:8px 0 4px">${esc(k)}</div><div class="sgg">${a.map(s=>`<div class="sc${s.id===SO.id?' on':''}" data-sid="${s.id}"><img alt="" src="${thumbURL(s)}"><div>${esc(s.n)}</div></div>`).join('')}</div>`).join('')}
$('#sgb').addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('.sc');if(c)pickSol(c.dataset.sid)});
function pickSol(id){SO.id=id;$('#sg').style.display='none';uiSol()}
/* ===== Xem khối 3D: xoay tự do, nhiều kiểu hiển thị, mặt cắt ===== */
const mmul=(A,B)=>A.map(r=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j])),Rz=a=>[[Math.cos(a),-Math.sin(a),0],[Math.sin(a),Math.cos(a),0],[0,0,1]],Rx=a=>[[1,0,0],[0,Math.cos(a),-Math.sin(a)],[0,Math.sin(a),Math.cos(a)]],mv3=(M,q)=>[M[0][0]*q[0]+M[0][1]*q[1]+M[0][2]*q[2],M[1][0]*q[0]+M[1][1]*q[1]+M[1][2]*q[2],M[2][0]*q[0]+M[2][1]*q[1]+M[2][2]*q[2]];
const SV={RM:mmul(Rx(.52),Rz(-.7)),zoom:1,mode:'solid',cf:'',ce:'',op:.45,axes:false,persp:false,auto:false,sec:false,u:.5,clip:false,key:'',F:[],ct:[0,0,0],R:1,cen:[0,0,0]},VIEWS={front:()=>mmul([[1,0,0],[0,1,0],[0,0,1]],[[1,0,0],[0,1,0],[0,0,1]]),back:()=>Rz(PI),left:()=>Rz(PI/2),right:()=>Rz(-PI/2),top:()=>Rx(PI/2),bottom:()=>Rx(-PI/2),iso:()=>mmul(Rx(.52),Rz(-.7)),iso2:()=>mmul(Rx(.35),Rz(.9))};
function setView(n){SV.RM=(VIEWS[n]||VIEWS.iso)();draw()}
function tickS(){if(SV.tk)return;SV.tk=true;const f=()=>{if(mode==='sol'&&SO.v3&&SV.auto){SV.RM=mmul(Rz(.012),SV.RM);draw();requestAnimationFrame(f)}else SV.tk=false};f()}
function clipPoly(P,ax,t){const out=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=a[ax]-t,db=b[ax]-t;if(da<=0)out.push(a);if(da*db<0){const u=da/(da-db);out.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u])}}return out}
function secPts(F,ax,t){const out=[];for(const f of F){const P=f.pts;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=a[ax]-t-1e-9,db=b[ax]-t-1e-9;if(da*db<0){const u=da/(da-db);out.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u])}}}return out}
function hull2(pts,ax){const k=[0,1,2].filter(i=>i!==ax),rd=v=>Math.round(v*1e7)/1e7,P0=pts.map(q=>[rd(q[k[0]]),rd(q[k[1]]),q]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),P=P0.filter((q,i)=>i===0||q[0]!==P0[i-1][0]||q[1]!==P0[i-1][1]),cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];for(const q of P){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],q)<=1e-12)lo.pop();lo.push(q)}for(const q of P.slice().reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],q)<=1e-12)up.pop();up.push(q)}return lo.slice(0,-1).concat(up.slice(0,-1)).map(q=>q[2])}
const polyArea=(P,ax)=>{const k=[0,1,2].filter(i=>i!==ax);let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[k[0]]*b[k[1]]-b[k[0]]*a[k[1]]}return Math.abs(s)/2};
function drawSolMesh(S,p){const key=S.id+'|'+S.P.map(x=>p[x[0]]).join(',');
if(SV.key!==key){SV.key=key;SV.F=meshOf(S,p).filter(f=>f.pts.every(q=>q.every(isFinite)));const all=SV.F.flatMap(f=>f.pts);if(!all.length)return;const mn=[0,1,2].map(k=>Math.min(...all.map(q=>q[k]))),mx=[0,1,2].map(k=>Math.max(...all.map(q=>q[k])));SV.ct=mn.map((v,k)=>(v+mx[k])/2);SV.R=Math.max(...all.map(q=>nl(sub(q,SV.ct))))||1;SV.cen=cen(all)}
const F=SV.F;if(!F.length){g.fillStyle=col.mut;g.fillText('Không dựng được khối với tham số này.',20,40);return}
const base=GCOL[S.g]||[100,100,100],bhex='#'+base.map(v=>v.toString(16).padStart(2,'0')).join(''),fc=hx2(SV.cf||bhex),ec=SV.ce||col.fg,R=SV.R,ct=SV.ct,sc=Math.min(W,H)*.40/R*SV.zoom,D=R*4,M=SV.RM,ax=AXIS[S.id]||0,hasA=!!S.A,
t=hasA?S.A.a(p)+(S.A.b(p)-S.A.a(p))*SV.u:0,showSec=SV.sec&&hasA;
const proj=q=>{const v=mv3(M,[q[0]-ct[0],q[1]-ct[1],q[2]-ct[2]]),f=SV.persp?D/Math.max(.2*R,D+v[1]):1;return[W/2+sc*v[0]*f,H/2-sc*v[2]*f,v[1]]};
let faces=F;if(SV.clip&&showSec)faces=F.map(f=>({...f,pts:clipPoly(f.pts,ax,t)})).filter(f=>f.pts.length>2);
const mode_=SV.mode,dense=faces.length>2500,L0=[-.35,-.75,.55],Ln=nl(L0),Lt=L0.map(x=>x/Ln);
const items=faces.map(f=>{const P=f.pts,pr=P.map(proj);let n=cross(sub(P[1],P[0]),sub(P[2],P[0]));const fc0=cen(P);if(dot(n,sub(fc0,SV.cen))<0)n=mul(n,-1);const nv=mv3(M,n),nn=nl(nv)||1;return{f,pr,ny:nv[1]/nn,sh:.42+.58*Math.abs((nv[0]*Lt[0]+nv[1]*Lt[1]+nv[2]*Lt[2])/nn),d:pr.reduce((s,q)=>s+q[2],0)/pr.length}}).sort((a,b)=>b.d-a.d);
g.save();g.lineJoin='round';
const path=pr=>{g.beginPath();pr.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()};
for(const it of items){const c0=it.f.c===0?fc:hx2(['#f06e50','#fac846'][it.f.c-1]||'#f06e50'),back=it.ny>0;
if(mode_==='wire'){g.strokeStyle=ec;g.lineWidth=back?.7:1.3;g.globalAlpha=back?.35:.95;g.setLineDash(back?[4,3]:[]);const ij=it.f.ij,P=it.pr;for(let i=0;i<P.length;i++){if(ij){const dr=(ij[1]%4===0&&i===0)||(ij[0]%3===0&&i===1)||(P.length!==4);if(!dr)continue}const a=P[i],b=P[(i+1)%P.length];g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}g.setLineDash([]);g.globalAlpha=1;continue}
const al=mode_==='glass'?SV.op:(it.f.al==null?1:it.f.al);g.globalAlpha=al;g.fillStyle=`rgb(${c0[0]*it.sh|0},${c0[1]*it.sh|0},${c0[2]*it.sh|0})`;path(it.pr);g.fill();
if(mode_!=='solid'||!dense){g.globalAlpha=mode_==='glass'?.55:(mode_==='both'?.9:.3);g.strokeStyle=ec;g.lineWidth=mode_==='both'?1.2:.7;g.stroke()}g.globalAlpha=1}
if(showSec){const pts=secPts(F,ax,t);if(pts.length>2){const hp=hull2(pts,ax),pp=hp.map(proj);g.globalAlpha=.55;g.fillStyle='#ff9f1a';path(pp);g.fill();g.globalAlpha=1;g.strokeStyle='#d97706';g.lineWidth=2.4;path(pp);g.stroke()}
const all=F.flatMap(f=>f.pts),k=[0,1,2].filter(i=>i!==ax),lo=k.map(i=>Math.min(...all.map(q=>q[i]))-.15*R),hi=k.map(i=>Math.max(...all.map(q=>q[i]))+.15*R),Q=(a,b)=>{const q=[0,0,0];q[ax]=t;q[k[0]]=a;q[k[1]]=b;return proj(q)},pl=[Q(lo[0],lo[1]),Q(hi[0],lo[1]),Q(hi[0],hi[1]),Q(lo[0],hi[1])];g.globalAlpha=.1;g.fillStyle='#ff9f1a';path(pl);g.fill();g.globalAlpha=.8;g.strokeStyle='#d97706';g.lineWidth=1.2;g.setLineDash([6,4]);path(pl);g.stroke();g.setLineDash([]);g.globalAlpha=1}
if(SV.axes){const o=proj([0,0,0]),len=R*1.25;[[[len,0,0],'x','#ef4444'],[[0,len,0],'y','#22c55e'],[[0,0,len],'z','#3b82f6']].forEach(([e,n,c])=>{const q=proj(e);g.strokeStyle=c;g.fillStyle=c;g.lineWidth=2;g.beginPath();g.moveTo(o[0],o[1]);g.lineTo(q[0],q[1]);g.stroke();g.font='bold 13px system-ui,sans-serif';g.fillText(n,q[0]+4,q[1]-4)})}
g.restore();g.font='bold 14px system-ui,sans-serif';g.fillStyle=col.fg;g.fillText(S.n,14,22);g.font=FT();
const info=$('#s3i');if(info){let h='<span class="u">Kéo chuột để xoay theo mọi hướng, lăn chuột để thu phóng.</span>';if(showSec){const v=S.A.v,At=S.A.f(t,p);let Vp=NaN;try{Vp=simp(x=>S.A.f(x,p),S.A.a(p),t)}catch(e){}h=`<div>${ML(tex(`${v}=${vn(t)},\\ A(${v})\\approx${vn(At)}`))}</div><div>${ML(tex(`V_{\\le ${v}}=\\int_{${vn(S.A.a(p))}}^{${vn(t)}}A\\,\\mathrm{d}${v}\\approx${vn(Vp)}`))}</div>`}if(info.dataset.h!==h){info.dataset.h=h;info.innerHTML=h}}}
const hx2=h=>{const m=/^#([0-9a-f]{6})$/i.exec(h||'');return m?[0,2,4].map(k=>parseInt(m[1].substr(k,2),16)):[79,140,255]};
$('#s3b').addEventListener('input',e=>{const t=e.target,k=t.dataset&&t.dataset.v;if(!k)return;SV[k]=t.type==='checkbox'?t.checked:(t.type==='range'?+t.value:t.value);if(k==='auto'&&SV.auto)tickS();draw()});
$('#s3b').addEventListener('change',e=>{const t=e.target,k=t.dataset&&t.dataset.v;if(!k||t.type==='checkbox'||t.type==='range')return;SV[k]=t.value;draw()});
$('#s3b').addEventListener('click',e=>{const v=e.target.dataset&&e.target.dataset.view;if(v)setView(v)});
function panS(dx,dy){if(SO.v3){SV.RM=mmul(Rx(dy*.009),mmul(Rz(dx*.009),SV.RM));draw()}}
function zoomS(e){if(SO.v3){SV.zoom=Math.max(.25,Math.min(6,SV.zoom*Math.exp(-e.deltaY*.001)));draw()}}
MN.sol=[XG];
function uiI(){$('#tb').innerHTML=`<label>f(x) = <input class="n" id="fi" value="${esc(IP.f)}"></label><label>g(x) = <input class="n" id="gi" value="${esc(IP.g)}" style="width:90px" title="Để 0 nếu miền giới hạn bởi trục Ox"></label><label>a = <input class="n" id="ai" value="${esc(IP.a)}" style="width:64px"></label><label>b = <input class="n" id="bi" value="${esc(IP.b)}" style="width:64px"></label><button class="b on" id="go">Vẽ &amp; tính</button><select id="exs"><option value="">Ví dụ…</option>${EXS.map((e,i)=>`<option value="${i}">${e[0]}</option>`).join('')}</select><label><input type="checkbox" id="mir"${IP.mir?' checked':''}> Hiện phần đối xứng qua Ox</label><button class="b" id="rst" title="Ẩn / hiện bảng kết quả">Kết quả</button><button class="b" id="exb">Xuất ▾</button><button class="b" id="atx" title="Thêm chữ">T Chữ</button><button class="b" id="aim" title="Chèn ảnh">Ảnh</button><button class="b${IP.msel?' on':''}" id="msel" title="Kéo trên vùng trống để chọn ghi chú bằng khung">Chọn khung</button><button class="b" id="aun" title="Hoàn tác">↶</button><button class="b" id="are" title="Làm lại">↷</button><button class="b" id="fit">Vừa khung</button><button class="b" id="v3">${IP.v3?'Xem hình 2D':'Xem khối 3D'}</button><button class="b" id="zi2">＋</button><button class="b" id="zo2">－</button>`;
$('#go').onclick=calcI;$('#tb').onkeydown=e=>{if(e.key==='Enter'&&mode==='int')calcI()};$('#rst').onclick=()=>{IP.rsv=IP.rsv===false;$('#rs').style.display=IP.rsv?'block':'none';$('#rs').classList.remove('min')};
$('#exb').onclick=e=>{const o=$('#pp').style.display==='block'&&pm===0;hideP();if(!o)showP(0,e.currentTarget||e.target)};$('#atx').onclick=()=>addText(40,60);$('#aim').onclick=pickImg;$('#aun').onclick=undo;$('#msel').onclick=()=>{IP.msel=!IP.msel;$('#msel').classList.toggle('on',IP.msel)};$('#are').onclick=redo;
$('#fit').onclick=()=>{if(IP.v3){IY=IP.lk?0:-.6;SP=0;IPt=.35;IS=1}else fitI();draw()};$('#mir').onchange=()=>{IP.mir=$('#mir').checked;fitI();draw()};
$('#exs').onchange=e=>{const x=EXS[e.target.value];if(!x)return;$('#fi').value=x[1];$('#gi').value=x[2];$('#ai').value=x[3];$('#bi').value=x[4];calcI()};
$('#zi2').onclick=()=>zoomK(.8,.5,.5);
$('#v3').onclick=()=>{IP.v3=!IP.v3;$('#v3').textContent=IP.v3?'Xem hình 2D':'Xem khối 3D';$('#p3').style.display=IP.v3?'block':'none';$('#st').textContent=IP.v3?H3:H2;if(IP.v3&&IP.au)tickI();draw()};
mkP3();$('#zo2').onclick=()=>zoomK(1.25,.5,.5);
$('#st').textContent=H2='Nhập hàm theo biến x: + − * / ^, sin, cos, tan, sqrt, ln, log, exp, abs, pi, e (vd 2x^2 − 3x, sin(x), sqrt(x)). Kéo để dịch chuyển, lăn chuột để thu phóng.';
if(!IR&&!$('#rsb').innerHTML)calcI();else draw();if(IP.v3){$('#st').textContent=H3;if(IP.au)tickI()}}
preset(1);ui();rs();
}
