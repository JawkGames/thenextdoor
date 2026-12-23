// Taksideki konuşma. Hangi hikâye açılırsa açılsın aynıdır: kimsenin adı geçmez, olayları etkilemez.
// Yıldızla başlayan söz bize bakarak söylenir (araba yavaşken).
// [kim,metin]: söz. {sec:[[cevabım,[şoförün karşılığı...]],...]}: oyuncunun seçimi. {ol:'...'}: yolda olan şey.
const S='Şoför',B='Ben';
export const SOHBET=[
  {bekle:3.4},
  [S,'Sarıkuyu demiştiniz, değil mi beyim?'],
  [S,'On iki senedir bu yoldayım. Oraya müşteri götürdüğümü bilmem.'],
  {sec:[
    ['Evet, Sarıkuyu.',['Peki beyim. Yol bozuktur, sıkı tutunun.']],
    ['Yol mu kötü, köy mü?',['Yolu da kötü beyim. Köyü sormayın.']],
    ['Sen yola bak.',['Bakıyorum beyim, bakıyorum.']]
  ]},
  {bekle:2.6},
  [S,'Kusura bakmayın ama… Oraya niye gidersiniz beyim? O köye giden yok.'],
  {sec:[
    ['Çocukluğum orada geçti.',['Oralı mısınız?','Allah sabır versin. Kapısını kilitleyip giden bile olmamış, öylece bırakmışlar.']],
    ['Oralı değilim. Küçük bir işim var.',['İş dediğin insanla olur beyim. Orada insan kalmadı.']],
    ['Gezmeye. Merak ettim.',['Gezmeye…','Bu havada. O köye.']]
  ]},
  {bekle:3},
  [S,'İki kış önce boşaldı. Kimi kamyonla gitti, kimi yürüyerek.'],
  [S,'Sofralar kurulu kalmış derler. Çorba kâsede donmuş.'],
  {sec:[
    ['Neden gittiler?',['Korkudan beyim. Ama neyden korktuklarını soran olunca susarlar.']],
    ['Geri dönen olmadı mı?',['Bir tek mezarlığına gelen varmış. Kim olduğunu bilen yok.']],
    ['…',['Siz de susarsınız. İyi. Orada konuşacak kimse yok zaten.']]
  ]},
  {ol:'kisi'},
  {bekle:4.4},
  {ol:'yavasla'},
  {sec:[
    ['Yolun kenarında biri vardı.',['*Ben bir şey görmedim beyim.','*Siz de görmediniz.']],
    ['Dur! Adama çarpacaktın.',['*Durmam beyim. Bu yolda durulmaz.']],
    ['Gördün mü onu?',['*Neyi beyim?','*Yağmurdur. Yağmur insana benzer bu saatte.']]
  ]},
  {ol:'hizlan'},
  {bekle:3.4},
  [S,'Geceleri ışık görenler var. Tek bir fener, evlerin arasında gezermiş.'],
  [S,'Ben inanmam. Ama camı da açmam.'],
  {sec:[
    ['Çobandır.',['Koyun kalmadı ki beyim.']],
    ['Fener mi dedin?',['Fener. Eski usul, gaz feneri.','Kucağınızdaki gibi.']],
    ['Geceleri yalnız insan çok şey görür.',['Doğrudur. İnşallah öyledir.']]
  ]},
  {bekle:3},
  {ol:'var'},
  [S,'*Burası. Bundan öteye girmem, kusura bakmayın.'],
  [S,'*Sabah altıda yine burada olurum. Gelmezseniz…'],
  [S,'*Gelirsiniz beyim. Allah’a emanet olun.']
];
export const okuma=s=>1.5+s.length*.058;
export {S as SOFOR,B as BEN};
