import sys;from kisiler import *
B=1024;TX='/tmp/gt/cik/'
def dome(h,r,y0,ust,hucre,n=22,m=6):
    P=[];T=[]
    for j in range(m+1):
        a=j/m*np.pi/2
        for i in range(n):b=i/n*2*np.pi;P.append([r[0]*np.sin(b)*np.cos(a),y0+(ust-y0)*np.sin(a),r[2]+r[1]*np.cos(b)*np.cos(a)])
    for j in range(m):
        for i in range(n):a=j*n+i;b=j*n+(i+1)%n;T+=[[a,b,a+n],[b,b+n,a+n]]
    P=np.array(P);N=P-np.array([0,y0,r[2]]);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    return dict(P=P+h,N=N,UV=None,si=np.zeros((len(P),4),int),sw=np.tile([1.,0,0,0],(len(P),1)),T=np.array(T),ad=['Bip01 Head'],hucre=hucre)
def boru(yol,r,hucre,h,k=7,kemikAd='Bip01 Head',kapali=False):
    Y=np.array(yol,float);n=len(Y);P=[];N=[];T=[]
    for i in range(n):
        t=(Y[(i+1)%n]-Y[i-1]) if kapali or 0<i<n-1 else (Y[1]-Y[0] if i==0 else Y[-1]-Y[-2]);t/=np.linalg.norm(t);u=np.cross(t,[.123,.9,.21]);u/=np.linalg.norm(u);v=np.cross(t,u)
        for j in range(k):a=j/k*2*np.pi;q=u*np.cos(a)+v*np.sin(a);P.append(Y[i]+q*r);N.append(q)
    for i in range(n if kapali else n-1):
        for j in range(k):a=i*k+j;b=i*k+(j+1)%k;c=((i+1)%n)*k+j;e=((i+1)%n)*k+(j+1)%k;T+=[[a,c,b],[b,c,e]]
    P=np.array(P)+h;return dict(P=P,N=np.array(N),UV=None,si=np.zeros((len(P),4),int),sw=np.tile([1.,0,0,0],(len(P),1)),T=np.array(T),ad=[kemikAd],hucre=hucre)
def birles(L,h):
    ad=[];P=[];N=[];U=[];S=[];W=[];T=[];o=0
    for a in L:
        P.append(a['P']);N.append(a['N']);U.append(atlasUV(a['P'],h,a['hucre']));S.append(a['si']+len(ad));ad+=a['ad'];W.append(a['sw']);T.append(a['T']+o);o+=len(a['P'])
    return np.vstack(P),np.vstack(N),np.vstack(U),np.vstack(S),np.vstack(W),np.vstack(T),ad
def uret(ad):
    o=dict(K[ad]);cin=o['cin'];h=H_[cin];o['ag'],o['goz'],o['kasy']=(.0255,.099,.1128) if cin=='E' else (.0225,.0897,.1040)
    gham=not os.path.exists(f'/tmp/gt/hamg/{o["govde"]}.json');D={}
    if gham:
        gv=Kafa(o['govde']);gv.p['govde']=gv.p['body'];gt={'normal':kaydet(oku(f'{AV}{gv.kod}_body_normal.tga',768)[...,:3],TX+o['govde']+'_n.png'),'orm':kaydet(np.dstack([np.ones((64,64)),np.full((64,64),.88),np.zeros((64,64))]),TX+o['govde']+'_o.png')}
    else:gv=hamKafa(o['govde']);gt={t:f'/tmp/gt/hamg/{o["govde"]}_govde_{t}.webp' for t in('normal','orm')}
    if o['kafa']:
        k=Kafa(o['kafa']);P,N,UV,si,sw,T=k.p['head'];C=oku(f'{AV}{k.kod}_head_color.tga',B)[...,:3];nr=oku(f'{AV}{k.kod}_head_normal.tga',768)[...,:3];isk=iskeletKur(o['govde'],k.d,ad);kd=k.kemad
    else:
        k=hamKafa(o['kaynak']);P,N,UV,si,sw,T=k.p['bas'];C=oku(f'/tmp/gt/hamg/{o["kaynak"]}_bas_renk.webp',B)[...,:3];nr=oku(f'/tmp/gt/hamg/{o["kaynak"]}_bas_normal.webp')[...,:3];isk=yukle(o['govde']);kd=k.kemad
    M,R=yerharitasi(P,N,UV,T,B);C2=boya(C,M,R,h,o,B,cin);C=np.where(R[...,None],C2,C)
    if 'hacim' in o:P=sisir(P,N,h,o['ag'],*o['hacim'])
    if o.get('yas',0)>.8:
        nr=np.clip((nr-.5)*1.0+.5,0,1);nr[...,:2]=np.clip((nr[...,:2]-.5)*1.5+.5,0,1)
    a_,y_,q_=yuz(M.astype(float),h);dud=((q_[...,0]/.024)**2+((y_-o['ag'])/.008)**2<1)&(q_[...,2]>.05);sb=sakal(M.astype(float),h,o['ag'])*o.get('sakal',(0,))[0]
    rg=np.where(dud,.42,.60)+.25*sb+.22*yum(o['goz']+.055,o['goz']+.075,y_);orm=np.dstack([np.ones_like(rg),np.clip(rg,0,1),np.zeros_like(rg)])
    kaydet(C,TX+ad+'_bas_renk.png',768 if not o['kafa'] else 896);kaydet(nr,TX+ad+'_bas_normal.png',640);kaydet(orm,TX+ad+'_bas_orm.png',256)
    D['bas']={'renk':TX+ad+'_bas_renk.png','normal':TX+ad+'_bas_normal.png','orm':TX+ad+'_bas_orm.png'}
    pr={'bas':(P,N,UV,si,sw,T,kd)}
    # gövde
    gp=gv.p['govde'];A=(oku(f'{AV}{gv.kod}_body_color.tga',B) if gham else oku(f'/tmp/gt/hamg/{o["govde"]}_govde_renk.webp'))[...,:3];gM,gR=yerharitasi(gp[0],gp[1],gp[2],gp[5],A.shape[0]);tm=ten_maske(A);bacak=tm*((gM[...,1]<.75)&gR)[...,None];A=A*(1-bacak)+np.array([.16,.13,.12],np.float32)*bacak*(A.mean(2,keepdims=True)*1.4);tm=cv2.dilate(tm,np.ones((3,3)))[...,None]*((np.abs(gM[...,0])>.5)|(gM[...,1]>1.36)|~gR)[...,None];A2=o['renk'](A)
    if 'kir' in o:
        r=np.random.default_rng(3).random((A.shape[0]//24,)*2).astype(np.float32);k_=cv2.resize(r,A.shape[:2],interpolation=cv2.INTER_CUBIC)*.45+cv2.resize(np.random.default_rng(4).random((A.shape[0]//5,)*2).astype(np.float32),A.shape[:2],interpolation=cv2.INTER_CUBIC)*.55;A2=A2*(1-o['kir']*.7*yum(.45,.8,k_))[...,None]
    A=A2*(1-tm)+A*np.array(o.get('ten',[1,1,1]),np.float32)**.8*tm;kaydet(A,TX+ad+'_govde_renk.png',896)
    D['govde']={'renk':TX+ad+'_govde_renk.png',**gt};pr['govde']=(*gp,gv.kemad)
    # dökülen saç
    if o['kafa'] and 'opacity' in k.p and cin=='E' and 'sapka' not in o:
        p2,n2,u2,s2,w2,t2=k.p['opacity']
        if 'kabarik' in o:
            q=p2-h;c=np.array([0,.11,.0]);p2=h+c+(q-c)*np.array([o['kabarik'],1.05,1.10])
        S=oku(f'{AV}{k.kod}_opacity_color.tga',768);
        if S.shape[-1]==4:
            kt=np.array(o.get('kilt',[.85,.78,.74]),np.float32);g=(S[...,:3]@np.array([.3,.59,.11],np.float32))[...,None];S[...,:3]=np.clip((S[...,:3]*.4+g*.6)*kt,0,1) if 'kilt' not in o or ad!='bektas' else np.clip(g*2.6+.10,0,.62)*np.array([1,.96,.9])
            al=S[...,3:4];bl=cv2.blur(S[...,:3]*al,(25,25))/(cv2.blur(al[...,0],(25,25))[...,None]+1e-3);S[...,:3]=np.where(al>.5,S[...,:3],np.where(bl.sum(2,keepdims=True)>.02,bl,S[...,:3][al[...,0]>.6].mean(0)))
            Image.fromarray((S.clip(0,1)*255).astype(np.uint8),'RGBA').save(TX+ad+'_kil.png');D['kil']={'renk':TX+ad+'_kil.png'};pr['kil']=(p2,n2,u2,s2,w2,t2,kd)
    # eklentiler
    L=[]
    if 'sapka' in o:
        src,sec,hc=o['sapka'];x=aksAl(src,np.atleast_1d(sec),cin,P,h,hc);x['P']=disari(x['P'],P,N,.003);L.append(x)
        if src=='imam':b=olcu(P,h);L.append(dome(h,(b[0]*.99,(b[3]-b[2])/2*.98,(b[3]+b[2])/2),.13,b[1]+.018,o.get('kapak','beyaz')))
    if 'biyik' in o:
        src,hc=o['biyik'];x=aksAl(src,[{'aga3':1}.get(src,2)],cin,P,h,hc,sig=False);x['P']=disari(x['P'],P,N,.0015);L.append(x)
    if 'gozluk' in o:
        for s in (-1,1):
            c=np.array([s*.0325,o['goz']-.002,.108]);L.append(boru([c+[.0205*np.cos(t),.0195*np.sin(t),-.010*(abs(.0205*np.cos(t)*s)/.0205 if s*np.cos(t)>0 else 0)**2] for t in np.linspace(0,2*np.pi,28,endpoint=False)],.0010,'celik',h,6,kapali=True))
            L.append(boru([c+[s*.0205,.004,-.010],[s*.070,o['goz']+.003,.070],[s*.080,o['goz']+.003,.01],[s*.081,o['goz']-.004,-.012]],.0009,'celik',h,6))
        L.append(boru([[-.0125,o['goz']+.003,.110],[0,o['goz']+.006,.114],[.0125,o['goz']+.003,.110]],.0010,'celik',h,6))
    if 'korgoz' in o:
        w=(sw*(np.array([a=='Bip01 LEye' for a in kd])[si])).sum(1)>.9;e=P[w]
        if len(e):
            m=e[e[:,2].argmax()];cx=e.mean(0);x=dome(np.zeros(3),(.0056,.0056,0),0,.0014,'gri',14,3);p_=x['P'].copy();x['P']=np.c_[p_[:,0],p_[:,2],p_[:,1]]+np.array([cx[0],cx[1],m[2]-.0006]);x['N']=np.tile([0,0,1.],(len(p_),1));x['T']=x['T'][:,::-1];x['ad']=['Bip01 LEye'];L.append(x)
    if 'ortu' in o:
        k0=hamKafa('naciye');p0,n0,_,s0,w0,t0=k0.p['aks'];h0=H_['K'];a=olcu(k0.p['bas'][0],h0);b=olcu(P,h)
        q=p0-h0;sx=max(.94,(b[0]+.004)/a[0]);sz=max(.94,(b[3]-b[2]+.006)/(a[3]-a[2]));ust=yum(-.02,.08,q[:,1]);q[:,0]*=1+(sx-1)*ust;c0=(a[2]+a[3])/2;q[:,2]=q[:,2]+ust*((q[:,2]-c0)*(sz-1)+(b[2]+b[3])/2-c0);q[:,1]+=np.clip(b[1]-a[1]+.002,-.02,.04)*ust
        p1=q+h;p1=disari(p1,P,N,.0045)
        # gövdenin içinde kalmasın
        p1=np.where((p1[:,1:2]-h[1]<-.02),disari(p1,gp[0],gp[1],.004),p1)
        ang=np.arctan2(q[:,0],q[:,2]+.02);u=np.c_[ang/(2*np.pi)*3.,-q[:,1]*4.6];
        O=o['ortu'](np.clip(.62+.16*(np.random.default_rng(2).random((384,384,1)).astype(np.float32)-.5)+.05*np.sin(np.arange(384)*2.1)[None,:,None],0,1)*np.ones(3,np.float32));kaydet(O,TX+ad+'_ortu.png')
        kaydet(np.dstack([np.ones((64,64)),np.full((64,64),.86),np.zeros((64,64))]),TX+ad+'_ortuorm.png')
        # dikiş: açı ±π'de sıçrayan üçgenler onarılır
        t1=t0.copy();ek=[];uu=u.tolist();pp=p1.tolist();nn=n0.tolist();ss=s0.tolist();ww=w0.tolist();ha={}
        for i,t in enumerate(t1):
            v=u[t,0]
            if v.max()-v.min()>1.5:
                for j in range(3):
                    if v[j]<0:
                        z=int(t[j])
                        if z not in ha:ha[z]=len(uu);uu.append([u[z,0]+3.,u[z,1]]);pp.append(pp[z]);nn.append(nn[z]);ss.append(ss[z]);ww.append(ww[z])
                        t1[i,j]=ha[z]
        pr['ortu']=(np.array(pp),np.array(nn),np.array(uu),np.array(ss),np.array(ww),t1,k0.kemad);D['ortu']={'renk':TX+ad+'_ortu.png','orm':TX+ad+'_ortuorm.png'}
    if L:pr['aks']=birles(L,h)
    yaz(ad,isk,pr,D);print(ad,{m:len(v[5]) for m,v in pr.items()},flush=True)
ESKI={'aga1':'toprak','aga2':'gri','aga4':'toprak','dursun':'gri','aga3':'kahve','bekir':'fitil','imam':'beyaz','arif':'gri','riza':'kahve','baba':'kahve','naciye':'mor','karalti':'fitil'}
def duzelt(ad):
    """Sıkıştırmada doku koordinatı düşen şapka, bıyık, kemer"""
    k=hamKafa(ad);cin='K' if ad=='naciye' else 'E';h=H_[cin];pr={};D={}
    for m,v in k.p.items():
        if m=='aks':
            P,N,_,si,sw,T=v;n,l=parca(P,T);U=np.zeros((len(P),2))
            for i in range(n):
                q=P[l==i]-h;c='kil' if len(q)==175 else 'altin' if len(q) in(56,) else ESKI[ad]
                if ad=='aga2' and c=='kil':c='kirkil'
                U[l==i]=atlasUV(P[l==i],h,c,.30)
            v=(P,N,U,si,sw,T)
        else:D[m]={t:f'/tmp/gt/hamg/{ad}_{m}_{t}.webp' for t in('renk','normal','orm') if os.path.exists(f'/tmp/gt/hamg/{ad}_{m}_{t}.webp')}
        pr[m]=(*v,k.kemad)
    yaz(ad,yukle(ad),pr,D)
if __name__=='__main__':
    for a in (sys.argv[1:] or list(K)):(duzelt if a in ESKI and a not in K else uret)(a)
