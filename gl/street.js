// The street: every box, pipe, lamp, window. Built once, seeded.
export function build(){let s=9241;const R=(a=0,b=1)=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*(((t^t>>>14)>>>0)/4294967296)};
 const B=[],C=[],lamps=[]; // B: c3 h3 mat seed em ; C: a3 ra b3 rb mat seed
 const box=(x,y,z,hx,hy,hz,m,sd=R(),em=0)=>B.push(x,y,z,hx,hy,hz,m,sd,em),cap=(a,b,r,m,r2=r,sd=R())=>C.push(...a,r,...b,r2,m,sd);
 for(const sx of[-1,1]){
  for(let z=24;z>-200;z-=4){box(sx*7.1,.07,z-2,2.05,.075,1.985,1);box(sx*5.0,.08,z-2,.09,.085,1.99,1)}
  let z=26,k=0;while(z>-205){const w=R(7.5,13),fl=Math.floor(R(4,10)),fh=R(3.05,3.5),zc=z-w/2,set=R(0,.5),X=9.1+set,st=Math.floor(R(0,3)),gH=3.9;
   const H=gH+fl*fh;box(sx*(X+4),H/2,zc,4,H/2,w/2-.03,st==1?2:0);box(sx*(X+3.9),H+.35,zc,4.1,.35,w/2,0);
   for(let q=0;q<5;q++)box(sx*(X+R(1,6)),H+R(.8,1.9),zc+R(-w/2+1,w/2-1),R(.4,1.2),R(.5,1.3),R(.4,1.3),3);
   if(R()<.5)cap([sx*(X+1),H,zc],[sx*(X+1),H+R(3,7),zc],.05,3);
   // shop front
   const n=Math.max(2,Math.round(w/3)),pw=w/n;for(let i=0;i<n;i++){const zz=z-(i+.5)*pw;const door=R()<.25;box(sx*(X-.02),1.65,zz,.05,1.38,pw/2-.16,5,R(),R()<.66?R(.45,1.3):.03);for(const e of[-1,1])box(sx*(X-.10),1.7,zz+e*(pw/2-.08),.13,1.62,.085,3);box(sx*(X-.12),.2,zz,.14,.2,pw/2,0);if(door)box(sx*(X-.13),1.6,zz,.05,1.35,.035,3)}
   box(sx*(X-.25),3.42,zc,.34,.26,w/2-.1,R()<.5?6:3,R(),R(.8,1.8));
   if(R()<.55){const aw=R(1,1.6);for(let i=0;i<Math.floor(w/.32);i++){const zz=z-.25-i*.32;if(zz<z-w+.2)break;for(let q=0;q<4;q++)box(sx*(X-.45-aw*(q+.5)/4),3.12-.13*q,zz,aw/8+.01,.022,.155,i%2?7:8,.3)}}
   // blade signs: lit glass, abstract marks
   for(let i=0;i<Math.floor(R(1,4));i++){const zz=z-R(1,w-1),y=R(4.2,Math.min(H-2,12)),hy=R(.45,1.9),hx=R(.28,.55);box(sx*(X-.35-hx),y+hy,zz,hx,hy,.09,6,R(),R(.7,2.2));box(sx*(X-.35-hx),y+hy,zz,hx+.05,hy+.05,.075,3);cap([sx*X,y+hy*1.6,zz],[sx*(X-.4),y+hy*1.6,zz],.025,3);cap([sx*X,y+hy*.4,zz],[sx*(X-.4),y+hy*.4,zz],.025,3)}
   // windows
   const c=Math.max(2,Math.floor(w/R(1.55,2.3))),cw=w/c,hw=cw*R(.30,.40),hh=fh*R(.27,.36);
   for(let f=0;f<fl;f++){const y=gH+(f+.55)*fh;box(sx*(X-.05),y-hh-.30,zc,.13,.07,w/2,0);for(let i=0;i<c;i++){const zz=z-(i+.5)*cw,on=R()<.30;box(sx*(X-.015),y,zz,.03,hh,hw,4,R(),on?R(.35,1.25):.0);
     box(sx*(X-.06),y+hh+.04,zz,.09,.045,hw+.08,3);box(sx*(X-.10),y-hh-.05,zz,.16,.05,hw+.10,0);for(const e of[-1,1])box(sx*(X-.06),y,zz+e*(hw+.035),.09,hh,.04,3);box(sx*(X-.06),y,zz+(st==2?0:hw*.3),.055,hh,.022,3);if(st!=1)box(sx*(X-.06),y+hh*.35,zz,.05,.02,hw,3);
     const q=R();if(q<.16){box(sx*(X-.36),y-hh-.33,zz+R(-.2,.2),.24,.24,.36,9);box(sx*(X-.18),y-hh-.60,zz,.2,.02,.3,3)}else if(q<.25&&st!=1){box(sx*(X-.45),y-hh-.18,zz,.45,.06,hw+.25,0);for(let b=0;b<9;b++)box(sx*(X-.88),y-hh+.28,zz-hw-.2+b*(2*hw+.4)/8,.015,.42,.015,3);box(sx*(X-.88),y-hh+.72,zz,.025,.025,hw+.25,3)}else if(q<.31)box(sx*(X-.25),y-hh+.08,zz,.12,.16,hw*.7,10)}}
   for(let q=0;q<3;q++){const zz=z-R(.2,w-.2);cap([sx*(X-.09),.2,zz],[sx*(X-.09),H,zz],R(.035,.07),3);for(let y=2;y<H;y+=2.6)box(sx*(X-.07),y,zz,.10,.03,.11,3)}
   z-=w;k++}
 }
 // lamps, wires, street furniture
 for(let i=0;i<11;i++){const sx=i%2?1:-1,z=14-i*19.5;if(i==2||i==4)continue;cap([sx*5.55,.1,z],[sx*5.55,6.6,z],.075,3,.05);cap([sx*5.55,.1,z],[sx*5.55,.9,z],.13,3,.10);cap([sx*5.55,6.6,z],[sx*3.7,6.95,z],.045,3,.035);box(sx*3.55,6.93,z,.42,.05,.15,3);box(sx*3.55,6.87,z,.36,.02,.11,11,.5,16);lamps.push([sx*3.55,6.7,z])}
 for(let i=0;i<34;i++){const z=R(18,-190),y=R(6.4,11),y2=y+R(-1.5,1.5),z2=z+R(-7,7);let p=[-9.3,y,z];for(let k=1;k<=10;k++){const u=k/10,q=[-9.3+18.6*u,y+(y2-y)*u-1.5*4*u*(1-u)*.5,z+(z2-z)*u];cap(p,q,.014,3);p=q}}
 for(let i=0;i<46;i++){const sx=R()<.5?-1:1,z=R(16,-190),x=sx*R(5.6,6.2),q=R();if(q<.35){cap([x,.15,z],[x,1.0,z],.055,3)}else if(q<.6){box(x+sx*1.9,.6,z,.28,.45,.35,9);box(x+sx*1.9,1.08,z,.31,.04,.38,3)}else if(q<.8){box(x,.75,z,.22,.6,.3,3);box(x,1.0,z+.31,.15,.2,.015,6,R(),1.)}else for(let b=0;b<3;b++)box(x+sx*2+R(-.2,.2),.32+b*.36,z+R(-.15,.15),.28,.17,.36,8)}
 // parked scooters read as clutter in silhouette
 for(let i=0;i<14;i++){const sx=R()<.5?-1:1,z=R(14,-180),x=sx*4.35,d=R(-.2,.2);if(z<-44&&z>-72)continue;for(const e of[-.62,.62]){let p=null;for(let a=0;a<=12;a++){const g=a/12*6.283,q=[x+d*e,.29+.25*Math.sin(g),z+e+.25*Math.cos(g)];if(p)cap(p,q,.05,8);p=q}}cap([x,.55,z-.4],[x,.72,z+.45],.13,3);cap([x,.62,z+.1],[x,.85,z+.62],.11,8,.13);cap([x,.35,z-.60],[x+d,1.02,z-.36],.05,3);cap([x-.3+d,1.05,z-.4],[x+.3+d,1.05,z-.4],.025,8);cap([x+d,.86,z-.55],[x+d,.90,z-.5],.09,3)}
 // footbridge that carries HOME, and a gantry for YOURSELF
 const G=-21,F=-70;for(const x of[-8.4,8.4])for(const d of[-.35,.35])cap([x,.1,G+d],[x,10.4,G+d],.08,3);
 for(const y of[5.55,9.75])for(const d of[-.35,.35])cap([-8.4,y,G+d],[8.4,y,G+d],.07,3);for(let i=0;i<14;i++){const x=-8.4+i*1.2;if(i>1&&i<5)continue;cap([x,5.55,G-.35],[x+1.2,9.75,G-.35],.03,3);cap([x+1.2,5.55,G-.35],[x,9.75,G-.35],.03,3);cap([x,5.55,G-.35],[x,5.55,G+.35],.03,3)}
 box(0,6.2,F-1.6,9.2,.16,1.6,1);for(const d of[0,-3.2]){box(0,5.95,F+d,9.2,.3,.10,2);for(let i=0;i<62;i++)box(-9.1+i*.3,6.8,F+d,.014,.5,.014,3);box(0,7.32,F+d,9.2,.035,.05,3)}for(const x of[-7.6,7.6])box(x,3,F-1.6,.35,3,.6,0);
 for(let i=0;i<9;i++)box(-8+i*2,5.93,F-1.6,.05,.09,1.5,3);
 return{B:new Float32Array(B),C:new Float32Array(C),lamps,G,F}}
