# The Next Door: Who's the Killer?

Sarıkuyu, 1943. Yedi kış önce köyde bir ev yandı; şimdi biri o geceyi hatırlayanları tek tek öldürüyor. Müfettişin
yedi günü var. Her sabah olay yerinin fotoğrafı gelir: yere düşenleri bul, köylüleri sorgu odasına çağır, bulduğunu
göster ("Bu kimin?"). Eşyanın sahibi katilin sıradaki kapısıdır; onu koru. Kimse itiraf etmez: yedinci gün bir ad ver.

## Oynanış

- **Zorluk:** *Acemi* (katil belirgin iz bırakır, köyün sabrı 5 ölüm) ya da *Dedektif* (izler karışık, sabır 3 ölüm).
- **Gün:** telgraf → olay yeri fotoğrafı → masa (köylü kartları, yetki taşları) → sorgu odası → gece.
- **Sorgu:** hazır kısa sorular; köylü alt yazıyla ve ağız oynatarak cevap verir. Ses dosyası varsa onunla konuşur.
- **Yetki taşları:** kelepçe (1. gün), jandarma şapkası (2), arama izni (3), tebeşir (5), büyüteç (6). Masada
  sürükleyerek ya da tıklayıp kartın üstüne tıklayarak konur.
- **Defter:** bulunanlar ve olası sahipleri, günün ifadeleri, şüpheliler, temize çıkanlar, ölenler, telgraflar.
- **Son:** hüküm kâğıdı, kayıpların sahneleri, yangının hikâyesi, pencere kalabalığı ve döküm.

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

## Kod haritası

| Klasör | İçerik |
| --- | --- |
| `src/tek` | oyun motoru (saf; zorluk, günler, taşlar, gece, hüküm) |
| `src/arayuz` | kabuk (menü, ayarlar), oyun akışı, masa, sorgu ekranı, fotoğraf, defter |
| `src/cizim` | tuval çizimi: sorgu odası sahnesi, kuklalar, olay yeri, kayıp ve pencere sahneleri |
| `src/diyalog` | köylü sözlerinin kuruluşu, konuşma (alt yazı + ağız) |
| `src/dil/tr` | bütün oyun metinleri (`tek.js`) ve köylü sözleri (`sozler/`) |
| `src/icerik` | köylüler, mekânlar, kukla tanımları |
| `src/ses` | üretilen sesler, hazır ses örnekleri, söz seslendirmesi |
| `src/platform` | resim yükleme (tembel), ekran, görüntü efektleri |
| `varliklar` | resimler ve sesler |
| `masaustu` | Electron penceresi |
