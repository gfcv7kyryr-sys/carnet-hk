// ====== MISE EN PAGE DES IMAGES, lieu par lieu (v2) ======
// vis : portrait | arch | polaroid | square | postcard | duo | trio | strip | specimen
// Règles : jamais de rognage des illustrations (format 4:5 respecté), l'objet détouré
// ne répète jamais le sujet de l'image principale.
const VIS={
 // J1
 "Le parc de Kowloon":{thumb:'O_flamant',vis:'square',img:'C17',obj:'O_plume'},
 "La jonque Aqua Luna":{thumb:'O_junk',vis:'polaroid',img:'B118',obj:'O_tasse'},
 "L'avenue des Stars":{vis:'portrait',img:'N_stars',obj:'O_main',objl:null},
 "La baie illuminée":{thumb:'O_hkbay',vis:'arch',img:'B091',obj:'O_encens'},
 // J2
 "Le Star Ferry":{thumb:'O_ferry',vis:'postcard',img:'B121',obj:'O_bouee',card:"Bons baisers de la baie !"},
 "Le Peak Tram":{thumb:'O_peak',vis:'polaroid',img:'B122',obj:'O_chaise'},
 "L'escalator géant":{vis:'portrait',img:'B135',obj:'O_escal'},
 "Le temple Man Mo":{thumb:'O_spirale',vis:'trio',imgs:['B136','B051','B058'],obj:'O_callig'},
 "Le Monster Building":{thumb:'O_monster',vis:'arch',img:'B132',obj:'O_linge'},
 "Le tram Ding Ding":{thumb:'O_dingding',vis:'portrait',img:'B045',obj:'O_cloche'},
 "Causeway Bay":{thumb:'O_neon',vis:'portrait',img:'B133',obj:'O_canon'},
 // J3
 "Le temple Wong Tai Sin":{thumb:'O_wts',vis:'polaroid',img:'N_wts',obj:'O_lapin'},
 "Le jardin Nan Lian":{thumb:'O_nanlian',vis:'arch',img:'B140',obj:'O_bonsai'},
 "Les Dix Mille Bouddhas":{vis:'portrait',img:'B139',obj:'O_pagode'},
 "La rue des poissons rouges":{vis:'polaroid',img:'N_goldfish',obj:'O_goldfish'},
 "Le marché de Temple Street":{thumb:'O_etal',vis:'duo',img:'B137',img2:'B060',obj:'O_lantpoisson'},
 // J4
 "La place du Sénat":{thumb:'O_paves',vis:'arch',img:'B127',obj:'O_azulejo'},
 "Les ruines de Saint-Paul":{thumb:'O_stpaul',vis:'duo',img:'B128',img2:'B052',obj:'O_lion'},
 "Le village de Taipa":{vis:'portrait',img:'B130',obj:'B020'},
 "La tour Eiffel de Macao":{thumb:'O_eiffel',vis:'postcard',img:'B080',obj:null,card:"Bons baisers de « Paris », à Macao !"},
 "La tartelette portugaise":{vis:'specimen',img:'B019',obj:null,thumb:'B019'},
 // J5
 "Le train à grande vitesse":{thumb:'O_tgv',vis:'portrait',img:'B143',obj:'B037'},
 "L'opéra de Canton":{thumb:'O_opera',vis:'arch',img:'B103',obj:'O_galets'},
 "La tour de Canton":{thumb:'O_canton',vis:'square',img:'C09',obj:null},
 "La rivière des Perles":{thumb:'O_bateau',vis:'arch',img:'B151',obj:'O_perle'},
 // J6
 "Les pandas géants":{thumb:'O_panda',vis:'arch',img:'B110',obj:'B069'},
 "Le safari en petit train":{vis:'portrait',img:'N_safari',obj:'C42',thumb:'O_safari'},
 "Les rouleaux de riz":{vis:'specimen',img:'B066',obj:null,thumb:'B066'},
 // J7
 "Le drone livreur":{thumb:'O_drone',vis:'portrait',img:'B086',obj:'B034'},
 "Les robots":{vis:'polaroid',img:'B087',obj:'O_robotdog'},
 "Le robotaxi":{thumb:'O_robotaxi',vis:'arch',img:'B108',obj:'C06'},
 "La librairie Zhongshuge":{vis:'portrait',img:'B090',obj:'O_livres'},
 "Le spectacle des tours":{thumb:'O_shenzhen',vis:'postcard',img:'B166',obj:null,card:"Ce soir, les tours ont dansé !"},
 // J8
 "Les Cinq Béliers":{thumb:'O_beliers',vis:'arch',img:'B104',obj:'O_riz'},
 "L'académie Chen":{thumb:'O_chen',vis:'portrait',img:'B149',obj:'O_pinceau'},
 "Le dim sum de Panxi":{vis:'polaroid',img:'B147',obj:'B071'},
 "L'île de Shamian":{thumb:'O_shamian',vis:'portrait',img:'B099',obj:'O_feuille'},
 "Le lait à double peau":{vis:'specimen',img:'B023',obj:null,thumb:'B023'},
 "La rue de Pékin":{vis:'duo',img:'B105',img2:'B106',obj:'O_brique'},
 // J9
 "Le train vers Yangshuo":{thumb:'O_tgv',vis:'portrait',img:'B009',obj:'O_karst'},
 "La vieille rue de Xingping":{thumb:'O_xingping',vis:'arch',img:'B008',obj:'O_chapeau'},
 "Le paysage du billet":{vis:'polaroid',img:'B155',obj:'C05',stamp:null},
 "Les pêcheurs aux cormorans":{thumb:'O_cormoran',vis:'portrait',img:'t075',obj:'O_lanterne'},
 // J10
 "La vieille scène d'opéra":{vis:'polaroid',img:'B092',obj:'O_masque'},
 "Le banian griffe de dragon":{thumb:'O_banian',vis:'portrait',img:'t071',obj:null},
 "Le pont Dailong":{thumb:'O_pont',vis:'arch',img:'t080',obj:'O_liane'},
 "La rue Anle":{vis:'portrait',img:'t077',obj:'B012'},
 // J11
 "La colline Xianggong":{thumb:'O_jumelles',vis:'arch',img:'t069',obj:null},
 "Le retour en train":{thumb:'O_tgv',vis:'polaroid',img:'B116',obj:null},
 // J12
 "Les manèges":{vis:'portrait',img:'B114',obj:'O_passeport'},
 "Le spectacle du soir":{vis:'portrait',img:'N_fete',obj:'O_fusee'},
 // J13
 "Le téléphérique Ngong Ping 360":{vis:'portrait',img:'B050',obj:'B181'},
 "Le Grand Bouddha":{thumb:'O_bouddha',vis:'duo',img:'B163',img2:'B057',cap2:'le monastère Po Lin',obj:null},
 "Le village de Tai O":{thumb:'O_taio',vis:'polaroid',img:'B164',obj:'O_poissonsec'},
 "L'envol":{vis:'arch',img:'B161',obj:'O_avion'}
};
const HERO={1:'B173',2:'N_j2',6:'N_j6',4:'B048',5:'B098',7:'N_sz',8:'B096',9:'B113',10:'N_hy',13:'B115'};
const DESTIMG={4:'B126',5:'B148',7:'B084',9:'B156'};

// ====== XIAO LONG : poses par lieu et par ouverture ======
const PLACEXL={"Le parc de Kowloon":'X_flamingo',"L'avenue des Stars":'X_kungfu',"Le Star Ferry":'X_sailor',"Le temple Man Mo":'X_sneeze',
 "Le Monster Building":'X_linge',"Le temple Wong Tai Sin":'X_kaucim',"La rue des poissons rouges":'X_bag',"La place du Sénat":'X_tiles',
 "La tour Eiffel de Macao":'X_beret',"La tartelette portugaise":'X_tart',"Le train à grande vitesse":'X_ticket',"La tour de Canton":'X_tower',
 "Les pandas géants":'X_bamboo',"Le drone livreur":'X_drone',"La librairie Zhongshuge":'X_book',"Les Cinq Béliers":'X_ram',
 "Le dim sum de Panxi":'X_tea',"Le lait à double peau":'X_jelly',"Les pêcheurs aux cormorans":'X_cormo',
 "Le banian griffe de dragon":'X_banian',"La rue Anle":'X_douchi',"Le Grand Bouddha":'X_steps',"L'envol":'X_plane',"Les manèges":'X_carousel',"La colline Xianggong":'X_photo',"La rue de Pékin":'X_glass'};
const OPENXL={1:'X_plane',2:'X_rope',3:'X_tea',4:'X_stamp',5:'X_sit',6:'X_roar',7:'X_robot',8:'X_eat',9:'X_ticket',10:'X_tiles',11:'X_steps',12:'X_ram',13:'X_kungfu'};
const DESTXL=['X_sit','X_cyclo','X_ram','X_drone','X_cormo'];

const MAPS={1:'N_map_hk',4:'N_map_mo',5:'N_map_ca',7:'N_map_sz',9:'N_map_gx'};
const HEROPOS={6:'12%',2:'30%'};
