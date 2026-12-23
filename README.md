# Payne Report

Sbírka sedmi miniher, ve kterých jde vždycky o to samé: vrazit mu jednu. Stačí otevřít `index.html`.

Hry: Bouchání, Dortostřelnice, Fackovačka, Odpal, Piñata, Sekačka, Do rytmu.

## Vlastní soubory

Stačí je přidat pod těmito názvy, kód se nemění:

| Soubor | K čemu je |
| --- | --- |
| `fotky/1.jpg`, `fotky/2.jpg`, … | Fotky obličeje, číslované od 1 bez mezer (jde i `.jpeg`, `.png`, `.webp`; PNG a WebP se berou jako výřez s průhledným pozadím) |
| `zvuky/report.mp3` | Zvuk, když uteče nebo mineš |
| `zvuky/zasah.mp3` | Zvuk při zásahu (teď prásknutí bičem, licence v `zvuky/zasah-LICENSE.txt`) |
| `zvuky/hudba-*.mp3` | Šest písniček na výběr |

Dokud fotky a `report.mp3` chybí, hra použije kreslenou postavičku a pípnutí.

## Kód

- `js/jadro.js`: kolo, skóre, hráči, síť a menu. Nahoře je popsané, co musí umět nová hra.
- `js/hry/`: jednotlivé hry, každá v jednom souboru.
- `js/zvuk.js`, `js/texty.js`: zvuky, hudba a karaoke.

Hra víc hráčů funguje jen ve verzi na claude.ai, protože používá její spojení mezi diváky (`room`). Jinde se hraje sólo.

Hudba: doprovod FluidSynth se zvukovou bankou FluidR3 GM (Frank Wen, licence MIT), zpěv syntéza MBROLA, hlas cz2 (licence omezuje komerční použití).
