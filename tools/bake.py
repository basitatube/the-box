# glyph outlines at two weights, triangulated, so letters can change weight as they move
import json,numpy as np,mapbox_earcut as me
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
f=TTFont('Archivo.ttf');cap=f['OS/2'].sCapHeight;cm=f.getBestCmap()
WD=118
def cont(ch,w):
    gs=f.getGlyphSet(location={'wght':w,'wdth':WD});p=DecomposingRecordingPen(gs);g=gs[cm[ord(ch)]];g.draw(p);out=[];c=[]
    for op,a in p.value:
        if op=='moveTo':c=[a[0]]
        elif op=='lineTo':
            p0=np.array(c[-1]);p1=np.array(a[0]);c+= [tuple(p0+(p1-p0)*k) for k in (.5,1.)]
        elif op=='qCurveTo':
            pts=list(a);p0=c[-1]
            for i in range(len(pts)-1):
                q=pts[i];e=pts[i+1] if i==len(pts)-2 else ((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2)
                for k in range(1,6):
                    t=k/5;c.append(((1-t)**2*p0[0]+2*t*(1-t)*q[0]+t*t*e[0],(1-t)**2*p0[1]+2*t*(1-t)*q[1]+t*t*e[1]))
                p0=e
        elif op in('closePath','endPath'):
            if np.hypot(c[0][0]-c[-1][0],c[0][1]-c[-1][1])<1:c=c[:-1]
            out.append(np.array(c,float)/cap)
        else:raise Exception(op)
    return out,g.width/cap
ar=lambda c:.5*np.sum(c[:,0]*np.roll(c[:,1],-1)-np.roll(c[:,0],-1)*c[:,1])
def pin(p,c):
    x,y=p;x0,y0=c[:,0],c[:,1];x1,y1=np.roll(x0,-1),np.roll(y0,-1);k=(y0>y)!=(y1>y);return (np.sum(k&(x<(x1-x0)*(y-y0)/np.where(y1==y0,1e-9,y1-y0)+x0))%2)==1
G={};TW=.72
for ch in "ABCDEFGHIJKLMNOPQRSTUVWXYZ'?":
    A,wa=cont(ch,200);B,wb=cont(ch,900);assert [len(a) for a in A]==[len(b) for b in B],ch
    big=[i for i,c in enumerate(B) if ar(c)*ar(max(B,key=lambda q:abs(ar(q))))>0];tri=[];off=np.cumsum([0]+[len(c) for c in B])
    for i in big:
        hs=[j for j in range(len(B)) if j not in big and pin(B[j][0],B[i])];idx=[i]+hs;V=np.concatenate([A[j]+(B[j]-A[j])*TW for j in idx]).astype(np.float32);e=np.cumsum([len(B[j]) for j in idx]).astype(np.uint32)
        m=np.concatenate([np.arange(off[j],off[j+1]) for j in idx]);tri+=m[me.triangulate_float32(V,e)].tolist()
    def nm(C):
        N=[];M=[]
        for c in C:
            s=1 if ar(c)>0 else -1
            d=np.roll(c,-1,0)-c;l=np.hypot(d[:,0],d[:,1])[:,None]+1e-9;d/=l;n=np.stack([d[:,1],-d[:,0]],1);N.append(n);p=np.roll(n,1,0);m=n+p;M.append(m/np.maximum((m*n).sum(1),.35)[:,None])
        return np.concatenate(N),np.concatenate(M)
    Z=[A[j]+(B[j]-A[j])*TW for j in range(len(B))];tr=np.array(tri).reshape(-1,3);Q=np.concatenate(Z);q=Q[tr];e1=q[:,1]-q[:,0];e2=q[:,2]-q[:,0];err=np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]).sum()/2-abs(sum(ar(z) for z in Z));print(ch,'area error',round(float(err),4))
    sg=1 if ar(max(B,key=lambda q:abs(ar(q))))>0 else -1
    na,ma=nm(A);nb,mb=nm(B);r=lambda x:np.round(x,4).tolist()
    G[ch]=dict(a=r(np.concatenate(A)),b=r(np.concatenate(B)),na=r(na*sg),nb=r(nb*sg),ma=r(ma*sg),mb=r(mb*sg),c=[len(c) for c in B],t=tri,w=[wa,wb])
json.dump(G,open('../gl/glyphs.json','w'));print({k:(len(v['a']),len(v['t'])//3,[round(x,2) for x in v['w']]) for k,v in G.items()})
