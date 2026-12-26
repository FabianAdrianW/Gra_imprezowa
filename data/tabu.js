// Tabu: kategoria -> lista "HASŁO|zakazane1,zakazane2,zakazane3,zakazane4,zakazane5"
// poziom: 1 łatwe, 2 średnie, 3 trudne
window.TABU = [
{ id:'dom', name:'Dom i codzienność', lvl:1, cards:`
Lodówka|zimno,kuchnia,jedzenie,chłodzić,zamrażarka
Pralka|ubrania,prać,brudne,bęben,proszek
Odkurzacz|kurz,sprzątać,dywan,ssać,podłoga
Poduszka|spać,łóżko,głowa,miękka,pierze
Parasol|deszcz,mokro,otworzyć,chronić,pogoda
Klucz|zamek,drzwi,otwierać,brelok,zamykać
Lustro|odbicie,patrzeć,szkło,łazienka,twarz
Budzik|rano,dzwonić,wstawać,zegar,sen
Szczoteczka do zębów|zęby,pasta,myć,usta,łazienka
Kanapa|siedzieć,salon,meble,wygodna,leżeć
Okno|szyba,widok,otwierać,firanka,parapet
Schody|stopnie,góra,dół,piętro,winda
Ręcznik|wycierać,kąpiel,mokry,łazienka,frotte
Czajnik|woda,gotować,herbata,gwizdać,elektryczny
Śmietnik|śmieci,wyrzucać,kosz,worek,odpady
Garnek|gotować,zupa,kuchnia,pokrywka,kuchenka
Żelazko|prasować,ubrania,gorące,zagniecenia,deska
Pilot|telewizor,przyciski,kanał,zmieniać,kanapa
Kalendarz|data,dni,miesiąc,rok,ściana
Świeczka|ogień,knot,wosk,światło,palić
Kran|woda,odkręcać,umywalka,cieknie,zlew
Zasłona|okno,firana,słońce,ciemno,materiał
Wieszak|ubrania,szafa,kurtka,wieszać,haczyk
Dzwonek|drzwi,goście,dźwięk,dzwonić,przycisk
Portfel|pieniądze,karta,kieszeń,skóra,banknoty
Okulary|wzrok,oczy,szkła,widzieć,oprawki
Klapki|stopy,basen,lato,buty,japonki
Piżama|spać,noc,ubranie,łóżko,koszula
Wycieraczka|buty,drzwi,błoto,wejście,wycierać
Mikrofalówka|podgrzewać,kuchnia,jedzenie,minuta,talerz
Kosmetyczka|makijaż,torebka,szminka,kosmetyki,podróż
Plecak|szkoła,nosić,plecy,książki,wycieczka
Zapałki|ogień,pudełko,zapalać,draska,palić
Prysznic|kąpiel,woda,łazienka,myć,słuchawka
Dywan|podłoga,salon,miękki,odkurzać,perski
`},
{ id:'jedzenie', name:'Jedzenie i picie', lvl:1, cards:`
Pizza|włoska,ser,ciasto,dostawa,pepperoni
Pierogi|ruskie,mięso,kapusta,ciasto,lepić
Kawa|kofeina,espresso,filiżanka,mleko,rano
Czekolada|słodka,kakao,tabliczka,mleczna,gorzka
Lody|zimne,wafelek,gałka,lato,śmietankowe
Bigos|kapusta,kiełbasa,polski,gotować,myśliwski
Kanapka|chleb,masło,szynka,ser,śniadanie
Jajecznica|jajka,patelnia,śniadanie,smażyć,szczypiorek
Rosół|zupa,niedziela,makaron,kura,babcia
Sushi|ryż,ryba,japońskie,pałeczki,wodorosty
Hamburger|bułka,mięso,McDonald's,fast food,frytki
Popcorn|kino,kukurydza,prażyć,maślany,słony
Pączek|tłusty czwartek,lukier,nadzienie,róża,słodki
Herbata|czajnik,liście,cytryna,torebka,zielona
Sernik|ser,ciasto,biały,deser,rodzynki
Naleśnik|ciasto,patelnia,dżem,zwijać,mąka
Arbuz|czerwony,pestki,lato,zielony,soczysty
Banan|żółty,małpa,skórka,owoc,tropiki
Cytryna|kwaśna,żółta,sok,herbata,owoc
Ziemniak|kartofel,frytki,ziemia,purée,obierać
Spaghetti|makaron,sos,włoskie,bolognese,nitki
Kotlet schabowy|mięso,panierka,obiad,ziemniaki,tłuc
Żurek|zupa,jajko,kiełbasa,Wielkanoc,zakwas
Miód|pszczoły,słodki,słoik,złoty,ul
Szarlotka|jabłka,ciasto,cynamon,deser,kruche
Frytki|ziemniaki,smażone,ketchup,olej,fast food
Kebab|mięso,sos,turecki,bułka,ostry
Ogórek kiszony|zielony,słoik,kwaśny,sól,koper
Rogal świętomarciński|Poznań,listopad,mak,rogal,11
Woda gazowana|bąbelki,butelka,pić,musująca,mineralna
Lemoniada|cytryna,napój,cukier,lato,orzeźwiająca
Grzybowa|zupa,las,borowiki,wigilia,śmietana
Truskawka|czerwona,owoc,lato,śmietana,pestki
Gofry|bita śmietana,deser,wafel,nadmorski,kratka
Masło|chleb,smarować,żółte,kostka,mleko
Makowiec|mak,ciasto,święta,zawijany,Boże Narodzenie
`},
{ id:'zwierzeta', name:'Zwierzęta', lvl:1, cards:`
Pies|szczekać,hau,przyjaciel,kość,smycz
Kot|miau,mruczeć,myszy,sierść,wąsy
Słoń|trąba,duży,szary,kły,Afryka
Żyrafa|szyja,długa,łaty,Afryka,wysoka
Pingwin|lód,ptak,czarno-biały,Antarktyda,chodzić
Krowa|mleko,muu,łaty,pastwisko,rogi
Pszczoła|miód,ul,żądło,bzyczeć,kwiaty
Lew|król,grzywa,dżungla,ryczeć,kot
Wąż|syczeć,jad,pełzać,długi,łuski
Koń|ihaha,jeździć,siodło,kopyta,grzywa
Kangur|Australia,skakać,torba,młode,ogon
Sowa|noc,ptak,huhu,mądra,oczy
Delfin|morze,inteligentny,ssak,pływać,płetwa
Żółw|skorupa,wolny,pancerz,gad,stary
Wiewiórka|orzechy,ogon,drzewo,ruda,park
Bocian|klekotać,gniazdo,dzieci,przynosi,Polska
Pająk|sieć,osiem,nogi,mucha,owad
Rekin|ząb,ocean,płetwa,niebezpieczny,ryba
Motyl|skrzydła,kolorowy,gąsienica,kwiat,latać
Jeż|kolce,las,mały,zwijać,jabłko
Krokodyl|zęby,rzeka,zielony,gad,łzy
Małpa|banan,drzewo,goryl,skakać,dżungla
Świnia|chrum,różowa,błoto,ryj,wieprzowina
Kogut|kukuryku,rano,kura,grzebień,podwórko
Wilk|wataha,wyć,las,szary,Czerwony Kapturek
Niedźwiedź|miś,miód,sen zimowy,brunatny,las
Biedronka|kropki,czerwona,owad,sklep,skrzydła
Zebra|paski,czarno-białe,koń,Afryka,przejście
Papuga|mówić,kolorowa,ptak,powtarzać,klatka
Chomik|kołowrotek,mały,policzki,gryzoń,klatka
Mrówka|mrowisko,mała,pracowita,owad,kolonia
Ślimak|muszla,wolny,czułki,śluz,deszcz
Foka|morze,uszy,biała,lód,ssak
Kret|kopać,ziemia,ślepy,kopiec,ogród
Lis|rudy,chytry,ogon,las,kura
`},
{ id:'zawody', name:'Zawody i ludzie', lvl:1, cards:`
Lekarz|szpital,chory,leczyć,recepta,pacjent
Nauczyciel|szkoła,uczniowie,lekcja,klasa,uczyć
Strażak|ogień,gasić,wóz,syrena,pożar
Policjant|mandat,przestępca,radiowóz,prawo,mundur
Kucharz|gotować,kuchnia,restauracja,czapka,jedzenie
Pilot|samolot,latać,kokpit,lotnisko,kapitan
Fryzjer|włosy,strzyc,nożyczki,salon,fryzura
Listonosz|listy,poczta,paczka,skrzynka,dostarczać
Dentysta|zęby,borować,ból,plomba,fotel
Rolnik|pole,traktor,wieś,krowy,zboże
Piekarz|chleb,piec,bułki,mąka,rano
Kelner|restauracja,zamówienie,napiwek,taca,podawać
Programista|komputer,kod,aplikacja,informatyk,pisać
Malarz|obraz,pędzel,farby,płótno,artysta
Hydraulik|rury,woda,kran,cieknie,naprawiać
Mechanik|samochód,naprawiać,warsztat,silnik,klucz
Aktor|film,teatr,rola,grać,scena
Sędzia|sąd,wyrok,młotek,prawo,toga
Ratownik|basen,plaża,tonąć,ratować,gwizdek
Kierowca|samochód,jechać,kierownica,prawo jazdy,droga
Sprzedawca|sklep,kasa,klient,sprzedawać,lada
Astronauta|kosmos,rakieta,skafander,księżyc,NASA
Weterynarz|zwierzęta,leczyć,pies,kot,lekarz
Detektyw|śledztwo,zagadka,Sherlock,lupa,przestępca
Górnik|kopalnia,węgiel,Śląsk,kilof,podziemia
Kosmonauta|kosmos,rakieta,ZSRR,stacja,orbita
Żołnierz|wojsko,mundur,karabin,armia,wojna
Pielęgniarka|szpital,zastrzyk,lekarz,chory,opieka
Fotograf|zdjęcia,aparat,sesja,obiektyw,flesz
Bibliotekarz|książki,wypożyczać,cisza,półki,czytelnik
Taksówkarz|taxi,kurs,licznik,pasażer,jechać
Księgowy|liczby,podatki,faktury,firma,bilans
Architekt|budynek,projekt,plan,dom,rysunek
Influencer|Instagram,obserwujący,reklama,internet,content
Youtuber|filmiki,kanał,subskrypcje,internet,nagrywać
`},
{ id:'miejsca', name:'Miejsca i podróże', lvl:1, cards:`
Lotnisko|samolot,odprawa,bagaż,lot,terminal
Plaża|piasek,morze,słońce,opalać,ręcznik
Szpital|lekarz,chory,karetka,oddział,pielęgniarka
Kino|film,ekran,popcorn,bilet,sala
Biblioteka|książki,wypożyczać,cisza,czytać,półki
Zoo|zwierzęta,klatki,lew,bilet,wybieg
Kościół|msza,ksiądz,modlić,ołtarz,niedziela
Wieża Eiffla|Paryż,Francja,stal,wysoka,zabytek
Góry|szczyt,wspinać,Tatry,wysokie,szlak
Pustynia|piasek,gorąco,wielbłąd,Sahara,oaza
Wyspa|woda,ocean,otoczona,ląd,bezludna
Siłownia|ćwiczyć,ciężary,mięśnie,trening,karnet
Supermarket|zakupy,koszyk,kasa,półki,sklep
Hotel|pokój,nocleg,recepcja,wakacje,gwiazdki
Dworzec|pociąg,peron,bilet,odjazd,podróż
Szkoła|uczniowie,lekcje,nauczyciel,klasa,przerwa
Kraków|Wawel,smok,miasto,Rynek,królowie
Zakopane|Tatry,Krupówki,góry,narty,Giewont
Gdańsk|morze,Neptun,Solidarność,stocznia,Pomorze
Wenecja|Włochy,gondola,kanały,woda,maski
Egipt|piramidy,faraon,Nil,pustynia,Kair
Nowy Jork|USA,Manhattan,Statua Wolności,wieżowce,Big Apple
Las|drzewa,grzyby,zwierzęta,zielony,spacer
Basen|pływać,woda,kąpielówki,ratownik,chlor
Park rozrywki|karuzela,rollercoaster,atrakcje,bilet,Disneyland
Cmentarz|groby,znicze,zmarli,Wszystkich Świętych,pomnik
Muzeum|eksponaty,zabytki,sztuka,zwiedzać,wystawa
Stadion|mecz,piłka,kibice,trybuny,boisko
Apteka|leki,recepta,farmaceuta,tabletki,syrop
Więzienie|krata,cela,skazany,strażnik,wyrok
Japonia|Tokio,sushi,samuraj,Azja,anime
Bałtyk|morze,Polska,plaża,Hel,bursztyn
Rzym|Włochy,Koloseum,Watykan,papież,stolica
Londyn|Anglia,Big Ben,królowa,Tamiza,stolica
Mazury|jeziora,żagle,Polska,Giżycko,kraina
`},
{ id:'sport', name:'Sport i hobby', lvl:2, cards:`
Piłka nożna|gol,bramka,mecz,Lewandowski,boisko
Siatkówka|siatka,piłka,zagrywka,blok,drużyna
Skoki narciarskie|skocznia,Małysz,narty,Zakopane,odległość
Szachy|król,hetman,plansza,mat,figury
Tenis|rakieta,kort,Świątek,piłka,serw
Koszykówka|kosz,NBA,piłka,rzut,Jordan
Boks|rękawice,ring,cios,nokaut,walka
Pływanie|basen,woda,kraul,styl,czepek
Maraton|bieg,42,kilometry,meta,długi
Rower|pedały,koła,jechać,kierownica,Tour de France
Wędkarstwo|ryby,wędka,jezioro,haczyk,łowić
Joga|ćwiczenia,mata,medytacja,asana,rozciąganie
Taniec|muzyka,parkiet,partner,ruch,balet
Golf|kij,dołek,piłeczka,pole,trawa
Narty|stok,śnieg,zjeżdżać,kijki,wyciąg
Olimpiada|medal,igrzyska,sportowcy,koła,złoto
Kręgle|kula,pionki,strike,tor,rzucać
Gra w karty|talia,poker,as,tasować,rozdanie
Puzzle|elementy,układać,obrazek,kawałki,pudełko
Ogrodnictwo|kwiaty,ziemia,ogród,sadzić,podlewać
Szydełkowanie|włóczka,robótki,babcia,szal,dziergać
Wspinaczka|ściana,lina,góry,chwyty,uprząż
Surfing|deska,fale,ocean,pływać,plaża
Karaoke|śpiewać,mikrofon,piosenka,tekst,bar
Gry planszowe|kostka,plansza,pionki,Monopoly,rodzina
Hokej|lód,krążek,kij,łyżwy,bramka
Rzut oszczepem|lekkoatletyka,rzucać,dzida,odległość,stadion
Skok o tyczce|lekkoatletyka,poprzeczka,kij,wysoko,skakać
Formuła 1|wyścigi,bolid,Kubica,tor,pit stop
Fitness|siłownia,ćwiczenia,aerobik,kondycja,trener
Kolarstwo|rower,wyścig,peleton,Tour de France,etap
Żeglarstwo|żagle,jacht,wiatr,Mazury,łódź
Kibic|mecz,drużyna,szalik,doping,stadion
Sędzia piłkarski|gwizdek,kartka,mecz,faul,spalony
Rzut karny|jedenastka,bramkarz,piłka,strzał,faul
`},
{ id:'kultura', name:'Film, muzyka, bajki', lvl:2, cards:`
Harry Potter|czarodziej,Hogwart,różdżka,blizna,Rowling
Kopciuszek|pantofelek,bal,książę,macocha,północ
Titanic|statek,góra lodowa,DiCaprio,tonąć,film
Gwiezdne wojny|Star Wars,Vader,miecz świetlny,Jedi,kosmos
Shrek|ogr,zielony,osioł,Fiona,bagno
Wiedźmin|Geralt,Sapkowski,potwory,miecz,Netflix
Chopin|pianista,kompozytor,Fryderyk,mazurki,Żelazowa Wola
Mona Lisa|obraz,Leonardo,uśmiech,Luwr,da Vinci
Opera|śpiew,scena,aria,teatr,soprano
Gitara|struny,instrument,grać,rock,akordy
Pianino|klawisze,instrument,fortepian,grać,Chopin
Kreskówka|bajka,animacja,rysunkowa,dzieci,telewizja
Superman|bohater,peleryna,latać,Clark Kent,kryptonit
Batman|nietoperz,Gotham,Joker,bohater,maska
Królewna Śnieżka|krasnoludki,jabłko,lustro,macocha,siedem
Pan Tadeusz|Mickiewicz,epopeja,Soplica,Litwa,lektura
Bolek i Lolek|bajka,polska,bracia,kreskówka,przygody
Kevin sam w domu|święta,film,rodzina,złodzieje,Macaulay
Eurowizja|konkurs,piosenka,kraje,punkty,Europa
Rap|hip-hop,raper,rymy,bit,muzyka
Disco polo|muzyka,wesele,Zenek,disco,polskie
Teatr|scena,aktor,sztuka,kurtyna,przedstawienie
Komiks|obrazki,dymki,rysunki,superbohater,historia
Netflix|seriale,filmy,streaming,subskrypcja,oglądać
Oskar|nagroda,film,statuetka,Hollywood,aktor
Smerfy|niebieskie,Gargamel,grzyb,Papa Smerf,bajka
Myszka Miki|Disney,mysz,uszy,Minnie,bajka
Romeo i Julia|Szekspir,miłość,trucizna,Werona,balkon
Mały Książę|lis,róża,planeta,Saint-Exupéry,baobab
Muminki|troll,Finlandia,Dolina,Włóczykij,bajka
Pokemon|Pikachu,złapać,kieszonkowe,stwory,Ash
Minecraft|bloki,gra,kopać,budować,Creeper
Mario|hydraulik,Nintendo,grzyb,wąsy,księżniczka
Beatlesi|zespół,Liverpool,Lennon,McCartney,czwórka
Ballada|piosenka,powolna,wiersz,Mickiewicz,romantyczna
`},
{ id:'technika', name:'Nauka i technika', lvl:2, cards:`
Internet|sieć,strony,Wi-Fi,online,przeglądarka
Smartfon|telefon,ekran,aplikacje,dotykowy,iPhone
Rakieta|kosmos,start,NASA,lecieć,silnik
Robot|maszyna,android,mechaniczny,sztuczny,metal
Laptop|komputer,przenośny,klawiatura,ekran,bateria
Teleskop|gwiazdy,niebo,soczewka,astronomia,oglądać
Mikroskop|bakterie,małe,powiększenie,laboratorium,szkiełko
Elektryczność|prąd,gniazdko,napięcie,wolt,kabel
Grawitacja|Newton,jabłko,spadać,przyciąganie,Ziemia
Dinozaur|wymarły,T-Rex,prehistoria,jaszczur,kości
Wulkan|lawa,wybuch,góra,erupcja,magma
Tęcza|kolory,deszcz,słońce,łuk,niebo
Księżyc|noc,pełnia,Ziemia,satelita,kratery
Magnes|przyciągać,biegun,metal,lodówka,żelazo
Bateria|zasilanie,energia,ładować,paluszek,prąd
Hasło|logowanie,konto,bezpieczne,login,tajne
Selfie|zdjęcie,telefon,samemu,twarz,Instagram
Sztuczna inteligencja|AI,ChatGPT,komputer,uczenie,algorytm
Drukarka|papier,tusz,drukować,kartka,komputer
Słuchawki|muzyka,uszy,słuchać,bluetooth,kabel
Dron|latać,śmigła,kamera,pilot,bezzałogowy
Kalkulator|liczby,obliczać,matematyka,przyciski,dodawanie
Bluetooth|bezprzewodowo,łączyć,słuchawki,parowanie,technologia
DNA|geny,helisa,kod,dziedziczność,komórka
Atom|elektron,proton,cząstka,jądro,najmniejszy
Mapa|kompas,droga,kierunek,GPS,atlas
Kompas|północ,igła,kierunek,magnes,mapa
Termometr|temperatura,gorączka,stopnie,mierzyć,ciepło
Zegarek|czas,godzina,ręka,wskazówki,nadgarstek
Samochód elektryczny|Tesla,prąd,ładowanie,bateria,ekologiczny
Żarówka|światło,Edison,lampa,prąd,wkręcać
Satelita|orbita,kosmos,Ziemia,GPS,krążyć
Fotosynteza|rośliny,światło,tlen,liście,chlorofil
Piramida|Egipt,faraon,trójkąt,grobowiec,kamień
Wikipedia|encyklopedia,internet,artykuły,wiedza,edytować
`},
{ id:'polska', name:'Polskie klimaty', lvl:2, cards:`
Wigilia|święta,karp,opłatek,kolacja,24 grudnia
Śmigus-dyngus|woda,lany poniedziałek,Wielkanoc,polewać,tradycja
Andrzejki|wróżby,wosk,listopad,impreza,klucz
Kolęda|śpiewać,święta,Bóg się rodzi,Boże Narodzenie,pieśń
Pisanka|jajko,Wielkanoc,malować,kolorowa,koszyczek
Smok Wawelski|Kraków,legenda,siarka,szewc,jama
Matura|egzamin,szkoła,średnia,zdawać,studniówka
Studniówka|bal,matura,polonez,sto dni,szkoła
Wesele|ślub,goście,wódka,taniec,pan młody
Działka|ogródek,altana,grill,warzywa,emeryt
Maluch|Fiat 126p,samochód,PRL,mały,kultowy
PRL|komunizm,kolejki,kartki,Polska Ludowa,Gomułka
Pan Twardowski|księżyc,diabeł,czarnoksiężnik,legenda,kogut
Kopernik|astronom,Słońce,Toruń,Ziemia,heliocentryzm
Maria Skłodowska-Curie|Nobel,rad,polon,naukowiec,Paryż
Polonez|taniec,studniówka,Ogiński,pary,chodzony
Grill|kiełbasa,węgiel,ogród,lato,ruszt
Imieniny|solenizant,życzenia,kalendarz,święto,imię
Majówka|maj,wolne,grill,weekend,wyjazd
Kiełbasa|mięso,grill,wieprzowa,krakowska,wędlina
Sejm|posłowie,Wiejska,ustawa,parlament,Warszawa
Złotówka|pieniądz,PLN,moneta,grosz,waluta
Paczkomat|InPost,paczka,kod,odbiór,skrytka
Tłusty czwartek|pączki,faworki,karnawał,jeść,słodkie
Dziady|Mickiewicz,duchy,obrzęd,zaduszki,dramat
Mazurek Dąbrowskiego|hymn,Polska,Jeszcze Polska,śpiewać,narodowy
Biało-czerwona|flaga,Polska,barwy,kolory,reprezentacja
Krówka|cukierek,mleczny,ciągnący,słodycz,karmel
Obwarzanek|Kraków,bajgiel,sól,mak,precel
Oscypek|ser,góry,owczy,wędzony,Zakopane
Grunwald|bitwa,Krzyżacy,1410,Jagiełło,Matejko
Kiermasz|targ,stoiska,sprzedawać,jarmark,święta
Juwenalia|studenci,koncerty,maj,impreza,uczelnia
Nalewka|alkohol,owoce,babcia,wiśniówka,domowa
Mikołajki|6 grudnia,prezenty,buty,święty,podarunki
`},
{ id:'abstrakcja', name:'Pojęcia i uczucia', lvl:3, cards:`
Miłość|serce,kochać,uczucie,związek,Walentynki
Zazdrość|zazdrościć,uczucie,partner,zielony,chcieć
Nostalgia|tęsknota,przeszłość,wspomnienia,dawniej,smutek
Kłamstwo|nieprawda,oszukać,prawda,Pinokio,kłamać
Szczęście|radość,zadowolony,los,fart,uśmiech
Strach|bać się,lęk,horror,przerażenie,ciemność
Nuda|nudzić,ziewać,nic,ciekawe,czas
Sumienie|moralność,wyrzuty,dobro,zło,głos
Przyjaźń|przyjaciel,kumpel,zaufanie,lojalność,bliski
Wolność|niewola,swoboda,ptak,niezależność,więzienie
Sprawiedliwość|prawo,sąd,uczciwość,równość,waga
Czas|zegar,godziny,minuty,płynąć,przeszłość
Marzenie|śnić,cel,pragnienie,sen,spełnić
Wspomnienie|pamięć,przeszłość,pamiętać,myśleć,zdjęcie
Cierpliwość|czekać,spokój,cnota,nerwy,nie spieszyć
Lenistwo|nic nie robić,kanapa,len,leniwy,odpoczynek
Ambicja|cel,kariera,dążyć,sukces,ambitny
Wstyd|czerwienić,zawstydzony,głupio,ukrywać,policzki
Duma|dumny,honor,pycha,osiągnięcie,paw
Tęsknota|brak,myśleć,daleko,smutek,za kimś
Kompromis|ustąpić,zgoda,negocjacje,obie strony,porozumienie
Ironia|sarkazm,odwrotnie,żart,ton,mówić
Intuicja|przeczucie,szósty zmysł,wiedzieć,instynkt,czuć
Deja vu|już było,powtórka,francuski,uczucie,sen
Prokrastynacja|odkładać,jutro,lenistwo,termin,później
Ego|ja,siebie,pewność,Freud,duże
Paradoks|sprzeczność,logika,dziwne,niemożliwe,absurd
Hipokryzja|obłuda,mówić,robić,dwulicowy,fałsz
Inflacja|ceny,rosnąć,pieniądz,drożyzna,procent
Demokracja|wybory,naród,głosować,władza,rządy
Plotka|plotkować,gadać,sąsiadka,słyszeć,tajemnica
Przesąd|czarny kot,pech,piątek 13,wierzyć,zabobon
Karma|wraca,los,zło,dobro,buddyzm
Optymista|szklanka,pozytywny,pesymista,myśleć,nadzieja
Kryzys wieku średniego|40,mężczyzna,sportowe auto,zmiana,wiek
`},
{ id:'trudne', name:'Hardkor', lvl:3, cards:`
Fatamorgana|pustynia,złudzenie,oaza,widzieć,miraż
Bumerang|wraca,rzucać,Australia,drewniany,krzywy
Zaćmienie|Słońce,Księżyc,ciemno,cień,zasłania
Echo|odbijać,dźwięk,powtarzać,góry,krzyk
Kac|alkohol,rano,ból głowy,impreza,piwo
Czkawka|hik,przepona,przestraszyć,woda,przestać
Ziewanie|zmęczony,usta,senny,zarażać,nuda
Ból zęba|dentysta,ząb,boli,plomba,próchnica
Spóźnienie|za późno,czas,przepraszać,godzina,czekać
Korek|samochody,stać,droga,ulica,butelka
Weekend|sobota,niedziela,wolne,odpoczynek,piątek
Poniedziałek|tydzień,praca,początek,niedziela,nie lubić
Jesień|liście,październik,deszcz,pora roku,złota
Mgła|szaro,widoczność,rano,chmura,gęsta
Grzmot|burza,piorun,huk,błyskawica,niebo
Okulary 3D|kino,trójwymiar,film,efekt,ekran
Ruchome schody|stopnie,galeria,jechać,góra,metro
Bańka mydlana|płyn,dmuchać,pęka,okrągła,dzieci
Huśtawka|plac zabaw,bujać,dzieci,łańcuch,wysoko
Labirynt|zgubić,wyjście,korytarze,ściany,Minotaur
Kostka Rubika|kolory,układać,sześcian,łamigłówka,obracać
Magik|sztuczka,królik,kapelusz,iluzja,karty
Klaun|cyrk,czerwony nos,śmieszny,peruka,makijaż
Sobowtór|podobny,bliźniak,identyczny,drugi,twarz
Kameleon|kolor,zmieniać,jaszczurka,ukrywać,język
Hibernacja|sen,zima,niedźwiedź,spać,zamrożenie
Odcisk palca|linie,policja,unikalny,ślad,kciuk
Ruchome piaski|wciągać,tonąć,pustynia,bagno,uciekać
Wyliczanka|dzieci,ene due,wybierać,rymowanka,zabawa
Kalambury|pokazywać,zgadywać,gra,bez słów,ruch
Lunatyk|sen,chodzić,noc,księżyc,nieświadomie
Szczęśliwa liczba|siódemka,los,pech,cyfra,ulubiona
Ostatnie słowo|kłótnia,mieć,koniec,rozmowa,racja
Zakręt|droga,skręt,ostry,zwolnić,łuk
Trzecie oko|czakra,czoło,widzieć,duchowe,intuicja
`},
{ id:'internet', name:'Internet i nowoczesne życie', lvl:2, cards:`
Mem|śmieszny,obrazek,internet,podpis,wysłać
TikTok|filmiki,aplikacja,taniec,krótkie,scrollować
Ghosting|nie odpisywać,randka,zniknąć,wiadomość,ignorować
Tinder|randki,przesuwać,para,aplikacja,w prawo
Spoiler|zakończenie,film,zdradzić,serial,zepsuć
Podcast|słuchać,odcinek,rozmowa,mikrofon,Spotify
Hashtag|kratka,Instagram,post,znak,temat
Zrzut ekranu|telefon,screen,zdjęcie,zapisać,wyświetlacz
Autokorekta|błąd,pisać,telefon,słowo,poprawiać
Unboxing|rozpakować,film,paczka,YouTube,nowy
Praca zdalna|dom,laptop,biuro,Zoom,piżama
Wideorozmowa|kamera,Zoom,rozmawiać,mikrofon,ekran
Tryb samolotowy|telefon,lot,wyłączyć,zasięg,internet
Zakupy online|Allegro,koszyk,paczka,sklep,kurier
Escape room|zamknięty,zagadki,wyjść,godzina,pokój
Wypalenie zawodowe|praca,zmęczenie,stres,urlop,dość
Głosówka|nagrać,wiadomość,WhatsApp,słuchać,długa
Clickbait|nagłówek,klikać,artykuł,szok,link
Troll internetowy|komentarze,hejt,prowokować,forum,złośliwy
Fake news|nieprawda,wiadomość,media,kłamstwo,informacja
Smartwatch|zegarek,nadgarstek,kroki,Apple,powiadomienia
Hulajnoga elektryczna|jechać,miasto,prąd,chodnik,wypożyczyć
Czat grupowy|wiadomości,znajomi,Messenger,powiadomienia,wyciszyć
Słaba bateria|telefon,ładowarka,procent,rozładowany,czerwona
Ciasteczka|strona,akceptować,upiec,przeglądarka,zgoda
Kod QR|skanować,aparat,kwadrat,czarno-biały,telefon
Bitcoin|kryptowaluta,pieniądze,inwestować,internetowe,moneta
Powerbank|ładować,telefon,bateria,przenośny,prąd
Air fryer|smażyć,frytki,olej,kuchnia,powietrze
Bubble tea|kulki,herbata,słomka,napój,tapioka
Czerwona flaga|związek,ostrzeżenie,randka,kolor,toksyczny
Influencerka|Instagram,obserwujący,reklama,zdjęcia,współpraca
Kurier|paczka,dostarczać,InPost,drzwi,bus
Siłownia od poniedziałku|postanowienie,ćwiczyć,karnet,jutro,trening
Nieprzeczytane wiadomości|telefon,odpisać,mail,powiadomienia,skrzynka
Tryb ciemny|ekran,czarny,oczy,jasny,noc
`}
];
