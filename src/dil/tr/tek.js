// Oyunun bütün arayüz ve anlatı metinleri. Köylülerin ağzından çıkan sözler burada değil: src/dil/tr/sozler/.
// {kim}: kişinin lakabı. Ek almasın diye adlar cümle başında ya da iki noktadan sonra durur.
export default {
  sayfa:"The Next Door: Who's the Killer?",
  koy:'Sarıkuyu, 1943',

  menu:{
    yeni:'Yeni soruşturma', devam:'Kaldığın yerden sür', devamBilgi:'{gun}. gün · {zorluk}',
    ayar:'Ayarlar', cik:'Oyundan çık', cikSoru:'Oyundan çıkılsın mı? Soruşturma kaydedilir.',
    yeniSoru:'Süren soruşturma silinir. Yenisine başlansın mı?', anaMenu:'Ana menü', anaMenuSoru:'Ana menüye dönülsün mü? Soruşturma kaydedilir.',
  },
  evet:'Evet', hayir:'Hayır', geri:'Geri', devamEt:'Devam', gec:'Geç', kapat:'Kapat',

  zorluk:{
    baslik:'Nasıl bir katil?',
    acemi:{ad:'Acemi',ozet:'Aceleci bir katil, konuşkan bir köy.',
      metin:'Katil telaşlı: gittiği eve bıraktığı eşya çoğu zaman tek bir kişiyi gösterir. Köylü birbirinin malını iyi tanır, sorulunca söyler. Günde dört kişinin ifadesini alırsın. Köy beş ölüye dayanır.'},
    dedektif:{ad:'Dedektif',ozet:'Kurnaz bir katil, ağzı sıkı bir köy.',
      metin:'Katil hesaplı: geride bıraktığı şey çoğu zaman üç beş kişide bulunan sıradan bir şeydir, yanına da başkalarının eşyasını serpiştirir. Köylü az bilir, az söyler. Günde üç kişinin ifadesini alırsın. Üçüncü ölümde köy dağılır.'},
  },

  // Açılış: üç kâğıt
  giris:[
    {tur:'telgraf',baslik:'TELGRAF · VİLAYETTEN MÜFETTİŞLİĞE',
      satirlar:['Sarıkuyu köyünde bir kişi evinde ölü bulundu.','Başucunda bir mektup vardı. Zarfın üstünde sizin adınız yazıyor.','Derhâl hareket ediniz.','Savcı bir hafta sonra köyde olacaktır. O güne dek katilin adını bekliyoruz.']},
    {tur:'mektup',baslik:'',
      satirlar:['Yıllar önce, bir kış gecesi, bu köyde bir ev yandı. Alevler sabaha dek sürdü; bütün köy perdelerin ardından seyretti.','Bir adam yangından çıkıp kapı kapı dolaştı. Yumruğu kanayana dek vurdu. Hiçbir kapı açılmadı.','O kapıların her birinin ardında bir nefes vardı. Tuttular, beklediler, sabahı ettiler.','Şimdi kapıları ben çalıyorum, müfettiş. Her gece bir kapı. Bu sefer açacaklar.','Sıradakini bilmek istersen yere bak: girdiğim her eve, bir sonraki kapının sahibinden bir şey bırakıyorum.','Yetişebilirsen yetiş.'],
      imza:'— o gece dışarıda kalanlardan biri'},
    {tur:'not',baslik:'MÜFETTİŞİN DEFTERİNDEN',
      satirlar:['Her sabah olay yerinin fotoğrafı gelir. Yere düşenleri bul.','Köylüleri çağır, bulduğunu göster: “Bu kimin?” Sahibi, katilin sıradaki kapısıdır.','Onu koru. Kelepçe tepside duruyor; öbür yetkiler günü geldikçe gelecek.','Katil kapıda kaldığı her gece bir açık verir. Defter, katil olamayacakları kendiliğinden temize çıkarır.','Son gün savcı gelir. O güne dek bir ad ver.','Köyün sabrı sınırlı: {sinir}. ölümde herkes yükünü sarar, köy dağılır.']},
  ],

  masa:{
    gun:'{gun}. gün', sonGun:'7. gün · savcı yolda',
    hak:'İfade hakkı', sabir:'Köyün sabrı', supheli:'Şüpheli: {n}',
    ipucu:{
      foto:'Önce olay yerinin fotoğrafına bak: yere düşenleri bulmadan kimseye bir şey soramazsın.',
      cagir:'Bir kartı seç: sahibi sorguya gelir.',
      hakBitti:'Bugünlük ifade hakkın bitti. Taşlarını yerleştir, geceyi başlat.',
      hedef:'Sıradaki kapı belli: {kim}. Onu koru.',
      sonGun:'Son gün. Gece yok: katilin adını ver.',
      hukum:'Katil kim? Kartını seç.',
      tas:'{tas}: kime? Kartını seç.',
      tebesir:'Tebeşir çekildi. Kartları çizginin soluna ve sağına diz; gece kimse karşıya geçemez.',
    },
    dugme:{foto:'Olay yeri fotoğrafı',telgraf:'Sabah telgrafı',defter:'Defter',hukum:'Hüküm ver',gece:'Geceyi başlat',vazgec:'Vazgeç',
      tebesirSil:'Tebeşiri sil',kimseye:'Bu gece kullanma',menu:'Menü',bitir:'Savcıyı bekle'},
    damga:{temiz:'TEMİZ',hedef:'SIRADAKİ',kurtuldu:'KURTULDU',geldi:'ifadesi alındı'},
    ozetGun:'{gun}. gün · ',
    geceSoru:'Gece başlasın mı?',
    geceTas:'{tas} tepside duruyor. Bu gece kimin için kullanacaksın?',
    hukumSoru:'{kim} katil diye savcıya yazılsın mı? Geri dönüşü yok.',
    bitirSoru:'Kimseyi suçlamadan savcı beklensin mi? Katil kaçar.',
  },

  tas:{
    kelepce:{ad:'Kelepçe',bilgi:'Bugün ifadesini aldığın birini gece karakolda tutar. Katilse o gece kimse ölmez. Önce sıradaki kurbanı bulmalısın; sıradakine takılmaz.'},
    sapka:{ad:'Jandarma şapkası',bilgi:'Bir kapıya nöbetçi diker. Katil o evdeyse çıkamaz. Sıradaki kurban o evdeyse kapı çalınır; nöbetçi gelenin kadın mı erkek mi olduğunu görür. Nöbetten sonra bir gece dinlenir.'},
    'arama-izni':{ad:'Arama izni',bilgi:'Bir ev aranır. Katilin evinden ölülerden kalanlar çıkar. Kullanınca bir gün beklenir.'},
    tebesir:{ad:'Tebeşir',bilgi:'Köyü ikiye böler. Gece kimse karşıya geçemez: katil ancak kendi yakasındakine gidebilir.'},
    buyutec:{ad:'Büyüteç',bilgi:'Bir kişinin parmak izi olay yerindekilerle karşılaştırılır. Tutarsa iş biter. Kullanınca bir gün beklenir.'},
    kilitli:'{gun}. gün gelecek.', sonGun:'Son gün: gece yok.',
    dinleniyor:{sapka:'Nöbetçi dinleniyor',diger:'Bekleniyor'}, dinlenmeBilgi:'{tas}: {gun}. gün yeniden kullanılır.',
    kelepceHedef:'Kelepçe: önce sıradaki kurbanı bul (olay yerinde eşyası çıkan, "oraya hiç gitmedim" diyen).',
    yeni:{
      sapka:'Karakoldan bir nöbetçi emrinize verildi. Şapka tepsinizde.',
      'arama-izni':'Savcılık günde bir ev için arama izni gönderdi.',
      tebesir:'Kolluk köyü ikiye bölebilecek kadar adam topladı. Tebeşir tepsinizde.',
      buyutec:'Vilayetten parmak izi takımı geldi. Günde bir kişi bakılabilir.',
    },
  },

  telgraf:{
    baslik:'TELGRAF · {gun}. GÜN SABAHI', arsiv:'Eski telgraflar',
    ilkOlum:'Ölü: {kim}. Evinde bulundu.',
    olum:'Gece bir kapı açıldı. Ölü: {kim}.',
    olumTaraf:{sol:'Ölüm çizginin sol yakasında.',sag:'Ölüm çizginin sağ yakasında.'},
    olumYok:'Gece kimse ölmedi.',
    sahne:{ilk:'Olay yerinin fotoğrafı ilişikte. Katil yerde bir şey bırakmış.',olum:'Olay yerinin fotoğrafı ilişikte. Katil yine bir şey bırakmış.',bos:'Katilin dayandığı kapının fotoğrafı ilişikte. Eşiğe yine bir şey bırakmış.'},
    kelepce:'Karakolda gecelendi: {kim}.',
    zorlanan:'{kim}: boş evinin kapısı gece zorlandı. Katil ona gelmişti. Kurtuldu.',
    kapiCalindi:{E:'{kim}: kapısı gece çalındı. Nöbetçi geleni kovaladı, yakalayamadı. Gelen bir erkekti. Kurtuldu.',
      K:'{kim}: kapısı gece çalındı. Nöbetçi geleni kovaladı, yakalayamadı. Gelen bir kadındı. Kurtuldu.'},
    kapiYok:'{kim}: nöbetçi sabaha dek bekledi. Kapıyı çalan olmadı, içeriden çıkan da.',
    aramaVar:'{kim}: evi arandı. Döşemenin altından ölülerden kalanlar çıktı!',
    aramaYok:'{kim}: evi arandı. Bir şey çıkmadı.',
    parmakVar:'{kim}: parmak izi tuttu!',
    parmakYok:'{kim}: parmak izi tutmadı.',
    tebesir:'İki yaka ayrı tutuldu. Gece çizgiyi geçen olmadı; katil karşı yakada kaldı.',
    kimildamadi:'Katil bu gece evinden çıkmadı. Ya çıkamadı.',
    temizlenen:'Defter temize çıkardı: {liste}.',
    kalan:'Kalan şüpheli: {n}.',
    kalanGun:{cok:'Savcının gelmesine {n} gün.',son:'Savcı bugün geliyor. Gece yok.'},
    sabir:'Köy {n} ölüm daha kaldırmaz.',
  },

  foto:{
    baslik:{olum:'Olay yeri · {kim}',bos:'Zorlanan kapı · {kim}'},
    ipucu:'Yere düşenleri ara. Gördüğüne dokun.',
    buldun:'Buldun: {nesne}.', zaten:'Bunu buldun: {nesne}.', bos:'Orada bir şey yok.',
    hepsi:'Burada başka bir şey kalmadı.', bulunanlar:'Bulduğun:',
    yakinlas:'Yakınlaştır', uzaklas:'Uzaklaştır', masaya:'Masaya geç',
    sayac:'{i}/{n}', sayacHepsi:'HEPSİ BULUNDU',
    // kurbana dokununca örtü kalkar
    olum:{bicak:'Örtüyü kaldırdın. {kim}. Tek bir yara; derin, sessiz. Acele etmemiş bir el.',
      darbe:'Örtüyü kaldırdın. {kim}. Başına ağır bir şey inmiş; kendini korumaya vakti olmamış.',
      bogma:'Örtüyü kaldırdın. {kim}. Boynunda parmak izleri. Son nefesini bir başkasının avucuna vermiş.',
      bilinmez:'Örtüyü kaldırdın. {kim}. Gözleri açık kalmış; kapıya bakıyor.'},
  },

  sorgu:{
    nerede:'Olay gecesi neredeydin?',
    kimin:'Bu {nesne} kimin?',
    kiminDugme:'Bu kimin?',
    git:'Gidebilirsin',
    soruldu:'soruldu',
    atla:'Geç',
    bos:'Gösterecek bir şey bulmadın. Önce fotoğrafa bak.',
    kelepce:'Bu gece karakolda kalsın', kelepceGeri:'Kelepçeyi çöz',
  },

  defter:{
    baslik:'DEFTER',
    nesneler:'Olay yerinde bulunanlar', nesneYok:'Bu sabahki fotoğrafta henüz bir şey bulmadın.',
    bilinmiyor:'sahibi bilinmiyor', sahip:'Olabilir: {liste}', imza:'Sahibi: {kim} · SIRADAKİ KAPI', sasirtma:'Sahibi: {kim} · oradan geçerken düşürmüş',
    ifadeler:'Bugünkü ifadeler', ifadeYok:'Bugün kimsenin ifadesi alınmadı.',
    nerede:{ev:'O gece evindeymiş.',is:'O gece işinin başındaymış.',gecti:'O gece olay yerinin oradan geçmiş.'},
    kimin:{korku:'{nesne}: kendisinin. Oraya gitmemiş.',gecti:'{nesne}: kendisinin, oradan geçerken düşürmüş.',yaninda:'{nesne}: onda da var, kendisininki yanında.',
      sahip:'{nesne}: sahibini söyledi ({liste}).',bilmiyor:'{nesne}: tanımadı.',yonlendir:'{nesne}: bilmiyor; {liste} bilir dedi.'},
    supheliler:'Şüpheliler', temizler:'Temize çıkanlar',
    neden:{imza:'sıradaki kurbandı',gece:'gece yaşananlar onu aklıyor',kurtuldu:'katil ona gelmişti',oldu:'öldü'},
    olenler:'Ölenler', kurtulanlar:'Kurtulanlar',
    yetkiler:'Yetkiler',
  },

  // gece ekranı: gunler[g-1] o günün gecesi; yoksa yazi
  gece:{yazi:['Gece.','Köyde bütün lambalar söndü.','Bir kapı çalınıyor.'],sabah:'{gun}. gün',
    gunler:[
      ['Gece.','Lambalar birer birer söndü. İlk sönen, en çok korkanınkiydi.','Bir kapı çalınıyor.'],
      ['Gece.','Kimse uyumuyor. Herkes uyuyormuş gibi yapıyor.','Bir kapı çalınıyor.'],
      ['Gece.','Köpekler bile sustu. Rüzgâr kapı aralıklarından içeri bakıyor.','Bir kapı çalınıyor.'],
      ['Gece.','Sürgüler çekildi, kilitler iki kez döndürüldü. Ama her kapıyı bir el çalabilir.','Bir kapı çalınıyor.'],
      ['Gece.','Yıllar önce de böyle bir geceydi. Köy bu sessizliği tanıyor.','Bir kapı çalınıyor.'],
      ['Son gece.','Sabah olunca savcı yola çıkacak. Katil de bunu biliyor.','Bir kapı çalınıyor.'],
    ]},

  son:{
    kazandi:{baslik:'KATİL YAKALANDI',metin:'{kim}. Savcı köye vardığında bileklerinde kelepçe vardı. O gece köy, kapılarını sürgülemeden uyudu.'},
    parmak:{baslik:'PARMAK İZİ TUTTU',metin:'{kim}. İz yalan söylemez. Söyleyecek bir sözü kalmadı.'},
    yanlis:{baslik:'YANLIŞ KİŞİ',metin:'Savcıya yazdığın ad: {secilen}. Suçsuzdu. Asıl katil: {kim}. O gece köyden çıktı; ardında bir kapıyı daha açık bırakarak.'},
    kacti:{baslik:'KATİL KAÇTI',metin:'Savcı geldi; kâğıtta bir ad yoktu. Katil: {kim}. Kalabalığın arasından yürüyüp gitti. Bu sefer kimse ona kapısını kapatmadı.'},
    dagildi:{baslik:'KÖY DAĞILDI',metin:'Köy bir ölüm daha kaldıramadı. Sabaha karşı arabalar yüklendi; kapılar ardına kadar açık bırakıldı. Katil: {kim}. Göçün tozuna karışıp gitti.'},
    yangin:'Yıllar önce bir kış gecesi Muhacir Salih’in evi yandı. Karısı Hacer, kızı Zehra, oğlu Ali ve yaşlı anası içerideydi. Salih dumanın içinden çıkıp yardım için kapı kapı koştu. Bütün köy uyanıktı. Hiçbir kapı açılmadı. Salih geri döndü; ailesinin yanına.',
    liste:'Katilin listesi:',
    sonSoz:'Son sözü:',
    sayim:'Kurtardığın: {kurtulan} · Ölen: {olen} · Gün: {gun}',
    yeniden:'Yeni soruşturma', menu:'Ana menü',
    atla:'Geç', devam:'Devam',
  },

  ayar:{
    baslik:'AYARLAR', ses:'Ses', sesDuzeyi:'Ses düzeyi', tamEkran:'Tam ekran', kisaGiris:'Sorgu odasına girişi kısa tut',
    film:'Film kumu ve çizikler', titreme:'Lamba titremesi', kaynama:'Çizgi titremesi', bant:'Ekran bandı',
  },

  // Fotoğrafta görünen şeylerin adı (anahtar: src/tek/esyalar.js içindeki `iz`)
  nesne:{
    'kirmizi-yun-ipi':'kırmızı yün ipi', 'sari-yazma-parcasi':'sarı yazma parçası', 'mor-oya':'mor oya parçası',
    'boz-yun':'boz yün tutamı', 'kece-tuyu':'keçe tüyü',
    'cizme-izi':'çizme izi', 'carik-izi':'çarık izi', 'baston-izi':'baston ucu izi', 'esek-izi':'eşek nalı izi',
    'mor-kalem-lekesi':'mor kopya kalemi lekesi', 'kurum-lekesi':'kurum lekesi', 'yesil-murekkep':'yeşil mürekkep lekesi',
    'gaz-yagi-lekesi':'gaz yağı lekesi',
    'tutun-kirintisi':'tütün kırıntısı', 'kuru-ot':'kuru ot kırıntısı', 'boya-kirintisi':'boya kırıntısı',
    'cakmak':'sedef kakmalı çakmak', 'muhur':'muhtarlık mührü', 'kasket':'gri kasket', 'mektup':'kurdeleli mektup',
    'sini':'bakır sini', 'mavi-boncuk':'mavi boncuk', 'gugum':'bakır güğüm', 'makas':'terzi makası', 'kama':'boynuz saplı kama',
    'kaval':'kamış kaval', 'gobek-makasi':'kararmış göbek makası', 'orak':'sapı sarılı orak', 'kirbac':'örme kırbaç',
    'raki-sisesi':'yassı rakı şişesi', 'cep-saati':'gümüş köstekli cep saati', 'tespih-tanesi':'kehribar tespih tanesi',
    'anahtar':'demir anahtar', 'gozluk-cami':'kırık gözlük camı', 'bos-kovan':'boş kovan', 'duduk':'pirinç düdük',
    'asker-dugmesi':'asker düğmesi', 'bilezik':'altın burma bilezik', 'cingirak':'keçi çıngırağı', 'masrapa':'teneke maşrapa',
    'muska':'meşin muska kesesi', 'defter-yapragi':'veresiye defteri yaprağı', 'cekic':'demirci çekici',
  },
};
