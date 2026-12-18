# Sarıkuyu 3D

Ana menüde **3D Köy** ile açılır. Hikâyeden çağırmak için
`koySahnesi({cikis,ortam,dosya,baskaVaka})` sonucunu sahne yöneticisine verin.
Çıkış işlevi yeni sahneye geçmelidir.

WASD ile yürü, sol Shift ile yavaşla, fareyle bak, F ile lambayı açıp kapat.
E ile etkileşime gir. J veya Tab ile defteri aç. Fare kilidi engellenirse sol tuşu basılı tutarak sürükle. Esc ile duraklat.

## Eşyaların hafızası

| Eşya | Bulunduğu yer |
| --- | --- |
| Pirinç düdük | Müfettişlikte masanın yanı |
| Yanmış kibrit | Yanık evin kapısının önü |
| Üniforma düğmesi | Bakkalın sundurması |
| Kırık anahtar | Kuyunun güneyi |
| Katile ait eşya | Batı çınarı, doğu ağacı, mezarlık kapısı veya kuyunun kuzeyi |

Ana oyunun sonuç ekranı son dosyanın tohumunu ve katilini kaydeder. Devam eden dosyadan bilgi alınmaz. Bitmiş dosya yoksa köy bağımsız bir vaka açar. Esc menüsündeki **Başka vaka** farklı bir katil ve kaçış yolu seçer. Ana oyun ilerlemesine dokunmaz. İlk dört anı köyün geçmişidir. Beşinci anı, son sahnedeki kişi ve itiraf vakaya özgüdür.

Eşyalar herhangi bir sırayla alınabilir. Toplanan eşyalar tarayıcıda `sarikuyu.hatira.v2.<vaka>` altında saklanır. Ana oyunun hikâye kaydı ve köydeki sekiz belge bu listeden bağımsızdır.

- E ile eşyayı al, yakınındayken R ile anıyı başlat. R ile kapat veya alandan ayrıl.
- T ve Y basılıyken geri ve ileri sar. Boşluk ile duraklat veya devam et.
- Beşini bulduğunda B ile bütün sahneleri ve son bölümü izle. Aynı gösterim defterden de başlatılabilir.

Anılar `hatira.js` içindeki ortak zaman çizelgesini kullanır. `golge.js` bedenleri, kıyafetleri ve alevleri bu zamana göre canlandırır. Gösterim kamerası oyuncunun kayıtlı konumunu değiştirmez. Ahşap gıcırtısı `ahsap.js` içindeki her bölgeye girişte bir kez %25 olasılıkla tetiklenir.

Proje kökünde `npm ci` ve `npm run dev` ile çalışır.

## Kaynaklar

Aşağıdaki dokular Poly Haven tarafından CC0 kapsamında sunulur. Oyun için WebP biçimine dönüştürüldüler.

- https://polyhaven.com/a/forest_ground_04
- https://polyhaven.com/a/cobblestone_floor_08
- https://polyhaven.com/a/damaged_plaster
- https://polyhaven.com/a/old_planks_02
- https://polyhaven.com/a/clay_roof_tiles
- https://polyhaven.com/a/old_stone_wall
- https://polyhaven.com/a/bark_willow
- https://polyhaven.com/a/rock_pitted_mossy
- https://polyhaven.com/a/rusty_metal_04
- https://polyhaven.com/a/fabric_leather_02
- https://polyhaven.com/a/weathered_brown_planks
- https://polyhaven.com/a/wood_floor_worn
- https://polyhaven.com/a/wood_planks_dirt
- https://polyhaven.com/a/worn_planks
- https://polyhaven.com/a/weathered_plank_siding
- https://polyhaven.com/a/wood_table_worn
- https://polyhaven.com/a/wood_cabinet_worn_long
- https://polyhaven.com/a/stained_pine
- https://polyhaven.com/a/dark_planks

Aşınma maskesi, ten, tunç, hasır ip, ot ve kömür dokuları bu çalışma için üretildi. Belgelerin çizimleri `evrak.js` içindedir. Three.js MIT lisansı THREE-LICENSE.txt dosyasındadır.
