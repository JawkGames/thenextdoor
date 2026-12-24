"""Bir kişinin başını (yüz, saç, yüz kemikleri) başkasının giysisine oturtur: python3 basdegis.py <yeni ad> <baş> <gövde>"""
import sys
from yap import *
ad,b,g=sys.argv[1:4];kb,kg=hamKafa(b),hamKafa(g);D={};pr={}
for k,ks,l in ((kg,g,('govde','aks','ortu')),(kb,b,('bas','kil'))):
    for m in l:
        if m not in k.p:continue
        pr[m]=(*k.p[m],k.kemad);D[m]={t:f for t in('renk','normal','orm') if os.path.exists(f:=f'/tmp/gt/hamg/{ks}_{m}_{t}.webp')}
isk=yukle(g);N=isk['nodes'];B={n['ad']:n for n in yukle(b)['nodes']};hi=next(i for i,n in enumerate(N) if n['ad']=='Bip01 Head')
def yuzde(i):
    while i>=0:
        if i==hi:return True
        i=N[i]['ust']
    return False
print('baş',np.round(N[hi]['w'][:3,3],3),np.round(B['Bip01 Head']['w'][:3,3],3),'dönüş farkı',np.abs(N[hi]['w'][:3,:3]-B['Bip01 Head']['w'][:3,:3]).max().round(3))
for i,n in enumerate(N):
    if i!=hi and yuzde(i) and n['ad'] in B:n.update({k:B[n['ad']][k] for k in('t','q','s')})
yaz(ad,isk,pr,D);print(ad,{m:len(v[5]) for m,v in pr.items()})
