# Sarıkuyu 3D

Masada kazanılan davanın ardından kendiliğinden açılır; yarıda kalırsa menüdeki **Devam** sürdürür.
`koySahnesi({cikis,hikaye,dava,bastan,bitti,ortam})` sonucu sahne yöneticisine verilir (`src/arayuz/kabuk.js`).
Çıkış işlevi yeni sahneye geçmelidir.

WASD ile yürü, sol Shift ile yavaşla, fareyle bak, F ile lambayı açıp kapat.
E ile etkileşime gir. J veya Tab ile defteri aç. Fare kilidi engellenirse sol tuşu basılı tutarak sürükle. Esc ile duraklat.

## Eşyaların hafızası

Yangın gecesi dokuz halkalı tek bir zincirdir. Bir eşya alınınca film o yerden başlar ve sonraki eşyanın düştüğü anda kesilir. Film bitince ekran kararır, oyuncu filmi başlattığı yere döner. Eşyanın düşüşü yakın çekimle gösterilmez; oyuncu onu kendisi arar, bulunca gece kaldığı yerden sürer.

| # | Saat | Eşya | Bulunduğu yer | El değiştiren |
| --- | --- | --- | --- | --- |
| 1 | 01.20 | Pirinç düdük | Müfettişliğin eşiği | Bekir → Babam: anahtar |
| 2 | 01.38 | Üniforma düğmesi | Demirci ocağı | Arif → Babam: gazyağı |
| 3 | 01.52 | Teneke kapağı | Bakkalın önü | Babam → Salih’in kapısı: kilit ve ateş |
| 4 | 02.15 | Yanmış kibrit | Yanan evin önü | Babam → Ben: susmak |
| 5 | 02.19 | Kırık anahtar ucu | Kuyunun dibi | Arif → Salih: kısılan lamba |
| 6 | 02.24 | Bez bebek | Kahvenin kapısı | Yedi kişi → Salih: sessizlik |
| 7 | 02.31 | Kanlı mendil | Cami basamakları | Ben → Salih: açılmayan kapı |
| 8 | 02.38 | Kopuk düdük ipi | Müfettişliğin içi | Salih → 1943’teki kişi: yedi isim |
| 9 | 02.21 | Katile ait eşya | Meydan ağacı, müfettişliğin yanındaki ağaç, mezarlık kapısı ya da kuyunun arkası | Açılan kapı |

- E ile eşyayı al. W A S D ile filmin içinde yürü, C ile kameraya dön, R ile bırak.
- T ve Y basılıyken geri ve ileri sar. Boşluk durdurur. Fare kadrajı hafifçe çevirir.
- Q ya da sağ tuş feneri geçmişe tutar: ışığın düştüğü yer 1936 olur. Karda ayak izleri, ve yanmamış ev görünür, kişiler görünmez. Sıradaki iz uzaktaysa fenerden kopan köz yönünü gösterir.
- R filmi son gittiği yerden açar: bırakıldıysa o andan, bittiyse son çekimlerinden. Daha eski bir eşyanın yerinde o filmi baştan oynatır. Dokuzu tamamlanınca B bütün geceyi baştan oynatır.

İlerleme tarayıcıda `sarikuyu.hatira.v3.<vaka>` altında durur. Ana oyunun kaydına ve köydeki on iki delile dokunmaz. Ana oyunun sonuç ekranı son dosyanın tohumunu ve katilini kaydeder; bitmiş dosya yoksa köy bağımsız bir vaka açar. İlk sekiz halka köyün geçmişidir, dokuzuncunun yeri, eşyası ve kişisi vakadan gelir (`izler.js`).

### `gecmis/` klasörü

| Dosya | İş |
| --- | --- |
| `../hatira.js` | Denetim: giriş dalgası, film, dönüş, geçmişe tutulan fener |
| `senaryo.js` `senaryoSon.js` | Dokuz halkanın kendisi: kim nereye yürür, ne el değiştirir, kamera nerede |
| `arac.js` | Senaryonun ortak aletleri: fener, kapı yumruğu, yangın, damla, soluk |
| `sahne.js` `rol.js` | Halka nesnesi ve kişinin adım listesi. Her kare yalnız zamana bağlıdır; geri sarınca da aynısı çıkar |
| `kamera.js` | Sabit, takip ve omuz çekimleri. Takip rotası duvar arkasına düşmeyecek biçimde önceden aranır |
| `zaman.js` | Bütün malzemelere eklenen dalga, kar, ayak izi maskesi ve kişi gölgesi |
| `ev1936.js` | Yanmadan önceki ev, kapı kanatları, yangın |
| `kisiler.js` `beden.js` `hareket.js` | Kişiler, iskelet ve el uzanışı, oyuncudan kaydedilmiş 49 hareket |
| `esyalar.js` `parcacik.js` `arayuz.js` | Elden ele geçen eşyalar; kar, duman, köz ve iz; film ekranı |

Yeni bir halka `HALKALAR` dizisine eklenir. `testler/gecmis.test.js` her halkanın bir öncekinin bıraktığı eşyadan ve kişiden başladığını, kimsenin kesme olmadan sıçramadığını ve yazıların okunacak kadar kaldığını denetler.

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
| `gecmis/` | 1936 gecesi: kişiler, kar, yangın, film ve senaryo |
| `render.js` | İşlem hattı; kare süresi uzarsa çözünürlüğü kademe kademe indirir |

## Kaynaklar

Oyuncunun gördüğü liste `src/arayuz/kaynaklar.js` içindedir; yeni hazır içerik eklenince orası da güncellenir.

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

- https://polyhaven.com/a/Camera_01
- https://polyhaven.com/a/GreenChair_01
- https://polyhaven.com/a/alarm_clock_01
- https://polyhaven.com/a/bench_vice_01
- https://polyhaven.com/a/book_encyclopedia_set_01
- https://polyhaven.com/a/brass_candleholders
- https://polyhaven.com/a/brass_diya_lantern
- https://polyhaven.com/a/brass_pan_01
- https://polyhaven.com/a/brass_pot_01
- https://polyhaven.com/a/brass_pot_02
- https://polyhaven.com/a/can_rusted
- https://polyhaven.com/a/ceramic_pot
- https://polyhaven.com/a/cigarette_case
- https://polyhaven.com/a/clipboard
- https://polyhaven.com/a/cross_pein_hammer
- https://polyhaven.com/a/dead_tree_trunk_02
- https://polyhaven.com/a/dry_branches_medium_01
- https://polyhaven.com/a/fern_02
- https://polyhaven.com/a/food_apple_01
- https://polyhaven.com/a/food_pomegranate_01
- https://polyhaven.com/a/hamburger_buns
- https://polyhaven.com/a/handsaw_wood
- https://polyhaven.com/a/hanging_industrial_lamp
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
- https://polyhaven.com/a/seadogs_compass
- https://polyhaven.com/a/shrub_04
- https://polyhaven.com/a/signal_flashlight
- https://polyhaven.com/a/spinning_wheel_01
- https://polyhaven.com/a/street_rat
- https://polyhaven.com/a/sweet_potato
- https://polyhaven.com/a/tree_stump_01
- https://polyhaven.com/a/vintage_binocular
- https://polyhaven.com/a/vintage_grandfather_clock_01
- https://polyhaven.com/a/vintage_lighter
- https://polyhaven.com/a/vintage_microscope
- https://polyhaven.com/a/vintage_oil_lamp
- https://polyhaven.com/a/vintage_pocket_watch
- https://polyhaven.com/a/vintage_radio_transceiver
- https://polyhaven.com/a/vintage_suitcase
- https://polyhaven.com/a/vintage_telephone_wall_clock
- https://polyhaven.com/a/vintage_wooden_drawer_01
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

Anıdaki kişiler ve hareketleri Microsoft Rocketbox arşivinden türetildi (MIT, `gecmis/ROCKETBOX-LICENSE.txt`); dönem giysisi, şapka, bıyık ve renkler bu oyun için yapıldı.

Aşınma maskesi, ten, tunç, hasır ip, ot ve kömür dokuları bu çalışma için üretildi. Belgelerin çizimleri `evrak.js` içindedir. Three.js MIT lisansı THREE-LICENSE.txt dosyasındadır.
