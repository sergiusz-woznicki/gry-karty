// Gry Stolika. Pierwsza grupa (Brydż) stoi na górze strony głównej; resztę build.mjs układa w rodziny z info/_spis.txt (wpis po pliku zasad i nazwie).
// Gra = nazwa pliku w gry/ (bez .js); gotowa: osobny projekt z własną budową. dane: wiersz jak w _spis.txt, gdy gry tam nie ma.
export const SPIS = [
  { grupa: 'Brydż', gry: [{ gotowa: true, id: 'brydz', nazwa: 'Brydż', krotko: 'Prawdziwy brydż: ty i trzy boty, licytacja, rober, chicago, porównawczy, analiza', dane: '1 os, 52k, długa, K. LEW LIC. Miary: 1·5·6 +6. Autor/źródło: gra tradycyjna.' }, 'automa', 'minibridge', 'openwhist', 'dwoje'] },
  { grupa: 'Lewowe', gry: ['polbrydz', 'slim', 'ninety', 'german', 'ducksoup', 'vidrasso', 'dilemma', 'schnapsen', 'ohhell', 'kierki', 'trzy58', 'spades', 'turnover', 'lonely', 'skat', 'oficer', 'piecset', 'tysiac', 'pikieta', 'bezik', 'crew', 'cross'] },
  { grupa: 'W pojedynkę', gry: ['emissary', 'optrita', 'rats', 'area52', 'capture', 'stosy', 'mahjong', 'freecell', 'bisley', 'castle', 'blackhole', 'samotnik', 'wiatrak', 'jacks', 'feast', 'spies', 'clubfight', 'swamp', 'alpine', 'skyway', 'loot', 'baza', 'scoundrel', 'revolt', 'regicide', 'zamki', 'gridcannon', 'gongor'] },
  { grupa: 'Inne', gry: ['scopa', 'kasyno', 'skitgubbe', 'front', 'duel52', 'mgla', 'lancuch', 'gops', 'rozkaz', 'kamienice', 'patroni', 'paparazzi', 'galapagos', 'packs', 'industry', 'court', 'olm', 'hex', 'cardello', 'dwor', 'snake', 'melders', 'quarters', 'puzzlepoker', 'saint', 'seven', 'shadow', 'sasiedzi', 'zaciag', 'pogranicze', 'cuttle', 'rzedy', 'poker', 'concerto', 'rownolegly', 'lampart', 'kwadrat', 'delfy', 'eleusis', 'russian'] },
  { grupa: 'Układanie', gry: ['machiavelli', 'machlewy', 'haggis', 'crisps', 'less3', 'tichu', 'gin', 'rynek', 'conquian', 'kanasta', 'bigtwo', 'mahjongk'] },
];
