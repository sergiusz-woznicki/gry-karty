// Conquian. Ziarno 1 (wygrywa bot); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, wybrane: ['k45'], t: 'Remik bez trzymania dobranych kart. Musisz wyłożyć 10 kart, a masz 9. W talii nie ma 8, 9 i 10, więc po siódemce jest walet. Na początek oddajecie sobie po jednej zbędnej karcie.', pokaz: ['k45'] },
    { ruchy: [{ d: 45 }, { d: 61 }, 'pas', 'pas', 'pas', 'pas', 'pas'], log: false, wybrane: ['srodek', 'k22', 'k27', 'k28', 'k29'], t: 'Odkryta karta leży na środku. Bierzesz ją tylko wtedy, gdy od razu wykładasz z nią układ. 7♦ łączy 6♦ z J♦ Q♦ K♦ i masz pięć kart naraz. Inaczej pasujesz i dostaje ją bot.', pokaz: ['srodek', 'k22', 'k27', 'k28', 'k29'] },
    { ruchy: [{ m: [22, 27, 28, 29] }, { d: 61 }, 'pas', { m: [44, 60] }, { d: 11 }, 'pas', 'pas', 'pas'], log: false, t: 'Własne układy możesz przekładać, byle każdy został poprawny, ale do cudzych się nie dokłada. Uwaga: jeśli środkowa karta pasuje do twojego układu, bot może cię zmusić, żebyś ją dołożył.' },
    { ruchy: ['pas', 'pas', 'pas', 'pas', 'pas', 'pas', 'pas', 'pas', { m: [3, 5] }, { d: 45 }, 'pas', { u: 0 }, { d: 19 }, 'pas', { m: [51, 52] }, { d: 54 }, 'pas', 'pas', { u: 2 }], log: false, t: 'Bot wyłożył swoje pierwszy. Typowy błąd to zbierać tylko jeden układ: trzymaj otwarte dwie drogi. Karta, na którą obaj spasowali, już nie wróci, więc pamiętaj, co zeszło.' },
  ],
};
