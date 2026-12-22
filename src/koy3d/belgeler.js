import abdullahUrl from '../../varliklar/gorsel/portre/abdullah.webp';
import fadimeUrl from '../../varliklar/gorsel/portre/fadime.webp';
import arifUrl from '../../varliklar/gorsel/portre/arif.webp';

// Köydeki deliller. evrak: evrak.js sayfaları; foto: delilin yakından çekilecek karesi (uzaklık, yükseklik, kaydırma).
const liste=[
  {
    id:'ofis-belgeler',mekan:'Müfettişlik',tur:'TELGRAF & MEKTUP',baslik:'Vilayet Telgrafı ve Katilin Mektubu',altBaslik:'Sarıkuyu · 1943 Soruşturma Masası',
    evrak:['mektup','telgraf'],foto:{uzak:.85,yuk:.3},not:'Masamdaki iki kâğıt',
    satirlar:[
      'TELGRAF · VİLAYETTEN MÜFETTİŞLİĞE: "Sarıkuyu köyünde bir kişi evinde ölü bulundu. Başucunda sizin adınız yazılı bir zarf vardı. Savcı bir hafta sonra köyde olacaktır. O güne dek katilin adını bekliyoruz."',
      'MEKTUP: "Yıllar önce, bir kış gecesi, bu köyde bir ev yandı. Alevler sabaha dek sürdü; bütün köy perdelerin ardından seyretti. Bir adam yangından çıkıp kapı kapı dolaştı. Yumruğu kanayana dek vurdu. Hiçbir kapı açılmadı."',
      '"Şimdi kapıları ben çalıyorum, müfettiş. Her gece bir kapı. Bu sefer açacaklar. Yetişebilirsen yetiş. — o gece dışarıda kalanlardan biri"'
    ]
  },
  {
    id:'ofis-pano',mekan:'Müfettişlik',tur:'DELİL PANOSU',baslik:'Köy Şüphelileri ve İlişki Ağı',altBaslik:'İlk Sorgu Dosyalarından Seçilenler',
    evrak:['harita'],foto:{uzak:1.7,yuk:-.3,fov:46,guc:16},not:'Pano ve köy paftası',
    portreler:[
      {ad:'İmam Abdullah',not:'58 · Cami. Değirmen gecesinin tanığı; kaçaklara yardım ettiği fısıldanıyor.',src:abdullahUrl},
      {ad:'Fadime',not:'36 · Halil’in evi. Kocası Halil’den korkuyor; uyutan ot ve kanlı gömlek sırrını biliyor.',src:fadimeUrl},
      {ad:'Bakkal Arif',not:'52 · Meydan Bakkalı. İkinci bir veresiye defteri ve tezgâh altı kayıtları tutuyor.',src:arifUrl}
    ],
    satirlar:['Kırmızı ipler üç kişiyi ortak bir geceye bağlıyor: 1936 kışında Salih’in evi yanarken meydanın üç yakasında da ışıklar erken söndürülmüştü.']
  },
  {
    id:'ofis-cekmece',mekan:'Müfettişlik',tur:'GİZLİ ARŞİV · 1936',baslik:'Kapatılmış Yangın Dosyası (No: 36/11)',altBaslik:'Dolap Çekmecesinde Mühürlü Tutanak',
    evrak:['zabit'],foto:{uzak:.8,yuk:.35},not:'Mühürlü tutanak',
    satirlar:[
      '"22 Kânunısâni 1936 gecesi Muhacir Salih’in evi bilinmeyen sebeple tutuşmuştur. Karısı Hacer, kızı Zehra, oğlu Ali ve yaşlı anası içeride kalmıştır."',
      'Dosya kapağının içine sonradan kurşun kalemle eklenmiş not: "Kaza raporu muhtar tarafından imzalatıldı. Oysa komşuların kapı eşiklerinde kan izi varmış; tutanağa geçirilmedi."'
    ]
  },
  {
    id:'kuyu-centik',mekan:'Meydan Kuyusu',tur:'FİZİKSEL İZ',baslik:'Kuyu Bileziğindeki Yedi Çentik',altBaslik:'Sarıkuyu Merkez · Islak Taş',
    foto:{uzak:1.35,yuk:.35,kay:[0,-.25,-.6]},not:'Bilezik taşı, iç yüz',
    satirlar:[
      'Yosun tutmuş taş bileziğin iç yüzüne taze bir bıçakla yan yana yedi derin çizik atılmış. İlk çizik kalınlaştırılmış, diğer altısı henüz ince.',
      'Kovayı yukarı çekince dipten hafif bir gazyağı kokusu yükseliyor. Biri kovayı suya değil, gece sakladığı tenekelere ulaşmak için kullanmış.'
    ]
  },
  {
    id:'meydan-cesme',mekan:'Köy Çeşmesi',tur:'KİTABE',baslik:'Adı Kazınmış Hayrat',altBaslik:'Çınarın Altı · 1312',
    foto:{uzak:2.1,yuk:.1,kay:[0,.55,0],fov:52,guc:22},not:'Çeşmenin aynası',
    satirlar:[
      'Hayrı yaptıranın adı keskiyle silinmiş, geriye yalnız 1312 tarihi kalmış. Taş tozu hâlâ derzlerin arasında; bu iş eski değil.',
      'Kurnanın iç kenarına kömürle yazılmış: "O gece su buradaydı. Kimse bir kova çekmedi." Yazının yanında isli bir el yıkanmış, kurna taşında gri bir iz bırakmış.'
    ]
  },
  {
    id:'bakkal-defter',mekan:'Arif’in Bakkalı',tur:'VERESİYE DEFTERİ',baslik:'Arif’in İkinci Defteri',altBaslik:'Tezgâh Üstü · Kopya Kalemiyle Tutulmuş',
    evrak:['defter'],foto:{uzak:.75,yuk:.35},not:'1936 kışı, varak 17',
    satirlar:[
      'Resmî defterin altında siyah muşambalı ikinci bir defter duruyor. Zeliha, İsmail ve Kazım adına ağır faizli borçlar alt alta sıralanmış.',
      'Sayfa arasında 1936 kışına ait yırtık bir varak var: yangından iki gün önce tam dört teneke gazyağı veresiye yazılmış, alıcının adı boş bırakılmış.'
    ]
  },
  {
    id:'bakkal-zula',mekan:'Arif’in Bakkalı',tur:'TEZGÂH ALTI SANDIK',baslik:'Tehdit Pusulası ve Gazyağı Şişesi',altBaslik:'Kasa Altındaki Tahta Sandık',
    evrak:['pusula'],foto:{uzak:.85,yuk:.35},not:'Sandıktan çıkan pusula',
    satirlar:[
      'Sandıkta tıpalı yarım bir gazyağı şişesi ve katlanmış, mühürsüz bir kâğıt bulundu.',
      '"O gece kepenkleri ilk indiren sen oldun Arif. Salih camına vururken ocağın başında sayım yapıyordun. Sıra tezgâha da gelecek."'
    ]
  },
  {
    id:'kahve-tavla',mekan:'Çınaraltı Kahvesi',tur:'YARIM KALMIŞ OYUN',baslik:'Yedi Yıldır Toplanmayan Tavla',altBaslik:'Soba Yanındaki Masa',
    foto:{uzak:.75,yuk:.4,fov:44},not:'Zarlar altı ile bir',
    satirlar:[
      'Kahveci bu masaya kimseyi oturtmuyor. Oyun yangın gecesi yarım kalmış; zarlar hâlâ altı ile biri gösteriyor. Pulların altındaki toz, tahtayı yıllardır kimsenin kaldırmadığını söylüyor.',
      'Tahtanın kenarına yedi küçük çentik atılmış. O gece bu odada oturup dışarıdaki yumruk seslerini duyanların sayısı. Çentiklerden birinin talaşı daha dün dökülmüş.'
    ]
  },
  {
    id:'cami-defter',mekan:'Sarıkuyu Camisi',tur:'SELA DEFTERİ',baslik:'İmam Abdullah’ın Sakladığı Sayfa',altBaslik:'Vaaz Kürsüsü · Mor Mürekkep',
    evrak:['sela'],foto:{uzak:.85,yuk:.25},not:'Kürsüdeki açık defter',
    satirlar:[
      '1936 sayfasında yangın gecesi için iki satır var: "Yatsıdan sonra cami kapısı içeriden sürgülendi." Altına kırmızıyla eklenmiş: "Vurdu. Açmadım. Allah affetsin."',
      'Dört kefenin parasını ödeyen hanesi boş. Aynı boşluk bu yılın sayfasında da duruyor: kapının altından yedi kefenlik bez parası bırakılmış.'
    ]
  },
  {
    id:'demirci-siparis',mekan:'Demirci Ocağı',tur:'SİPARİŞ DEFTERİ',baslik:'Yedi Sürgü, Bir Asma Kilit',altBaslik:'Bekir’in Tezgâhı · Kurşun Kalem',
    evrak:['siparis'],foto:{uzak:.75,yuk:.35,guc:20},not:'Tezgâhtaki sayfa',
    satirlar:[
      'Son hafta yedi kalın kapı sürgüsü ısmarlanmış. Yedisi bir ölçü, yedisi peşin. Bekir alıcının yerine bir soru işareti koymuş.',
      'Alttaki 1936 kaydı daha kötü: Salih’in kapısına DIŞARIDAN vurulacak bir asma kilit, yangından bir gün önce teslim edilmiş. Tutanaktaki kırık kilit bu.'
    ]
  },
  {
    id:'yanik-kutu',mekan:'1936 Yanık Ev',tur:'KÜL KALINTISI',baslik:'Ocak Taşındaki İsli Teneke Kutu',altBaslik:'Muhacir Salih’in Evi · Yıkıntı',
    evrak:['fotograf'],foto:{uzak:.9,yuk:.3},not:'Kutudaki aile fotoğrafı',
    satirlar:[
      'Çökmüş tavan kirişlerinin altındaki taş ocağın kovuğunda yarı erimiş bir teneke kutu duruyor.',
      'İçinde kenarları yanmış bir aile fotoğrafı ve Salih’in el yazısı: "Bizi bu köye sığıntı saydılar. Kapılarımız kilitlenirse kimse bakmayacak."'
    ]
  },
  {
    id:'mezarlik-tas',mekan:'Sarıkuyu Mezarlığı',tur:'MEZAR TAŞI & NOT',baslik:'1936 Aile Mezarları ve Sıcak Fener',altBaslik:'Dört Yan Yana Taş · Taze Ayak İzleri',
    evrak:['not'],foto:{uzak:2.1,yuk:.25,kay:[-1.1,.2,0],fov:50,guc:20},ilk:'foto',not:'Hacer, Zehra, Ali, Salih',
    satirlar:[
      'Mezar taşlarında aynı tarih kazılı: "Hacer, Zehra, Ali ve Salih — 1936". Taşların dibindeki yer fenerinin camı hâlâ sıcak; biri buradan dakikalar önce ayrılmış.',
      'Küçük bir taşın altına sıkıştırılmış ıslak not: "Onların mezar taşı bile yıllarca isimsiz kaldı. Yedi kapıdan ilki bu gece çalınacak."'
    ]
  }
];
export const BELGELER=Object.fromEntries(liste.map(b=>[b.id,b]));
export const BELGE_SIRASI=liste.map(b=>b.id);
