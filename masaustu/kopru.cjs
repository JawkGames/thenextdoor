// Oyun sayfasına açılan dar köprü: yalnızca oyundan çıkış.
const {contextBridge,ipcRenderer}=require('electron');

contextBridge.exposeInMainWorld('masaustu',{
  cik:()=>ipcRenderer.invoke('uygulama:cik'),
});
