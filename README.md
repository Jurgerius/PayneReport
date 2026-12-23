# PayneReport

Jednoduchá hra: postava vyskakuje z děr a hráč ji švihá bičem. Stačí otevřít `index.html`.

Vlastní soubory stačí přidat pod těmito názvy, kód se nemění:

| Soubor | K čemu je |
| --- | --- |
| `fotky/1.jpg`, `fotky/2.jpg`, … | Fotky obličeje, číslované od 1 bez mezer (jde i `.jpeg`, `.png`, `.webp`; PNG a WebP se berou jako výřez s průhledným pozadím) |
| `zvuky/report.mp3` | Zvuk, když postava uteče |
| `zvuky/zasah.mp3` | Zvuk při zásahu (teď prásknutí bičem, licence v `zvuky/zasah-LICENSE.txt`) |
| `zvuky/hudba-dechovka.mp3`, `hudba-diskoteka.mp3`, `hudba-koleda.mp3` | Hudba na výběr, všechny se stejným textem (zpěv: syntéza MBROLA, hlas cz2) |

Dokud soubory chybí, hra použije kreslenou postavičku a pípání.

Hra víc hráčů funguje jen ve verzi na claude.ai, protože používá její spojení mezi diváky (`room`). Jinde se hraje sólo.
