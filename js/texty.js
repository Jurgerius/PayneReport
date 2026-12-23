// Texty písniček. Spojovník = hranice slabik, podtržítko = předložka bez vlastní slabiky.
// Pořadí: refrén, 1. sloka, refrén, 2. sloka.
const TEXTS = {
  dechovka: [
    ['Náš Payne, to je ho-va-do,', 'cé-es-ko ho o-vlád-lo,', 'hov-no, hov-no, hně-dý sen,', 'kli-ká my-ší ce-lý den!'],
    ['Payne je gra-fik, tvo-ří lo-ga,', 'vy-pa-da-jí ja-ko hov-na,', 'kli-ent ří-ká: to je krá-sa,', 'dnes-ka ve-čer bu-de ma-sa!'],
    ['Spad-lo hov-no do po-lév-ky,', 'Payne si ří-ká: to jsou švest-ky,', 'má-ma vo-lá: pojď už k_sto-lu,', 'Payne jen řve: teď hra-ju, vo-lu!'],
  ],
  diskoteka: [
    ['Payne, Payne, Payne, tak klik-ni už,', 'v_cé-es-ku má zla-tý nůž,', 'hov-no, hov-no, ru-ce výš,', 'do rá-na ho ne-vzbu-díš!'],
    ['Na plo-še má ti-síc vrs-tev,', 'hov-no ma-lo-va-né prs-tem,', 'Pho-to-shop mu za-se spad-nul,', 'tak si hned cé-es-ko zap-nul!'],
    ['Hol-ky zvou ho na par-ke-ty,', 'Payne má rad-ši ku-lo-me-ty,', 'my tan-čí-me, on tam se-dí,', 'za-dek má už ce-lý hně-dý!'],
  ],
  koleda: [
    ['Ra-duj-te se, Payne je tu,', 'na pět mi-nut vyp-nul hru,', 'hov-no sví-tí nad stře-chou,', 'hlá-sí do-bu ve-se-lou!'],
    ['Ven-ku pa-dá sníh a mrz-ne,', 'Payne se od hry ne-od-trh-ne,', 'dě-ti sta-ví sně-hu-lá-ka,', 'Payne si do-ma v_tep-le ka-ká!'],
    ['Pod strom-kem má no-vou myš-ku,', 'a v_kra-bič-ce hov-no, šiš-ku,', 'Pho-to-sho-pem přá-ní tvo-ří,', 'hov-no s_maš-lí pěk-ně ho-ří!'],
  ],
  metal: [
    ['Payne je tem-ný vlád-ce stok!', 'Cé-es-ko hrá ce-lý rok!', 'Hov-no! Čer-ný král všech jam!', 'Rush na béč-ko! Jde tam sám!'],
    ['V_hlu-bi-nách se ně-co hý-bá,', 'ne-ní to rak, ne-ní ry-ba,', 'Payne tam se-dí dvě ho-di-ny,', 'head-shot dal si do la-tri-ny!'],
    ['Dead-line ho-ří, kli-ent řve už,', 'Payne si v_kli-du brou-sí svůj nůž,', 'lo-go bu-de a-si v_pá-tek,', 'hov-no to-tiž ne-má svá-tek!'],
  ],
  country: [
    ['Payne je kov-boj z_pří-ze-mí,', 'hov-no má pod no-ha-mi,', 'krav-ské hov-no, ses-tro má,', 'cé-es-ko ho v_hrs-ti má!'],
    ['Ne-jez-dí on na svém ko-ni,', 'od žid-le mu ně-co vo-ní,', 'lo-go kres-lí je-nom le-vou,', 'pra-vou stří-lí, krá-vy ře-vou!'],
    ['Še-rif při-šel: kde je prá-ce?', 'Payne má zrov-na os-tré ma-če,', 'krá-va bu-čí, še-rif vzly-ká,', 'tak to cho-dí, tak se ří-ká!'],
  ],
  reggae: [
    ['Payne je v_kli-du, ne-spě-chá,', 'prá-ci zít-ra do-dě-lá,', 'hov-no v_kli-du, mo-ře hrá,', 'cé-es-ko hned za-pí-ná!'],
    ['Le-ží s_hov-nem na té plá-ži,', 'gra-fic-ká se kar-ta sma-ží,', 'pal-my, vl-ny, vá-nek va-ne,', 'Payne má head-shot, to se sta-ne!'],
    ['Krab mu sed-nul na my-šič-ku,', 'teď má hov-no v_ob-rá-zeč-ku,', 'kli-ent pla-tí: to je bom-ba,', 'ra-cek kři-čí: to je žum-pa!'],
  ],
};
