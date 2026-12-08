import {defineConfig} from 'vite';
import {readFileSync} from 'node:fs';

// Sürüm: package.json'daki 'version' (ör. 0.10.0 → oyunda V0.10)
const surum=JSON.parse(readFileSync(new URL('./package.json',import.meta.url),'utf8')).version.split('.').slice(0,2).join('.');

export default defineConfig({
  define:{__SURUM__:JSON.stringify('V'+surum)},
  base:'./', // Capacitor ve dosyadan açılış için göreli yollar
  test:{include:['testler/**/*.test.js'],environment:'node'}
});
