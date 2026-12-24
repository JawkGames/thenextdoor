# The Next Door: Who's the Killer?

Sarıkuyu, 1943. Yedi kış önce köyde bir ev yandı; şimdi biri o geceyi hatırlayanları tek tek öldürüyor. Müfettişin
yedi günü var. Her sabah olay yerinin fotoğrafı gelir: yere düşenleri bul, köylüleri sorgu odasına çağır, bulduğunu
göster ("Bu kimin?"). Eşyanın sahibi katilin sıradaki kapısıdır; onu koru. Kimse itiraf etmez: yedinci gün bir ad ver.

## Oynanış

- **Zorluk:** *Acemi* (katil belirgin iz bırakır, köyün sabrı 5 ölüm) ya da *Dedektif* (izler karışık, sabır 3 ölüm).
- **Gün:** telgraf → olay yeri (üç boyutlu, bakınılır ve yakınlaştırılır) → masa (köylü kartları, yetki taşları) → sorgu odası → gece.
- **Sorgu:** hazır kısa sorular; köylü alt yazıyla ve ağız oynatarak cevap verir. Ses dosyası varsa onunla konuşur.
- **Yetki taşları:** kelepçe (1. gün), jandarma şapkası (2), arama izni (3), tebeşir (5), büyüteç (6). Masada
  sürükleyerek ya da tıklayıp kartın üstüne tıklayarak konur.
- **Defter:** bulunanlar ve olası sahipleri, günün ifadeleri, şüpheliler, temize çıkanlar, ölenler, telgraflar.
- **O:** her ekranda tam ekranı açar/kapatır.
- **Son:** hüküm kâğıdı, kayıpların sahneleri, yangının hikâyesi, pencere kalabalığı ve döküm.

## Sarıkuyu 3D (menüde "3D Köy")

"3D Köy" biten hikâyelerin listesini açar. İlk hikâye: **Muhtarın Karısı**. Masadaki dava kapanalı iki yıl olmuştur;
hüküm giyen köylü hapistedir ama gerçek katilden bir mektup gelir.

- **Akış:** kazanılan gece (köyün sevinci) → iki yıl sonra kendi ofisimiz (mektup, kutu, fener) → yağmurda taksi → terk edilmiş köy → yedi film → yüzleşme → karar → iki sondan biri.
- **F:** fenerin ışığı büyür (1936 açılır) ya da küçülür; hiç sönmez. **R:** hikâye kaldığı yerden, oyuncunun durduğu yerde açılır.
  **T / Y / Boşluk:** geri, ileri, durdur. **C:** kameradan izle. **K:** bitince kararı yeniden ver.
- **Gerçek katil** her hikâyede aynı kişidir (Selim) ve köy listesinde yoktur; masadaki suçlu hikâyeye göre değişir.
- **Yeni hikâye:** `src/koy3d/gecmis/hikayeler/` içine `{halkalar, sonlar, karar}` dışa veren bir dosya ve `liste.js` içine bir satır.
  Zaman çizelgesi `testler/hikaye.test.js` ile denetlenir. `kumandan.js` eski dokuz halkalı zincirdir, menüde gizlidir.
- **Masadaki oyundan geçiş:** davanın kapandığı gece 3D oynar; iki film aynı seti (`giris/geceMeydani.js`), kadroyu ve oynatıcıyı (`giris/geceFilmi.js`) paylaşır.
  Kazanınca sevinç (`giris/sevinc.js`): suçlunun hikâyesi yazılmışsa oradan sürer, yazılmamışsa menüye döner. Kaybedince öfke (`giris/ofke.js`):
  yanlış kişi, boş kâğıt ve dağılan köy için ayrı akış, ardından sayım. O oyunda ölenler kalabalıkta yoktur. 3D açılamazsa doğrudan sayım gösterilir.
- **Kademeli yükleme** (`src/koy3d/yukleme/`): yalnız ilk sahne beklenir. Ofis ve taksi sevinç oynarken, köy ofiste ve yolda hazırlanır; köy bitmeden
  araba varmaz. `kademe.js` kare başına süre bütçesi, `hazirla.js` gölgelendirici/doku/geometri hazırlığı, `resim.js` resimleri işçide çözme.
  Uzun kurulum yapan her işlev `async` olmalı ve arada `await nefes()` demelidir.
- **Ofis ve varış:** ofiste yürünür (`ofisimiz.js` → `bos`), fener orada yanmaz; mektup ve fener alınınca palto yolculuğu başlatır.
  Araba köyde görünmez: ekran kararır, karda adımlar duyulur, köyün girişinde açılır.
- **İki zaman** (`kit.js`, `donem.js`): `k.donem('ESKI')` sonrası çizilen her şey yalnız 1936'da, `k.donem('SIMDI')` sonrası yalnız bugün görünür;
  `k.donem()` ikisinde de. Bugünün ortak yıkıntı parçaları `harabe.js` (delik çatı ve tavan, devrik soba, döküntü, cam kırığı, ot).
  Bugünün pası, tozu, yosunu ve akıntısı `gecmis/zaman.js` içindeki ortak gölgelendiricidedir (`zaman.yas`). Çarpışma (`block`) bugüne aittir.
- **Beden** (`gecmis/beden.js`): dirsek menteşedir, bilek burkulması ön kolla paylaşılır, gövde sınırlı eğilir. Sınırları `testler/kol.test.js` denetler.
- **Yoldaki konuşma:** `src/koy3d/giris/sohbet.js`; bütün hikâyelerde aynıdır, olayı etkilemez.

## Çalıştırma

```powershell
npm install
npm run dev
```

- Masaüstü penceresi: `npm run masaustu` (ya da `Oyunu-Ac.bat` / `7 Days 7 Killers.vbs`)
- Testler: `npm test` · Denetim: `npm run lint` · Derleme: `npm run build`
- Denge ölçümü: `npm run denge -- 400` (her zorlukta usta ve çaylak oyuncu)
- Seslendirme listesi: `npm run sozler -- sozler.tsv` (her sözün metni ve konacağı dosya yolu)

## Seslendirme

Köylü sözleri `varliklar/ses/soz/<kişi>/<söz kimliği>.ogg` adıyla klasöre konunca oyun onları çalar; alt yazı ve ağız
sesin süresine yayılır. Dosyası olmayan söz sessiz söylenir. Selamlar hazır; geri kalanların listesi `npm run sozler`.

Arayüz sesleri `varliklar/ses/<ad>_<n>.ogg` (click, page, clue, door, step, verdict). Dosyası olmayan olaylar
`src/ses/tarif.js` içindeki üretilen seslerle çalar.

## Soruşturma odası (`src/masa3d`)

Menü, masa, sorgu, olay yeri, gece ve kayıp filmi tek üç boyutlu dünyada geçer (`dunya.js`; kamera durakları `DURAK`).
Köy açılırken bu dünya kapanır, dönünce yeniden kurulur. Kâğıtlar, düğmeler, alt yazı ve defter HTML'dir.

- `oda.js` oda ve ışıklar, `masa.js` kartlar ve taşlar, `kisi.js` + `yuz.js` kapıdan girip oturan ve konuşan köylü,
  `olayYeri.js` olay yeri ile kayıp filmi, `mekanlar.js` köyün evleri (yeni mekân = yeni satır), `nesneler.js` yere düşen izlerin modelleri.
- **Köylüler** (`src/koy3d/kadro.js`): kart fotoğrafı, sorgu, gece kalabalığı, geçmiş filmleri ve panolar aynı gövdeyi kullanır.
  Gövdeler `araclar/kisi-uret/` ile Microsoft Rocketbox kişilerinden üretilir.
- **Vesikalıklar** (`varliklar/gorsel/portre`): `npm run dev` açıkken `/araclar/vesikalik.html` oyunun kendi kişilerini çeker.
  Bir köylünün gövdesi değişirse fotoğrafı yeniden çekilir. Aile fotoğrafı `aile()`, defterdeki taş resimleri `tas(ad)` ile aynı sayfadadır.
- Eski iki boyutlu bölüm `yedek/0.18.2-2d-masa` dalında durur.

## Kod haritası

| Klasör | İçerik |
| --- | --- |
| `src/tek` | oyun motoru (saf; zorluk, günler, taşlar, gece, hüküm) |
| `src/arayuz` | kabuk (menü, ayarlar), oyun akışı, kart düzeni (`masa-duzeni.js`), sorgu ekranı, defter |
| `src/masa3d` | soruşturma bölümünün üç boyutlu dünyası: oda, masa, sorgu, olay yerleri, kayıp filmi |
| `src/koy3d` | 3D köy; dokular, modeller ve kişiler `masa3d` ile ortaktır |
| `src/diyalog` | köylü sözlerinin kuruluşu, konuşma (alt yazı + ağız) |
| `src/dil/tr` | bütün oyun metinleri (`tek.js`) ve köylü sözleri (`sozler/`) |
| `src/icerik` | köylüler, mekânlar |
| `src/ses` | üretilen sesler, hazır ses örnekleri, söz seslendirmesi |
| `src/platform` | resim yükleme (tembel), ekran, görüntü efektleri |
| `varliklar` | resimler ve sesler |
| `masaustu` | Electron penceresi |
