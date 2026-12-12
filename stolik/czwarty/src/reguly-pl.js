// Nazwy reguł SAYC i 2/1 z silnika -> po polsku. W nawiasie nazwa, pod którą konwencja jest znana. Brak wpisu: nazwa angielska.
const T = `
Accept Transfer To Clubs|przyjęcie transferu na trefle
Accept Transfer To Hearts|przyjęcie transferu na kiery
Accept Transfer To Spades|przyjęcie transferu na piki
Accept Transfer To Two Clubs|przyjęcie transferu na trefle
Balancing Cappelletti|Cappelletti na wznowieniu
Balancing Double|kontra wznawiająca
Balancing Double After Notrump Auction|kontra wznawiająca po licytacji bezatutowej
Balancing Double Over Raise|kontra wznawiająca po podniesieniu
Balancing Jump Suited Overcall|wejście z przeskokiem na wznowieniu
Balancing Michaels Cuebid|Michaels na wznowieniu (dwukolorówka)
Balancing Notrump Overcall|wejście BA na wznowieniu
Balancing Suited Overcall|wejście kolorem na wznowieniu
Balancing Suited Overcall Over Raise|wejście kolorem na wznowieniu po podniesieniu
Blackwood For Aces|pytanie o asy (Blackwood)
Blackwood For Kings|pytanie o króle (Blackwood)
Cappelletti|obrona po ich 1BA (Cappelletti)
Cappelletti Minor Request|pytanie o kolor młodszy (Cappelletti)
Complete Own Transfer To Hearts After Double|kiery po skontrowanym transferze
Complete Own Transfer To Spades After Double|piki po skontrowanym transferze
Correct Michaels Minor|poprawa koloru młodszego (Michaels)
Cue Bid After Takeout Double|kolor przeciwnika po własnej kontrze: silna ręka
Cue Bid Rebid After Negative Double|kolor przeciwnika po kontrze negatywnej: silna ręka
Cuebid Reponse To Negative Double|kolor przeciwnika po kontrze negatywnej: silna ręka
Cuebid Response To Standard Overcall|kolor przeciwnika: silne poparcie wejścia
Cuebid Response To Takeout Double|kolor przeciwnika: silna odpowiedź na kontrę
Default Pass|pas: nic do zgłoszenia
Delayed Support Response To Fourth Suit Forcing|późne poparcie po czwartym kolorze
Diamond Stayman Response|odpowiedź na Staymana: bez starszej czwórki
Direct Michaels Cuebid|dwukolorówka w kolorze przeciwnika (Michaels)
Direct Overcall 1NT|wejście 1BA
Extras Rebid After Cuebid Response|nadwyżka po silnej odpowiedzi
Feature Response To Two Notrump Feature Request|pokazanie figury bocznej po pytaniu 2BA
Forced Major Rebid|wymuszone powtórzenie starszego
Forced Rebid Original Suit By Opener|wymuszone powtórzenie koloru otwarcia
Forced Suit Response To Takeout Double|wymuszona odpowiedź kolorem na kontrę
Fourth Suit Response To Fourth Suit Forcing|podniesienie czwartego koloru
Free Suit Response To Takeout Double|dobrowolna odpowiedź kolorem na kontrę
Game Accept|przyjęcie inwitu: dograna
Game Forcing Unsupported Rebid By Opener|drugi kolor otwierającego, forsujący do dogranej
Game Raise After Transfer To Hearts|dograna w kiery po transferze
Game Raise After Transfer To Spades|dograna w piki po transferze
Garbage Pass Stayman Rebid|pas po słabym Staymanie
Gerber For Aces|pytanie o asy 4♣ (Gerber)
Gerber For Kings|pytanie o króle 5♣ (Gerber)
Grand Slam Force|pytanie o honory atutowe 5BA
Hearts Rebid After Spades Transfer|kiery po transferze na piki
Help Suit Game Try|inwit z prośbą o pomoc w kolorze
Invitational Unsupported Rebid By Opener|drugi kolor otwierającego, inwit
Jacoby 2NT|2BA: dograna z poparciem starszego (Jacoby)
Jacoby Transfer|transfer na starszy (Jacoby)
Jump New Suit After Takeout Double|nowy kolor z przeskokiem po własnej kontrze
Jump Notrump Response To Negative Double|BA z przeskokiem po kontrze negatywnej
Jump Notrump Response To Takeout Double|BA z przeskokiem w odpowiedzi na kontrę
Jump Raise After Takeout Double|podniesienie z przeskokiem po własnej kontrze
Jump Raise Response To Balancing Overcall|podniesienie wznowienia z przeskokiem
Jump Raise Response To Negative Double|podniesienie z przeskokiem po kontrze negatywnej
Jump Shift By Opener|nowy kolor otwierającego z przeskokiem: do dogranej
Jump Shift Responder Rebid|nowy kolor odpowiadającego z przeskokiem
Jump Shift Response To Open|nowy kolor z przeskokiem: ręka szlemowa
Jump Shift Response To Open After RHO Double|nowy kolor z przeskokiem po ich kontrze: blok
Jump Suit Response To Michaels Minor Request|kolor młodszy z przeskokiem (Michaels)
Jump Suit Response To Takeout Double|odpowiedź na kontrę z przeskokiem: inwit
Jump Two Notrump After Takeout Double|2BA z przeskokiem po własnej kontrze
Law Of Total Tricks|podniesienie według liczby atutów (prawo łącznych lew)
Lead Directing Double Of Ace Asking Response|kontra wistowa na odpowiedź o asach
Lead Directing Double Of Artificial Suit Bid|kontra wistowa na sztuczną odzywkę
Lebensohl|2BA po ich wejściu na 1BA (Lebensohl)
Long Major Slam Invitation|długi starszy, inwit do szlemika
Long Minor Game Invitation|długi młodszy, inwit do dogranej
Maximum Notrump Response To Two Notrump Feature Request|3BA: maksimum słabego otwarcia
Michaels Minor Preference|wybór koloru młodszego (Michaels)
Michaels Minor Request|pytanie o kolor młodszy (Michaels)
Michaels Simple Preference Response|wybór koloru partnera (Michaels)
Minimum Rebid After Cuebid Response|minimum po silnej odpowiedzi
Minimum Rebid Of Preempt Suit|powtórzenie koloru bloku: minimum
Minimum Response To Jacoby 2NT|minimum po 2BA (Jacoby)
Minor Game Force Rebid|kolor młodszy, forsujące do dogranej
Natural Notrump|BA naturalne
Natural Stayman Response|odpowiedź na Staymana: starsza czwórka
Natural Suited|kolor naturalny
New Minor Rebid After Jacoby Transfer|nowy młodszy po transferze
New One Level Major By Opener|starszy na poziomie jednego przez otwierającego
New Suit After Preempt|nowy kolor po bloku
New Suit After Takeout Double|nowy kolor po własnej kontrze: silna ręka
New Suit At The Three Level Over Jump Overcall|nowy kolor na poziomie trzech po ich wejściu blokującym
New Suit At The Two Level|nowy kolor na poziomie dwóch
New Suit At The Two Level After RHO Double|nowy kolor na poziomie dwóch po ich kontrze
New Suit By Opener|drugi kolor otwierającego
New Suit Response To Major Cappelletti|nowy kolor po dwukolorówce (Cappelletti)
New Suit Response To Negative Double|nowy kolor po kontrze negatywnej
New Suit Response To One Notrump Penalty Double|ucieczka w kolor po kontrze na 1BA
New Suit Response To Preempt|nowy kolor po bloku partnera
New Suit Response To Standard Overcall|nowy kolor po wejściu partnera
Non Jump Fourth Suit Forcing|czwarty kolor, sztuczny i forsujący
Non Jump Two Notrump After Takeout Double|2BA po własnej kontrze
Notrump After Preempt|BA po ich bloku
Notrump After Takeout Double|BA po własnej kontrze
Notrump Game Accept|przyjęcie inwitu: 3BA
Notrump Game Invitation|inwit do 3BA
Notrump Invitation By Opener|inwit do 3BA przez otwierającego
Notrump Jump Rebid|BA z przeskokiem w drugiej odzywce
Notrump Jump Response To Fourth Suit Forcing|BA z przeskokiem po czwartym kolorze
Notrump Opening|otwarcie BA
Notrump Rebid After Jacoby Transfer|BA po transferze: wybór dogranej
Notrump Rebid Over Two Clubs|BA po silnym 2♣
Notrump Response To Balancing Overcall|BA po wznowieniu partnera
Notrump Response To Fourth Suit Forcing|BA po czwartym kolorze: zatrzymanie
Notrump Response To Jacoby 2NT|BA po 2BA Jacoby
Notrump Response To Minor Open|BA po otwarciu młodszym
Notrump Response To Negative Double|BA po kontrze negatywnej
Notrump Response To Strong Two Clubs|2BA po silnym 2♣
Notrump Response To Takeout Double|BA w odpowiedzi na kontrę
Notrump Slam Is Remote|dograna, szlemik za daleko
One Level Negative Double|kontra negatywna na poziomie jednego
One Level New Suit Response|nowy kolor na poziomie jednego
One Level Standard Overcall|wejście kolorem na poziomie jednego
One Level Suit Opening|otwarcie jeden w kolor
One Level Takeout Double|kontra wywoławcza
Forcing Notrump Response|odpowiedź 1BA forsująca (2/1)
One Notrump Response|odpowiedź 1BA
Opener Suited Jump Rebid After Strong Two Clubs|kolor z przeskokiem po silnym 2♣
Opener Suited Rebid After Strong Two Clubs|kolor po silnym 2♣
Other Major Rebid After Stayman|drugi starszy po Staymanie
Pass After Preempt|pas po ich bloku
Pass After Signoff|pas: partner zakończył licytację
Pass After Takeout Double|pas po własnej kontrze
Pass Doubled Transfer To Hearts|pas po skontrowanym transferze na kiery
Pass Doubled Transfer To Spades|pas po skontrowanym transferze na piki
Pass Passed Hand Response|pas po otwarciu partnera, sam już spasowałeś
Pass Response Over Overcall|pas po ich wejściu
Pass Response To Limit Raise|pas po inwicie
Pass Response To Michaels Minor Request|pas po pytaniu o młodszy (Michaels)
Pass Response To One Notrump Penalty Double|pas: zostawienie kontry na 1BA
Pass Response To Preempt|pas po bloku partnera
Pass Response To Suited Open|pas: za słaba ręka na odpowiedź
Pass Stayman Response|pas po odpowiedzi na Staymana
Penalty Double Of Game Opening|kontra karna na otwarcie dograną
Penalty Pass Of Takeout Double|pas karny po kontrze wywoławczej
Preemptive Open|otwarcie blokujące
Preemptive Overcall|wejście blokujące
Quantitative Four Notrump Jump|4BA ilościowe: inwit do szlemika
Raise|podniesienie koloru partnera
Raise After Cappelletti Minor Request|podniesienie młodszego (Cappelletti)
Raise After Jump Shift Response|poparcie po odpowiedzi z przeskokiem
Raise After Takeout Double|podniesienie po własnej kontrze
Raise Of First Suit After Reverse|powrót do pierwszego koloru po rewersie
Raise Of Partners Preempt Response|poparcie koloru partnera po własnym bloku
Raise Of Reverse Suit|poparcie drugiego koloru po rewersie
Raise Over Takeout Double|podniesienie po ich kontrze
Raise Response To Major Cappelletti|podniesienie starszego (Cappelletti)
Raise Response To Negative Double|podniesienie po kontrze negatywnej
Raise Response To Standard Overcall|podniesienie wejścia partnera
Rebid First Suit After Lebensohl|powtórzenie koloru po Lebensohlu
Rebid One Notrump By Opener|1BA otwierającego: ręka zrównoważona
Rebid Own Suit After Fourth Suit Forcing|powtórzenie koloru po czwartym kolorze
Rebid Responder Suit By Responder|powtórzenie własnego koloru przez odpowiadającego
Rebid Response To Fourth Suit Forcing|powtórzenie koloru po czwartym kolorze
Rebid Suit After Second Negative|powtórzenie koloru po drugiej słabej odpowiedzi
Redouble After Doubled Stayman|rekontra po skontrowanym Staymanie
Redouble Doubled Transfer|rekontra po skontrowanym transferze
Redouble Response After RHO Takeout Double|rekontra: 10+ PH po ich kontrze
Redouble Transfer To Minor|rekontra: przejście na młodszy
Reopening Double|kontra wznawiająca otwierającego
Responder Notrump Invitation|inwit BA odpowiadającego
Responder Reverse|rewers odpowiadającego
Responder Signoff In Partners Suit|zakończenie w kolorze partnera
Response After Transfer To Clubs|odpowiedź po transferze na trefle
Response After Transfer To Two Clubs|odpowiedź po transferze na trefle
Response To Blackwood|odpowiedź: liczba asów lub króli (Blackwood)
Response To Cappelletti Minor Request|pokazanie młodszego (Cappelletti)
Response To Cappelletti Two Clubs|odpowiedź na 2♣ (Cappelletti)
Response To Cappelletti Two Diamonds|odpowiedź na 2♦ (Cappelletti)
Response To Gerber|odpowiedź: liczba asów lub króli (Gerber)
Response To Grand Slam Force|odpowiedź na pytanie o honory atutowe
Response To Jordan|odpowiedź na 2BA z poparciem (Jordan)
Response To Quantitative Four Notrump|odpowiedź na inwit 4BA
Reverse By Opener|rewers otwierającego: 17+ PH, pierwszy kolor dłuższy
Sandwich Michaels Cuebid|Michaels między ich odzywkami (dwukolorówka)
Sandwich Overcall|wejście między ich odzywkami
Second Negative|druga słaba odpowiedź po 2♣
Shape Response To Jacoby 2NT|pokazanie krótkości po 2BA (Jacoby)
Single Raise Response To Balancing Overcall|podniesienie wznowienia partnera
Slam Response To Jacoby 2NT|ręka szlemowa po 2BA (Jacoby)
Spades Rebid After Hearts Transfer|piki po transferze na kiery
Stolen Three Club Stayman|kontra zamiast Staymana
Stolen Three Heart Stayman Response|kontra zamiast odpowiedzi kierowej
Stolen Three Spade Stayman Response|kontra zamiast odpowiedzi pikowej
Stolen Two Club Stayman|kontra zamiast Staymana
Stolen Two Heart Stayman Response|kontra zamiast odpowiedzi kierowej
Stolen Two Spade Stayman Response|kontra zamiast odpowiedzi pikowej
Strong Two Clubs|silne otwarcie 2♣, sztuczne
Suit Game Is Remote|częściówka, dograna za daleko
Suit Rebid After Cappelletti Two Clubs|własny kolor po 2♣ (Cappelletti)
Suit Response To Michaels Minor Request|pokazanie młodszego (Michaels)
Suit Response To Strong Two Clubs|pozytywna odpowiedź kolorem na 2♣
Suit Slam Is Remote|dograna, szlemik za daleko
Super Accept Transfer To Hearts|przyjęcie transferu z przeskokiem: 4 kiery i maksimum
Super Accept Transfer To Spades|przyjęcie transferu z przeskokiem: 4 piki i maksimum
Support Partner Major Suit|poparcie starszego partnera
Takeout Double After Preempt|kontra wywoławcza po bloku
Takeout Double After Takeout Double|druga kontra wywoławcza: nadwyżka
Three Level Stayman|pytanie o starszą czwórkę 3♣ (Stayman)
Three Level Suit Rebid By Responder|własny kolor odpowiadającego na poziomie trzech
Three Notrump Major Response|3BA po otwarciu starszym
Three Notrump Opening|otwarcie 3BA
Two Over One Game Force|nowy kolor na poziomie dwóch: forsuje do dogranej (2/1)
Two Level Negative Double|kontra negatywna na poziomie dwóch
Two Level Standard Overcall|wejście kolorem na poziomie dwóch
Two Level Stayman|pytanie o starszą czwórkę 2♣ (Stayman)
Two Level Takeout Double|kontra wywoławcza na poziomie dwóch
Two Notrump Feature Request|2BA: pytanie o figurę boczną po słabym dwa
Two Notrump Overcall Of Weak Two|wejście 2BA po słabym dwa
Two Spades Jump Fourth Suit Forcing|2♠ jako czwarty kolor, forsujące
Two Spades Relay|2♠: słaba ręka z młodszym, partner ma dać 3♣
Unforced Rebid Original Suit By Opener|powtórzenie koloru otwarcia
Unusual 2NT|2BA: dwa kolory młodsze (Unusual)
Unusual 2 N Simple Preference Response|wybór młodszego po 2BA (Unusual)
Waiting Response To Strong Two Clubs|2♦ wyczekujące po silnym 2♣
Weak New Suit After One Notrump Response|nowy kolor po odpowiedzi 1BA: słaby
W J One Club|WJ: 1♣ polski (12-14 zrównoważone, 15-17 z treflami albo 18+)
W J One Level Suit Opening|WJ: otwarcie jeden w kolor
W J Notrump Opening|WJ: otwarcie 1BA 15-17
W J Two Clubs|WJ: 2♣ 11-14 z treflami
W J Multi|WJ: 2♦ Multi, słaba szóstka starsza
W J Two Suiter|WJ: 2♥/2♠ słaby dwukolorowiec
W J Two Notrump Minors|WJ: 2BA słaby na młodszych
W J Preemptive Open|WJ: otwarcie blokujące
W J Negative Response|WJ: 1♦ negatywne po 1♣
W J One Major Response|WJ: starsza czwórka po 1♣
W J Notrump Response To Club|WJ: bez atu po 1♣
W J Two Minor Response To Club|WJ: młodsza piątka po 1♣ (do dogranej)
W J Three Level Response To Club|WJ: kolor na poziomie trzech po 1♣
W J Response To Two Clubs|WJ: odpowiedź na 2♣
W J Response To Multi|WJ: odpowiedź na Multi
W J Response To Two Suiter|WJ: odpowiedź na dwukolorowca
W J Response To Minors|WJ: wybór młodszego po 2BA
W J Rebid After Negative|WJ: powtórzenie po 1♣ 1♦
W J Rebid After Major|WJ: powtórzenie po 1♣ i starszym
W J Answer Two Clubs Relay|WJ: odpowiedź na pytanie 2♦ po 2♣
W J Answer Multi|WJ: otwierający Multi pokazuje kolor
W J Answer Two Suiter Ask|WJ: dwukolorowiec pokazuje drugi kolor
W J Multi Rescue|WJ: Multi z kontrą, ucieczka w kolor
W J After Ask Answer|WJ: po odpowiedzi na pytanie: dograna albo 3BA
W J After Multi Weak|WJ: po słabszym Multi: 3 albo 4 w kolor partnera
W J After Strong Relay|WJ: odpowiedź na silne 2♦ po 1♣ 1♦
W J Rebid After One Notrump|WJ: powtórzenie po 1♣ 1BA
W J Rebid After Two Notrump|WJ: powtórzenie po 1♣ 2BA
W J Rebid After Two Clubs|WJ: powtórzenie po 1♣ 2♣ (do dogranej)
W J Rebid After Two Diamonds|WJ: powtórzenie po 1♣ 2♦ (do dogranej)
W J Rebid After Three Level|WJ: powtórzenie po odpowiedzi na wysokości trzech
W J Raise Hearts|WJ: podniesienie kierów (2♥, blok, 2BA z fitem, splinter)
W J Raise Spades|WJ: podniesienie pików (2♠, blok, 2BA z fitem, splinter)
W J Raise Diamonds|WJ: podniesienie karo (2♦ od 10 forsuje, 3♦ blok)
W J Opener After Fit|WJ: otwierający po podniesieniu inwit+
W J Opener After Raise|WJ: otwierający po splinterze albo bloku
W J Response Over Overcall|WJ: odpowiedź na 1♣ po wejściu przeciwnika
W J Weak Jump Over Overcall|WJ: słaby skok po 1♣ i wejściu
W J Opener Reopen|WJ: otwierający 1♣ po wejściu i pasie partnera
W J Opener Double After Interference|WJ: kontra otwierającego 18+ po wejściu
W J Strong Club After Two Notrump|WJ: silne 1♣ po 2BA partnera: 3BA
W J After Game Try|WJ: po inwicie 3 w kolor: dograna od 9
W J Responder After Fit|WJ: odpowiadający po odpowiedzi na podniesienie inwit+
N J One Level Suit Opening|Naturalny: otwarcie 1 w kolor 12-19 z czwórki, najdłuższy kolor
N J Notrump Opening|Naturalny: otwarcie BA zrównoważone bez piątki (1BA 16-19, 2BA 20-23, 3BA 24+)
N J Two Level Opening|Naturalny: otwarcie 2 w kolor od 20, forsuje
N J Raise|Naturalny: podniesienie koloru partnera z czwórką (2: 7-10, 3: 11-13)
N J New Suit|Naturalny: nowy kolor z czwórki (na jedynce od 7, na dwójce od 11), forsuje
N J One Notrump Response|Naturalny: 1BA 7-10 bez poparcia i bez koloru na jedynce
N J Strong Response|Naturalny: skok w kolor z piątki albo 2BA, od 14, do dogranej
N J Weak Takeout|Naturalny: 2 w kolor po 1BA: słaba piątka do gry
N J Response To One Notrump|Naturalny: po 1BA: 2BA 7-8, 3BA 9-14, 4 w starszy z szóstki, 6BA 15-17
N J Five Card After One Notrump|Naturalny: 3 w starszy po 1BA: piątka, 9-14, forsuje
N J Response To Two Notrump|Naturalny: po 2BA: 3BA 3-10, 4 w starszy z szóstki, 6BA 11-13
N J Five Card After Two Notrump|Naturalny: 3 w kolor po 2BA: piątka, forsuje
N J Support Two|Naturalny: po dwójce poparcie z trójki, najniżej
N J Suit After Two|Naturalny: po dwójce swój kolor z piątki, najniżej
N J Notrump After Two|Naturalny: po dwójce BA najniżej (bez poparcia i piątki)
N J Opener After Raise|Naturalny: po podniesieniu: inwit 16-17, dograna 18-19 (po skoku od 13)
N J Opener Raises Partner|Naturalny: podniesienie koloru partnera z czwórką (bez skoku 12-15, skokiem 16-19)
N J Opener Notrump|Naturalny: BA otwierającego (bez skoku 12-15, skokiem 16-19; po 1BA: 2BA 16-17, 3BA 18-19)
N J Opener New Suit|Naturalny: nowy kolor otwierającego (młodszy 12-19, starszy 16-19), forsuje
N J Opener Jump New Suit|Naturalny: nowy kolor skokiem z piątki, 16-19, forsuje
N J Opener Rebids Suit|Naturalny: powtórzenie koloru (bez skoku 12-15, skokiem 16-19)
N J Opener After Strong|Naturalny: po silnej odpowiedzi naturalnie i najniżej, do dogranej
N J Opener After Two|Naturalny: po otwarciu dwójką i odpowiedzi: naturalnie, najniżej
N J Opener After Notrump Response|Naturalny: otwierający BA po odpowiedzi: wybór dogranej
N J Responder Support|Naturalny: odpowiadający wraca do koloru partnera (bez skoku dolny przedział, skokiem górny)
N J Responder Own Suit|Naturalny: odpowiadający powtarza kolor (bez skoku dolny, skokiem górny)
N J Responder New Suit|Naturalny: odpowiadający, nowy kolor: górny przedział, forsuje
N J Responder Notrump|Naturalny: odpowiadający, BA (najniżej dolny przedział, 3BA skokiem od 13)
N J Responder Preference|Naturalny: wybór koloru partnera z dwiema kartami
N J Gerber|Naturalny: 4♣ pytanie o asy
N J Response To Gerber|Naturalny: odpowiedź na 4♣: 4♦ 0 asów, 4♥ 1, 4♠ 2, 4BA 3, 5♣ 4`;
const MAPA = new Map(T.trim().split('\n').map(w => w.split('|')));
export const regulaPL = n => MAPA.get(n) || n;
export const REGULY = MAPA;
