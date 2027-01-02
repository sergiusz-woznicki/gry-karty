// Feast Regale. Ziarno 1 (wygrana); ruchy z rady bota.
export default {
  start: { wariant: 'cierpliwosc' },
  kroki: [
    { z: 1, t: 'Sadzasz dwanaście figur przy stole. Na końcu wszystkie mają być zadowolone. Pod każdą widać, czego jej brakuje. Kolejność nadchodzących potraw i gości znasz od początku, leży na dole.', pokaz: ['info:0'] },
    { t: 'Król chce krzesła nie niższego niż u sąsiadów. Dama nie chce innej damy obok, za to trzech kart swojego koloru wokół. Walet potrzebuje krzesła do 5 i damy obok. Sąsiedzi to lewy, prawy i ten naprzeciwko.' },
    { wybrane: ['m8'], t: 'Na zmianę kładziesz potrawę i gościa. Potrawa może stać się nowym krzesłem albo zakryć kartę na stole. 7♠ kładziesz na krześle 10♥, więc krzesło będzie teraz miało 7.', pokaz: ['m8'] },
    { ruchy: [{ k: 55, d: 'm8' }], log: false, wybrane: ['k61', 'm10'], t: 'Po każdej karcie możesz przesadzić jednego gościa w jej kolorze. Położyłeś 7♠, więc ruszasz pika: K♠ idzie na 9♣. Tam jest od razu zadowolony.', pokaz: ['k61', 'm10'] },
    { ruchy: [{ g: 61, d: 'm10' }, { k: 27, d: 'm3' }, { k: 10, d: 'p2' }, { g: 11, d: 'm1' }, { k: 28, d: 'm8' }, { g: 27, d: 'm9' }, { k: 51, d: 'p0' }, { g: 59, d: 'm3' }, { k: 12, d: 'm11' }, 'bez', { k: 53, d: 'p0' }, 'bez', { k: 13, d: 'm0' }, 'bez', { k: 26, d: 'p2' }, 'bez', { k: 44, d: 'm5' }, { g: 45, d: 'm7' }, { k: 1, d: 'm6' }, 'bez', { k: 43, d: 'm4' }, 'bez', { k: 39, d: 'm6' }, { g: 44, d: 'm6' }], log: false, t: 'Jedenastu zadowolonych, a na K♦ czeka krzesło 7♦. Pod koniec sprawdzaj, jakie kolory jeszcze przyjdą: tylko tych gości da się przesadzić.', pokaz: ['m5'] },
    { ruchy: [{ k: 29, d: 'm5' }], log: false, t: 'Cała dwunastka zadowolona. Typowy błąd to zostawić damy na koniec: są cztery i nie mogą siedzieć obok siebie, więc zacznij od nich. Dziewiątki i dziesiątki trzymaj dla królów, asy, trójki i piątki dla waletów.' },
  ],
};
