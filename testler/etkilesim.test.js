import {describe,it,expect,vi} from 'vitest';
import * as T from 'three';
import {etkilesimKur} from '../src/koy3d/etkilesim.js';
const hedef=(id,z)=>({id,pos:new T.Vector3(0,0,z),maxDist:3,getLabel:()=>id,onUse:vi.fn()});
function kur(){const camera=new T.PerspectiveCamera();camera.updateMatrixWorld();const a=hedef('ön',-1),b=hedef('arka',1),world={interactables:[a,b]},hintEl={},reticleEl={classList:{add(){},remove(){}}};return {a,b,camera,interact:etkilesimKur({camera,world,ses:()=>{},ui:{},hintEl,reticleEl})};}
describe('3D tıklama',()=>{it('arkadaki yakın nesneyi seçmez',()=>{const {interact,a,b}=kur();interact.guncelle();expect(interact.getCurrentId()).toBe('ön');interact.tetikle();expect(a.onUse).toHaveBeenCalledOnce();expect(b.onUse).not.toHaveBeenCalled();});it('tıklama anında yeni bakış doğrultusunu kullanır',()=>{const {interact,camera,a,b}=kur();interact.guncelle();camera.rotation.y=Math.PI;camera.updateMatrixWorld();interact.tetikle();expect(b.onUse).toHaveBeenCalledOnce();expect(a.onUse).not.toHaveBeenCalled();});});
