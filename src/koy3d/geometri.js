import * as T from 'three';

/**
 * Gerçek dünya (metre) ölçekli UV koordinatlarına sahip kutu geometrisi üretir.
 * Küçük çıtalar/kapı kayıtları daraldığında doku sıkışmaz; komşu parçalar uOff/vOff ile hizalanır.
 */
export function worldBoxGeo(w,h,d,{tile=1.6,uOff=0,vOff=0,yatay=false}={}){
  const g=new T.BoxGeometry(w,h,d);
  const uv=g.attributes.uv;
  for(let i=0;i<24;i++){
    const faceW=i<8?d:w;
    const faceH=i>=8&&i<16?d:h;
    const uM=(uv.getX(i)*faceW+uOff)/tile;
    const vM=(uv.getY(i)*faceH+vOff)/tile;
    if(!yatay){
      uv.setXY(i,uM,vM);
    }else if(i>=8&&i<16){
      if(w>d)uv.setXY(i,vM,uM);
      else uv.setXY(i,uM,vM);
    }else{
      uv.setXY(i,vM,uM);
    }
  }
  return g;
}
