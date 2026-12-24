// Oyunda kullanılan hazır içeriklerin sahipleri ve lisansları. Ana menü, ayarlar ve 3D köyün durdurma ekranı aynı pencereyi açar.
import {el} from './yardim.js';
import OFL from '../../varliklar/yazi/OFL-LICENSE.txt?raw';
import ROCKETBOX from '../koy3d/gecmis/ROCKETBOX-LICENSE.txt?raw';
import THREE_LISANS from '../koy3d/THREE-LICENSE.txt?raw';

const POLY='https://polyhaven.com/a/';
// Yeni bir hazır içerik eklenince yalnız bu liste büyür. liste: adresin sonuna gelen adlar; metin: tam lisans
export const KAYNAKLAR=[
  {ad:'Kişiler ve hareketler',kim:'Microsoft Rocketbox',adres:'https://github.com/microsoft/Microsoft-Rocketbox',lisans:'MIT',metin:ROCKETBOX},
  {ad:'Taranmış eşya ve bitki modelleri',kim:'Poly Haven',adres:'https://polyhaven.com',lisans:'CC0',kok:POLY,liste:
    'Camera_01 GreenChair_01 alarm_clock_01 bench_vice_01 book_encyclopedia_set_01 brass_candleholders brass_diya_lantern brass_pan_01 brass_pot_01 brass_pot_02 can_rusted ceramic_pot cigarette_case clipboard cross_pein_hammer dead_tree_trunk_02 dry_branches_medium_01 fern_02 food_apple_01 food_pomegranate_01 hamburger_buns handsaw_wood hanging_industrial_lamp large_iron_gate magnifying_glass_01 metal_jug nettle_plant oil_tin old_bed_frame painted_wooden_bench painted_wooden_chair_02 picke_dirty_01 rock_moss_set_01 rock_moss_set_02 round_spectacles round_wooden_table_01 rusted_spade_01 seadogs_compass shrub_04 signal_flashlight spinning_wheel_01 street_rat sweet_potato tree_stump_01 vintage_binocular vintage_grandfather_clock_01 vintage_lighter vintage_microscope vintage_oil_lamp vintage_pocket_watch vintage_radio_transceiver vintage_suitcase vintage_telephone_wall_clock vintage_wooden_drawer_01 watering_can_metal_01 weed_plant_02 wicker_basket_01 wicker_basket_02 wine_barrel_01 wooden_axe wooden_bowl_02 wooden_broom wooden_bucket_01 wooden_bucket_02 wooden_crate_01 wooden_cutting_board wooden_ladder wooden_lantern_01 wooden_military_crate wooden_spoon wooden_stool_01 wooden_stool_02 yellow_onion'.split(' ')},
  {ad:'Duvar, zemin ve ahşap dokuları',kim:'Poly Haven',adres:'https://polyhaven.com',lisans:'CC0',kok:POLY,liste:
    'forest_ground_04 cobblestone_floor_08 damaged_plaster old_planks_02 clay_roof_tiles old_stone_wall bark_willow rock_pitted_mossy rusty_metal_04 fabric_leather_02 weathered_brown_planks wood_floor_worn wood_planks_dirt worn_planks weathered_plank_siding wood_table_worn wood_cabinet_worn_long stained_pine dark_planks bark_platanus blue_plaster_weathered brown_mud_03 brown_mud_leaves_01 clay_roof_tiles_02 hessian_230 large_sandstone_blocks_01 marble_01 mossy_stone_wall reed_roof_03 white_plaster_02 withered_grass yellow_plaster yellow_stone_wall'.split(' ')},
  {ad:'Yazı tipleri',kim:'Marck Script, Caveat, Courier Prime, Aref Ruqaa, Amiri',lisans:'SIL OFL 1.1',metin:OFL},
  {ad:'3D çizim kütüphanesi',kim:'three.js',adres:'https://threejs.org',lisans:'MIT',metin:THREE_LISANS}
];

const bag=(yazi,href)=>el('a',{yazi,ozellik:{href,target:'_blank',rel:'noopener noreferrer'}});
const acilir=(baslik,icerik)=>el('details',{},el('summary',{yazi:baslik}),icerik);

export function kaynaklariAc(kok=document.body,kapaninca=()=>{}){
  const kapa=()=>{panel.remove();kapaninca();};
  const kapat=el('button',{sinif:'dugme ana',yazi:'Kapat',ozellik:{type:'button'},tik:kapa});
  const panel=el('div',{sinif:'perde kaynaklar belir',ozellik:{role:'dialog','aria-modal':'true','aria-label':'Kaynaklar'}},
    el('div',{sinif:'kagit'},el('h2',{yazi:'Kaynaklar'}),
      ...KAYNAKLAR.map(k=>el('section',{},
        el('h3',{yazi:k.ad}),
        el('p',{},k.adres?bag(k.kim,k.adres):k.kim,' · '+k.lisans),
        k.liste?acilir(`${k.liste.length} parçanın listesi`,el('p',{sinif:'kaynak-liste'},...k.liste.flatMap((a,i)=>[i?', ':'',bag(a.replaceAll('_',' '),k.kok+a)]))):null,
        k.metin?acilir('Lisans metni',el('pre',{yazi:k.metin})):null)),
      el('div',{sinif:'dugme-sira'},kapat)));
  // Oyunun kendi tuşları pencere açıkken çalışmaz
  panel.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')kapa();});
  panel.addEventListener('click',e=>{if(e.target===panel)kapa();});
  kok.append(panel);
  kapat.focus({preventScroll:true});
}
