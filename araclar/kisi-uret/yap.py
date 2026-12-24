from kur import *
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
os.makedirs('/tmp/gt/cik',exist_ok=True)
KAF=np.array([0,1.587,.008]);H_={'E':KAF,'K':np.array([0,1.522,-.056])}
def yum(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
_G={}
def gurultu(x,y,s,seed=0):
    k=(seed,)
    if k not in _G:_G[k]=np.random.default_rng(seed+11).random((256,256)).astype(np.float32)
    a=_G[k];x=x*s;y=y*s;i=np.floor(x).astype(int);j=np.floor(y).astype(int);f=x-i;g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g)
    q=lambda di,dj:a[(j+dj)%256,(i+di)%256]
    return (q(0,0)*(1-f)+q(1,0)*f)*(1-g)+(q(0,1)*(1-f)+q(1,1)*f)*g
def hamKafa(ad):
    """Var olan oyun kişisinin başı"""
    d=yukle(ad);o=type('K',(),{})();o.p={};o.d=d
    for a in d['ag']:
        P,Q,si,sw=dunya(d,a);o.p[a['mal']]=(P,Q,np.array(a['uv']).reshape(-1,2) if a['uv'] else None,si,sw,np.array(a['ix']).reshape(-1,3));o.kemad=[d['nodes'][k]['ad'] for k in a['kem']]
    return o
def yuz(P,h):
    """başa göre yüz koordinatı: açı (0 ön), yükseklik, yarıçap"""
    q=P-h;return np.arctan2(q[...,0],q[...,2]-.01),q[...,1],q
def sakal(P,h,ag,uzun=0.,biyik=True,yan=1.):
    """0..1 sakal maskesi. ag: ağız yüksekliği (başa göre)"""
    a,y,q=yuz(P,h);u=np.abs(a)
    ust=ag+.004+np.interp(u,[0,.32,.55,.9,1.25,1.6],[.016 if biyik else -.022,.012,.002,.018,.055,.075])*1
    m=1-yum(ust-.004,ust+.006,y);alt=ag-.085-.02*np.cos(np.clip(a,-1.5,1.5));m*=yum(alt-.012,alt+.012,y)
    m*=1-yum(1.45,1.7,u)*1.;m*=np.where(u>.75,yan,1)
    dud=((q[...,0]/.027)**2+((y-ag)/.0085)**2);m*=yum(.75,1.25,dud)*(q[...,2]>.03)
    return m
def boya(C,M,R,h,o,b,cin):
    """Yüz dokusu: ten, sakal, kaş, saç, yaş"""
    P=M.astype(np.float64);a,y,q=yuz(P,h);u=np.abs(a);L=C@np.array([.3,.59,.11],np.float32)
    ag=o['ag'];goz=o['goz'];ys=o.get('yas',0);kil=lambda s:gurultu(q[...,0]*1.+q[...,2]*.9,y*.10,900,s)*.6+gurultu(q[...,0]+q[...,2],y*.16,2100,s+1)*.4
    ten=np.array(o.get('ten',[.93,.88,.82]),np.float32);C=C*ten
    if ys>0:
        by=C-cv2.GaussianBlur(C,(0,0),9);C=C+by*.8*ys                       # gözenek ve çizgi derinleşir
        ince=lambda f,w:np.exp(-(np.abs(np.sin(f))/w)**2)
        w=gurultu(q[...,0],y,34,5)*2.2
        al=ince((y-goz)*185+w+q[...,0]*q[...,0]*160,.20)*yum(goz+.028,goz+.040,y)*(1-yum(goz+.078,goz+.09,y))*(1-yum(.75,1.0,u))
        kz=ince(np.arctan2(y-goz,np.abs(q[...,0])-.030)*7+w*.6,.24)*np.exp(-(((np.abs(q[...,0])-.056)/.013)**2+((y-goz)/.018)**2))
        nz=np.exp(-((np.abs(q[...,0])-(.022+np.clip(ag+.036-y,0,.06)*.42))/.0032)**2)*yum(ag-.014,ag-.004,y)*(1-yum(ag+.030,ag+.040,y))*(q[...,2]>.06)
        gt=np.exp(-(((np.abs(q[...,0])-.030)/.017)**2+((y-goz+.019)/.0045)**2))
        dd=ince(q[...,0]*620+w,.30)*np.exp(-((y-ag-.010)/.007)**2)*(np.abs(q[...,0])<.024)*(1 if cin=='K' else 0)
        ck=ince((np.abs(q[...,0])*.8+(ag-y)*.55)*210+w*1.6,.22)*yum(.45,.7,u)*(1-yum(1.0,1.25,u))*(1-yum(ag+.012,ag+.03,y))
        k=np.clip(al*.55+kz*.55+nz*.62+gt*.42+dd*.32+ck*.34,0,.75)*ys;C=C*(1-k[...,None]*np.array([.42,.52,.58],np.float32))
        g=(C@np.array([.3,.59,.11],np.float32))[...,None];C=C*(1-.22*ys)+g*.22*ys*np.array([1.04,1.,.94]);C*=1.02+.12*ys*(gurultu(q[...,0]+3,y,60,8)-.5)[...,None]
    if 'sac' in o:                                                          # saç: koyuluk ölçüsüyle seçilir
        r=np.array(o['sac'],np.float32);tepe=np.clip(yum(goz+.050,goz+.075,y)+yum(1.25,1.5,u)*yum(ag+.0,ag+.03,y),0,1);kulak=np.exp(-(((np.abs(q[...,0])-.078)/.02)**2+((q[...,2]-.0)/.03)**2+((y-goz+.02)/.03)**2)*1.2)
        koyu=1-yum(o.get('esik',.30),o.get('esik',.30)+.14,L);m=np.clip(tepe*koyu*(1-kulak),0,1)[...,None]
        t=np.clip(L/ (np.median(L[(tepe>.8)&(koyu>.6)&R])+1e-3) if ((tepe>.8)&(koyu>.6)&R).sum()>50 else L*0+1,.45,1.9)[...,None];C=C*(1-m)+r*t*m
    kr=np.array(o.get('kas',[.07,.05,.04]),np.float32)
    for s in (-1,1):                                                         # kaş
        x=q[...,0]*s;cy=o['kasy']+.0025-((x-.030)/.028)**2*.0065;k=np.exp(-(((x-.032)/.0215)**4+((y-cy)/(.0052*o.get('kasg',1)))**4))*(q[...,2]>.03);k=np.clip(k*1.1,0,1)*(.45+.55*yum(.35,.6,kil(20)))*o.get('kasw',.8);C=C*(1-k[...,None])+kr*k[...,None]
    if o.get('goz_kara',1):                                                  # açık renk göz bebeği köylüde koyulaşır
        pass
    if 'sakal' in o:
        w,renk=o['sakal'];m=sakal(P,h,ag,yan=o.get('yan',1.))*w;ks=kil(2);t=(.55+.9*ks)[...,None];kapa=np.clip(m*(.62+.75*ks),0,1)
        if w<.7:kapa=m*(.35+.65*yum(.45,.6,ks))
        C=C*(1-kapa[...,None])+np.array(renk,np.float32)*t*kapa[...,None]
    if 'yara' in o:
        x0,y0,x1,y1=o['yara'];d=np.array([x1-x0,y1-y0]);Lk=np.hypot(*d);d/=Lk;t=(q[...,0]-x0)*d[0]+(y-y0)*d[1];v=np.abs(-(q[...,0]-x0)*d[1]+(y-y0)*d[0]);m=np.exp(-(v/.0017)**2)*(t>0)*(t<Lk)*(q[...,2]>.03);C=C*(1-m[...,None]*.7)+np.array([.62,.36,.31])*m[...,None]*.7
    if 'dovme' in o:                                                         # çene ortasında eski yeşil dövme
        for dx,dy in ((0,-.018),(0,-.024),(0,-.030),(-.005,-.024),(.005,-.024),(-.003,-.036),(.003,-.036)):
            m=np.exp(-(((q[...,0]-dx)/.0014)**2+((y-ag-dy)/.0014)**2))*(q[...,2]>.05);C=C*(1-m[...,None]*.7)+np.array([.10,.20,.22])*m[...,None]*.7
    if 'kir' in o:
        k=o['kir']*.55*yum(.35,.9,gurultu(q[...,0]+q[...,2],y,60,14)*.45+gurultu(q[...,0]+q[...,2],y,230,15)*.55);C=C*(1-k[...,None])+np.array([.13,.10,.08])*k[...,None]
    if 'un' in o:
        k=(1-np.exp(-(((np.abs(q[...,0])-.031)/.02)**2+((y-goz)/.012)**2)))*o['un']*yum(.4,.8,gurultu(q[...,0]+q[...,2],y,50,16)*.6+gurultu(q[...,0]+q[...,2],y,190,17)*.4);C=C*(1-k[...,None])+np.array([.82,.79,.73])*k[...,None]
    return np.clip(C,0,1)
def gozle(C,UV,T,P,o):pass
def sisir(P,N,h,ag,mik,uzun,yan=1.):
    """sakal hacmi"""
    m=sakal(P,h,ag,yan=yan);a,y,q=yuz(P,h);on=np.clip(1-np.abs(a)/1.1,0,1);cene=1-yum(ag-.05,ag-.012,y)
    P=P+N*(m*mik)[:,None];P[:,1]-=m*cene*on*uzun;P[:,2]+=m*cene*on*uzun*.22;return P
def olcu(P,h):
    """kafatası ölçüsü: kaş üstü"""
    q=P-h;k=q[(q[:,1]>.10)&(np.abs(q[:,0])<.12)];return np.array([np.abs(k[:,0]).max(),q[:,1].max(),k[:,2].min(),k[:,2].max()])
ATLAS={'siyah':(0,0),'kahve':(1,0),'altin':(2,0),'gri':(3,0),'toprak':(0,1),'beyaz':(1,1),'kil':(2,1),'kirkil':(3,1),'haki':(0,2),'kirmizi':(1,2),'deri':(2,2),'fitil':(3,2),'celik':(0,3),'cul':(1,3),'hasir':(2,3),'mor':(3,3)}
def atlasUV(P,h,hucre,olcek=.30):
    x,y=ATLAS[hucre];q=P-h;u=(q[:,0]/olcek+.5+q[:,2]*.12/olcek)%2;v=((q[:,1]+q[:,2]*.75)/olcek+.5)%2;f=lambda t:1-np.abs(t-1);return np.c_[(x+.06+.88*f(u))/4,(y+.06+.88*f(v))/4]
def disari(P,Kp,Kn,pay):
    """başın içine giren örtü köşeleri dışarı itilir"""
    t=cKDTree(Kp)
    for _ in range(3):
        d,i=t.query(P,k=6);w=1/(d+1e-4);w/=w.sum(1,keepdims=True);c=(Kp[i]*w[...,None]).sum(1);n=(Kn[i]*w[...,None]).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
        s=((P-c)*n).sum(1);it=np.where((s<pay)&(d[:,0]<.06),pay-s,0);P=P+n*it[:,None]
    return P
def aksAl(src,secim,cinK,kafaP,h,hucre,pay=.0025,sig=True):
    """Başka bir kişinin şapkası, bıyığı: yeni başa oturtulur"""
    k=hamKafa(src);P,N,_,si,sw,T=k.p['aks'];n,l=parca(P,T);m=np.isin(l,secim);eski=np.flatnonzero(m);yeni=-np.ones(len(P),int);yeni[eski]=np.arange(len(eski));T=T[m[T].all(1)];T=yeni[T];P=P[eski];N=N[eski];si=si[eski];sw=sw[eski];ad=k.kemad
    h0=H_['K' if src=='naciye' else 'E'];q=P-h0
    if sig:
        a=olcu(k.p['bas'][0],h0);b=olcu(kafaP,h);sx=b[0]/a[0];sz=(b[3]-b[2])/(a[3]-a[2]);q=q*np.array([sx,1,1]);q[:,2]=(q[:,2]-(a[2]+a[3])/2)*sz+(b[2]+b[3])/2;q[:,1]+=np.clip(b[1]-a[1],-.02,.025)
    return dict(P=q+h,N=N,UV=None,si=si,sw=sw,T=T,ad=ad,hucre=hucre)
def yaz(ad,iskelet,parcalar,dokular):
    """parcalar: {mal:(P,N,UV,si,sw,T,kemikAdlari)}"""
    N=iskelet['nodes'];kem=[i for i,n in enumerate(N) if n['ad'].startswith('Bip')];ix={N[i]['ad']:j for j,i in enumerate(kem)}
    ag=[]
    for mal,(P,Q,UV,si,sw,T,ka) in parcalar.items():
        har=np.array([ix.get(a,ix['Bip01 Head']) for a in ka]);S=har[si]
        ag.append(dict(mal=mal,p=np.round(P,5).ravel().tolist(),n=np.round(Q,4).ravel().tolist(),uv=np.round(UV,5).ravel().tolist(),si=S.ravel().tolist(),sw=np.round(sw,4).ravel().tolist(),ix=T.ravel().tolist()))
    dn=[dict(ad=n['ad'],ust=n['ust'],t=list(map(float,n['t'])),q=list(map(float,n['q'])),s=list(map(float,n['s']))) for n in N]
    json.dump(dict(ad=ad,nodes=dn,kem=kem,ag=ag,doku=dokular),open(f'/tmp/gt/cik/{ad}.json','w'))
def kaydet(a,f,b=None):
    im=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))
    if b:im=im.resize((b,b),Image.LANCZOS)
    im.save(f);return f
def dunyaMat(N):
    def loc(n):
        x,y,z,w=n['q'];R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]);M=np.eye(4);M[:3,:3]=R*np.array(n['s']);M[:3,3]=n['t'];return M
    W=[None]*len(N)
    def g(i):
        if W[i] is None:W[i]=loc(N[i]) if N[i]['ust']<0 else g(N[i]['ust'])@loc(N[i])
        return W[i]
    return [g(i) for i in range(len(N))]
def quat(R):
    from scipy.spatial.transform import Rotation as Ro
    return Ro.from_matrix(R/np.linalg.norm(R,axis=0)).as_quat()
def iskeletHam(av):
    K={n['ad']:n for n in yukle(av,'ham')['nodes']};d=json.loads(json.dumps({'nodes':[{k:(v.tolist() if hasattr(v,'tolist') else v) for k,v in n.items() if k!='w'} for n in yukle('naciye')['nodes']]}))
    for n in d['nodes']:
        if n['ad'] in K and n['ad'] not in ('Bip01','Bip01 Pelvis'):n['t']=list(K[n['ad']]['t']);n['q']=list(K[n['ad']]['q'])
        if n['ad']=='Bip01':n['t']=[0,K['Bip01']['t'][1]/100,0]
    return d
def iskeletKur(govde,kafaD,oyun):
    """gövdenin iskeleti + yeni yüzün kemikleri"""
    d=json.loads(json.dumps({'nodes':[{k:(v.tolist() if hasattr(v,'tolist') else v) for k,v in n.items() if k!='w'} for n in yukle(govde)['nodes']]})) if os.path.exists(f'{G}hamg/{govde}.json') else iskeletHam(govde);N=d['nodes'];ix={n['ad']:i for i,n in enumerate(N)};K={n['ad']:n for n in kafaD['nodes']}
    W=dunyaMat(N);hi=ix['Bip01 Head'];ni=N[hi]['ust']
    Rb=K['Bip01 Head']['w'][:3,:3];Rb=Rb/np.linalg.norm(Rb,axis=0)
    N[hi]['q']=quat(np.linalg.inv(W[ni][:3,:3]/np.linalg.norm(W[ni][:3,:3],axis=0))@Rb).tolist()
    def alt(i):
        for j,n in enumerate(N):
            if n['ust']==i:
                if n['ad'] in K:n['t']=list(K[n['ad']]['t']);n['q']=list(K[n['ad']]['q'])
                alt(j)
    alt(hi);return d
def noktalar(d,cin,ham):
    s=.01 if ham else 1.;h=H_[cin];f=lambda a:kemik(d,'Bip01 '+a)[:3,3]*s
    hb=f('Head');z=lambda a:f(a)-hb
    return dict(ag=(z('LMouthCorner')[1]+z('MUpperLip')[1]*0+z('RMouthCorner')[1])/2 ,goz=z('LEye')[1],kasy=(z('LInnerEyebrow')[1]+z('LOuterEyebrow')[1])/2,ham=[np.round(z(a),4).tolist() for a in ('LMouthCorner','MUpperLip','MBottomLip','LEye','LInnerEyebrow','LOuterEyebrow','MNose','MJaw')])
