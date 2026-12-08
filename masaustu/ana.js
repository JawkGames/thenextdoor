// Masaüstü (Electron) ana süreci: yalnızca oyun penceresi.
//   npm run masaustu         → geliştirme (Vite sunucusu + pencere)
//   npm run masaustu:derle   → dist/ üretir; pencere dist/index.html'i açar
// Oyun kodu (src/) Electron bilmez: yalnızca window.masaustu köprüsünü görür (kopru.cjs).

import {app,BrowserWindow,ipcMain} from 'electron';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const KOK=path.dirname(fileURLToPath(import.meta.url));
const PROJE=path.join(KOK,'..');
const GELISTIRME_ADRESI=process.env.VITE_ADRES||null;

ipcMain.handle('uygulama:cik',()=>app.quit());

function pencereAc(){
  const pencere=new BrowserWindow({
    width:1280,height:800,minWidth:800,minHeight:560,
    backgroundColor:'#0b0907',
    title:"The Next Door: Who's the Killer?",
    autoHideMenuBar:true,
    fullscreen:true, frame:false, // çerçevesiz tam ekran; F11 pencereye alır, Alt+F4 kapatır
    webPreferences:{preload:path.join(KOK,'kopru.cjs'),contextIsolation:true,sandbox:true,nodeIntegration:false},
  });
  // Oyun yalnızca kendi sayfasını açar; dış bağlantılar pencere içinde açılmaz.
  pencere.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  pencere.removeMenu();
  pencere.webContents.on('before-input-event',(e,g)=>{ if(g.type==='keyDown'&&g.key==='F11'){ pencere.setFullScreen(!pencere.isFullScreen()); e.preventDefault(); } });
  // Sayfanın uyarı ve hataları terminale de yazılır (sorun ararken).
  pencere.webContents.on('console-message',e=>{
    if((e.level==='warning'||e.level==='error')&&!/Electron Security Warning/.test(e.message)) console.log('[sayfa]',e.message);
  });
  pencere.webContents.on('will-navigate',(e,url)=>{ if(!url.startsWith(GELISTIRME_ADRESI||'file:')) e.preventDefault(); });
  if(GELISTIRME_ADRESI) pencere.loadURL(GELISTIRME_ADRESI);
  else pencere.loadFile(path.join(PROJE,'dist','index.html'));
  return pencere;
}

app.whenReady().then(pencereAc);
app.on('window-all-closed',()=>app.quit());
