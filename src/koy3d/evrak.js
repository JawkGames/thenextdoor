// 384 × 512 birimlik matbaa kalıbı. Kâğıdın lifleri ve PBR yüzeyi dokular.js'de üretilir.
export function basim(c,tur){
  const ink='#33251d',red='#7b3025';
  function line(x,y,u,v,w=1,color=ink){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=color;c.stroke();
  }
  function text(t,x,y,size=13,style='',color=ink,width=310){
    c.fillStyle=color;c.font=style+' '+size+'px Georgia,serif';c.fillText(t,x,y,width);
  }
  function stamp(x,y,caption){
    c.save();c.translate(x,y);c.rotate(-.29);c.globalAlpha=.76;c.textAlign='center';
    for(const r of [27,31,39]){
      c.strokeStyle=red;c.lineWidth=r===31?2.1:1;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
    }
    line(-25,-7,25,-7,1,red);line(-25,9,25,9,1,red);
    text('★',0,-12,14,'',red);text(caption,0,5,13,'bold',red,49);
    text('1936',0,21,10,'bold',red);c.restore();
  }
  c.save();
  c.strokeStyle=ink;c.lineWidth=1.4;c.strokeRect(16,17,352,478);
  if(tur==='harita'){
    c.beginPath();c.rect(18,18,348,476);c.clip();
    // Arazinin eş yükselti eğrileri ve pafta ızgarası
    for(let j=0;j<16;j++){
      line(23+j*24,18,23+j*24,494,.55,'#54432e66');
      line(18,70+j*27,368,70+j*27,.55,'#54432e66');
      c.strokeStyle='#67492288';c.beginPath();
      for(let a=0;a<6.31;a+=.034){
        const r=43+j*6+8*Math.sin(a*4)+5*Math.sin(a*7+.1*j);
        c.lineTo(359+Math.cos(a)*r*.9,418+Math.sin(a)*r*.69);
      }
      c.stroke();
    }
    for(const [x,y,u,v] of [[21,266,359,266],[192,66,192,456]]){
      line(x,y,u,v,13,'#543720');line(x,y,u,v,10,'#c5ab7a');
    }
    for(const [x,y,w,h,t] of [[176,395,32,32,'Karakol'],[231,314,38,31,'Bakkal'],[96,192,45,31,'Salih'],[81,106,47,46,'Mezarlık'],[229,65,33,32,'Cami']]){
      c.fillStyle='#4d443688';c.fillRect(x,y,w,h);c.lineWidth=1;c.strokeStyle=ink;c.strokeRect(x,y,w,h);
      for(let j=0;j<w-5;j+=6)line(x+j,y+4,x+j+4,y+h-3,.65);
      text(t,x-4,y+h+14,13,'italic');
    }
    text('SARIKUYU',32,47,21,'bold');text('Pafta VII    •    1 / 500',32,62,10);
    text('K',330,49,14,'bold');line(335,56,335,103,1.7);line(335,56,327,80);line(335,56,343,80);
    for(const [x,y,r] of [[200,248,10],[116,207,36]]){
      c.strokeStyle=red;c.lineWidth=2;c.beginPath();c.ellipse(x,y,r+4,r,-.24,0,6.27);c.stroke();
    }
    text('Kuyu',217,251,15,'italic',red);
    c.setLineDash([5,4]);line(122,209,251,326,2,red);line(251,326,199,248,2,red);c.setLineDash([]);
    text('22.I.1936',34,473,16,'italic');stamp(306,432,'KAZA');
  }else if(tur==='defter'){
    text('ARİF  •  BAKKALİYE',30,50,21,'bold');text('Varak  17',291,49,14,'italic');
    line(18,65,366,65,2);line(18,94,366,94);
    for(const x of [86,242,303])line(x,65,x,490,1.2,red);
    ['Tarih','Malın cinsi','Miktar','Kuruş'].forEach((v,j)=>text(v,[27,105,250,314][j],84,14,'bold'));
    const goods=['Şeker','Sabun','Tuz','İspermeçet','Kibrit','Un','Gazyağı','Çay','Kahve','Kandil fitili','Yağ','İplik','Tütün'];
    for(let j=0;j<15;j++){
      const y=115+j*25;line(18,y+4,365,y+4,.7,'#45363099');
      if(j>=goods.length)continue;
      text(17+Math.floor(j*.5)+'. I.',28,y,16,'italic');
      text(goods[j],97,y,17,'italic');text(j===6?'4 tn.':(1+j*3%5)+' ad.',249,y,15,'italic');
      text(''+(18+j*22),317,y,16,'italic');
    }
    c.strokeStyle=red;c.lineWidth=2;c.beginPath();c.ellipse(191,258,164,18,-.018,0,6.29);c.stroke();
    for(let i=0;i<9;i++)line(162,256+Math.sin(i)*6,228,251+Math.cos(i)*7,2);
  }else if(tur==='fotograf'){
    const grad=c.createLinearGradient(0,30,0,460);
    grad.addColorStop(0,'#382b1e');grad.addColorStop(.44,'#b29c77');grad.addColorStop(1,'#241c15');
    c.fillStyle=grad;c.fillRect(19,19,346,435);
    for(const [x,y,r] of [[112,155,42],[264,155,41],[182,251,29],[295,283,25]]){
      c.fillStyle='#231d19';
      c.beginPath();c.ellipse(x,y,r*.85,r,0,0,Math.PI*2);c.fill();
      c.beginPath();c.ellipse(x,Math.min(452,y+4*r),1.84*r,3.15*r,0,0,Math.PI*2);c.fill();
      c.fillStyle='#a38b67';c.beginPath();c.ellipse(x+1,y+7,r*.67,r*.82,0,0,Math.PI*2);c.fill();
      for(const s of [-1,1])line(x+s*r*.19,y+4,x+s*r*.46,y+3,r*.091);
      line(x,y+5,x-3,y+r*.36,1.8);line(x-7,y+r*.58,x+7,y+r*.59,2);
      for(const s of [-1,1])line(x+s*r*.43,y+r,x,y+r*1.56,5,'#c6b291');
    }
    text('Sarıkuyu,  1935',97,483,22,'italic');
    for(let j=0;j<20;j++){
      const x=25+Math.sin(j*6.9)*32;
      c.fillStyle='#211912bd';c.beginPath();c.arc(x,j*25,18+j%7,0,Math.PI*2);c.fill();
    }
  }else{
    const letter=tur==='mektup';
    text(letter?'Müfettiş Bey’e':'T.C.   •   SARIKUYU',37,56,21,letter?'italic':'bold');
    text(letter?'22.I.1943':'Sayı   36 / 11',265,55,14);
    line(34,70,348,70,1.6);line(34,74,348,74);
    const rows=letter?[
      'Yıllar önce bir kış gecesi,','bu köyde bir ev yandı.','Alevler sabaha dek sürdü.','Bütün köy perdelerin ardından','seyretti. Bir adam yangından çıkıp','kapı kapı dolaştı. Yumruğu kanayana','dek vurdu. Hiçbir kapı açılmadı.','','Şimdi kapıları ben çalıyorum.','Her gece bir kapı.','Bu sefer açacaklar.','','O gece dışarıda kalanlardan biri'
    ]:[
      'YANGIN ZABTI      •      22 Kânunısâni 1936','','Saat 02.15 sularında muhacir Salih’in','evinde çıkan yangın sabaha karşı köy','ahalisi tarafından söndürülmüştür.','','Hane kapısı önünde bir kırık kilit ve','cam kırıntıları bulunmuştur. Kuyunun','bileziğindeki izler kayda geçmiştir.','','Şahitler     ...............................................','             ...............................................','','Muhtar                       Kâtip'
    ];
    rows.forEach((v,j)=>text(v,37+(j%3)*2,108+j*23,letter?18:15,letter?'italic':''));
    if(!letter)stamp(266,438,'KAZA');
    for(let j=0;j<44;j++)line(47+j*2,444+11*Math.sin(j*.4),50+j*2,443+9*Math.sin(j*.46),1.05);
  }
  // Kat izi, lifler ve oksitlenen köşeler
  for(const x of [126,254]){
    line(x,0,x+1,512,1.5,'#42271644');line(x+2,0,x+3,512,2,'#fff4d331');
  }
  line(0,251,384,255,3,'#402a1a33');line(0,253,384,257,2,'#fff4d344');
  for(let i=0;i<600;i++){
    c.fillStyle=i%2?'#3e261422':'#efd4b226';
    c.fillRect((i*163.2)%384,256+255*Math.sin(i*37),1+i%4,.86);
  }
  c.restore();
}
