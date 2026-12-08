// Geliştirmede masaüstü sürümünü açar: Vite sunucusunu başlatır, Electron penceresini ona bağlar.
//   npm run masaustu
import {createServer} from 'vite';
import {spawn} from 'node:child_process';
import electron from 'electron';

const sunucu=await createServer({server:{port:5174,strictPort:false}});
await sunucu.listen();
const adres=sunucu.resolvedUrls.local[0];
console.log('[masaustu] oyun:',adres);

const e=spawn(electron,['.'],{stdio:'inherit',env:{...process.env,VITE_ADRES:adres}});
e.on('exit',async kod=>{ await sunucu.close(); process.exit(kod??0); });
