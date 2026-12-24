import sys,os,subprocess,json;sys.path.insert(0,'/tmp/gt')
from k import *
from PIL import Image
import cv2
AV='/tmp/rb/av/';rng=np.random.default_rng(7)
def oku(f,b=None):
    im=Image.open(f);im=im.convert('RGBA' if im.mode=='RGBA' else 'RGB')
    if b and im.size[0]!=b:im=im.resize((b,b),Image.LANCZOS)
    return np.asarray(im).astype(np.float32)/255
def kaynak(P,N,UV,si,sw,ek=None):
    """aynı köşeleri birleştir"""
    a=np.c_[np.round(P,6),np.round(N,2),np.round(UV,5)];_,i,v=np.unique(a,axis=0,return_index=True,return_inverse=True)
    return P[i],N[i],UV[i],si[i],sw[i],v.ravel().reshape(-1,3)
class Kafa:
    def __init__(s,av):
        d=yukle(av,'ham');a=d['ag'][0];s.d=d;s.kod=a['mal'][0].split('_')[0]
        p=np.array(a['p']).reshape(-1,3);n=np.array(a['n']).reshape(-1,3);uv=np.array(a['uv']).reshape(-1,2);si=np.array(a['si'],int).reshape(-1,4);sw=np.array(a['sw']).reshape(-1,4);sw/=sw.sum(1,keepdims=True)
        W=np.c_[p[:,0],p[:,2],-p[:,1]]/100;Q=np.c_[n[:,0],n[:,2],-n[:,1]];uv=np.c_[uv[:,0],1-uv[:,1]]
        s.kemad=[d['nodes'][k]['ad'] for k in a['kem']];s.p={}
        for mi,m in enumerate(a['mal']):
            t=m.split('_',1)[1];ii=np.concatenate([np.arange(g['start'],g['start']+g['count']) for g in a['grup'] if g['materialIndex']==mi]);s.p[t]=kaynak(W[ii],Q[ii],uv[ii],si[ii],sw[ii])
    def yer(s,ad):return kemik(s.d,'Bip01 '+ad)[:3,3]/100*np.array([1,1,1])
def yerharitasi(P,N,UV,T,b=1024):
    """her dokucuk için dünyadaki yer"""
    M=np.zeros((b,b,3),np.float32);R=np.zeros((b,b),bool)
    for t in T:
        u=UV[t]%1.0000001*b-.5;x0,y0=np.floor(u.min(0)).astype(int)-1;x1,y1=np.ceil(u.max(0)).astype(int)+2
        x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,b),min(y1,b)
        if x1<=x0 or y1<=y0 or x1-x0>b*.6:continue
        X,Y=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1));a,c,e=u
        D=(c[1]-e[1])*(a[0]-e[0])+(e[0]-c[0])*(a[1]-e[1])
        if abs(D)<1e-9:continue
        w0=((c[1]-e[1])*(X-e[0])+(e[0]-c[0])*(Y-e[1]))/D;w1=((e[1]-a[1])*(X-e[0])+(a[0]-e[0])*(Y-e[1]))/D;w2=1-w0-w1
        k=(w0>-.08)&(w1>-.08)&(w2>-.08);M[y0:y1,x0:x1][k]=(w0[...,None]*P[t[0]]+w1[...,None]*P[t[1]]+w2[...,None]*P[t[2]])[k];R[y0:y1,x0:x1]|=k
    return M,R
