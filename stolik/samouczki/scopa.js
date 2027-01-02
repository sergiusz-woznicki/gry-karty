// Scopa. Ziarno 1 we dwoje, jedno rozdanie (2:2); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, wybrane: ['k39', 's23'], t: 'Zbierasz karty ze stołu. Zagrana karta zabiera równą sobie albo kilka, które razem dają tyle samo. Walet liczy się za 8, dama 9, król 10. 7♥ bierze 7♦, a ta jedna karta jest warta cały punkt.', pokaz: ['k39', 's23'] },
    { ruchy: [{ k: 39, z: [23] }, { k: 49, z: [1] }], log: false, wybrane: ['k33'], t: 'Nic nie pasuje? Karta zostaje na stole. Pamiętaj, że bot też może z niej skorzystać. Cała talia jest rozdana, więc pod koniec wiesz, co ma na ręce.', pokaz: ['k33'] },
    { ruchy: [{ k: 33, z: [] }, { k: 17, z: [33] }, { k: 52, z: [] }, { k: 36, z: [52] }, { k: 4, z: [] }, { k: 20, z: [4] }, { k: 45, z: [13] }], log: false, t: 'Na stole leży sama 6♣. Kto zabierze ostatnią kartę i zostawi pusty stół, ma scopę, czyli dodatkowy punkt. Dlatego nie zostawiaj rywalowi jednej karty ani małej sumy. Bot zaraz to wykorzysta.' },
    { ruchy: [{ k: 54, z: [6] }, { k: 22, z: [] }, { k: 43, z: [] }, { k: 53, z: [] }, { k: 5, z: [53] }, { k: 27, z: [43] }, { k: 7, z: [] }, { k: 21, z: [] }, { k: 59, z: [] }, { k: 11, z: [59] }, { k: 55, z: [7] }, { k: 37, z: [21] }, { k: 44, z: [] }, { k: 28, z: [44] }, { k: 34, z: [] }, { k: 2, z: [34] }, { k: 35, z: [] }, { k: 12, z: [22, 35] }, { k: 19, z: [] }, { k: 50, z: [] }, { k: 18, z: [50] }, { k: 38, z: [] }, { k: 3, z: [19] }, { k: 61, z: [] }, { k: 29, z: [61] }, { k: 60, z: [] }, { k: 51, z: [] }], log: false, t: 'Punkt jest za najwięcej kart, za najwięcej ♦, za 7♦ i za każdą scopę. Gracie do 11. Typowy błąd to wyrzucać ♦ i siódemki na stół. Bezpieczniej zostawić razem ponad 10, bo wtedy nikt nie weźmie wszystkiego.' },
  ],
};
