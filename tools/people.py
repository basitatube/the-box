# GNM Body (Google, Apache 2.0) -> dressed, decimated, skinned meshes for the film engine
import numpy as np,json,scipy.sparse as sp
from scipy.spatial import ConvexHull,cKDTree
import fast_simplification as fs
z=np.load('gnm_body.npz');T=z['template_vertex_positions'];JT=z['template_joint_positions'];IB=z['vertex_identity_basis'];JB=z['joint_identity_basis'];TR=z['triangles'];W0=z['skinning_weights'].T
names=z['joint_names'].tolist();J={n:i for i,n in enumerate(names)};gn=z['vertex_group_names'].tolist();G=lambda n:z['vertex_groups'][gn.index(n)]>.5
idn=z['identity_names'].tolist();sk=[i for i,n in enumerate(idn) if n.startswith('skel')];bo=[i for i,n in enumerate(idn) if n.startswith('body')];fa=[i for i,n in enumerate(idn) if n.startswith('face')]
dom=W0.argmax(1);skin=G('skin');sock=G('mouth_sock');eyeI=G('eye_interiors');iris=G('irises');face=G('hockey_mask');ears=G('ears');sockets=G('eye_sockets');head=G('head')
def grp(*p):return np.isin(dom,[i for i,n in enumerate(names) if any(n.startswith(q) for q in p)])
legs=grp('left_leg','right_leg','left_knee','right_knee');foot=grp('left_foot','right_foot','left_toe','right_toe');hands=grp('left_hand','right_hand');arms=grp('left_arm','right_arm','left_elbow','right_elbow');tor=grp('hips','spine','left_shoulder','right_shoulder')
def normals(V,F):
    f=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);n=np.zeros_like(V)
    for k in range(3):np.add.at(n,F[:,k],f)
    return n/(np.linalg.norm(n,axis=1)[:,None]+1e-12)
def sub(mask,F=TR):
    f=F[mask[F].all(1)];u,i=np.unique(f,return_inverse=True);return u,i.reshape(-1,3)
def smooth(V,F,n,lam=.6,pin=None):
    e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]]);A=sp.csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(V),)*2);A.data[:]=1;D=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1));L=D@A
    for _ in range(n):
        N=V+lam*(L@V-V);V=N if pin is None else np.where(pin[:,None],V,N)
    return V
def vn(p,f,s):
    q=p*f+s*7.31;i=np.floor(q).astype(int);t=q-i;t=t*t*(3-2*t);o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                h=np.sin((i[:,0]+a)*127.1+(i[:,1]+b)*311.7+(i[:,2]+c)*74.7+s)*43758.5453;h-=np.floor(h);o=o+h*(t[:,0] if a else 1-t[:,0])*(t[:,1] if b else 1-t[:,1])*(t[:,2] if c else 1-t[:,2])
    return o
def tube(rings,A=48,close=False):
    V=[];F=[]
    for P in rings:V.append(P)
    n=len(rings)
    for j in range(n-1):
        for i in range(A):
            a=j*A+i;b=j*A+(i+1)%A;F+=[[a,b,a+A],[b,b+A,a+A]]
    return np.concatenate(V),np.array(F)
def build(seed,zs,style,hair,wear='hat'):
    r=np.random.default_rng(seed);c=np.zeros(352,np.float32);c[sk]=(r.normal(size=len(sk))*.7).astype('f4')@z['skeletal_pca_mapping'];c[bo[:20]]=r.normal(size=20)*.55;c[fa[:40]]=r.normal(size=40)*.8;c[bo[0]]=zs
    V=T+np.tensordot(c,IB,1);JP=JT+np.tensordot(c,JB,1);N=normals(V,TR);out=[];ht=V[:,1].max()
    def add(v,f,w,m,keep=1.):out.append([v.astype('f4'),f,w,m])
    # skin that shows: head, neck, hands
    y=V[:,1];neckY=JP[J['neck'],1]
    vis=skin&~sock&((head|(dom==J['neck'])|(dom==J['head']))|hands);u,f=sub(vis);add(V[u],f,W0[u],0)
    u,f=sub(eyeI);ir=iris[u];add(V[u]+N[u]*.0004,f,W0[u],np.where(ir,2,1))
    # hair: scalp shell with strands lifted
    hp=JP[J['head']];q=V-hp;crown=V[head][:,1].max()-hp[1]
    ey=(JP[J['left_eye']]+JP[J['right_eye']])/2;g0=V-ey;zz=-g0[:,2]
    line=np.interp(zz,[-.03,.0,.022,.045,.075,.098,.118,.135,.16,.25],[.052,.049,.041,.022,-.012,-.022,-.004,-.045,-.074,-.082])+.004*np.sin(V[:,0]*150+seed)
    sc=skin&head&~sock&(g0[:,1]>line)&(np.abs(g0[:,0])<.0815+.2*np.clip(g0[:,1]-.03,0,1));sc&=~(ears&(g0[:,1]<.03)&(zz<.128));u,f=sub(sc);v=V[u];gg=g0[u];nn=normals(smooth(v,f,10),f)
    cnt=np.zeros(len(u),int);e=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1);ue,uc=np.unique(e,axis=0,return_counts=True);bd=np.unique(ue[uc==1]);edge=np.clip(cKDTree(v[bd]).query(v)[0]/.026,0,1);edge=edge*edge*(3-2*edge)
    part=np.exp(-((v[:,0]-.028)/.006)**2)*(gg[:,2]>-.12)*(gg[:,1]>.05)
    th=.0012+(.010+.020*hair)*edge*(.62+.75*vn(v*[1,.5,1],38,seed))-(.006*edge*part)+.008*hair*edge*np.clip(1+gg[:,2]/.05,0,1)
    if style=='cap':th=.004+.011*np.clip(edge*3,0,1)+.004*edge
    if wear!='none' and style!='cap':th=.0012+.0045*edge*(.6+.8*vn(v*[1,.5,1],38,seed))
    v=v+nn*th[:,None];add(smooth(v,f,2) if style!='cap' else smooth(v,f,8),f,W0[u],4 if style!='cap' else 9)
    # trousers
    lm=skin&(legs|(dom==J['hips']));u,f=sub(lm);v=smooth(V[u],f,30);n=normals(v,f);k=np.clip((JP[J['left_knee'],1]+.05-v[:,1])/.36,0,1);fo=vn(v*[1,2.4,1],15,seed+3)-.5;kn=np.exp(-((v[:,1]-JP[J['left_knee'],1])/.10)**2)+np.exp(-((v[:,1]-.13)/.06)**2)*1.3
    add(v+n*(.012+.016*k+fo*.018*(.35+kn))[:,None],f,W0[u],6)
    # shoes: hull of each foot with a sole
    for s in('left','right'):
        ids=np.flatnonzero(skin&grp(s+'_foot',s+'_toe')&(V[:,1]<JP[J[s+'_foot'],1]+.035));P=V[ids];cen=P.mean(0);h=ConvexHull(P);u,i=np.unique(h.simplices,return_inverse=True);f=i.reshape(-1,3);v=P[u];fl=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);b=(fl*(v[f].mean(1)-cen)).sum(1)<0;f[b]=f[b][:,::-1]
        for _ in range(2):v,f=fs_sub(v,f)
        v=smooth(v,f,3);v=v+normals(v,f)*.011;v[:,2]=np.where(v[:,2]>cen[2],cen[2]+(v[:,2]-cen[2])*1.06,v[:,2]);v[:,1]=np.maximum(v[:,1],0);w=W0[ids[cKDTree(P).query(v)[1]]];add(v,f,w,7)
    # coat: upper shell
    ny=neckY+.012;um=skin&(tor|arms)&(V[:,1]>JP[J['hips'],1]+.02)&(~head|(np.abs(V[:,0])>.062)&(V[:,1]<neckY+.10))|skin&(dom==J['neck'])&(V[:,1]<ny);wr=np.isin(dom,[J['left_hand'],J['right_hand']]);d=np.minimum(np.linalg.norm(V-JP[J['left_hand']],axis=1),np.linalg.norm(V-JP[J['right_hand']],axis=1));um|=skin&wr&(d<.035)
    u,f=sub(um);v=smooth(V[u],f,34);aw_=W0[u][:,[J[q] for q in('left_arm','right_arm','left_elbow','right_elbow')]].sum(1);v=v*(1-aw_[:,None])+smooth(v,f,14)*aw_[:,None];n=normals(v,f);dm=dom[u];sl=np.isin(dm,[J['left_elbow'],J['right_elbow'],J['left_hand'],J['right_hand']]);al=np.where(sl[:,None],0,0)
    el=np.minimum(np.linalg.norm(v-JP[J['left_elbow']],axis=1),np.linalg.norm(v-JP[J['right_elbow']],axis=1));fo=(vn(v*[1,1,1],19,seed+5)-.5)*(.012+.030*np.exp(-(el/.09)**2))+(vn(v*[1,3,1],9,seed+8)-.5)*.016
    A=64;g=np.arange(A)/A*2*np.pi;D=np.stack([np.cos(g),np.sin(g)],1);tm=skin&(tor|legs)&~arms
    def sup(y,mask=tm,h=.02):
        P=V[mask&(np.abs(V[:,1]-y)<h)][:,[0,2]];ce=np.array([0,np.median(P[:,1])]);q=((P-ce)@D.T).max(0);return ce,np.convolve(np.r_[q[-6:],q,q[:6]],np.ones(9)/9,'same')[6:-6]
    def ring(y,off,mask=tm,h=.02):
        ce,q=sup(y,mask,h);q=q+off;return np.c_[ce[0]+D[:,0]*q,np.full(A,y),ce[1]+D[:,1]*q]
    hy=JP[J['hips'],1];ky=JP[J['left_knee'],1];top=hy+.10;hem=ky+(-.02 if style!='jacket' else .30)
    sh_=np.minimum(np.linalg.norm(v-JP[J['left_arm']],axis=1),np.linalg.norm(v-JP[J['right_arm']],axis=1));v2=v+n*(.030+.004*aw_+.004*sl+fo)[:,None]+np.array([0,.016,0])*np.exp(-(sh_/.075)**2)[:,None]
    # cloth hangs from the shoulders: the torso takes its convex outline, not its muscles
    ys=np.linspace(top-.04,JP[J['spine_3'],1]+.10,14);C0=[sup(y) for y in ys];tq=np.interp(v[:,1],ys,np.arange(14));tors=W0[u][:,[J['hips'],J['spine_1'],J['spine_2'],J['spine_3']]].sum(1);bl=np.clip((tors-.55)/.35,0,1)*np.clip((ys[-1]+.02-v[:,1])/.10,0,1)
    k0=np.clip(tq.astype(int),0,12);kt=tq-k0;ce=np.stack([c[0] for c in C0]);qr=np.stack([c[1] for c in C0]);c2=ce[k0]*(1-kt[:,None])+ce[k0+1]*kt[:,None];d2=v[:,[0,2]]-c2;an=(np.arctan2(d2[:,1],d2[:,0])%(2*np.pi))/(2*np.pi)*A;a0=an.astype(int)%A;at_=an-np.floor(an);rq=lambda kk:qr[kk,a0]*(1-at_)+qr[kk,(a0+1)%A]*at_
    rr=rq(k0)*(1-kt)+rq(k0+1)*kt+.030+fo*.8+.012*np.clip((1.25-v[:,1])/.25,0,1);dn=d2/np.linalg.norm(d2,axis=1)[:,None];tv=v2.copy();tv[:,[0,2]]=c2+dn*rr[:,None];v2=v2*(1-bl[:,None])+tv*bl[:,None]
    v2=smooth(v2,f,3);WU=W0[u].copy();lo=np.clip((top+.075-v2[:,1])/.09,0,1)*(1-np.clip(aw_*2,0,1));WU*=(1-lo)[:,None];WU[:,J['hips']]+=lo*.65;WU[:,J['spine_1']]+=lo*.35;add(v2,f,WU,5)
    R=[];rows=24
    for j in range(rows):
        a=j/(rows-1);yy=top+.035+(hem-top-.035)*a;P=ring(max(yy,ky+.14),.040+.026*a**1.1);P[:,1]=yy;w=(.004+.016*a)*(np.sin(g*7+seed)+.7*np.sin(g*11+a*3+seed*2)+.5*np.sin(g*17-a*2));w-=.012*a*np.exp(-((np.abs(g-np.pi/2-.10))/.07)**2);P[:,0]+=np.cos(g)*w;P[:,2]+=np.sin(g)*w;R.append(P)
    v,f=tube(R,A);f=f[:,::-1] if (np.cross(v[f[0,1]]-v[f[0,0]],v[f[0,2]]-v[f[0,0]])@(v[f[0,0]]*[1,0,1]))<0 else f
    a=np.clip((top-v[:,1])/(top-hem+1e-6)-.18,0,1)**.9*.72;sx=np.clip(.5+v[:,0]/.16,0,1);w=np.zeros((len(v),64),'f4');w[:,J['hips']]=(1-a)*(1-.35*np.clip((v[:,1]-hy)/.1,0,1));w[:,J['spine_1']]=(1-a)*.35*np.clip((v[:,1]-hy)/.1,0,1);w[:,J['left_leg']]=a*sx;w[:,J['right_leg']]=a*(1-sx);add(v,f,w,5)
    sm=skin&(tor|(dom==J['neck']))&(V[:,1]<neckY+.028)&(V[:,1]>neckY-.20);uu,ff=sub(sm);vv=smooth(V[uu],ff,8);add(vv+normals(vv,ff)*.007,ff,W0[uu],9)
    nm=skin&((dom==J['neck'])|(dom==J['spine_3'])|(dom==J['head']));C=[];nk=JP[J['neck']]
    for y0,o,dy in((-.040,.030,0),(.020,.020,0),(.066,.016,0),(.074,.021,0),(.050,.034,0),(.004,.050,0),(-.020,.058,0),(-.075,.050,0)):
        P=ring(nk[1]+.045,o,mask=nm&(V[:,2]<nk[2]+.09));tilt=(P[:,2]-nk[2]);P[:,1]=nk[1]+y0-.38*tilt-.075*np.clip(np.cos(g-np.pi/2),0,1)**5;C.append(P)
    v,f=tube(C,A);w=np.zeros((len(v),64),'f4');w[:,J['neck']]=.55;w[:,J['spine_3']]=.45;add(v,np.concatenate([f,f[:,::-1]]),w,5)
    # what they wear on the head
    if wear!='none':
        hmk=skin&head;by=ey[1]+(.044 if wear=='hat' else .036);tp=V[head][:,1].max();E_c,E_q=sup(by+.012,hmk,.018);E_q=np.maximum(E_q,.072)+.0115;wh=lambda n:np.eye(64,dtype='f4')[np.full(n,J['head'])]
        def hr(k,y,add_=0.,til=.0,side=0.):
            q=E_q*k+add_;P=np.c_[E_c[0]+D[:,0]*q,np.full(A,by+y),E_c[1]+D[:,1]*q];P[:,1]+=-til*(P[:,2]-E_c[1])+side*np.abs(D[:,0])**3;return P
        def put_(R,m):
            v,f=tube(R,A);n_=normals(v,f);c_=np.array([E_c[0],by+.03,E_c[1]]);f=f if (n_*(v-c_)).sum()>0 else f[:,::-1];add(v,f,wh(len(v)),m)
        H=tp-by+.020;t0=.10
        if wear=='hat':
            put_([hr(1.,-.004,0,t0),hr(1.,.03,.001,t0),hr(.985,H*.55,0,t0),hr(.95,H*.85,0,t0*.8),hr(.89,H*1.02,0,t0*.6),hr(.76,H*1.06,0,t0*.5),hr(.5,H*.97,0,t0*.5),hr(.02,H*.93,0,t0*.5)],10)
            bw=.052+.010*(seed%3);put_([hr(1.,.002,-.003,t0),hr(1.,.000,bw*.35,t0,.002),hr(1.,.000,bw*.75,t0*1.15,.008),hr(1.,.002,bw,t0*1.25,.016),hr(1.,-.002,bw,t0*1.25,.016),hr(1.,-.005,bw*.5,t0,.003),hr(1.,-.005,-.003,t0)],10)
            put_([hr(1.,.004,.0022,t0),hr(1.,.004,.0034,t0),hr(1.,.030,.0040,t0),hr(1.,.030,.0020,t0)],7)
        else:
            put_([hr(1.,-.012,.004,t0),hr(1.,-.012,.009,t0),hr(1.,.022,.010,t0),hr(1.,.026,.004,t0),hr(.98,H*.45,.003,t0),hr(.90,H*.78,.002,t0),hr(.70,H*.97,0,t0),hr(.40,H*1.05,0,t0),hr(.02,H*1.07,0,t0)],9)
            if wear=='cap':
                K=24;ga=np.linspace(np.pi*.5-1.0,np.pi*.5+1.0,K);qi=np.interp(ga,g,E_q);dv=np.stack([np.cos(ga),np.sin(ga)],1);R=[]
                for a_,yy in((0,0),(.5,-.004),(1,-.016),(1,-.019),(.5,-.007),(0,-.003)):
                    ex=.068*a_*np.cos((ga-np.pi/2)*1.45).clip(0)**.45;R.append(np.c_[E_c[0]+dv[:,0]*(qi+.004+ex),np.full(K,by-.006)+yy-t0*(dv[:,1]*(qi+ex)),E_c[1]+dv[:,1]*(qi+.004+ex)])
                f=[]
                for j in range(5):
                    for i in range(K-1):a_=j*K+i;f+=[[a_,a_+1,a_+K],[a_+1,a_+K+1,a_+K]]
                f=np.array(f);v=np.concatenate(R);add(v,np.concatenate([f,f[:,::-1]]),wh(len(v)),9)
    return out,JP
def fs_sub(v,f):
    e=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1);u,i=np.unique(e,axis=0,return_inverse=True);i=i.ravel()+len(v);n=len(f);a,b,c=i[:n],i[n:2*n],i[2*n:];return np.concatenate([v,(v[u[:,0]]+v[u[:,1]])/2]),np.concatenate([np.c_[f[:,0],a,c],np.c_[f[:,1],b,a],np.c_[f[:,2],c,b],np.c_[a,b,c]])
#         skin eye iris - hair coat trousers shoe belt cap
KEEP={0:(1,.16,.035),1:(1,.12,0),4:(1,.14,.045),9:(1,.14,.045),5:(1,.22,.07),6:(1,.13,.045),7:(1,.35,.12),8:(1,.35,.12),10:(1,.5,.2)}
buf=[];ix=[];meta=[];nv=ni=0
for vi,a in enumerate([(3,-.5,'coat',.5,'hat'),(11,.6,'coat',1.,'none'),(21,.2,'jacket',.15,'beanie'),(34,-.9,'coat',.4,'cap')]):
    L,JP=build(*a);lod=[]
    for l in range(3):
        i0=ni
        for v,f,w,m in L:
            k=int(np.max(m)) if np.ndim(m) else m;kk=1 if np.ndim(m) else k;r=KEEP[kk][l]
            if r==0:continue
            dbl=False
            if r<1:
                nf=max(int(len(f)*r),24);v2,f2=fs.simplify(v,f.astype('i4'),target_count=nf);t=cKDTree(v).query(v2)[1];w=w[t];m=m[t] if np.ndim(m) else m;v,f=v2.astype('f4'),f2
            n=normals(v,f) if not(k in(5,9,10,7) and len(f)%2==0 and (f[len(f)//2:]==f[:len(f)//2,::-1]).all()) else normals(v,f[:len(f)//2]);o=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,o,1);ww/=ww.sum(1)[:,None]
            buf.append(np.c_[v,n,o,ww,np.full(len(v),m,'f4') if not np.ndim(m) else m].astype('f4'));ix.append((f+nv).astype('u4').ravel());nv+=len(v);ni+=f.size
        lod.append([i0,ni-i0])
    meta.append(dict(j=np.round(JP,4).tolist(),lod=lod));print(vi,[x[1]//3 for x in lod],'height',round(float(max(v[:,1].max() for v,*_ in L)),3))
np.concatenate(buf).tofile('../gl/people.bin');np.concatenate(ix).tofile('../gl/people.idx');json.dump(dict(names=names,parent=z['joint_parent_indices'].tolist(),nv=nv,ni=ni,p=meta),open('../gl/people.json','w'));print(nv,ni)
