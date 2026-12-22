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
| Kırık anahtar | Kuyunun önü |
| Katile ait eşya | Meydan ağacı, müfettişliğin sağındaki ağaç, mezarlık kapısı veya kuyunun arkası |

Ana oyunun sonuç ekranı son dosyanın tohumunu ve katilini kaydeder. Devam eden dosyadan bilgi alınmaz. Bitmiş dosya yoksa köy bağımsız bir vaka açar. Esc menüsündeki **Başka vaka** farklı bir katil ve kaçış yolu seçer. Ana oyun ilerlemesine dokunmaz. İlk dört anı köyün geçmişidir. Beşinci anı, son sahnedeki kişi ve itiraf vakaya özgüdür.

Eşyalar herhangi bir sırayla alınabilir. Toplanan eşyalar tarayıcıda `sarikuyu.hatira.v2.<vaka>` altında saklanır. Ana oyunun hikâye kaydı ve köydeki on iki delil bu listeden bağımsızdır.

- E ile eşyayı al, yakınındayken R ile anıyı başlat. R ile kapat veya alandan ayrıl.
- T ve Y basılıyken geri ve ileri sar. Boşluk ile duraklat veya devam et.
- Beşini bulduğunda B ile bütün sahneleri ve son bölümü izle. Aynı gösterim defterden de başlatılabilir.

Anılar `hatira.js` içindeki ortak zaman çizelgesini kullanır. `golge.js` bedenleri, kıyafetleri ve alevleri bu zamana göre canlandırır. Gösterim kamerası oyuncunun kayıtlı konumunu değiştirmez. Ahşap gıcırtısı `ahsap.js` içindeki her bölgeye girişte bir kez %25 olasılıkla tetiklenir.

Proje kökünde `npm ci` ve `npm run dev` ile çalışır.

## Köy

| Yer | İçeride ne var |
| --- | --- |
| Müfettişlik | Masa, pano, kitaplık, demir kasa, karyola, soba, telefon |
| Arif’in Bakkalı | Tezgâh, dolu raflar, zula sandığı |
| Çınaraltı Kahvesi | Sedirler, yarım kalmış tavla, semaver, ilan tahtası |
| Demirci Ocağı | Basılınca harlayan körük, örs, sipariş defteri |
| Sarıkuyu Camisi | Avlu, şadırvan, son cemaat yeri; içeride kubbe, çini, mihrap, minber, kürsü, top kandil |
| Yanık ev | Çökmüş çatı, karyola, çıkrık, ocak taşındaki kutu, duvar dibinde sıçan |
| Mezarlık | Osmanlı şahideleri, 1936’nın dört kabri, sıcak yer feneri |

Yerleşim, yol, bölge, zemin yüksekliği ve sınırlar `yerlesim.js` içindeki tek tablodan okunur. Bir mekânı taşımak için `YER` satırını değiştirmek yeterlidir: çizim, çarpışma, ses, sis, anı sahneleri ve elde tutulan pafta birlikte kayar.

## Deliller

On iki delilin metni ve görseli `belgeler.js` içindedir. `evrak` alanı `evrak.js` sayfalarını, `foto` alanı delilin yanına ilk varıldığında oyunun kendi sahnesinden çekilen kareyi tanımlar. Aynı sayfa hem 3B masadaki kâğıtta hem okuma ekranında kullanılır. Fare delilin üstündeyken büyütür.

## Kod düzeni

| Dosya | İş |
| --- | --- |
| `koy.js` | Mekânları yerine koyar, köyü birleştirir |
| `kit.js` | Yapı kiti: sabit parçaları malzeme ve bölgeye göre tek ağda toplar |
| `modeller.js` | GLB atölyesi: aynı model köyün her yerinde tek geometri |
| `isik.js` | Işık havuzu: en yakın dokuz kaynak yanar, gölgelendirici sayısı sabit kalır |
| `geometri.js` `cati.js` `kemer.js` `evler.js` | Pahlı kutu, taş, kiremit, kemer, pencere ve ev |
| `doga.js` `agac.js` | Arazi, orman, ot, kaya, sarmaşık |
| `ortme.js` `sis.js` `atmosfer.js` | Temas gölgesi, yere çöken sis, yağmur ve damla sıçraması |
| `render.js` | İşlem hattı; kare süresi uzarsa çözünürlüğü kademe kademe indirir |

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

Köyün genişletilmesiyle eklenen dokular (`doku/`), Poly Haven, CC0:

- https://polyhaven.com/a/bark_platanus
- https://polyhaven.com/a/blue_plaster_weathered
- https://polyhaven.com/a/brown_mud_03
- https://polyhaven.com/a/brown_mud_leaves_01
- https://polyhaven.com/a/clay_roof_tiles_02
- https://polyhaven.com/a/hessian_230
- https://polyhaven.com/a/large_sandstone_blocks_01
- https://polyhaven.com/a/marble_01
- https://polyhaven.com/a/mossy_stone_wall
- https://polyhaven.com/a/reed_roof_03
- https://polyhaven.com/a/white_plaster_02
- https://polyhaven.com/a/withered_grass
- https://polyhaven.com/a/yellow_plaster
- https://polyhaven.com/a/yellow_stone_wall

Taranmış modeller (`model/`), Poly Haven, CC0; meshopt ve WebP ile küçültüldü:

- https://polyhaven.com/a/GreenChair_01
- https://polyhaven.com/a/bench_vice_01
- https://polyhaven.com/a/book_encyclopedia_set_01
- https://polyhaven.com/a/brass_candleholders
- https://polyhaven.com/a/brass_diya_lantern
- https://polyhaven.com/a/brass_pan_01
- https://polyhaven.com/a/brass_pot_01
- https://polyhaven.com/a/brass_pot_02
- https://polyhaven.com/a/can_rusted
- https://polyhaven.com/a/ceramic_pot
- https://polyhaven.com/a/cross_pein_hammer
- https://polyhaven.com/a/dead_tree_trunk_02
- https://polyhaven.com/a/dry_branches_medium_01
- https://polyhaven.com/a/fern_02
- https://polyhaven.com/a/food_apple_01
- https://polyhaven.com/a/food_pomegranate_01
- https://polyhaven.com/a/hamburger_buns
- https://polyhaven.com/a/handsaw_wood
- https://polyhaven.com/a/large_iron_gate
- https://polyhaven.com/a/magnifying_glass_01
- https://polyhaven.com/a/metal_jug
- https://polyhaven.com/a/nettle_plant
- https://polyhaven.com/a/oil_tin
- https://polyhaven.com/a/old_bed_frame
- https://polyhaven.com/a/painted_wooden_bench
- https://polyhaven.com/a/painted_wooden_chair_02
- https://polyhaven.com/a/picke_dirty_01
- https://polyhaven.com/a/rock_moss_set_01
- https://polyhaven.com/a/rock_moss_set_02
- https://polyhaven.com/a/round_spectacles
- https://polyhaven.com/a/round_wooden_table_01
- https://polyhaven.com/a/rusted_spade_01
- https://polyhaven.com/a/shrub_04
- https://polyhaven.com/a/spinning_wheel_01
- https://polyhaven.com/a/street_rat
- https://polyhaven.com/a/sweet_potato
- https://polyhaven.com/a/tree_stump_01
- https://polyhaven.com/a/vintage_grandfather_clock_01
- https://polyhaven.com/a/vintage_oil_lamp
- https://polyhaven.com/a/vintage_pocket_watch
- https://polyhaven.com/a/vintage_suitcase
- https://polyhaven.com/a/vintage_telephone_wall_clock
- https://polyhaven.com/a/watering_can_metal_01
- https://polyhaven.com/a/weed_plant_02
- https://polyhaven.com/a/wicker_basket_01
- https://polyhaven.com/a/wicker_basket_02
- https://polyhaven.com/a/wine_barrel_01
- https://polyhaven.com/a/wooden_axe
- https://polyhaven.com/a/wooden_bowl_02
- https://polyhaven.com/a/wooden_broom
- https://polyhaven.com/a/wooden_bucket_01
- https://polyhaven.com/a/wooden_bucket_02
- https://polyhaven.com/a/wooden_crate_01
- https://polyhaven.com/a/wooden_cutting_board
- https://polyhaven.com/a/wooden_ladder
- https://polyhaven.com/a/wooden_lantern_01
- https://polyhaven.com/a/wooden_military_crate
- https://polyhaven.com/a/wooden_spoon
- https://polyhaven.com/a/wooden_stool_01
- https://polyhaven.com/a/wooden_stool_02
- https://polyhaven.com/a/yellow_onion

Çini, halı, kalem işi, vitray, hat levhası, mezar taşı ve etiket desenleri bu oyun için çizildi. Hat yazılarında Aref Ruqaa ve Amiri, el yazısında Marck Script ve Caveat kullanıldı (hepsi SIL Open Font License 1.1).

Aşınma maskesi, ten, tunç, hasır ip, ot ve kömür dokuları bu çalışma için üretildi. Belgelerin çizimleri `evrak.js` içindedir. Three.js MIT lisansı THREE-LICENSE.txt dosyasındadır.
