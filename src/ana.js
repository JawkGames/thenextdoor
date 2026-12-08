// Başlangıç: tek ortak canvas'ı kurar ve oyunu açar (src/arayuz/kabuk.js).
import './arayuz/oyun.css';

// Yeni sürüm yayınlanınca eskisinin parçaları silinir; eski sayfa açık kalmışsa bir ekrana geçerken
// silinmiş parçayı ister ve ekran açılmaz. O zaman sayfa bir kez yenilenir (kayıt yerinde durur).
window.addEventListener('vite:preloadError',e=>{
  const son=+sessionStorage.getItem('surumYenile')||0;
  if(Date.now()-son<30000) return; // döngüye girmesin
  e.preventDefault(); sessionStorage.setItem('surumYenile',String(Date.now())); location.reload();
});
import {tuvalKur} from './cizim/teknik/tuval.js';
import {kabukKur} from './arayuz/kabuk.js';

tuvalKur(document.getElementById('sahne'));
const k=kabukKur();
if(import.meta.env?.DEV) window.oyun=k; // geliştirici konsolundan durumu görmek için
