// Gin. Ziarno 1, jedno rozdanie (bot puka 1:6); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: ['pas', 'pas', 'stos', 26], log: false, t: 'Zbierasz na ręce trójki i ciągi w kolorze, a reszta to luźne karty. W turze bierzesz kartę ze stosu albo odrzuconą przez bota i jedną odrzucasz. 10♦ pasuje do J♦ i Q♦.', pokaz: ['r:odrzut'] },
    { ruchy: ['odrzut'], log: false, wybrane: ['k11'], t: 'Ciąg 10♦ J♦ Q♦ gotowy, luźnych jest mniej. Odrzucasz kartę, która nie łączy się z niczym, najlepiej wysoką. Układów nie wykładasz, trzymasz je do końca. Bot też widzi, co bierzesz.', pokaz: ['k11'] },
    { ruchy: [11, 'stos', 12, 'stos'], log: false, t: 'Pukasz, gdy po odrzuceniu masz najwyżej dwie luźne karty. Wtedy obaj wykładacie, rywal dokłada swoje luźne do twoich układów i liczycie różnicę. Zero luźnych to gin z premią.', pokaz: ['puk'] },
    { ruchy: [60, 'stos', 59, 'stos', 45, 'stos', 4, 'stos', 20, 'stos', 13, 'stos', 36, 'stos', 37, 'stos', 44, 'odrzut', { k: 40, puk: 1 }], log: false, t: 'Bot zapukał z jedną luźną, tobie zostało sześć: 5 punktów dla niego. Typowy błąd to czekać na gina: pukaj, gdy tylko możesz. Karty od 5 do 9 łączą się najłatwiej, wysokie oddawaj wcześnie.' },
  ],
};
