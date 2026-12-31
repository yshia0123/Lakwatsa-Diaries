/* The world: one continuous sea chart. Drag to move, pinch or scroll to zoom, tap a landmark to fly there.
   Two canvases draw the sea and the land; landmarks are links on top. */
const World={};
{
const el=$('world'),sea=$('sea'),land=$('land'),pinBox=$('pins'),sc=sea.getContext('2d'),lc=land.getContext('2d');
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let W=0,H=0,dpr=1,cam={x:500,y:900,z:.4},zFit=.4,zReg=1.2,fly=null,dirty=true,lastSea=0,moving=0;const thr={},fitZ={};
const PAPER=[-85,-95,1170,2010];

/* ---- outlines ---- */
const box=d=>{let x=0,y=0,b=[1e9,1e9,-1e9,-1e9];for(const m of d.matchAll(/([Ml])(-?\d+) (-?\d+)/g)){if(m[1]==='M'){x=+m[2];y=+m[3]}else{x+=+m[2];y+=+m[3]}b=[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x),Math.max(b[3],y)]}return b};
const place=(id,p)=>{const g=MAP.geo[id];return[(p[0]/g[0]+g[1]-116.7)*97.63,(21.25-g[3])*100+p[1]*100/g[2]]};
const isR2=r=>/Region II /.test(r.n);
const groups=ISLES.map((s,g)=>({c:s[2],dy:DY[g],all:new Path2D,regs:[]}));
const rough=new Path2D(REG.find(isR2).d);
REG.forEach((r,i)=>{if(isR2(r))return;const p=new Path2D(r.d),b=box(r.d);groups[r.g].all.addPath(p);groups[r.g].regs.push({p,b,i})});
const provs=Object.keys(PROV).map(id=>{const g=MAP.geo[id],m=new DOMMatrix([97.63/g[0],0,0,100/g[2],(g[1]-116.7)*97.63,(21.25-g[3])*100]),all=new Path2D,here=new Path2D,has=new Set(STOPS.filter(s=>s.prov===id).map(s=>s.key));
 MAP.prov[id].t.forEach(t=>{const p=new Path2D(t[1]);all.addPath(p,m);if(has.has(t[0]))here.addPath(p,m)});groups[0].all.addPath(all);
 const a=place(id,[0,0]),b=place(id,[MAP.prov[id].w,MAP.prov[id].h]);return{id,all,here,b:[...a,...b]}});
const PB=Object.fromEntries(provs.map(p=>[p.id,p.b])),join=l=>l.reduce((a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]);
const shift=(b,d)=>[b[0],b[1]+d,b[2],b[3]+d];
const BOX={'':[40,30,975,1750],luzon:join([...groups[0].regs.map(r=>r.b),PB.batanes,[0,60,900,900]]),visayas:shift(join(groups[1].regs.map(r=>r.b)),DY[1]),mindanao:shift(join(groups[2].regs.map(r=>r.b)),DY[2]),'cagayan-valley':join(Object.values(PB)),...PB};
World.BOX=BOX;

/* ---- landmarks ---- */
const pins=[];
const add=o=>{const e=document.createElement(o.href!=null?'a':o.say?'button':'div');if(o.href!=null)e.href='#'+o.href;else if(o.say)e.type='button';
 e.className='pin '+o.kind;e.draggable=false;if(o.name)e.setAttribute('aria-label',o.name);if(!o.href&&!o.say)e.setAttribute('aria-hidden','true');
 e.innerHTML=(o.label?`<span class="plate" style="--r:${o.tilt||0}deg"><i></i><span>${o.label}</span><i></i></span>`:'')+(o.art?`<span class="art">${art(o.art)}</span>`:'');pinBox.append(e);
 const p={dx:0,dy:0,...o,e,on:null};pins.push(p);return p};
const tilt=i=>[-3,2.5,-1.5,3,-2.5,1.5][i%6];
const ll0=(x,y,g)=>{const q=ll(x,y);return[q[0],q[1]+DY[g]]};
[[118.2,18.7,'bangka',62],[125.6,16.9,'butanding',56],[119.7,8.9,'bangka',52],[126.3,14.2,'bangka',50],[123.2,7.75,'butanding',40],[122.75,18.75,'bangka',22],[121.0,19.7,'butanding',20]].forEach(d=>add({kind:'deco',at:ll(d[0],d[1]),art:d[2],size:d[3]}));
HOME.forEach((p,i)=>add({kind:'home',at:ll0(p[2],p[3],p[5]),art:p[4],label:p[0],say:1,name:p[0]+', '+p[1],i,g:p[5],tilt:tilt(i)}));
ISLES.forEach((s,g)=>add({kind:'isle',at:ll0(s[3],s[4],g),label:s[1],href:s[0],fixed:1,tilt:tilt(g*2)}));
add({kind:'start',at:ll(121.85,17.65),label:'Region 2',art:'cave',href:'cagayan-valley',fixed:1,name:'Region 2, Cagayan Valley. Start here'});
const PP={batanes:[.5,.55],cagayan:[.6,.68],isabela:[.5,.45],'nueva-vizcaya':[.45,.5],quirino:[.5,.45]};
Object.entries(PROV).forEach(([id,p],i)=>{const b=PB[id],f=PP[id];add({kind:'prov',id,at:[b[0]+(b[2]-b[0])*f[0],b[1]+(b[3]-b[1])*f[1]],art:p[2],label:p[0],href:id,tilt:tilt(i)}).e.classList.add(id==='nueva-vizcaya'?'west':'east')});
STOPS.forEach((s,i)=>{const t=MAP.prov[s.prov].t.find(t=>t[0]===s.key);add({kind:'town',id:s.id,prov:s.prov,at:place(s.prov,t[2]),art:s.art,label:s.town,href:s.id,tilt:tilt(i)})});
const title=add({kind:'title',at:[95,205],label:'Lakwatsa<br>Diary'});
World.at=id=>{const p=pins.find(p=>p.id===id&&p.kind==='town');return[p.at[0]+p.dx,p.at[1]+p.dy]};

/* base sticker size in px at each kind's own "fit" zoom */
const big=()=>W>=900,SIZE=()=>{const h=clamp(152*zFit,42,80);return big()?{home:h,start:h*1.05,prov:88,town:112}:{home:h,start:h*1.05,prov:54,town:70}};
const ref=p=>p.kind==='town'?fitZ[p.prov]:p.kind==='prov'?zReg:zFit;
/* Spread landmarks at their fit zoom so none overlap, and keep that spacing as you zoom */
function spread(list,z,area){
 const S=SIZE(),B=list.map(p=>{const pl=p.e.querySelector('.plate'),lab=pl&&p.kind!=='home',pw=lab?pl.offsetWidth:0,s=p.art?S[p.kind]:0,w=Math.max(pw,s*.92),h=(lab?pl.offsetHeight-(s?12:0):0)+s*.94;
  const x=p.at[0]*z,y=p.at[1]*z-(p.fixed?0:h*.32);return{p,w,h,x,y,tx:x,ty:y,f:p.fixed}});
 /* begin pulled apart, so neighbours keep their real left/right and north/south order as they settle */
 const mx=B.reduce((s,b)=>s+b.x,0)/B.length,my=B.reduce((s,b)=>s+b.y,0)/B.length;if(area)for(const b of B)if(!b.f){b.x=mx+(b.x-mx)*3;b.y=my+(b.y-my)*3}
 const mid=area&&(area[0]+area[2])/2*z,half=W/2-7;
 for(let t=0;t<420;t++){for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j],dx=b.x-a.x||.1,dy=b.y-a.y||.1,px=(a.w+b.w)/2+4-Math.abs(dx),py=(a.h+b.h)/2+3-Math.abs(dy);
   if(px>0&&py>0){const s=a.f&&b.f?0:a.f||b.f?1:.5;if(px<py){const q=px*Math.sign(dx)*s;if(!a.f)a.x-=q;if(!b.f)b.x+=q}else{const q=py*Math.sign(dy)*s;if(!a.f)a.y-=q;if(!b.f)b.y+=q}}}
  if(t<340)for(const a of B)if(!a.f){a.x+=(a.tx-a.x)*.03;a.y+=(a.ty-a.y)*.03}
  if(area&&!big())for(const a of B)a.x=Math.max(mid-half+a.w/2,Math.min(mid+half-a.w/2,a.x))}
 for(const b of B){b.p.dx=b.x/z-b.p.at[0];b.p.dy=b.y/z-b.p.at[1]}
 return[Math.min(...B.map(b=>b.x-b.w/2))/z,Math.min(...B.map(b=>b.y-b.h/2))/z,Math.max(...B.map(b=>b.x+b.w/2))/z,Math.max(...B.map(b=>b.y+b.h/2))/z];
}
/* start from the zoom that fits the area; go closer while crowding pushes landmarks too far from their real spots */
function fitted(list,z,free,area,lift=1.24){const top=z*lift;let b;for(;;){b=spread(list,z,area);const far=Math.max(...list.map(p=>Math.hypot(p.dx,p.dy)*z));if(far<84||z*1.08>top)break;z*=1.08}
 const k=Math.min((free.r-free.l)/(b[2]-b[0]),(free.b-free.t)/(b[3]-b[1]))/z;if(k<1&&k>.84){z*=k;b=spread(list,z,area)}return[z,b]}
const VIEW={};World.VIEW=VIEW;
/* stepping stones through a list of points (rounded corners, even spacing) */
const stones=(pts,gap)=>{const o=[];if(pts.length<2)return o;let carry=0;for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;let q=p1;for(let k=1;k<=40;k++){const t=k/40,f=n=>.5*(2*p1[n]+(p2[n]-p0[n])*t+(2*p0[n]-5*p1[n]+4*p2[n]-p3[n])*t*t+(3*p1[n]-p0[n]-3*p2[n]+p3[n])*t*t*t),c=[f(0),f(1)];carry+=Math.hypot(c[0]-q[0],c[1]-q[1]);if(carry>=gap){carry=0;o.push([c[0],c[1],Math.atan2(c[1]-q[1],c[0]-q[0])])}q=c}}return o};
let paths=[];
function arrange(){
 const s=(b,l,t,r,bt)=>Math.min((W-l-r)/(b[2]-b[0]),(H-t-bt)/(b[3]-b[1]));
 zFit=s(BOX[''],2,big()?30:66,2,big()?100:88);
 /* on the whole map every landmark stays exactly on its real spot; the start sign hangs beside its landmark, over the sea */
 for(const p of pins)if(p.kind==='start')p.dx=(p.e.querySelector('.plate').offsetWidth-8)/2/zFit;
 const f={l:8,r:W-8,t:big()?90:66,b:H-(big()?160:146)};
 {const b=BOX['cagayan-valley'];zReg=s(b,30,f.t+14,30,H-f.b+14);let l=0,r=0;
  /* provinces: the drawing sits on the province, its sign hangs to one side */
  for(const p of pins)if(p.kind==='prov'){const w=p.e.querySelector('.plate').offsetWidth-8,left=p.id==='nueva-vizcaya';p.dx=(left?-w:w)/2/zReg;p.dy=0;const e=SIZE().prov/2;l=Math.max(l,b[0]-p.at[0]+(e+(left?w:0))/zReg);r=Math.max(r,p.at[0]-b[2]+(e+(left?0:w))/zReg)}
  VIEW['cagayan-valley']=[b[0]-l,b[1],b[2]+r,b[3]]}
 for(const id in PB){[fitZ[id],VIEW[id]]=fitted(pins.filter(p=>p.prov===id),s(PB[id],50,120,50,150),f,PB[id]);thr[id]=fitZ[id]*.6}
 const foot=(p,z)=>[p.at[0]+p.dx,p.at[1]+p.dy+(SIZE()[p.kind]*.42)/z],hm=pins.filter(p=>p.kind==='home');
 paths=[{z:zFit,k:'home',s:stones([0,2,1,4,5,6,7,8,12,10,9,3].filter(i=>hm[i]).map(i=>foot(hm[i],zFit)),13/zFit)}];
 for(const id in PB)paths.push({z:fitZ[id],k:id,s:stones(pins.filter(p=>p.prov===id).map(p=>foot(p,fitZ[id])),14/fitZ[id])});
}

/* ---- drawing ---- */
const rnd=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5;return s-Math.floor(s)};
/* Both layers are painted on canvases a bit larger than the screen. While the camera moves they are only shifted and
   scaled, which any phone can do smoothly; they are repainted when it settles or runs off the painted part. */
const PAD=1.4;let shot=null,VW=0,VH=0;
const world=c=>c.setTransform(cam.z*dpr,0,0,cam.z*dpr,(VW/2-cam.x*cam.z)*dpr,(VH/2-cam.y*cam.z)*dpr);
const glide=()=>{const k=cam.z/shot.z,t=`translate(${((shot.x-cam.x)*cam.z).toFixed(2)}px,${((shot.y-cam.y)*cam.z).toFixed(2)}px) scale(${k.toFixed(5)})`;sea.style.transform=land.style.transform=t};
const stale=()=>{const k=cam.z/shot.z,mx=(VW*k-W)/2-Math.abs(shot.x-cam.x)*cam.z,my=(VH*k-H)/2-Math.abs(shot.y-cam.y)*cam.z;return k>(fly?4.6:2.1)||mx<0||my<0};
const repaint=t=>{shot={...cam};drawSea(t);drawLand();lastSea=t;glide()};
const sheetOf=(c,x,y,w,h,r,fill)=>{c.save();c.translate(x+w/2,y+h/2);c.rotate(r);c.fillStyle='#2d1a1555';c.fillRect(-w/2+14,-h/2+20,w,h);c.fillStyle='#fffdf6';c.fillRect(-w/2,-h/2,w,h);c.fillStyle=fill;c.fillRect(-w/2+18,-h/2+18,w-36,h-36);if(fill!=='#7fccd3'){c.beginPath();c.rect(-w/2+18,-h/2+18,w-36,h-36);c.clip();c.strokeStyle='#ffffff66';c.lineWidth=30;c.beginPath();c.moveTo(-w/2,-h*.2);c.bezierCurveTo(-w*.2,-h*.4,0,h*.1,w/2,-h*.1);c.moveTo(-w*.3,h/2);c.bezierCurveTo(-w*.1,h*.1,w*.2,h*.4,w/2,h*.2);c.stroke();c.lineWidth=12;c.beginPath();c.moveTo(-w*.1,-h/2);c.bezierCurveTo(0,-h*.2,w*.3,-h*.2,w*.2,h/2);c.stroke()}c.restore()};
function drawSea(t){
 const c=sc,x0=cam.x-VW/2/cam.z,y0=cam.y-VH/2/cam.z,x1=x0+VW/cam.z,y1=y0+VH/cam.z,P=PAPER;c.setTransform(1,0,0,1,0,0);c.fillStyle='#7fccd3';c.fillRect(0,0,sea.width,sea.height);world(c);
 const inside=x0>P[0]+20&&y0>P[1]+20&&x1<P[0]+P[2]-20&&y1<P[1]+P[3]-20;
 if(!inside){
  c.fillStyle='#8a6152';c.fillRect(x0,y0,x1-x0,y1-y0);
  for(let k=Math.floor(y0/150);k<=y1/150;k++){c.fillStyle=k%2?'#835a4b':'#906656';c.fillRect(x0,k*150,x1-x0,150);c.fillStyle='#5a392f';c.fillRect(x0,k*150-3,x1-x0,6);c.fillStyle='#6f4a3e';for(let i=1;i<4;i++)c.fillRect(x0,k*150+i*37+rnd(k,i)*8,x1-x0,1.600);
   for(let j=Math.floor(x0/900);j<=x1/900;j++){const x=(j+rnd(k,9))*900;c.fillStyle='#5a392f';c.fillRect(x,k*150,5,150)}}
  sheetOf(c,-560,240,800,1250,-.13,'#a9dbd8');sheetOf(c,820,120,860,1180,.12,'#a9dbd8');sheetOf(c,640,1180,900,900,-.09,'#bfe4dc');sheetOf(c,-420,1350,820,800,.1,'#bfe4dc');
  sheetOf(c,...P,0,'#7fccd3');
 }
 c.save();c.beginPath();c.rect(P[0]+18,P[1]+18,P[2]-36,P[3]-36);c.clip();
 /* broad currents, like the pale roads on a chart */
 c.lineCap='round';c.strokeStyle='#a4dfe0';for(const[w,...q]of[[46,-200,330,200,200,130,620,520,560,900,480,980,180,1300,300],[30,-200,1050,240,980,160,1360,430,1420,700,1500,640,1800,1200,1760],[22,1250,820,960,900,1040,1180,820,1240,700,1290,760,1480,560,2000]]){c.lineWidth=w;c.beginPath();c.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=6)c.bezierCurveTo(...q.slice(i,i+6));c.stroke()}
 /* wave marks, same size on screen at every zoom */
 const g=2**Math.round(Math.log2(76/cam.z)),s=g/76,a=Math.max(x0,P[0]),b=Math.max(y0,P[1]);c.lineWidth=3*s;
 for(let i=Math.floor(a/g);i<=Math.min(x1,P[0]+P[2])/g;i++)for(let j=Math.floor(b/g);j<=Math.min(y1,P[1]+P[3])/g;j++){const r=rnd(i,j);if(r<.28)continue;const x=(i+.15+rnd(j,i)*.6)*g+Math.sin(t/900+r*6)*4*s,y=(j+.2+r*.5)*g+Math.cos(t/1100+r*9)*2.500*s,w=(7+r*4)*s;c.strokeStyle=r>.66?'#5fb4c0':'#d9f4f0';c.globalAlpha=.55+.4*Math.sin(t/1300+r*20);c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x-w/2,y-w*.75,x,y);c.quadraticCurveTo(x+w/2,y-w*.75,x+w,y);c.stroke()}
 c.restore();c.globalAlpha=1;
}
function drawLand(){
 const c=lc,z=cam.z,px=1/z;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,land.width,land.height);world(c);c.lineJoin='round';c.lineCap='round';
 const v=[cam.x-VW/2/z-40/z,cam.y-VH/2/z-40/z,cam.x+VW/2/z+40/z,cam.y+VH/2/z+40/z],see=(b,d=0)=>b[0]<v[2]&&b[2]>v[0]&&b[1]+d<v[3]&&b[3]+d>v[1];
 const grow=clamp(Math.sqrt(z/zFit),1,2.4);
 groups.forEach((g,n)=>{const vis=g.regs.filter(r=>see(r.b,g.dy)),pv=n?[]:provs.filter(p=>see(p.b));if(!vis.length&&!pv.length)return;
  const all=new Path2D;vis.forEach(r=>all.addPath(r.p));pv.forEach(p=>all.addPath(p.all));
  c.save();c.translate(0,g.dy);const S=()=>{c.stroke(all);if(pv.length)c.stroke(rough)},F=()=>{c.fill(all);if(pv.length)c.fill(rough)};
  for(const[w,k]of[[34,'#97dcdc'],[20,'#c4efe6']]){c.lineWidth=w*px*grow;c.strokeStyle=k;S()}
  c.save();c.translate(1.500*px,6*px*grow);c.lineWidth=9*px;c.strokeStyle=c.fillStyle='#a98a58';S();F();c.restore();
  c.lineWidth=10*px;c.strokeStyle=INK;S();c.lineWidth=6*px;c.strokeStyle='#fff6d8';S();
  c.fillStyle=g.c;F();
  vis.forEach(r=>{c.fillStyle=mix(g.c,r.i%2?[255,248,200]:[70,110,60],.13*(1+r.i%3));c.fill(r.p);c.lineWidth=1.500*px;c.strokeStyle='#fff6d8aa';c.stroke(r.p)});
  pv.forEach(p=>{const near=clamp((z-zReg*.55)/(zReg*.4),0,1);c.fillStyle='#e8603c';c.fill(p.all);if(near){c.globalAlpha=near;c.fillStyle=mix(PC[p.id],[255,246,216],.55);c.fill(p.all);c.fillStyle=PC[p.id];c.fill(p.here);c.lineWidth=1.600*px;c.strokeStyle='#fff6d8';c.stroke(p.all);c.globalAlpha=1}});
  c.restore()});
 for(const p of paths){const show=p.k==='home'?z<zReg*.7:nearest()===p.k;if(!show)continue;const k=clamp((z/p.z)**.6,.7,2.2)*px,rx=5.200*k,ry=3.700*k;
  c.lineWidth=1.700*px;c.strokeStyle='#6b5a3f';c.fillStyle='#d8caa2';c.beginPath();for(const[x,y,r]of p.s){if(x<v[0]||x>v[2]||y<v[1]||y>v[3])continue;c.moveTo(x+Math.cos(r)*rx,y+Math.sin(r)*rx);c.ellipse(x,y,rx,ry,r,0,7)}c.fill();c.stroke()}
}
const DAY=()=>performance.now();
/* only one province shows its towns at a time: the open one, or whichever is under the middle of the screen */
function nearest(){if(World.active&&cam.z>=thr[World.active])return World.active;let best=null,m=1e9;for(const id in PB){if(cam.z<thr[id])continue;const b=PB[id],d=Math.hypot(Math.max(b[0]-cam.x,0,cam.x-b[2]),Math.max(b[1]-cam.y,0,cam.y-b[3]))*1e3+Math.hypot((b[0]+b[2])/2-cam.x,(b[1]+b[3])/2-cam.y);if(d<m){m=d;best=id}}return best}
let act=null;
function drawPins(exact){
 act=nearest();const z=cam.z,near=act?pins.filter(p=>p.prov===act).map(p=>[(p.at[0]+p.dx)*z,(p.at[1]+p.dy)*z]):[],S=SIZE(),cx=W/2-cam.x*z,cy=H/2-cam.y*z;
 for(const p of pins){let show=true,s;const k=p.kind;
  if(k==='home')show=!(z>zReg*.7&&/basco|vigan|terraces/.test(p.art));else if(k==='title')show=z<zFit*2.2;else if(k==='isle')show=z<zFit*2.1;else if(k==='start')show=z<zReg*.7;
  else if(k==='prov')show=z>=zReg*.7&&act!==p.id&&!near.some(n=>Math.abs(n[0]-(p.at[0]+p.dx)*z)<(big()?125:92)&&Math.abs(n[1]-(p.at[1]+p.dy)*z)<(big()?135:100));else if(k==='town')show=act===p.prov;
  const x=(p.at[0]+p.dx)*z+cx,y=(p.at[1]+p.dy)*z+cy;if(x<-160||x>W+160||y<-160||y>H+160)show=false;
  if(show!==p.on){p.on=show;p.e.classList.toggle('show',show);p.e.inert=!show}
  if(!show)continue;
  if(k==='deco'){s=clamp(p.size*z,14,150);if(exact||!p.w||Math.abs(p.w-s)>p.w*.06){p.w=s;p.e.style.setProperty('--s',s.toFixed(1)+'px')}}
  else if(k==='title')p.e.style.setProperty('--k',clamp(z/zFit*(big()?.75:.48),.4,1.9).toFixed(3));
  else if(k==='isle')0;
  else{s=S[k]*clamp((z/ref(p))**.62,.8,k==='prov'?1.25:2.300);if(exact||!p.w||Math.abs(p.w-s)>p.w*.06){p.w=s;p.e.style.setProperty('--s',s.toFixed(1)+'px')}if(k==='home')p.e.classList.toggle('named',z>zFit*1.75)}
  p.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
 }
 $('flowers').classList.toggle('away',z>zFit*1.12);
}
function bounds(){const m=.5;cam.z=clamp(cam.z,zFit*.82,Math.max(14,(fitZ.batanes||8)*2.2));const hw=W/2/cam.z,hh=H/2/cam.z,b=BOX[''];cam.x=clamp(cam.x,Math.min(b[0]-60+hw*m,500),Math.max(b[2]+60-hw*m,500));cam.y=clamp(cam.y,Math.min(b[1]-60+hh*m,900),Math.max(b[3]+80-hh*m,900))}
let rough_=false,moved=0;
function frame(t){
 requestAnimationFrame(frame);if(document.hidden||!W)return;
 if(fly){const u=clamp((t-fly.t)/fly.d,0,1),e=u<.5?4*u**3:1-(-2*u+2)**3/2,z=fly.a.z*(fly.b.z/fly.a.z)**e,r=fly.b.z/fly.a.z,f=Math.abs(r-1)<.02?e:(1-fly.a.z/z)/(1-fly.a.z/fly.b.z);cam={x:fly.a.x+(fly.b.x-fly.a.x)*f,y:fly.a.y+(fly.b.y-fly.a.y)*f,z};dirty=true;if(u===1){cam={...fly.b};const n=fly.then;fly=null;n?.()}}
 else if(vel){cam.x-=vel.x/cam.z;cam.y-=vel.y/cam.z;vel.x*=.92;vel.y*=.92;if(Math.hypot(vel.x,vel.y)<.3)vel=null;bounds();dirty=true}
 if(dirty){dirty=false;moved=t;if(!shot||stale())repaint(t);else{glide();rough_=true}drawPins()}
 else if(rough_&&!pts.size&&t-moved>70){rough_=false;repaint(t);drawPins(true)}
 else if(!rough_&&t-lastSea>110&&!calm()&&!World.covered){const a=performance.now();lastSea=t;drawSea(t);const ms=performance.now()-a;if(ms>30)lastSea+=ms*8}
}
function size(keep){W=el.clientWidth;H=el.clientHeight;VW=Math.round(W*PAD);VH=Math.round(H*PAD);shot=null;if(!keep)dpr=Math.min(devicePixelRatio||1,2);for(const c of[sea,land]){c.width=Math.round(VW*dpr);c.height=Math.round(VH*dpr);c.style.width=VW+'px';c.style.height=VH+'px';c.style.left=(W-VW)/2+'px';c.style.top=(H-VH)/2+'px'}dirty=true}

/* ---- moving the camera ---- */
/* Fit bounds b inside the part of the screen the notebook leaves free */
function target(b,free,most=1e9){const w=free.r-free.l,h=free.b-free.t,z=Math.min(w/(b[2]-b[0]||1e-6),h/(b[3]-b[1]||1e-6),most);return{z,x:(b[0]+b[2])/2+(W/2-(free.l+free.r)/2)/z,y:(b[1]+b[3])/2+(H/2-(free.t+free.b)/2)/z}}
World.go=(b,free,{least=0,most,fast,then}={})=>{const to=target(b,free,most);if(to.z<least){const c=[(b[0]+b[2])/2,(b[1]+b[3])/2];to.z=least;to.x=c[0]+(W/2-(free.l+free.r)/2)/least;to.y=c[1]+(H/2-(free.t+free.b)/2)/least}vel=null;
 if(fast||calm()){cam=to;fly=null;dirty=true;then?.();return}
 fly={a:{...cam},b:to,t:performance.now(),d:900,then}};
World.zoom=k=>{const to={...cam,z:clamp(cam.z*k,zFit*.82,Math.max(14,fitZ.batanes*2.2))};if(calm()){cam=to;dirty=true}else fly={a:{...cam},b:to,t:performance.now(),d:320}};
World.size=()=>[W,H];World.thr=thr;World.fit=fitZ;World.zFit=()=>zFit;World.cam=()=>({...cam});World.homes=()=>pins.filter(p=>p.kind==='home');World.pins=pins;
World.resize=()=>{size();arrange();bounds()};
World.start=()=>{size();arrange();requestAnimationFrame(frame)};

/* ---- fingers, mouse and wheel ---- */
let vel=null,drag=false,last=null,tapT=0,tapAt=null;const pts=new Map;
const at=e=>{const r=el.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const zoomAt=(k,x,y)=>{const z=clamp(cam.z*k,zFit*.82,Math.max(14,fitZ.batanes*2.2)),f=1/cam.z-1/z;cam.x+=(x-W/2)*f;cam.y+=(y-H/2)*f;cam.z=z;bounds();dirty=true};
el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;fly=null;vel=null;pts.set(e.pointerId,at(e));if(pts.size===1){drag=false;last={p:at(e),t:e.timeStamp,s:at(e)}}else drag=true});
addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const o=pts.get(e.pointerId),n=at(e);
 if(pts.size===1){if(!drag&&Math.hypot(n[0]-last.s[0],n[1]-last.s[1])<8)return;if(!drag){drag=true;el.classList.add('grab');World.active=null}
  cam.x-=(n[0]-o[0])/cam.z;cam.y-=(n[1]-o[1])/cam.z;const d=Math.max(1,e.timeStamp-last.t);last.v=[(n[0]-o[0])/d*16,(n[1]-o[1])/d*16];last.t=e.timeStamp;pts.set(e.pointerId,n);bounds();dirty=true}
 else if(pts.size===2){const q=[...pts].find(([i])=>i!==e.pointerId)[1],d0=Math.hypot(o[0]-q[0],o[1]-q[1])||1,d1=Math.hypot(n[0]-q[0],n[1]-q[1])||1;cam.x-=(n[0]-o[0])/2/cam.z;cam.y-=(n[1]-o[1])/2/cam.z;pts.set(e.pointerId,n);zoomAt(d1/d0,(n[0]+q[0])/2,(n[1]+q[1])/2);World.active=null}});
const up=e=>{if(!pts.delete(e.pointerId))return;if(!pts.size){el.classList.remove('grab');if(drag){moving=e.timeStamp;if(last?.v&&e.timeStamp-last.t<60&&!calm())vel={x:last.v[0],y:last.v[1]}}}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
/* a drag that ends on a landmark is not a tap */
el.addEventListener('click',e=>{if(drag&&e.detail){e.preventDefault();e.stopPropagation();drag=false;return}
 if(!e.target.closest('.pin')){const p=at(e);if(e.timeStamp-tapT<320&&Math.hypot(p[0]-tapAt[0],p[1]-tapAt[1])<30){const f=1/cam.z-1/(cam.z*2);const to={x:cam.x+(p[0]-W/2)*f,y:cam.y+(p[1]-H/2)*f,z:Math.min(cam.z*2,fitZ.batanes*2.2)};fly={a:{...cam},b:to,t:performance.now(),d:320};tapT=0}else{tapT=e.timeStamp;tapAt=p}}},true);
el.addEventListener('wheel',e=>{e.preventDefault();fly=null;const p=at(e);zoomAt(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-120,120)*(e.ctrlKey?.01:.0022)),...p);World.active=null},{passive:false});
for(const n of['gesturestart','gesturechange'])document.addEventListener(n,e=>e.preventDefault());
el.addEventListener('dragstart',e=>e.preventDefault());
/* keyboard: tabbing to a landmark brings it into view */
el.addEventListener('focusin',e=>{const p=pins.find(p=>p.e===e.target);if(!p||!p.e.matches(':focus-visible'))return;const x=(p.at[0]+p.dx-cam.x)*cam.z+W/2,y=(p.at[1]+p.dy-cam.y)*cam.z+H/2;if(x<50||x>W-50||y<90||y>H-120){cam.x=p.at[0]+p.dx;cam.y=p.at[1]+p.dy;bounds();dirty=true}el.scrollTop=el.scrollLeft=0;pinBox.scrollTop=pinBox.scrollLeft=0});
}
