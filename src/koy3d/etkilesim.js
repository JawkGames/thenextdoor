import * as T from 'three';

export function etkilesimKur({camera,world,ses,hintEl,reticleEl,onDoorToggle}){
  const doorPos=new T.Vector3(0,1.35,15.0);
  const lookDir=new T.Vector3();
  const toTarget=new T.Vector3();
  let doorOpen=false;
  let currentAction=null;

  function guncelle(){
    camera.getWorldDirection(lookDir);
    const p=camera.position;

    let best=null;

    // 1. Müfettişlik kapısı (açma / kapama)
    toTarget.subVectors(doorPos,p);
    const dDoor=toTarget.length();
    if(dDoor<2.65){
      const dot=toTarget.normalize().dot(lookDir);
      if(dot>0.58||dDoor<1.55){
        best={
          id:'kapi',
          label:doorOpen?'E &ensp; Kapıyı kapat':'E &ensp; Kapıyı aç',
          run:()=>{
            doorOpen=!doorOpen;
            ses(doorOpen?'kapi-ac':'kapi-ac');
            onDoorToggle(doorOpen);
          }
        };
      }
    }

    // 2. Masa başındaki yeşil bankacı lambası
    if(!best&&world.bankerPos){
      toTarget.subVectors(world.bankerPos,p);
      const dLamp=toTarget.length();
      if(dLamp<2.55){
        const dot=toTarget.normalize().dot(lookDir);
        if(dot>0.74){
          best={
            id:'masalambasi',
            label:world.isBankerLampOn()?'E &ensp; Masa lambasını kapat':'E &ensp; Masa lambasını aç',
            run:()=>{
              world.toggleBankerLamp();
              ses('dugme');
            }
          };
        }
      }
    }

    currentAction=best;
    if(best){
      hintEl.hidden=false;
      hintEl.innerHTML=best.label;
      reticleEl.classList.add('aktif');
    }else{
      hintEl.hidden=true;
      reticleEl.classList.remove('aktif');
    }
  }

  function tetikle(){
    if(currentAction){
      currentAction.run();
      guncelle();
      return true;
    }
    return false;
  }

  function setDoorOpen(v){
    doorOpen=Boolean(v);
    guncelle();
  }

  return {guncelle,tetikle,setDoorOpen,isDoorOpen:()=>doorOpen};
}
