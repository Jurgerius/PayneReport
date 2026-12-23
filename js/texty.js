// Texty písniček. Spojovník = hranice slabik, podtržítko = předložka bez vlastní slabiky.
// Pořadí: refrén, 1. sloka, refrén, 2. sloka.
const TEXTS = {
  dechovka: [
    ['Hov-no, hov-no, hně-dý sen,', 'vo-níš ce-lý bo-ží den,', 'hov-no, hov-no, lás-ko má,', 'kdo tě šláp-ne, ten tě má!'],
    ['Le-ží hov-no na sil-ni-ci,', 'pa-ří se jak na pán-vi-ci,', 'mou-cha kři-čí: to je krá-sa,', 'dnes-ka ve-čer bu-de ma-sa!'],
    ['Spad-lo z_ne-be do po-lév-ky,', 'ku-chař ří-ká: to jsou švest-ky,', 'ba-bič-ka si při-dat da-la,', 'ce-lou noc pak pro-zpí-va-la!'],
  ],
  diskoteka: [
    ['Hov-no, hov-no, tan-cuj dál,', 'kdo by se té vů-ně bál?', 'Hov-no, hov-no, ru-ce výš,', 'do rá-na tu pro-tan-číš!'],
    ['Na par-ke-tu hně-dé sto-py,', 'smr-dí to až do Ev-ro-py,', 'la-se-ry a blýs-ka-vi-ce', 'a smrad ja-ko z_po-pel-ni-ce!'],
    ['Sa-ko bí-lé, bo-ty no-vé,', 'teď jsou ce-lé ho-vín-ko-vé,', 'hol-ky piš-tí, klu-ci mi-zí,', 'mou-chám smrad ten ne-ní ci-zí!'],
  ],
  koleda: [
    ['Hov-no sví-tí nad stře-chou,', 'hlá-sí do-bu ve-se-lou,', 'ra-duj-te se, li-dé, hej,', 'kdo má nos, ten při-čí-chej!'],
    ['Na-pad-lo nám v_no-ci sně-hu,', 'hov-no v_něm má svo-ji ně-hu,', 'dě-ti z_ně-ho ko-pec ma-jí,', 'na san-kách ho roz-jíž-dě-jí!'],
    ['Pod strom-kem byl ba-lík ma-lý,', 'všich-ni z_ně-ho o-mdlé-va-li,', 'ba-bič-ka si nos uc-pá-vá,', 'dě-da vo-lá: slá-va, slá-va!'],
  ],
  metal: [
    ['Hov-no! Tem-ný vlád-ce stok!', 'Vy-plou-vá k_nám kaž-dý rok!', 'Hov-no! Čer-ný král všech jam!', 'Splách-ni ho a zů-staň sám!'],
    ['V_hlu-bi-nách se ně-co hý-bá,', 'ne-ní to rak, ne-ní ry-ba,', 'mí-sa zvo-ní, vo-da stou-pá,', 'kdo teď splách-ne, ten je trou-ba!'],
    ['Blesk a hrom a tma nad měs-tem,', 'hov-no vlád-ne zlým svým ges-tem,', 'trub-ky pras-kly, ka-nál ří-čí,', 'in-sta-la-tér na-hlas kři-čí!'],
  ],
  country: [
    ['Krav-ské hov-no, zla-tý prach,', 'vo-níš mi i v_pe-ři-nách,', 'krav-ské hov-no, ses-tro má,', 'na bo-tě tě kaž-dý má!'],
    ['Je-du, je-du na svém ko-ni,', 'od o-hra-dy ně-co vo-ní,', 'klo-bouk spad-nul do té ka-še,', 'teď je hně-dý, chlou-ba na-še!'],
    ['Še-rif při-šel za-tknout krá-vu,', 'do-stal plac-kou přes svou hla-vu,', 'krá-va bu-čí, še-rif vzly-ká,', 'tak to cho-dí, tak se ří-ká!'],
  ],
  reggae: [
    ['Hov-no v_kli-du, ne-spě-chej,', 'na slu-níč-ku pěk-ně hřej,', 'hov-no v_kli-du, mo-ře hrá,', 'kaž-dá vl-na smrad svůj má!'],
    ['Le-žím s_hov-nem na té plá-ži,', 'ni-kdo mi tu ne-pře-ká-ží,', 'pal-my, vl-ny, vá-nek va-ne,', 'ten smrad už nám tu zů-sta-ne!'],
    ['Krab si na něj sed-nul měk-ce,', 'že prý se mu do-mů ne-chce,', 'ra-cek kři-čí: to je bom-ba,', 'ce-lá pláž je jed-na žum-pa!'],
  ],
};
