// Yan masanın yerel düzeni ile oda arasındaki çeviri (üç boyut kütüphanesi istemez: arayüz de kullanır).
// Yerel: x ekranın sağı, z oyuncuya doğru, y=0 masa üstü.
import {MY} from '../olcu.js';
export const YAN={x:-1.535,z:1.18};
export const yanda=(x,y,z)=>[YAN.x+z,MY+y,YAN.z-x];
