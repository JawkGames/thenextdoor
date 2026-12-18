import {efekt} from '../ses/index.js';

// Uç noktalardaki iki ayrı vuruş. Menü ile köy aynı zaman kaynağını kullanır.
let sonVurus=-1;
export function saatSesi(ms,siddet){
  const saniye=Math.floor(ms/1000);
  if(sonVurus===saniye)return;
  sonVurus=saniye;
  if(!document.hidden&&siddet>0)efekt('tik',{tok:saniye%2===1,siddet});
}

export function ofisiCanlandir(kadraj){
  const cam=document.createElement('canvas');
  cam.width=1440;cam.height=810;cam.className='ofis-hava';
  cam.setAttribute('aria-hidden','true');
  kadraj.append(cam);
  const c=cam.getContext('2d');
  c.scale(1.5,1.5);
  // Pencere kayıtlarını dışarıda bırak. Her göz ayrı bir dörtgen.
  const maske=new Path2D();
  for(const [x,y,w,h,egim,kayma] of [[228,60,160,161,11,10],[600,79,95,125,7,-7]]){
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const nokta=(a,b)=>[x+w*a+kayma*b,y+h*b+egim*a*(1-1.43*b)];
      const l=i/4+.019,r=(i+1)/4-.019,t=j/4+.018,b=(j+1)/4-.018;
      maske.moveTo(...nokta(l,t));maske.lineTo(...nokta(r,t));
      maske.lineTo(...nokta(r,b));maske.lineTo(...nokta(l,b));maske.closePath();
    }
  }
  const damlalar=Array.from({length:182},(_,i)=>{
    const yakin=i%4===0;
    return {x:i%3?227+Math.random()*174:588+Math.random()*110,
      y:Math.random()*212,h:yakin?2+Math.random()*8:6+Math.random()*14,
      hiz:yakin?9+Math.random()*32:278+Math.random()*180,yakin};
  });
  const pirinc=c.createLinearGradient(-3,0,3,0);
  pirinc.addColorStop(0,'#533219');pirinc.addColorStop(.47,'#f1ca82');pirinc.addColorStop(1,'#754522');
  let once=-100;
  function ciz(ms){
    if(!cam.isConnected)return;
    requestAnimationFrame(ciz);
    if(ms-once<32)return;
    once=ms;
    const t=ms*.001;
    c.clearRect(130,38,600,203);
    c.save();c.clip(maske);
    for(const d of damlalar){
      const y=38+(d.y+t*d.hiz)%212;
      const x=d.x+(d.yakin?Math.sin(y*.13+d.x)*.45:y*.034);
      c.strokeStyle=d.yakin?'#adcde944':'#a7ccec43';
      c.lineWidth=d.yakin?.95:.6;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+(d.yakin?.12:.85),y+d.h);c.stroke();
      if(d.yakin){c.fillStyle='#cedfeb80';c.fillRect(x,y+d.h,1.1,1.3);}
    }
    c.restore();
    // Aynı kameradan yansıtılan sarkaç pivotu ve pirinç ağırlık.
    const salinim=Math.cos(t*Math.PI);
    c.save();c.translate(165.45,110.95);c.rotate(-.209-.079*salinim);
    c.fillStyle='#a57d45';c.fillRect(-.72,0,1.44,57);
    c.fillStyle=pirinc;c.beginPath();c.ellipse(0,58-1.5*salinim**2,3.2,8,0,0,Math.PI*2);c.fill();
    c.restore();
    saatSesi(ms,.8);
  }
  requestAnimationFrame(ciz);
}
