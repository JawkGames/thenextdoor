// Masa bölümünün ölçüleri. Masa düzeni eski masa resminin pikseliyle konuşur (src/arayuz/masa-duzeni.js); buradan metreye çevrilir.
import {MASA} from '../arayuz/masa-duzeni.js';
export const OX=-100;                    // oda köyün haritasının dışında durur: zemini düzdür
export const MY=.80,MGEN=2.2,MDER=MGEN*MASA.h/MASA.w,MZ=MDER/2; // masa üstü, genişlik, derinlik, orta
export const PX=MGEN/MASA.w;             // bir masa pikseli kaç metre
export const masadan=(x,y)=>[(x-MASA.w/2)*PX,(y-MASA.h/2)*PX+MZ];
export const masaya=(x,z)=>({x:x/PX+MASA.w/2,y:(z-MZ)/PX+MASA.h/2});
export const KAPI={x:1.12,z:-3.05},SANDALYE={x:0,z:-.66};
