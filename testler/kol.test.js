import {describe,it,expect,beforeAll} from 'vitest';
import fs from 'node:fs';
import * as T from 'three';
import {hareketYukle} from '../src/koy3d/gecmis/hareket.js';
import {Halka,sahneKur} from '../src/koy3d/gecmis/sahne.js';
import {bedenKur} from '../src/koy3d/gecmis/beden.js';
import {HIKAYELER} from '../src/koy3d/gecmis/hikayeler/liste.js';
import {sevincYaz} from '../src/koy3d/giris/sevinc.js';
import {ofkeYaz} from '../src/koy3d/giris/ofke.js';

// Kollar gerçek iskeletle, bütün filmlerde sınanır: dirsek ters bükülmez, bilek ve omuz burulmaz, el hedefine varır, kol sıçramaz.
let h;const filmler=[],D=180/Math.PI;
/** Kişi dosyasının yalnız kemikleri: doku ve ağ yok */
function iskelet(ad){
  const b=fs.readFileSync(new URL(`../src/koy3d/gecmis/kisi/${ad}.glb`,import.meta.url)),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),d=j.nodes.map(a=>{
    const o=new T.Object3D();o.name=(a.name??'').replace(/ /g,'_');if(a.translation)o.position.set(...a.translation);if(a.rotation)o.quaternion.set(...a.rotation);if(a.scale)o.scale.set(...a.scale);if(a.matrix)o.applyMatrix4(new T.Matrix4().fromArray(a.matrix));return o;});
  j.nodes.forEach((a,i)=>a.children?.forEach(c=>d[i].add(d[c])));const g=new T.Group();for(const i of j.scenes[j.scene??0].nodes)g.add(d[i]);return {scene:g};
}
function sahneYap(){
  const kaynak=new Map(),al=ad=>{if(!kaynak.has(ad))kaynak.set(ad,iskelet(ad));return kaynak.get(ad);};
  const kadro={h,kur:(kim,o)=>Object.assign(bedenKur(al(kim),h,o),{u:{uVar:{value:1},uTon:{value:1},uNur:{value:0},uKenar:{value:new T.Color()}}})};
  return sahneKur({grup:new T.Group(),kadro,atolye:{yap:{},ozel:{},model:()=>new T.Object3D()},golge:{ekle:()=>({})}});
}
beforeAll(async()=>{
  h=await hareketYukle(URL.createObjectURL(new Blob([fs.readFileSync(new URL('../src/koy3d/gecmis/hareket.bin',import.meta.url))])));
  for(const a of HIKAYELER.filter(x=>!x.gizli)){
    const m=(await a.yukle()).default,s=sahneYap();let once;for(const x of [...m.halkalar,...m.sonlar]){const k=new Halka(s,x.id);x.kur(k,once);filmler.push([a.id+'/'+x.id,s,k]);once=k;}
  }
  const adlar={katil:'K',secilen:'M'};
  for(const [ad,yaz,d] of [['sevinc',sevincYaz,{kazandi:true,katil:'naciye'}],['ofke',ofkeYaz,{kazandi:false,neden:'hukum',katil:'bekir',secilen:'arif'}]]){const s=sahneYap(),k=new Halka(s,ad);yaz(k,{...d,adlar,olenler:[]});filmler.push([ad,s,k]);}
},60000);

describe('kollar',()=>{
  it('bütün filmlerde eklem sınırları içindedir ve sıçramaz',()=>{
    const q=new T.Quaternion(),p=new T.Vector3(),kotu=[],ist={dirsek:[999,-999],bilekBurulma:0,bilekKirilma:0,omuz:0,hiz:0};
    const bur=a=>{const t=2*Math.atan2(a.x,a.w);return Math.atan2(Math.sin(t),Math.cos(t))*D;};
    const not=(ad,t,r,y,ne,v)=>{const k=ad+' '+r.ad+' '+y+' '+ne;const o=kotu.find(a=>a.k===k);if(!o)kotu.push({k,t0:t,t1:t,v});else{o.t1=t;if(Math.abs(v)>Math.abs(o.v))o.v=v;}};
    for(const [ad,s,f] of filmler){
      const once=new Map();
      for(let t=0;t<f.sure;t+=1/12){
        s.oyna(f,t);
        for(const r of f.roller){
          const b=s.beden(r);if(!b.kok.visible){once.delete(r);continue;}
          for(const y of ['L','R']){
            const k=b.kol[y],o=k.dirsek.quaternion,yan=y==='L'?-1:1;
            const buk=-2*Math.atan2(Math.hypot(o.z,o.y)*Math.sign(o.z*o.w||1),Math.hypot(o.w,o.x))*D; // Z*X ayrımı
            const bil=k.el.quaternion,bb=Math.atan2(Math.sin((bur(bil)-75*yan)/D),Math.cos((bur(bil)-75*yan)/D))*D;
            const kir=2*Math.acos(Math.min(1,Math.hypot(bil.x,bil.w)))*D,om=Math.hypot(q.copy(k.omuzDik).invert().multiply(k.omuz.quaternion).x,q.w)>.45?bur(q):0;
            ist.dirsek=[Math.min(ist.dirsek[0],buk),Math.max(ist.dirsek[1],buk)];ist.bilekBurulma=Math.max(ist.bilekBurulma,Math.abs(bb));ist.bilekKirilma=Math.max(ist.bilekKirilma,kir);ist.omuz=Math.max(ist.omuz,Math.abs(om));
            if(buk<2||buk>146)not(ad,t,r,y,'dirsek',buk);if(Math.abs(bb)>80)not(ad,t,r,y,'bilek burulması',bb);if(kir>62)not(ad,t,r,y,'bilek kırılması',kir);if(Math.abs(om)>95)not(ad,t,r,y,'omuz burulması',om);
            b.kok.worldToLocal(p.setFromMatrixPosition(k.dirsek.matrixWorld));const a=once.get(r+y+r.ad)??once.set(r+y+r.ad,p.clone()).get(r+y+r.ad),u=a.distanceTo(p)*12;
            ist.hiz=Math.max(ist.hiz,u);if(u>6.5)not(ad,t,r,y,'dirsek sıçraması',u);a.copy(p);
          }
        }
      }
    }
    if(process.env.KOL)for(const [ad,,f] of filmler)for(const r of f.roller)for(const k of r.eller)if(kotu.some(a=>a.k.startsWith(ad+' '+r.ad+' '+k.y)&&k.t1+k.cik>=a.t0&&k.t0<=a.t1))console.log(ad,r.ad,k.y,'el',k.t0.toFixed(1),k.t1.toFixed(1),'gir',k.gir,'cik',k.cik,'kutup',k.kutup,k.yon,String(k.hedef).slice(0,90));
    const l=kotu.map(a=>`${a.k} ${a.v.toFixed(1)} (${a.t0.toFixed(1)}-${a.t1.toFixed(1)})`);if(process.env.KOL)console.log(JSON.stringify(ist),'\n'+l.join('\n'));
    expect(l).toEqual([]);
  },240000);
  it('uzanan el hedefine varır',()=>{
    const uzak=[],s=sahneYap(),f=new Halka(s,'x'),r=f.rol('ben',{ad:'a',x:0,z:0,yon:.7,klip:'dur'}),p=new T.Vector3();r.dur(200,'dur');f.bitir(10);
    for(const y of ['L','R'])for(const ileri of [.15,.3,.45])for(const yan of [0,.15,.35])for(const yuk of [1.0,1.1,1.4,1.7]){
      s.oyna(f,1);const b=s.beden(r),i=y==='L'?1:-1,n=Math.sin(.7),c=Math.cos(.7),hedef=new T.Vector3(n*ileri+c*yan*i,yuk,c*ileri-n*yan*i);
      b.egil(y,hedef,1);b.uzan(y,hedef,1);const u=p.setFromMatrixPosition(b.kol[y].el.matrixWorld).distanceTo(hedef);if(u>.07)uzak.push([y,ileri,yan,yuk,u.toFixed(3)].join());
    }
    expect(uzak).toEqual([]);
  });
  it('bakan kişinin yüzü gerçekten hedefe döner',()=>{
    const s=sahneYap(),f=new Halka(s,'x'),r=f.rol('ben',{ad:'a',x:0,z:0,yon:0,klip:'dur'}),q=new T.Quaternion(),p=new T.Vector3();r.dur(200,'dur');f.bitir(10);
    for(const [x,y,z] of [[0,1.6,3],[2,1.6,2],[-2,1.5,1.4],[.6,.4,1.2],[1,2.4,2]]){
      s.oyna(f,1);const b=s.beden(r),h=new T.Vector3(x,y,z);b.bak(h,1);b.bas.getWorldQuaternion(q);
      expect(b.onu.clone().applyQuaternion(q).angleTo(h.sub(b.basYeri(p)).normalize())*D,[x,y,z].join()).toBeLessThan(12);
      expect(b.tepe.clone().applyQuaternion(q).y,'baş omza yattı').toBeGreaterThan(.45);
    }
  });
});
