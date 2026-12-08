# Hyytelösankarit – julkaisutiedot

Tässä tiedostossa näkyvät nykyinen versio ja kaksi edellistä. Jokaisessa versiossa järjestys on: Lisäykset, Muutokset, Korjaukset.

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

## Versio 3.13

### Lisäykset
- Kodin TV:n uusi kanava 7 "Tiede-taiat": kahdeksan fysiikan ja kemian taikatemppua 8–10-vuotiaille. Kokeet ovat Sateenkaarilasi (nesteiden kerrokset), Kelluva muna, Taikapallo (staattinen sähkö ja vesisuihku), Pippuri ja saippua, Tulivuori, Kynttilä ja vesi, Kääntyvä nuoli ja Värinvaihtomehu.
- Jokaisessa kokeessa pelaaja arvaa ensin ("Mitä luulet tapahtuvan?"), tekee kokeen itse ruudulla, lukee "Miksi näin käy?" -selityksen ja vastaa pieneen tietovisaan. Pisteet tulevat kokeesta, oikeasta arvauksesta ja oikeasta vastauksesta (kertaus antaa vähemmän).
- Tulivuori, Kynttilä ja vesi sekä Värinvaihtomehu muistuttavat: "Kokeile oikeasti aikuisen kanssa!"
- Tulostauluun tuli uusi Tiede-ryhmä (🔬 tiedepisteet, tehdyt kokeet, oikeat arvaukset ja vastaukset).
- Kodin etuseinällä on kyltti "Tervetuloa kotiin <pelaajan nimi>". Kyltti käyttää aulan nimeä ja päivittyy, jos nimi vaihtuu. Myöhemmin liittyvä pelaaja saa myös oman nimensä kylttiin.

### Muutokset
- Peli alkaa ulkona: jokainen pelaaja seisoo muutaman metrin päässä oman kotinsa etuovesta, katse taloa kohti. Aiemmin pelaaja alkoi sohvalta TV:n ääressä. Myöhemmin liittyvä pelaaja ilmestyy samaan paikkaan. Sohvalle pääsee kuten ennenkin Käytä-napilla.
- TV-kanavia on nyt seitsemän. Tiede-taiat toimii kosketuksella (kaikki napautetaan ruudulta, nauhassa vain ◀ Kanava, Kanava ▶ ja Nouse), näppäimistöllä (nuolet + Enter tai Välilyönti, E takaisin) ja ohjaimella (tatti + A). Se mahtuu jaetulla ruudulla jokaisen pelaajan omaan TV:hen.
- Reinan ruokalista on Amerikano, Kokis, Vesi, Maito ja tikkari. Leipää tai muuta alkupalaa ei ole.

### Korjaukset
- Enter-näppäin ei enää poistu yksinpelistä aulaan. Enter hyväksyy valikossa vain, kun valikko on auki, ja se toimii TV-pelien OK-näppäimenä.

## Versio 3.12

### Lisäykset
- Jokainen pelaaja voi aloittaa pelin omalta aulapuoliskoltaan (puoliskon oma, aina näkyvä Aloita-nappi). Muut jatkavat valintojaan omilla puoliskoillaan ja liittyvät myöhemmin samaan, jo käynnissä olevaan maailmaan.
- Myöhemmin liittyvä pelaaja valitsee nimen, hahmon, auton ja värit omassa ruudunosassaan. Aloita (tai ohjaimen A) tuo hänet omalle sohvalleen samaan peliin, ja valinnat tallentuvat.
- Yksittäinen pelaaja voi palata omalle aulapuoliskolleen (Valikko → "🚪 Vain P2 aulaan") ilman, että muiden peli keskeytyy. Takaisin pääsee samalla tavalla.
- Matikkapelin tehtävärivillä on "◀ Valikkoon"-nappi.

### Muutokset
- Jokaisella pelaajalla on oma Hyytelö-TV. Jaetulla ruudulla TV ja opiskelunäkymä aukeavat vain sen pelaajan ruudunosaan, eivätkä ne enää kavenna toisen pelaajan näkymää. Kaksi pelaajaa voi pelata eri kanavia yhtä aikaa. Yksinpelissä TV on edelleen koko ruudun kokoinen.
- Näppäimistön syöte menee oikean pelaajan TV:lle: WASD-pelaajan näppäimet hänen TV:lleen, nuolet ja numerot nuolipelaajan TV:lle.
- Tabletin TV-napit ovat nyt kapea nauha TV:n alareunassa, eivätkä ne peitä tehtäviä tai vastauksia. Nauhassa näkyvät vain kanavan tarvitsemat napit: matikassa vain ◀ Kanava, Kanava ▶ ja Nouse (vastaukset napautetaan suoraan), kuutiojuoksussa Hyppy ja Fordissa liike- ja rakennusnapit. Ilman kosketusnäyttöä nauhaa ei näytetä.
- Kun yksi pelaaja on vielä aulassa, pelissä oleva saa isomman osan ruudusta (64/36). Liittymisen jälkeen jako palaa tasan.

### Korjaukset
- Tabletin TV-napit eivät enää peitä matikkapelin tekstejä.
- Jaetulla ruudulla TV ei enää keskity koko näytön mukaan.
- TV-pelaajan numeronäppäimet eivät enää vahingossa liitä aulassa odottavaa pelaajaa peliin.
