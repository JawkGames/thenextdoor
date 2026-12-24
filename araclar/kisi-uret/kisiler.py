from yap import *
KARA=[.085,.070,.062];KIR=[.36,.34,.32];AK=[.66,.64,.60];KUM=[.13,.10,.08]
def tint(c,g=0.,k=1.):  # kumaş rengi: gri karışımı ve çarpan
    return lambda A:np.clip((A*(1-g)+(A@np.array([.3,.59,.11],np.float32))[...,None]*g)*np.array(c,np.float32)*k,0,1)
def cicek(taban,cicekler,n=9,oy=.5):
    def f(A):
        b=A.shape[0];r=np.random.default_rng(5);D=np.zeros((b,b,3),np.float32);M=np.zeros((b,b),np.float32);s=b//n
        for j in range(n):
            for i in range(n):
                cx=(i+.5+.5*(j%2))*s%b+r.integers(-3,4);cy=(j+.5)*s;c=cicekler[(i+j*2)%len(cicekler)];R=s*.17
                for k in range(5):
                    a=k*1.2566+i;m=np.zeros((b,b),np.uint8);cv2.circle(m,(int(cx+R*np.cos(a)),int(cy+R*np.sin(a))),max(2,int(R*.72)),255,-1,cv2.LINE_AA);w=m/255.;D=D*(1-w[...,None])+np.array(c,np.float32)*w[...,None];M=np.maximum(M,w)
                m=np.zeros((b,b),np.uint8);cv2.circle(m,(int(cx),int(cy)),max(1,int(R*.45)),255,-1,cv2.LINE_AA);w=m/255.;D=D*(1-w[...,None])+np.array([.75,.62,.25],np.float32)*w[...,None];M=np.maximum(M,w)
        L=(A@np.array([.3,.59,.11],np.float32))[...,None];L=L/(np.median(L)+1e-3);return np.clip((np.array(taban,np.float32)*(1-M[...,None]*oy)+D*M[...,None]*oy)*np.clip(L,.35,1.7),0,1)
    return f
def ten_maske(A):
    r,g,b=A[...,0],A[...,1],A[...,2];return cv2.GaussianBlur(((r>.55)&(r-b>.16)&(r/(g+.01)>1.12)&(r/(g+.01)<1.95)).astype(np.float32),(0,0),1.2)[...,None]
K={
 'cemil':dict(kafa='Medical_Male_01',govde='karalti',cin='E',renk=tint([1.15,1.05,1.0],0,1.1),sac=[.045,.038,.034],kas=KARA,kasg=1.25,biyik=('aga4','kil'),sakal=(.38,KARA),ten=[.95,.88,.80]),
 'nihat':dict(kafa='Business_Male_01',govde='dursun',cin='E',renk=tint([.80,.86,1.0],.3,.85),sac=[.05,.042,.038],kas=KARA,ten=[.96,.90,.84],gozluk=1),
 'yusuf':dict(kafa='Male_Adult_01',govde='baba',cin='E',renk=tint([.78,.76,.74],.45,.85),sac=[.07,.055,.045],kas=KARA,sakal=(.6,KUM),ten=[.90,.80,.71],kir=.35,kirpat=1),
 'hasan':dict(kafa='Male_Adult_06',govde='aga2',cin='E',renk=tint([1.45,1.32,1.12],.1,1.05),sac=[.05,.04,.034],kilt=[.32,.28,.26],kas=KARA,kasg=1.3,sakal=(.55,KARA),ten=[.86,.72,.60],kir=.2,esik=.42),
 'halil':dict(kafa='Police_Male_07',govde='aga4',cin='E',renk=tint([.62,.58,.56],.3,.9),sac=KARA,kas=KARA,kasg=1.3,sakal=(1.,[.13,.11,.10]),hacim=(.006,.010),ten=[.86,.74,.63],yas=.55,yara=(.018,.135,.046,.070),sapka=('aga3',0,'fitil'),korgoz=1),
 'ismail':dict(kafa='Male_Adult_17',govde='salih',cin='E',renk=tint([1.0,.80,.62],.35,.8),kas=KARA,kasg=1.2,sakal=(1.,[.14,.11,.09]),hacim=(.006,.010),ten=[1.0,.93,.85],yas=.5,sapka=('imam',0,'beyaz'),kir=.35,kirpat=1),
 'bektas':dict(kafa='Male_Adult_02',govde='imam',cin='E',renk=tint([.95,.80,.62],.2,.85),sac=KIR,kilt=[1,1,1],kas=KIR,kasg=1.4,sakal=(1.,[.44,.42,.39]),hacim=(.011,.045),ten=[.86,.72,.62],yas=1.,kir=.6,kirpat=1,esik=.62),
 'mahmut':dict(kafa='Male_Adult_13',govde='karalti',cin='E',renk=tint([1.7,1.35,1.02],0,1.1),sac=AK,kas=[.40,.38,.36],kasg=1.35,sakal=(1.,[.74,.72,.68]),hacim=(.010,.040),ten=[.84,.78,.74],yas=1.,sapka=('imam',0,'beyaz'),kapak='kirmizi',esik=.40),
 'abdullah':dict(kafa=None,kaynak='imam',govde='imam',cin='E',renk=tint([.92,.9,.88]),kas=KIR,sakal=(1.,[.62,.60,.56]),hacim=(.009,.034),yas=.8,sapka=('imam',0,'beyaz'),ten=[1.,.97,.93]),
 'elif':dict(kafa='Female_Adult_08',govde='naciye',cin='K',renk=tint([1.05,.42,.36],.35,.95),kas=[.09,.06,.045],kasg=.8,ten=[.97,.88,.80],ortu=cicek([.80,.76,.66],[[.62,.14,.12],[.25,.35,.20],[.72,.45,.2]],10,.85)),
 'emine':dict(kafa='Female_Adult_07',govde='Business_Female_03',cin='K',renk=tint([.80,.56,.42],.3,.85),kas=[.08,.055,.04],ten=[.88,.76,.65],yas=.35,ortu=cicek([.56,.41,.15],[[.45,.16,.08],[.86,.74,.42]],12,.7)),
 'fadime':dict(kafa='Female_Adult_14',govde='Business_Female_03',cin='K',renk=cicek([.115,.145,.20],[[.36,.38,.42],[.30,.16,.16]],30,.55),kas=[.08,.055,.045],ten=[.93,.83,.75],yas=.45,ortu=cicek([.20,.27,.40],[[.74,.72,.66],[.60,.20,.18]],11,.8)),
 'gulsum':dict(kafa='Female_Adult_09',govde='naciye',cin='K',renk=tint([.30,.30,.32],.8,.9),kas=[.07,.05,.04],kasg=1.1,ten=[.92,.82,.74],yas=.35,ortu=tint([.10,.10,.105],1,1.)),
 'zeliha':dict(kafa='Business_Female_03',govde='Business_Female_03',cin='K',renk=tint([.26,.15,.16],.5,.8),kas=[.10,.08,.07],ten=[.92,.82,.73],yas=.85,ortu=cicek([.075,.07,.07],[[.62,.46,.16]],14,.8)),
 'hatice':dict(kafa='Female_Adult_02',govde='naciye',cin='K',renk=cicek([.155,.095,.16],[[.42,.30,.36],[.28,.30,.18]],34,.6),kas=[.33,.30,.28],kasg=.8,ten=[.86,.78,.70],yas=1.,sac=[.36,.34,.32],esik=.45,dovme=1,ortu=cicek([.20,.12,.22],[[.58,.42,.55],[.45,.30,.20]],12,.6)),
 'sultan':dict(kafa='Business_Female_02',govde='Business_Female_03',cin='K',renk=tint([.50,.48,.51],.85,.85),sac=[.50,.48,.46],esik=.8,kas=[.52,.50,.47],kasg=.7,ten=[.86,.80,.75],yas=1.15,ortu=cicek([.72,.70,.66],[[.42,.38,.44],[.55,.50,.50]],11,.6)),
 'kazim':dict(kafa=None,kaynak='aga3',govde='aga3',cin='E',renk=tint([1.35,1.32,1.28],.3,1.1),kas=[.30,.28,.26],kasg=1.3,sakal=(.35,KIR),yas=.55,un=.3,sapka=('aga1',(0,1),'gri'),biyik=('aga3','kirkil'),ten=[.96,.90,.84]),
}
