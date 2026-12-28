import * as T from 'three';

export function etkilesimKur({camera,world,ses,ui,hintEl,reticleEl}){
  const lookDir=new T.Vector3();
  const toTarget=new T.Vector3();
  let currentAction=null;

  function guncelle(){
    camera.getWorldDirection(lookDir);
    const p=camera.position;

    let best=null;
    let bestScore=-Infinity;

    for(const item of world.interactables){
      if(item.enabled&&!item.enabled())continue;
      toTarget.subVectors(item.pos,p);
      const dist=toTarget.length();
      if(dist>item.maxDist)continue;
      const dot=toTarget.normalize().dot(lookDir);
      const minDot=item.minDot??0.65;
      if(dot<(dist<1.15?Math.min(minDot,.25):minDot))continue;
      const score=dot*2.0-dist*0.25;
      if(score>bestScore){
        bestScore=score;
        best=item;
      }
    }

    currentAction=best;
    if(best){
      hintEl.hidden=false;
      hintEl.innerHTML=best.getLabel();
      reticleEl.classList.add('aktif');
    }else{
      hintEl.hidden=true;
      reticleEl.classList.remove('aktif');
    }
  }

  function tetikle(){
    guncelle(); // hızlı kamera dönüşünden önce seçilmiş eski nesne kullanılamaz.
    if(currentAction){
      currentAction.onUse({ses,ui,world});
      guncelle();
      return true;
    }
    return false;
  }

  return {guncelle,tetikle,getCurrentId:()=>currentAction?.id??null,hedef:()=>currentAction?.pos??null};
}
