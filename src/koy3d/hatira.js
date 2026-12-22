import {vakaSec,delil} from './izler.js';
import {sabitParcalar} from './geometri.js';
import * as T from 'three';
import {hatiraBedeni} from './golge.js';
import {alev,gazYaginiYak} from './ates.js';
import {YER} from './yerlesim.js';

const V=T.Vector3,[bx,bz]=YER.bakkal,[ax,az]=YER.yanik,[mx]=YER.mezarlik;
const past=[
  {name:'Pirinç düdük',where:'Müfettişlik · masanın yanı',pos:[.15,.088,18.4],origin:[.41,.07,16.78],yaw:0,
    title:'İki kısa, bir uzun',date:'1923  /  Kış',
    lines:['Bu eşiği hatırlıyorum. O zamanlar burası bir karakoldu.','Tipiden kaçan o küçük çocuk… Bendim.','Salih avucuma bir düdük bıraktı. “İki kısa, bir uzun. Duyarsam gelirim.”','O gece beni bulan tek kişi oydu.']},
  {name:'Yanmış kibrit',where:'Yanık ev · kapının önü',pos:[-3.14+ax,.016,-5.87+az],origin:[-3.73+ax,.04,-6.2+az],yaw:Math.PI/2,
    title:'Yırtık kol',date:'22 Ocak 1936  /  02.15',
    lines:['Önce gazyağı kokusunu aldım. Sonra kibritin sesini duydum.','Alev kapının altından yürüdü. Adamın yüzü gölgedeydi.','Yırtık kolunda tek düğme sallanıyordu.','Salih içeriden çıktı. Adam bakkala doğru kaçtı.']},
  {name:'Üniforma düğmesi',where:'Bakkal · sundurma',pos:[2.72+bx,.027,7.76+bz],origin:[3.12+bx,.05,7.62+bz],yaw:-Math.PI/2,
    title:'Kepengin ardı',date:'22 Ocak 1936  /  02.19',
    lines:['Salih kapıyı yumrukladı. Arif lambayı kıstı.','Karanlıkta iki kısa, bir uzun vuruş duydum.','Adamın kolundan düşen düğmede karakolun damgası vardı.','Adamın paltosunu tanıdım. Babamındı.']},
  {name:'Kırık anahtar',where:'Meydan · kuyunun önü',pos:[1.28,.038,.31],origin:[1.1,.04,.28],yaw:0,
    title:'Yedinci kapı',date:'22 Ocak 1936  /  02.23',
    lines:['Babam, Salih’in kapısını kilitlediği anahtarı kuyuya attı.','Anahtarın ucu önümdeydi. Cebimdeki düdüğü sıkıyordum.','Salih beni on üç yıl önce kurtarmıştı. Ben o gece sustum.','1943  /  Mektubu yeniden okudum. Yedinci kapı benimkiydi.']}
];
const finale={
  title:'Eşiğin öte yanı',date:'22 Ocak 1943  /  02.24',
  origin:[0,.065,15.72],yaw:0,
  lines:['İki kısa ses. Ardından uzun bir ıslık. Bu defa kapının dışından.',
    'Düdük hâlâ cebimdeydi. Öyleyse dışarıdaki kimdi?',
    'Kapıyı açtım. Eşikte, yirmi yıl önce Salih’in bulduğu çocuk duruyordu.',
    'Çocuk kaybolurken arkasında birini gördüm. Elinde yedi isim vardı.']
};
const span=16;
// Tek renkli bakır baskılar, defterdeki dört eşyanın çizimleri.
const etchings=[
  'M14 21h12l4-4h32l4 3v9l-4 3H30l-4-4H14z M30 17v15m3-15v15m23-15v15m4-15v15M40 17v6h9v-6M66 24a5 5 0 1 1 0 1',
  'M12 36L55 17l4 4-45 20ZM55 17q6-12 12-7t-8 11m-7-2 4 3m-10 0 4 3 M61 6q-4-3 2-5',
  'M22 24a18 18 0 1 0 36 0a18 18 0 1 0-36 0M25 24a15 15 0 1 0 30 0a15 15 0 1 0-30 0 M44 15a10 10 0 1 0 0 18a9 9 0 0 1 0-18M46 20l1 3h4l-3 2 1 4-3-2-3 2 1-4-3-2h4z',
  'M29 21a11 11 0 1 0 0 6h14l-3-3 4-3ZM24 24a6 6 0 1 0 0 .1M51 21l-3 3 3 3h4v6h4v-3h3v3h5V21zM33 19v10'
];
const sounds=[
  [[7.12,'duduk'],[7.49,'duduk'],[7.93,'duduk-uzun']],
  [[3.36,'kibrit'],[5.46,'tutusma'],[8.6,'adim'],[9.28,'adim'],[9.86,'adim'],[11.4,'adim'],[12.1,'adim']],
  [[2,'vur'],[2.55,'vur'],[3.1,'vur'],[5,'vur'],[5.43,'vur'],[6.37,'vur-uzun'],[9.44,'dugme-dustu']],
  [[3.56,'anahtar'],[10,'adim']],
  [[1.1,'adim'],[1.6,'adim'],[2.16,'adim'],[3.1,'dugme-dustu'],[5.72,'adim'],[6.2,'adim'],[6.72,'adim'],[12.35,'adim'],[12.83,'adim']],
  [[1,'duduk'],[1.37,'duduk'],[1.81,'duduk-uzun'],[7.5,'kapi-ac']]
];
function sameSide(i,p){
  return i===0?p.z>15&&Math.abs(p.x)<3:i===1?p.x>-4.4+ax:i===2?p.x<4.2+bx:true;
}
function relic(i,m){
  const g=new T.Group();
  function put(geo,mat,x,y,z){
    const o=new T.Mesh(geo,mat);o.position.set(x,y,z);g.add(o);return o;
  }
  const ring=(r,t,x)=>{put(new T.TorusGeometry(r,t,8,30),m.pirinc,x,0,0).rotation.x=Math.PI/2;};
  const bar=(x,w,d,mat=m.pirinc)=>put(new T.BoxGeometry(w,.016,d),mat,x,0,0);
  if(i===0){
    put(new T.CylinderGeometry(.025,.025,.115,18),m.pirinc,0,0,0).rotation.z=Math.PI/2;
    bar(.025,.032,.022,m.koyuDemir).position.y=.021;
    ring(.021,.004,-.072);
    const bore=put(new T.CircleGeometry(.016,18),m.komur,.0578,0,0);
    bore.rotation.y=Math.PI/2;
    for(const x of [-.044,.049])put(new T.TorusGeometry(.024,.0025,7,18),m.bronz,x,0,0).rotation.y=Math.PI/2;
  }else if(i===1){
    bar(-.02,.107,.013,m.ahsap);bar(.065,.062,.014,m.komur);
    put(new T.SphereGeometry(.014,12,8),m.yanikAhsap,.095,0,0);
  }else if(i===2){
    put(new T.CylinderGeometry(.048,.05,.017,32),m.pirinc,0,0,0);
    ring(.04,.004,0);g.children[1].position.y=.01;
    const moon=put(new T.TorusGeometry(.021,.0046,7,22,Math.PI*1.38),m.bronz,-.002,.011,0);
    moon.rotation.order='YXZ';moon.rotation.x=-Math.PI/2;moon.rotation.z=.97;
    const star=new T.Shape();
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5,r=j%2?.005:.012;
      if(j)star.lineTo(r*Math.sin(a),r*Math.cos(a));else star.moveTo(0,r);
    }
    put(new T.ShapeGeometry(star),m.koyuDemir,.014,.009,0).rotation.x=-Math.PI/2;
  }else{
    ring(.036,.008,-.06);bar(-.01,.048,.018);bar(.052,.062,.018);
    for(const x of [.052,.078])bar(x,.016,.042).position.z=.013;
  }
  sabitParcalar(g);
  return g;
}

export function hatiraKur({dosya,scene,camera,root,world,keys,ses,lib,lamp}){
  const clue=vakaSec(dosya),parts=[...past,clue],story=[...parts,finale];
  const found=new Set(),save='sarikuyu.hatira.v2.'+clue.key;
  try{
    const old=localStorage.getItem('sarikuyu.hatira.v1');
    if(old&&!localStorage.getItem(save)){
      localStorage.setItem(save,old);
      localStorage.removeItem('sarikuyu.hatira.v1');
    }
  }catch{/* oturumluk */}
  try{for(const i of JSON.parse(localStorage.getItem(save)||'[]'))if(Number.isInteger(i)&&parts[i])found.add(i);}catch{/* oturumluk */}
  const layer=document.createElement('div');
  layer.className='hatira';
  layer.innerHTML=`<div class="izNot"></div><div class="izFilm" hidden>
    <div class="izKul"></div><header></header><footer><div class="izSoz"></div>
    <div class="izHat"><i></i><span class="izSure"></span></div><small></small></footer></div>`;
  root.append(layer);
  const q=s=>layer.querySelector(s),note=q('.izNot'),film=q('.izFilm');
  const stage=new T.Group();scene.add(stage);stage.visible=false;
  const adult=hatiraBedeni(stage,lib),other=hatiraBedeni(stage,lib),boy=hatiraBedeni(stage,lib,true);
  const fitilZamani={value:0};
  const spark=new T.Group();
  stage.add(spark);
  const flame=alev(spark,lib.registerMat,lib.mats.akis,fitilZamani,0,0,0,.078,.106,.078);
  const uc=new V(.095,0,0);
  const key=relic(3,lib.mats);stage.add(key);
  const chip=new T.Mesh(new T.BoxGeometry(.038,.016,.021),lib.mats.bronz);stage.add(chip);
  const particles=new T.BufferGeometry(),pos=new Float32Array(240*3);
  particles.setAttribute('position',new T.BufferAttribute(pos,3));
  const ash=new T.Points(particles,lib.registerMat(new T.PointsMaterial({size:.018,color:0xffbd69,transparent:true,opacity:.74,depthWrite:false,blending:T.AdditiveBlending})));
  ash.frustumCulled=false;stage.add(ash);
  const whistle=relic(0,lib.mats);adult.hand.add(whistle);
  const match=relic(1,lib.mats);adult.hand.add(match);
  const glow=document.createElement('canvas');glow.width=glow.height=96;
  const pen=glow.getContext('2d'),rad=pen.createRadialGradient(48,48,0,48,48,48);
  for(const [at,a] of [[0,1],[.09,.69],[.28,.23],[1,0]])rad.addColorStop(at,'rgba(255,209,135,'+a+')');
  pen.fillStyle=rad;pen.fillRect(0,0,96,96);
  const map=lib.registerTex(new T.CanvasTexture(glow),true);
  function aura(parent,size){
    const sprite=new T.Sprite(lib.registerMat(new T.SpriteMaterial({map,blending:T.AdditiveBlending,transparent:true,depthWrite:false})));
    sprite.scale.setScalar(size);parent.add(sprite);return sprite;
  }
  const halo=aura(spark,.22);
  halo.position.y=.039;
  halo.renderOrder=2;
  const fire=aura(stage,1),burn=gazYaginiYak(stage,lib);
  const list=new T.Mesh(new T.BoxGeometry(.146,.2,.004),lib.mats.zabit);
  other.hand.add(list);
  const dropped=delil(clue.id,lib.mats);stage.add(dropped);
  const lostButton=relic(2,lib.mats);stage.add(lostButton);
  function reachable(i,p){
    if(i!==past.length)return sameSide(i,p);
    if(clue.route===2)return p.x>-4.8+mx;
    return p.z<15||Math.abs(p.x)>3;
  }
  const emberMat=lib.registerMat(new T.MeshBasicMaterial({color:0xffdc88}));
  const record=parts.map((part,i)=>{
    const item=part===clue?delil(clue.id,lib.mats):relic(i,lib.mats),p=new V(...part.pos);
    item.position.copy(p);item.rotation.y=.63+i;scene.add(item);
    const glint=new T.Mesh(new T.OctahedronGeometry(.024),emberMat);
    aura(glint,.28);glint.scale.y=1.5;glint.position.y=.17;item.add(glint);
    item.visible=!found.has(i);
    world.interactables.push({
      id:'hatira-'+i,pos:p,maxDist:2.9,minDot:.76,enabled:()=>!found.has(i)&&reachable(i,camera.position),
      getLabel:()=> 'E &ensp; '+part.name+' · Al',
      onUse:()=>{
        found.add(i);item.visible=false;ses('ipucu');
        try{localStorage.setItem(save,JSON.stringify([...found]));}catch{/* oturumluk */}
      }
    });
    return {p,glint,item};
  });
  const knocks=sounds[2].filter(([,effect])=>effect.startsWith('vur'));
  const target=new V(),saved=new V(),rotation=new T.Quaternion();
  const eye=new V(),center=new V(0,.93,0);
  const line=q('.izSoz'),progress=q('i'),controls=q('small'),title=q('header');
  const timer=q('.izSure');
  const format=t=>Math.floor(t/60)+'∶'+String(Math.floor(t%60)).padStart(2,'0');
  let lastSecond=-1,controlLabel='';
  let chapter=-1;
  let framed=false,playing=false,full=false,paused=false,base=0,clock=0,near=-1,prior=-1;
  const clamp=v=>Math.min(1,Math.max(0,v));
  const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
  function stop(){
    if(chapter===2)world.bakkalIsigi(null);
    chapter=-1;
    framed=playing=full=paused=false;stage.visible=false;film.hidden=true;
    root.classList.remove('anida');lamp.scene.visible=true;
  }
  function press(code){
    if(playing){
      if(code==='KeyR'||code==='Escape'||code==='KeyB'){stop();return true;}
      if(code==='Space'){paused=!paused;return true;}
      return ['KeyJ','Tab','KeyE','KeyF'].includes(code);
    }
    if(code==='KeyB'&&found.size===parts.length)full=true;
    else if(code!=='KeyR'||!found.has(near))return false;
    lastSecond=-1;framed=true;base=full?0:near;clock=0;prior=-1;playing=true;paused=false;
    film.hidden=false;stage.visible=true;note.hidden=true;
    film.classList.toggle('birlesik',full);
    root.classList.add('anida');lamp.scene.visible=false;
    return true;
  }
  function pose(i,t){
    const part=story[i];
    if(i===2)world.bakkalIsigi(t);
    else if(chapter===2)world.bakkalIsigi(null);
    chapter=i;
    burn(i,t);
    stage.position.set(...part.origin);stage.rotation.y=part.yaw;
    const fade=smooth(0,.9,t)*(1-smooth(15.45,16,t));
    const move=(a,b)=>smooth(a,b,t);
    const common={time:t,fade,color:0xf7c084};
    boy.root.visible=other.root.visible=false;
    spark.visible=key.visible=chip.visible=match.visible=fire.visible=false;
    list.visible=i===parts.length;
    dropped.visible=false;
    lostButton.visible=i===2&&t>8.6&&t<15;
    whistle.visible=i===0&&t>4&&t<11;
    if(i===0){
      const run=move(.3,4.9),speed=Math.sin(run*Math.PI);
      boy.pose({...common,color:0xffe2ae,x:-1.43+run*1.06,z:.45*(1-run),walk:speed,phase:run*9,nod:.27,reach:move(5,7)-move(10,12)});
      adult.pose({...common,hat:1,x:.57,face:-1,bend:move(3,5.6)*.84,reach:.74*(move(4,6)-move(10,12)),nod:-.18});
    }else if(i===1){
      const run=move(8,13),strike=move(3.2,3.55);
      adult.pose({...common,hat:2,color:0xe67d45,x:.4-2.65*run,face:-1,walk:Math.sin(run*Math.PI),phase:run*17,bend:.85*(move(2,5)-move(6,8)),reach:1.05*(strike-move(5,6.4)),fade:fade*(1-move(11,13))});
      match.visible=t>2&&t<6.4;
      fire.visible=t>5&&t<15;
      fire.position.set(-.1,.12,-.56);
      const flare=move(5,8)*(1-move(12,15));
      fire.material.opacity=.37;fire.scale.set(2.1*flare,(1.8+.2*Math.sin(t*24))*flare,1);
      spark.visible=t>3.36&&t<6.4;
      if(spark.visible){
        // Kıbrıt el ile döner, alev ise her zaman yukarı yükselir.
        stage.worldToLocal(match.localToWorld(spark.position.copy(uc)));
        fitilZamani.value=t;
        const yanma=move(3.36,3.52)*(1-move(5.94,6.4));
        const parlama=Math.exp(-((t-3.59)**2)/.021);
        spark.scale.setScalar(.36+.64*yanma+.42*parlama);
        flame.material.uniforms.power.value=yanma*(1+.75*parlama);
        halo.material.opacity=yanma*(.26+.37*parlama);
      }
      other.pose({...common,hat:1,x:.8-move(10,15)*1.77,z:.26,face:-1,phase:move(10,15)*11,walk:.7,bend:.42,fade:fade*move(9,11)});
    }else if(i===2){
      const knock=knocks.reduce((sum,[k])=>sum+Math.exp(-((t-k)**2)/.018),0);
      const slip=move(8.6,9.51);
      lostButton.position.set(.93-.39*slip,.81*(1-slip)+.014+.064*Math.abs(Math.sin(Math.PI*3*slip)),.06+.34*slip);
      lostButton.rotation.z=8*(1-slip);
      adult.pose({...common,hat:1,x:-.32,z:-.39,reach:.77+.52*knock,bend:.19+move(7,13)*.72,nod:-.24*move(7,12)});
      adult.root.rotation.y=Math.PI/2;
      const flee=move(7,13);
      other.pose({...common,hat:2,x:1.72-3.54*flee,z:.21,walk:Math.sin(flee*Math.PI)*.85,phase:23*flee,face:-1,color:0xd59564,nod:-.28,fade:fade*move(6.5,8)*(1-move(12,13.6))});
    }else if(i===3){
      const toss=move(2,3.6);
      adult.pose({...common,hat:2,x:-.77,reach:1.52*(move(1.4,2.6)-move(3,4.2)),face:1,fade:fade*(1-move(4,6))});
      key.visible=t>=2&&t<3.6;
      key.position.set(-.28+toss*.45,1.38+.55*Math.sin(Math.PI*toss)-.74*toss**4,-toss*1.74);
      key.rotation.x=toss*9;
      const fall=move(3.11,4.22);
      chip.visible=t>=3.11&&t<11;
      chip.position.set(.12+.06*fall,1.06*(1-fall)+.32*Math.sin(fall*Math.PI),-.68+.711*fall);
      chip.rotation.z=(1-fall)*8;
      other.pose({...common,x:.65,face:-1,bend:move(6,10)*.39,nod:-.34,fade:fade*move(3,5)});
      boy.pose({...common,x:.65-2.35*move(9,14),z:.22,face:-1,phase:move(9,14)*17,walk:.82,color:0xffdfad,fade:fade*move(8,10)*(1-move(13,15))});
    }else if(part===clue){
      const route=clue.route,run=move(.25,3.2),hide=move(5,8.65),leave=move(11.55,15.35);
      const walk=Math.sin(Math.PI*run)+Math.sin(Math.PI*hide)+Math.sin(Math.PI*leave);
      const x0=-1.62+1.52*run;
      const flank=Math.sin(Math.PI*hide);
      let x=x0*(1-hide),z=.32-.24*run;
      if(route<2){
        x+=.67*flank+(route===0?2.12:-2.12)*leave;
        z-=1.17*hide-.2*leave;
      }else if(route===2){
        z-=1.91*hide;x+=.99*move(7.2,9.7);
      }else{
        x+=1.55*Math.sin(Math.PI*hide)-.3*hide;
        z-=3.22*hide;
      }
      const duck=move(8,9.6)*(1-move(11.4,12.7));
      adult.pose({...common,x,z,hat:clue.hat,
        walk,phase:run*12+hide*19+leave*14,reach:.65*(move(2,3)-move(3,4)),
        bend:.39*(move(2,3)-move(3,4.5))+1.22*duck,nod:-.24*duck,
        fade:fade*(1-move(13.6,15.35))});
      adult.root.rotation.y=move(4.55,5.52)*Math.PI*.5+hide*(route===0?-.5:.5)*Math.PI;
      other.pose({...common,x:1.55-2.78*move(8.1,11.6),z:.68,face:-1,phase:move(8.1,11.6)*16,
        walk:.64,fade:.63*move(8,8.85)*(1-move(10.9,11.65)),color:0x92abb8});
      dropped.visible=t>=3&&t<15;
      const drop=move(3,3.68);
      dropped.position.set(.14*(1-drop),.92*(1-drop)+.025,.08+.21*drop);
      dropped.rotation.z=(1-drop)*4;
    }else{
      const approach=move(1,6),aside=move(7.45,10);
      adult.pose({...common,x:.27+aside*.57,z:1.24-approach*1.29,walk:.68*Math.sin(approach*Math.PI),phase:approach*10,reach:1.09*(move(6,7.5)-move(7.6,9)),nod:-.31*aside});
      adult.root.rotation.y=Math.PI*.5+.84*aside;
      boy.pose({...common,x:0,z:-1.18+.51*move(9,11),color:0xffe5b9,phase:move(9,11)*6,walk:.37*(move(8,9)-move(10,11)),fade:fade*(1-move(13,15)),nod:.19});
      boy.root.rotation.y=-Math.PI*.5;
      other.pose({...common,x:.07,z:-1.94+.61*move(12,15),hat:clue.hat,walk:.34*Math.sin(move(12,15)*Math.PI),
        phase:move(12,15)*6,reach:.72*move(13,15),color:0xe8af76,fade:fade*move(12.2,14.4)});
      other.root.rotation.y=-Math.PI*.5;
    }
    for(let j=0;j<240;j++){
      const u=(j*.619+t*.27)%1;
      pos[j*3]=Math.sin(j*16.4)*1.76+u*.26;
      pos[j*3+1]=u*(i===1?2.35:1.85);
      pos[j*3+2]=Math.cos(j*2.54)*.62;
    }
    ash.material.opacity=fade*(i===1?.92:.48);
    particles.attributes.position.needsUpdate=true;
  }
  function update(dt,t){
    const p=camera.position;
    near=-1;let best=4.65;
    record.forEach(({p:a,glint,item},i)=>{
      const d=Math.hypot(p.x-a.x,p.z-a.z);
      if(d<best&&reachable(i,p)){near=i;best=d;}
      glint.position.y=.16+Math.sin(3*t+i)*.04;glint.rotation.y=t*2;
      glint.visible=item.visible&&d<6;
    });
    if(playing&&!full){
      if(!reachable(base,p)||Math.hypot(p.x-record[base].p.x,p.z-record[base].p.z)>4.65)stop();
      else if(keys.has('KeyW')||keys.has('KeyA')||keys.has('KeyS')||keys.has('KeyD')||keys.has('ArrowLeft')||keys.has('ArrowRight'))release();
    }
    if(!playing){
      note.hidden=false;
      if(note.dataset.key===near+'/'+found.size)return;
      note.dataset.key=near+'/'+found.size;
      const next=parts.findIndex((_,i)=>!found.has(i));
      const msg=near>=0&&found.has(near)?'R · '+parts[near].title:near>=0?'Yere bak · E   '+parts[near].name:'';
      const text='✧  '+found.size+'/'+parts.length+'   '+msg+(next<0?'   B · Geceyi birleştir':near===next?'':'   ›   '+parts[next].where);
      if(note.textContent!==text)note.textContent=text;
      return;
    }
    const duration=full?span*story.length:span;
    const speed=keys.has('KeyT')?-2.5:keys.has('KeyY')?2.5:paused?0:1;
    const prev=clock;
    clock=Math.min(duration,Math.max(0,clock+dt*speed));
    const second=Math.floor(clock);
    if(second!==lastSecond){lastSecond=second;timer.textContent=format(second)+' / '+format(duration);}
    if(clock===duration){
      if(!full){stop();return;}
      if(prior!==-2){
        prior=-2;
        title.textContent='1943    •    KATİLİN İFADESİ    /    '+clue.ad;
        line.textContent='“1936’da yangını babam çıkardı. 1943’te kapıları çalan katil ise '+clue.ad+'.”';
        controls.textContent='T  Geri sar     ·     R  Köye dön';controlLabel='';
        progress.style.width='100%';
        film.style.setProperty('--perde',1);
      }
      return;
    }
    const i=base+Math.min(story.length-1,Math.floor(clock/span)),s=clock%span;
    pose(i,s);
    const cue=i*4+Math.floor(s/4);
    if(prior!==cue){
      title.textContent=story[i].date+'   ·   '+story[i].title;
      line.textContent=story[i].lines[cue%4];prior=cue;
    }
    if(speed===1){
      const before=prev-(i-base)*span;
      for(const [at,sound] of sounds[i]){
        if(before<at&&s>=at)ses(sound);
      }
    }
    progress.style.width=100*clock/duration+'%';
    const label=(full?(i+1)+' / '+story.length+'   ·   ':'')+'T  Geri     Y  İleri     Boşluk  '+(paused?'Oynat':'Duraklat')+'     R  Çık';
    if(label!==controlLabel){controls.textContent=label;controlLabel=label;}
    const mode=speed<0?'geri':speed>1?'ileri':speed===0?'dur':'normal';
    if(film.dataset.hiz!==mode)film.dataset.hiz=mode;
    film.style.setProperty('--perde',full?1-smooth(0,.55,s)+smooth(15.48,16,s):0);
  }
  // Yağmur, sis ve ışık da sahnenin bakış noktasını izler.
  function viewpoint(){
    if(!framed||prior===-2)return camera.position;
    const u=clock%span/span,final=full&&clock>=parts.length*span;
    return eye.set(final?-.22+u*.27:.19-u*.38,final?1.48-.44*u:1.38,final?3.3-u*1.14:3.65-u*.48)
      .applyQuaternion(stage.quaternion).add(stage.position);
  }
  function illuminate(){
    if(!playing)return;
    const u=clock%span;
    if(spark.visible&&u<5.62){
      spark.getWorldPosition(lamp.light.position);
      lamp.light.position.y+=.055;
      lamp.light.intensity=.23*flame.material.uniforms.power.value*(1-smooth(5,5.62,u));
    }else if(fire.visible){
      lamp.light.position.set(0,.48,-.23).applyQuaternion(stage.quaternion).add(stage.position);
      lamp.light.intensity=(9+1.28*Math.sin(22*u)+1.09*Math.cos(15*u))*smooth(5,8,u)*(1-smooth(12,15,u));
    }else{
      lamp.light.position.set(.65,1.57,1.32).applyQuaternion(stage.quaternion).add(stage.position);
      lamp.light.intensity=chapter===2?2.5-2.12*smooth(2.85,3.62,u):2.5;
    }
  }
  // Kurgunun bakış noktası ve kapı açısı fizik dünyasına taşınmaz.
  function draw(render){
    if(!playing||prior===-2){render();return;}
    // Kapı anıya ait. Serbest bakışta da pozu koru, fizik adımından önce geri yükle.
    const door=chapter===2?world.bakkalKapi:chapter===past.length&&clue.route===2?world.mezarKapi:
      chapter===0||chapter===parts.length?world.door:null;
    const angle=door?.rotation.y;
    if(door){
      const s=clock%span;
      door.rotation.y=chapter===parts.length?Math.PI*.5*smooth(7.5,9.35,s):
        chapter===past.length?-Math.PI*.55*smooth(4,5.3,s)*(1-smooth(8,9,s)):0;
    }
    if(framed){
      saved.copy(camera.position);rotation.copy(camera.quaternion);
      camera.position.copy(viewpoint());
      camera.lookAt(target.copy(stage.position).add(center));
      world.sky.position.copy(camera.position);
    }
    try{render();}finally{
      if(door){door.rotation.y=angle;door.updateMatrixWorld(true);}
      if(framed){
        camera.position.copy(saved);camera.quaternion.copy(rotation);world.sky.position.copy(saved);
      }
    }
  }
  function release(){
    if(!framed||full)return;
    framed=false;
    const p=camera.position;
    if(Math.hypot(p.x-stage.position.x,p.z-stage.position.z)>.38)
      camera.lookAt(target.copy(stage.position).add(new V(0,.98,0)));
    else camera.rotation.x=0;
  }
  function journal(panel,close){
    const complete=found.size===parts.length;
    panel.innerHTML='<div class="izBaslik">EŞYALARIN HAFIZASI  ·  '+found.size+' / '+parts.length+'</div>';
    const row=document.createElement('div');row.className='izDizi';
    for(const [i,part] of parts.entries()){
      const cell=document.createElement('div');
      const known=found.has(i);
      if(known)cell.className='alinmis';
      cell.innerHTML='<svg aria-hidden="true" viewBox="0 0 80 48"><path d="'+(etchings[i]??'M20 24h40M40 4v40M30 24a10 10 0 1 1 20 0a10 10 0 1 1-20 0')+'"/></svg>'+
        '<b>'+(known?part.name:'Bulunmadı')+'</b><span>'+part.where+'</span>';
      row.append(cell);
    }
    panel.append(row);
    if(complete){
      const play=document.createElement('button');
      play.type='button';play.className='defter-kapat';
      play.textContent='B   ·   Geceyi birleştir';
      play.onclick=()=>{close();press('KeyB');};
      panel.append(play);
    }else{
      const tip=document.createElement('p');
      tip.textContent='E ile al. Bulduğun yerde R ile o ânı yeniden gör.';
      panel.append(tip);
    }
  }
  return {
    journal,press,update,draw,release,viewpoint,illuminate,alternative:clue.alternative,
    get playing(){return playing;},
    get full(){return full;},
    get heat(){
      if(chapter!==1||paused||keys.has('KeyT')||keys.has('KeyY'))return 0;
      const s=clock%span;
      return smooth(5,8,s)*(1-smooth(12,15,s));
    }
  };
}
