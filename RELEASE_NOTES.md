# Hyytelösankarit – julkaisutiedot

Tässä tiedostossa näkyvät nykyinen versio ja kaksi edellistä. Jokaisessa versiossa järjestys on: Lisäykset, Muutokset, Korjaukset.

## Versio 3.15.1

### Lisäykset
- Planeettojen ja Kuun kartalla on nyt oma paikkalista, kuten Maan kartalla. Lista näyttää kyseisen planeetan paikat: laskeutumispaikan (raketin), jokaisen luolan suun (esim. "Luola 200 m") ja jokaisen hauskan jutun. Paikan valinta siirtää pelaajan sen eteen. Lista toimii hiirellä, kosketuksella (isot napit, Kartta-nappi), näppäimistöllä ja ohjaimella (ristiohjain/tatti + A), ja 2 pelaajan ruudulla jokaisella on oma karttansa. Luolasta pääsee kartan kautta takaisin pinnalle. Kartta näyttää planeetan kiekon, ei Maan saarta.
- PS5-ohjaimen kosketuslevy avaa kartan.
- Planeetoilla lähellä olevan hauskan jutun nimi näkyy ohjeessa myös silloin, kun siitä ei voi tehdä mitään (esim. trampoliini).

### Muutokset
- Vasemmalla näkyvä toimintoohje näyttää nyt vain sen toiminnon, joka on juuri nyt mahdollinen: lapio, luolan suu, aarre, kaivuukohta, hauska juttu, raketti ja niin edelleen. Aiemmin planeetoilla näkyi useita ohjeita yhtä aikaa (esim. Kuutehtävä, Harava ja "palaa Maahan" samalla Käytä-napilla). Sama sääntö koskee nyt Maata ja lentokohteita: jos usea vihje on yhtä aikaa voimassa, näkyy vain viimeksi lähelle tullut. Toimintovihje voittaa pelkän tietotekstin. Ohje käyttää kosketusnappien nimiä tabletilla ([Käytä]), sekä näppäimistön ja ohjaimen nimiä, ja toimii pelaajakohtaisesti 2 pelaajalla.
- Juokse-nappi tabletilla: napautus lukitsee juoksun päälle (nappi muuttuu oranssiksi), toinen napautus lopettaa sen, ja juoksu loppuu myös kun tatti on vapaana 2 sekuntia. Pitkä (yli sekunnin) painallus toimii kuten ennen pitona.
- Välimuistin nimi on hyyte-v3.15.1, joten laitteet hakevat uuden version (myös oikean paikan Aarrekaapille).

### Korjaukset
- Planeetoilla ja Kuussa näkyi Maan ja Kuun ohjeita: "Kuutehtävä: mene lipulle", "Harava · E = ota" ja "E = palaa Maahan" jäivät päälle vaikka laskeutumispaikalta kävelisi pois. Ohjeet siivotaan nyt oikein.
- Planeetan ohje (esim. hauskan jutun tietoteksti) jäi päälle Maahan palatessa. Nyt se poistuu.
- Tabletin Juokse-nappi vaati koko ajan pitämistä toisella peukalolla, ja pelkkä napautus ei tehnyt mitään. Nyt napautus riittää. Tämä korjaa tilanteen, jossa juoksu "ei toiminut" (varmistettu testillä Maassa, Kuussa, kaikilla 10 planeetalla ja viidessä lentokohteessa).

## Versio 3.15

### Lisäykset
- Lentomatkojen kohteissa näkyy nyt oikeita kansalliskukkia ja kansalliseläimiä. Kiina: luumunkukka, pioni ja jättiläispandat. Egypti: lootus (sininen lumme) ja taivaalla kiertävät arokotkat. Japani: kirsikankukka, krysanteemi ja vihreät fasaanit. USA: ruusu, biisonit ja valkopäämerikotkat. Ruotsi: kissankello, hirvet ja mustarastaat. Kukat pysyvät paikallaan. Eläimet vaeltelevat, väistävät pelaajia ja seiniä, eikä niiden läpi pääse. Lähellä ruutuun tulee eläimen nimi ja hauska fakta.
- Planeetoilla ja kuilla vaeltelee 14 lajia mielikuvituseläimiä (esim. Kraatterikonna, Usvahiippari, Punapupu, Painopallero, Rengasrusakko, Jääkalaotus, Metaanimato, Liekkiliero). Kun menet lähelle, eläin sanoo puhekuplassa jotain paikkaan sopivaa, juoksee karkuun ja tulee myöhemmin takaisin.
- Jokaisella planeetalla on 3 luolaa, joiden pituus on 50–500 m. Pitkissä luolissa (250 m tai enemmän) on isoja saleja. Luola vie planeetan sisälle, ja syvyys näkyy ruudulla. Joka käynnillä luolassa on uudet, satunnaiset aarteet (31 erilaista outoa artefaktia, joista kultaraketti ja kruunu ovat harvinaisia).
- Jokaisen luolan suulla on lapio. Ota se mukaan, niin voit kaivaa luolan ✨-kohdista lisää aarteita.
- Reppu: aarteet menevät reppuun ja kulkevat mukana Maahan. Reppu tallentuu laitteelle. Kodin pihalla on 🏆 Aarrekaappi, josta näet kaikki aarteesi.
- Jokaiselle planeetalle tuli 3 teeman mukaista hauskaa juttua (yhteensä 30), ja jokaisessa on tietoisku:
  - Merkurius: Kraatteritrampoliini, Jättilämpömittari, Aurinkokello-karuselli
  - Venus: Tulivuoripomppu, Happosadevarjo-kioski, Kaasugeysir
  - Mars: Pölypyörre, Olympus-minimäki, Mönkijän jäljet
  - Jupiter: Suuren punaisen pilkun karuselli, Jättivaaka, Io-tulivuoren näköistaideteos
  - Saturnus: Rengaskaruselli, Kelluva kumiankka, Kuu-opaste: Titan
  - Uranus: Kyljellään pyörivä karuselli, Jääpomppulinna, Vino lipputanko
  - Neptunus: Myrskytuulitunneli, Sininen pyörremyrsky, Timanttisadekyltti
  - Europa: Vesigeysir, Jääkalastusreikä, Jäätrampoliini
  - Titan: Metaanilampi, Siipiloikka-alusta, Huygens-luotaimen muistomerkki
  - Aurinko: Plasmasuihkulähde, Auringonpilkkukaruselli, Aurinkoenergiapaneeli

### Muutokset
- Planeettojen kartat ovat noin 6 kertaa entistä suurempia (säde noin 2,5-kertainen). Maasto on jaettu lohkoihin, ja kaukaiset lohkot sekä eläimet piilotetaan, jotta peli pysyy sujuvana myös tableteilla.
- Kaikki uudet asiat toimivat kosketuksella (napin nimi kehotteessa, esim. [Käytä]), näppäimistöllä, ohjaimilla ja kahden pelaajan jaetulla ruudulla.
- Ohjaimella valikoissa ristiohjaimen tai tatin pitäminen pohjassa toistaa liikkeen, ja tatti reagoi kevyempään painallukseen.

### Korjaukset
- Xbox-ohjain työpöydän Chromessa: kääntyminen tuntui vuoroin viiveiseltä ja vuoroin nykivältä, koska tasoitus laskettiin jokaisella lukukerralla (yli 10 kertaa ruudussa). Nyt tasoitus lasketaan kerran ruudussa ajan mukaan, ja suunnanvaihto on nopea.
- Oikea liipaisin ampui jo kevyestä kosketuksesta. Nyt liipaisimet (RT ja LT) ovat analogisia ja laukeavat noin kolmanneksen painalluksella.
- Kun ohjaimen valikko oli auki, tatti ja A-nappi liikuttivat ja hypyttivät pelaajaa valikon takana. Nyt peli ei liiku valikon ollessa auki, eikä valikon sulkenut painallus jatku hyppynä.

## Versio 3.14

### Lisäykset
- Karttaan tuli sivulle lista rakennuksista ja paikoista (kodit, Reina, pizzapaikka, kuntosali, takapihat, lentokenttä, kikkailurata, Palikkamaa, kauppa, ilmapallo ja sirkus). Paikan klikkaaminen tai napauttaminen siirtää pelaajan turvalliseen vapaaseen kohtaan oven eteen, kasvot ovea kohti. Jos pelaaja on sohvalla tai autossa, hän nousee ensin. Lista toimii näppäimistöllä (nuolet + Enter), ohjaimella (ristiohjain/tatti + A) ja kosketuksella (isot napit), ja jokaisella pelaajalla on oma lista omassa ruudunosassaan.
- Vuorokauden vaihtuminen: vuorokausi kestää oletuksena 20 minuuttia (muokattavissa), ja yö on lyhyt (noin 27 % vuorokaudesta). Yö on kuunsininen, ei koskaan täysin pimeä. Taivas, auringon ja kuun suunta sekä valon voimakkuus muuttuvat pehmeästi. Illalla autojen ajovalot ja pelaajien otsalamput syttyvät itsestään ja aamulla ne sammuvat. Yhdellä pelaajalla on enintään yksi oikea valo, muuten valo on edullinen hohtoefekti. Ruudun yläreunassa on kello.
- Pelin alkuvalikossa on asetus "Vuorokauden vaihtuminen: Päällä/Pois". Kun se on pois, on aina päivä eikä valoja syty itsestään. Valinta tallentuu.
- Kahden tai useamman pelaajan alkuvalikossa jokaisella pelaajalla on oma valikko omassa puoliskossaan. Valikkoa selataan pelaajan omalla ohjaimella (ristiohjain tai vasen tatti) tai näppäimistöllä (WASD / nuolet). Kohdistus näkyy värillisenä kehyksenä ja P1/P2-merkkinä, ja valikko vierii automaattisesti kohdistuksen mukana myös alareunan Aloita-nappeihin asti. A valitsee ja B palaa alkuun. Ohjain ei vaikuta toisen pelaajan puoliskoon. Tämä toimii yhteen v3.12:n itsenäisen aloituksen ja myöhäisen liittymisen kanssa.
- TV:n Keyboard-peliin tuli tabletilla ruudulle suomalainen näppäimistö (mukana å, ö ja ä), kun fyysistä näppäimistöä ei ole. Kun laitteen oma näppäimistö aukeaa, peli sovittaa näkymän näkyvään alueeseen (visualViewport), joten sanat ja näppäimistö näkyvät yhä.
- TV:n matikkapeliin tuli paljon lisää vaihtelua jokaiseen aiheeseen (Perus ja Edistynyt): uusia tehtäväpohjia ja sanamuotoja, sanallisia tehtäviä vaihtuvilla suomalaisilla nimillä ja tilanteilla, laajempia lukualueita sekä uusia tehtävämuotoja (puuttuva luku, vertailu, "mikä väite on totta", "mikä lasku antaa tuloksen", sanalliset tehtävät ja kuvalliset laskut). Väärät vaihtoehdot perustuvat tyypillisiin virheisiin. Jokainen vastaus tarkistetaan laskemalla se uudelleen.

### Muutokset
- Tabletilla ohjeissa ja vihjeissä ei enää näy näppäimistön kirjaimia, vaan kosketusnappien nimet, esimerkiksi [Käytä], [Hyppy], [Nouse], [Takaisin] ja [◀ Kanava ▶]. Jos tablettiin kytketään fyysinen näppäimistö tai ohjain, kirjain- tai ohjainmerkinnät palaavat.
- Matikkapelin kysymykset voivat olla monirivisiä (esimerkiksi emojirivit kuvallisissa laskuissa).

### Korjaukset
- Matikkapelin syöttötehtävät, joiden vastaus oli desimaaliluku tai negatiivinen, muutetaan monivalinnaksi, koska TV:n numeronäppäimistössä on vain numerot.
- Korjattu monivalinta, jossa sama väärä vaihtoehto saattoi näkyä kahdesti (esim. "Yhdistä termit: 2x + 2x").
- Nimien taivutus korjattu konsonanttiin päättyvillä nimillä (esim. Alvarilla, Eliasilla).
- Ohjaimen A ja B toimivat nyt kartan paikkalistassa.
