// Kilim: sekiz kuşak, elibelinde yerine iç içe baklava. Kahvenin sedirleri ve müfettişliğin yaygısı aynı dokumadır.
let kilim=null,sahip=null;
export function kilimMateryali(pbr){
  if(sahip===pbr)return kilim;
  sahip=pbr;
  const c=document.createElement('canvas');c.width=512;c.height=256;const q=c.getContext('2d',{willReadFrequently:true});
  q.fillStyle='#6b1d1a';q.fillRect(0,0,512,256);
  const R=['#c79a52','#22314d','#d9cba6','#2f4a3a','#8d2f22'];
  for(let i=0;i<8;i++){q.fillStyle=R[i%5];q.fillRect(i*64,0,10,256);q.fillStyle=R[(i+2)%5];q.fillRect(i*64+14,0,4,256);
    for(let j=0;j<4;j++)for(let t=0;t<4;t++){q.fillStyle=R[(t+i)%5];const s=26-t*6.5,y=32+j*64,x=i*64+41;q.beginPath();for(let a=0;a<4;a++){const u=[[0,-s],[s*.8,0],[0,s],[-s*.8,0]][a];q[a?'lineTo':'moveTo'](x+u[0],y+u[1]);}q.fill();}}
  for(let i=0;i<256;i+=2){q.fillStyle=i%4?'rgba(0,0,0,.16)':'rgba(255,240,210,.07)';q.fillRect(0,i,512,1);}
  kilim=pbr(c,{strength:1.8,roughBase:.93,roughVar:.08,envMapIntensity:.2,normalScale:.7});
  return kilim;
}
