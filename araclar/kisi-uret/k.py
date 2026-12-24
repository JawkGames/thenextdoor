import json,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
G='/tmp/gt/'
def yukle(ad,tur='hamg'):
    d=json.load(open(f'{G}{tur}/{ad}.json'));N=d['nodes']
    for n in N:n['ad']=n['ad'].replace('_',' ') if n['ad'].startswith('Bip') else n['ad'];n['w']=np.array(n['w'],float).reshape(4,4).T
    return d
def dunya(d,a):
    """dinlenme pozunda dünya köşeleri, kemik adlarıyla ağırlıklar"""
    N=d['nodes'];J=np.array([N[k]['w']@np.array(m,float).reshape(4,4).T for k,m in zip(a['kem'],a['ibm'])])
    p=np.array(a['p'],float).reshape(-1,3);n=np.array(a['n'],float).reshape(-1,3);si=np.array(a['si'],int).reshape(-1,4);sw=np.array(a['sw'],float).reshape(-1,4);sw/=sw.sum(1,keepdims=True)
    M=(J[si]*sw[...,None,None]).sum(1);P=np.einsum('nij,nj->ni',M[:,:3,:3],p)+M[:,:3,3];Q=np.einsum('nij,nj->ni',M[:,:3,:3],n);Q/=np.linalg.norm(Q,axis=1,keepdims=True)+1e-9
    return P,Q,si,sw
def kemik(d,ad):
    for n in d['nodes']:
        if n['ad']==ad:return n['w']
def parca(P,ix):
    # aynı yerdeki köşeleri kaynak
    _,u=np.unique(np.round(P,5),axis=0,return_inverse=True);u=u.ravel();t=np.array(ix).reshape(-1,3)
    m=u.max()+1;e=u[t];g=coo_matrix((np.ones(len(t)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,2]])),shape=(m,m));n,l=connected_components(g,False)
    return n,l[u]
