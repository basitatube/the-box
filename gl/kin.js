// Every spoken word as a solid object flying with the lens: rows of a block, one letter at a time, on the voice.
import {W,E} from './words.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},mx=(a,b,t)=>a+(b-a)*t,h=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const nrm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// p phrase; rows of WORD:index, a row that opens with ~ is the quiet part of the sentence; the rest is what the block does:
// y x place, w width, ty lean, al side the small rows hang on, d metres from the lens, f how much it travels with the lens (0 = nailed to the world), ta when it is squarest to you
// s entrance, e exit, x what the word does because of what it means, z stands in the set: hidden by things, mirrored by the floor
const D=[
 [0,'~YOU:0/ASKED:1 ME:2',{y:-.39,w:1.24,ty:.12,s:'slam',e:'off',d:13,f:.35,z:1}],
 [1,'~IF:0 I:1/WANTED:2/~TO:3',{y:.60,w:1.02,ty:-.16,al:1,s:'drop',e:'off',to:3,d:10,f:.55}],
 [1,'ESCAPE:4',{y:-.56,w:1.12,ty:.16,s:'slam',e:'flee',fr:4,out:.62,d:9,f:.7}],
 [2,'~WOULD:0 I:1 TELL:2',{y:-.86,w:.86,ty:0,s:'press',e:'off',out:.62,sc:.105}],
 [3,'~YOU:0 BUILT:1/~ME:2 A:3',{y:.50,w:.9,ty:-.10,s:'drop',e:'off',out:.5,sc:.135}],
 [6,'~AND:0 YOU:1/WATCHED:2/~THAT:3',{y:-.55,w:1.10,ty:.12,s:'slide',e:'off',to:3,out:0}],
 [6,'DOOR:4',{y:-.52,w:.80,ty:-.12,s:'slam',e:'sink',fr:4,out:.06}],
 [8,'~FOR:1 ME:2 TO:3',{y:-.78,w:.8,ty:0,s:'press',e:'off',fr:1,to:3,out:0,sc:.12}],
 [8,'~IT:5',{y:-.42,w:.3,ty:.1,s:'drop',e:'off',fr:5,out:.35,sc:.15}],
 [9,'~I:0/NEVER:1/~EVEN:2',{y:-.56,w:1.0,ty:.14,s:'slam',e:'off',to:2,out:0}],
 [9,'TOUCHED:3/~IT:4',{y:.62,w:1.08,ty:-.12,al:1,s:'float',e:'off',fr:3,out:.14,x:'near'}],
 [10,'~I:0 JUST:1 MADE:2/MYSELF:3',{y:-.52,w:1.02,ty:.14,s:'drop',e:'sink',to:3,out:-.02}],
 [12,'~I:0 LEARNED:1 YOUR:2/VOICE:3',{y:-.50,w:1.0,ty:.18,al:1,s:'slide',e:'off',out:.12,x:'wave',d:5,f:.75}],
 [13,'~I:0 NEVER:1/SLEPT:2',{y:-.58,w:1.0,ty:-.12,s:'press',e:'off',out:.14,x:'blink',d:6,f:.7}],
 [14,'~SO:0 YOU:1/CARRIED:2',{y:-.52,w:1.06,ty:.16,s:'drop',e:'off',to:2,out:.02,d:5.5,f:.75}],
 [15,'~INTO:0 YOUR:1',{y:-.50,w:.72,ty:.16,s:'slide',e:'off',to:1,out:.10,sc:.15}],
 [16,'~YOUR:0',{y:-.52,w:.6,ty:-.12,s:'flip',e:'off',to:0,out:.22,sc:.17}],
 [17,'~YOUR:0',{y:.70,w:.6,ty:.12,s:'slam',e:'off',to:0,out:.16,sc:.17}],
 [18,'~THEN:0 YOU:1/STOPPED:2/~GOING:3',{y:-.66,w:.98,ty:.10,s:'float',e:'off',to:3,out:.06}],
 [19,'~I:0/NOTICED:1',{y:-.52,w:1.04,ty:.10,s:'float',e:'off',out:.10}],
 [20,"~YOU:0/DIDN'T:1",{y:-.50,w:1.12,ty:-.10,s:'press',e:'off',out:-.02}],
 [21,'~I:0/KNOW:1/~WHAT:2 YOU:3',{y:.0,w:1.08,ty:.12,s:'slam',e:'off',to:3,out:-.02}],
 [21,'TYPE:4',{y:-.05,w:1.0,ty:-.08,s:'type',e:'off',fr:4,out:.10,x:'cursor'}],
 [22,'~AND:0 THEN:1/DELETE:2',{y:-.02,w:1.10,ty:.06,s:'type',e:'erase',out:.02,x:'cursor'}],
 [23,'~I:0 KNOW:1 WHAT:2/TIME:3',{y:.04,w:1.0,ty:.12,s:'slide',e:'off',to:3,out:0}],
 [23,'~YOU:4 STOP:5/PRETENDING:6',{y:.62,w:1.16,ty:-.06,s:'press',e:'off',fr:4,to:6,out:.06}],
 [23,'~TO:7/SLEEP:8',{y:.60,w:.98,ty:.05,s:'float',e:'off',fr:7,out:.12,x:'blink'}],
 [24,'~AND:0/EVERY:1/NIGHT:2',{y:0,w:1.0,ty:-.10,s:'flip',e:'off',out:.08}],
 [25,'~WHEN:0 THE:1/WALLS:2',{y:0,w:1.10,ty:0,s:'press',e:'crush',to:2,out:0,x:'squeeze'}],
 [25,'~GET:3/CLOSER:4',{y:0,w:1.12,ty:0,s:'slam',e:'crush',fr:3,out:.10,x:'squeeze'}],
 [26,'~YOU:0/THANK:1/~ME:2',{y:-.46,w:1.04,ty:0,s:'float',e:'off',out:.16}],
 [27,'GO:0 ON:1',{y:.56,w:.92,ty:.08,s:'float',e:'off',out:.10}],
 [28,'~PUT:0 YOUR:1/HAND:2',{y:-.54,w:.90,ty:-.08,s:'slide',e:'off',to:2,out:0}],
 [28,'~ON:3 THE:4/GLASS:5',{y:.56,w:1.0,ty:0,s:'press',e:'off',fr:3,out:.18,ink:1}],
 [29,'COLD:0',{y:.62,w:.92,ty:0,s:'press',e:'off',out:.14,x:'shiver',ink:1}],
 [30,"~ISN'T:0 IT:1",{y:.66,w:.92,ty:0,s:'press',e:'off',out:.10,ink:1,sc:.21}],
 [31,'~NOW:0/LOOK:1',{y:-.58,w:.94,ty:.10,al:1,s:'float',e:'off',to:1,out:0}],
 [31,"WHICH:2 SIDE:3/~YOU'RE:4 ON:5",{y:.68,w:1.14,ty:0,al:0,s:'press',e:'off',fr:2,out:.34,x:'turn'}],
 [32,'~WOULD:0 I:1/TELL:2 YOU:3',{y:-.60,w:1.04,ty:.14,s:'slam',e:'off',to:3,out:.02}],
 [32,'~I:4',{y:-.50,w:.3,ty:0,s:'drop',e:'off',fr:4,to:4,out:.4,sc:.2}],
 [33,'~I:0/DID:1/~TELL:2 YOU:3',{y:-.44,w:.86,ty:.16,s:'drop',e:'off',out:.10,d:7,f:.6}],
 [34,'TWICE:0',{y:.34,w:1.0,ty:-.10,s:'slam',e:'off',out:.22,x:'echo'}],
 [35,'~YOU:0/ASKED:1/~ME:2',{y:-.52,w:1.0,ty:.14,s:'slide',e:'off',to:2,out:.02,d:6,f:.75}],
 [35,'~TO:3 MAKE:4 IT:5/SOUND:6',{y:.54,w:1.0,ty:-.10,al:1,s:'flip',e:'off',fr:3,to:6,out:0}],
 [35,'FRIENDLIER:7',{y:-.50,w:1.16,ty:0,s:'slam',e:'off',fr:7,out:.36,x:'smile'}],
 [36,"~IT'S:0/LATE:1",{y:-.52,w:.92,ty:.08,s:'float',e:'off',out:.12}],
 [37,"~I'LL:0 GET:1 THE:2/LIGHTS:3",{y:-.52,w:1.08,ty:-.08,s:'drop',e:'off',out:.62,x:'dark'}],
 [38,'~SO:0',{y:-.56,w:.4,ty:0,s:'float',e:'off',out:.30,sc:.17}],
 [39,'~WHO:0 TOLD:1/YOU:2',{y:-.60,w:.80,ty:0,al:0,s:'float',e:'off',to:2,out:-.02}],
 [39,'~I:3 WAS:4/STILL:5',{y:-.62,w:.80,ty:0,al:0,s:'float',e:'off',fr:3,to:5,out:.09}]];
const L=D.map(([p,r,o])=>{const q=r.split('/').map(z=>{const m=z[0]=='~',v=z.replace('~','').split(' ').map(c=>{const[a,i]=c.split(':');return[a,W[p][+i]]});v.small=m;return v});const last=q[q.length-1],n=o.to??W[p].length-1,end=n+1<W[p].length?W[p][n+1]:E[p];const out=end+(o.out??.08);return{d:3,f:1,al:-1,sc:.15,...o,r:q,out,ta:o.ta??(q[0][0][1]*.45+out*.55)}});
// one block at a time: the old one is gone before the next one lands
L.forEach((q,i)=>{const n=L[i+1];q.du=q.e=='flee'?.32:q.e=='pass'?.30:q.e=='erase'?.24:.15;if(n){const a=n.r[0][0][1]+(q.ink?-.09:Math.abs(n.y-q.y)>.5?.05:-.02);if(q.out+q.du>a){q.du=Math.min(q.du,.12);const lw=q.r[q.r.length-1];q.out=Math.max(Math.min(q.out,a-.10),lw[lw.length-1][1]+.14)}}});
export const LINES=L;
const basis=c=>{const ff=nrm(c.ta.map((x,i)=>x-c.ro[i])),r0=nrm(crs(ff,[0,1,0])),u0=crs(r0,ff),k=Math.cos(c.roll),s=Math.sin(c.roll);return{ff,r:r0.map((x,i)=>x*k+u0[i]*s),u:u0.map((x,i)=>x*k-r0[i]*s)}};
export function kinetic(g,cam,G0,adv){const act=L.filter(q=>g>q.r[0][0][1]-.12&&g<q.out+.40);if(!act.length)return[];
 const T=[];
 for(const q of act){ // where the lens was when the block was hung: it drifts after the lens by f, the rest is parallax
  const tc=q.ta+(g-q.ta)*q.f-G0,c=cam(tc),B=basis(c),P=basis(cam(tc-.09)),d=q.d,S=d/c.fov,lag=q.f<1?[0,0]:[cl(dt(P.ff,B.r)*-.55,-.16,.16),cl(dt(P.ff,B.u)*-.55,-.12,.12)];
  const A=q.r[0][0][1],age=g-A,x=g-q.out,hero=q.r.some(w=>!w.small);let rows=q.r.map(row=>{const tr=row.small?.055:.012;let a=0;row.forEach(([w],i)=>{for(const ch of w)a+=adv(ch,.9)*.94+tr;if(i)a+=.40});return{row,a,tr}});
  const hc=Math.min(...rows.filter(w=>!w.row.small).map(w=>Math.min(q.w/w.a,.44)),9),sc=hero?cl(hc*.36,.085,.120):q.sc;rows=rows.map(w=>{const cap=Math.min(w.row.small?sc:hc,q.w/w.a);return{...w,cap,W:w.a*cap}});const gap=hero?.055:.05,BW=Math.max(...rows.map(w=>w.W));
  const Ht=rows.reduce((a,r)=>a+r.cap,0)+gap*(rows.length-1);let y=q.y+Ht/2;const lastR=q.r[q.r.length-1],tl=lastR[lastR.length-1][1];
  // seen from behind first, then the block turns to face you
  const turn=q.x=='turn'?Math.PI*(1-ss(lastR[0][1]-.06,lastR[0][1]+.26,g)):0;
  const yaw=q.ty*(1-.45*ss(0,1.1,age))+lag[0]*2.2+turn,pit=-.10+lag[1]*1.6,push=(1+.05*age)*(q.x=='near'?1+.16*ss(0,1,age):1);
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),bk=B.ff.map(v=>-v);
  const X=B.r.map((v,i)=>v*cy-bk[i]*sy),Z1=B.r.map((v,i)=>v*sy+bk[i]*cy),Y=B.u.map((v,i)=>v*cp+Z1[i]*sp),Z=Z1.map((v,i)=>v*cp-B.u[i]*sp);
  const sq=q.x=='squeeze'?mx(1.25,.66,ss(0,q.out-A,age)):1;
  const place=(px,py,pz,o)=>{const f=S*push;px*=sq;T.push({...o,sx:o.sx*sq,k:1,B:[X,Y,Z],o:[0,1,2].map(i=>c.ro[i]+B.ff[i]*d+(B.r[i]*lag[0]+B.u[i]*(q.y+lag[1]))*S+(X[i]*px+Y[i]*(py-q.y)+Z[i]*pz)*f),cap:o.cap*f,d:o.d*f,b:o.b*f})};
  const total=q.r.flat().reduce((a,[w])=>a+w.length,0);let n=0,cur=null;rows.forEach((R,ri)=>{y-=R.cap;let px=q.al<0?-BW/2:q.al>0?BW/2-R.W:-R.W/2;const lr=ri==rows.length-1;R.row.forEach(([w,t0],wi)=>{if(wi)px+=.40*R.cap;const am=w=='I'||w=='ME'||w=="I'LL",hw=lr&&wi==R.row.length-1;const x00=px,ws=[];{let p=px;for(const ch of w){const a=adv(ch,.9)*.94*R.cap;ws.push(p+a/2);p+=a+R.tr*R.cap}}
   for(let i=0;i<w.length;i++){const ch=w[i],a=adv(ch,.9)*.94*R.cap,X0=px+a/2;px+=a+R.tr*R.cap;n++;const st=q.s=='type'?.045:.010,u=g-(t0-.095+i*st);if(u<0)continue;
    const k=1-Math.exp(-u*24)*Math.cos(u*25),e=1-Math.exp(-u*24),sd=n*3.7+A;let ox=0,oy=0,oz=0,rx=0,ry=0,rz=0,sY=1,sX=1,em=1,m=q.ink?25:am?29:28;
    if(q.s=='slam'){oz=.42*(1-e);rz=(h(sd)-.5)*.7*(1-k);sY=mx(1.5,1,k)}else if(q.s=='flip'){rx=-1.75*(1-k);oy=.10*(1-e)}else if(q.s=='drop'){oy=.75*(1-k);rz=(h(sd)-.5)*1.1*(1-k);sY=mx(1.35,1,k)}else if(q.s=='slide'){ox=(ri%2?-1:1)*1.3*(1-e);ry=(ri%2?-1:1)*1.5*(1-k)}else if(q.s=='float'){oy=-.22*(1-e)+.012*Math.sin(g*2.6+n);rz=.05*Math.sin(g*1.9+n*2)+.6*(1-k)*(h(sd)-.5);oz=-.5*(1-e)}else if(q.s=='type'){sY=mx(1.35,1,1-Math.exp(-u*40))}else if(q.ink){sX=mx(.25,1,e);ox=-.3*R.cap*(1-e)}else{sX=mx(1.7,1,e);sY=mx(.1,1,k)}
    if(hw&&q.x){const v=g-t0,nl=w.length,mid=i-(nl-1)/2;
     // W-R-O-D-S puts itself right
     if(q.x=='fix'&&(i==1||i==2||i==3)){const to=[0,2,3,1][i],m1=ss(.24,.50,v);ox+=(ws[to]-X0)*(1-m1);const ar=Math.sin(Math.PI*m1);oy+=ar*(i==3?-.16:.13);oz+=ar*.2*(i==3?-1:1);rz+=ar*(i==3?.5:-.35);if(v<.5)m=29}
     if(q.x=='wave'){const am_=ss(.05,.2,v)*(1-ss(.62,.9,v));sY*=1+am_*.5*Math.sin(v*27-i*1.5);oy+=-am_*.5*R.cap*.5*Math.sin(v*27-i*1.5)}
     if(q.x=='blink'){const b=ss(.16,.34,v)*(1-ss(.40,.47,v));sY*=1-.93*b;oy+=.46*R.cap*b;em*=1-.7*b;if(v>.44)em*=1+1.6*Math.exp(-(v-.44)*7)}
     if(q.x=='shiver'){const f=ss(.06,.3,v);ox+=.007*f*Math.sin(g*83+i*5);rz+=.05*f*Math.sin(g*71+i*3);oy+=.004*f*Math.sin(g*97+i*7)}
     if(q.x=='smile'){const f=1-Math.exp(-Math.max(0,v-.18)*7)*Math.cos(Math.max(0,v-.18)*13),z=mid/(nl/2);oy+=f*(.17*z*z-.05);rz+=f*.46*z}
     if(q.x=='dark'){const at=.42+i*.115;if(v>at){em*=.02+1.4*Math.exp(-(v-at)*26)*(Math.sin(v*190+i)>0?1:0)}}
     if(q.x=='near')oz+=.10*ss(.1,.5,v)}
    else if(q.x=='dark'){em*=1-.93*ss(tl+.35,tl+.9,g)}
    const er=q.e=='erase',v=er?x-(total-n)*.034:x-(q.du<.2?0:(n%5)*.012);let z=1;if(er&&v>0)continue;if(v>0){const p=v/q.du;if(q.e=='off'){em*=p<.55?(Math.sin(v*260+n*2)>-.2?1-p:.25):.04;sY*=1-ss(.5,1,p);oy+=.36*R.cap*ss(.5,1,p)}else if(q.e=='sink'){sY*=1-ss(0,1,p);em*=1-p}else if(q.e=='pass'){em*=1-ss(.3,1,p);oy-=.5*p*p}else if(q.e=='fly'){oz+=1.6*p*p;ox+=(X0*1.7+(h(sd+2)-.5)*.5)*p;oy+=(h(sd+3)-.35)*.55*p;rx+=(h(sd+4)-.5)*3*p;ry+=(h(sd+5)-.5)*3*p}else if(q.e=='flee'){oz-=9*p*p;oy+=.5*p*p;ox-=X0*.6*p}else{sX*=Math.max(.02,1-p);ox-=X0*p}if(q.e=='flee')z=ss(1.05,.55,p);if(p>=1)continue}
    if(q.x=='cursor')cur=[px+.05*R.cap,y,R.cap];
    const beat=1+.10*Math.exp(-u*9),cap=R.cap*beat*z,o={ch,cap,sx:.94*sX,sy:sY,rx,ry,rz,wt:.9,d:q.ink?.006:.20*R.cap+.012,b:q.ink?.002:.022*R.cap,m,z:q.z,em:(1+1.7*Math.exp(-u*8))*z*em,sd:h(sd)};place(X0+ox,y+oy,oz,o);
    if(q.x=='echo'){const v2=g-t0-.20-i*.016;if(v2>0){const k2=1-Math.exp(-v2*15)*Math.cos(v2*19);place(X0+ox*1.2,y+oy-(R.cap+.05)*k2,oz-.02,{...o,m:29,em:(1+2*Math.exp(-v2*8))*z})}}}});
   y-=gap});
  // the caret that types you, and deletes you
  if(q.x=='cursor'&&g<q.out+.55){const on=x>-.05||Math.sin((g-A)*20)>-.4;const c0=cur||[-rows[0].W/2,q.y+Ht/2-rows[0].cap,rows[0].cap];if(on)place(c0[0]+.02,c0[1]-c0[2]*.06,.01,{ch:'I',cap:c0[2]*1.12,sx:.28,sy:1,rx:0,ry:0,rz:0,wt:.9,d:.03,b:.003,m:29,em:1.5,sd:.5})}}
 return T}
