# Hyytelösankarit – julkaisutiedot

Tässä tiedostossa näkyvät nykyinen versio ja kaksi edellistä. Jokaisessa versiossa järjestys on: Lisäykset, Muutokset, Korjaukset.

## Versio 3.23

### Lisäykset
- **Voimien selitteet lompakossa ja aarrepussissa.** Kun avaat lompakon tai aarrepussin (repun), näet kohdassa ✨ Voimat päällä jokaisen käytössä olevan voiman kuvakkeen, nimen ja selitteen, esimerkiksi 🐱 Kissanystävä ja 🪙 Onnenrengas.
- **Uusi testi aarteille.** Peli tarkistaa nyt, että aarteita on sopiva määrä (35), että jokaisen aarteen voi kantaa repussa ja että jokaisen voi jättää aarrehyllyyn, aarrekaappiin ja aarrearkkuun ja ottaa sieltä takaisin. Myös säilytystilojen koot (hylly 8, kaappi 12, arkku 60) ja tallennus tarkistetaan.

### Muutokset
- **Aarteiden voimat näkyvät pelatessa vain kuvakkeina.** Kissanystävä 🐱, Onnenrengas 🪙 ja muut voimat näkyvät pieninä pyöreinä kuvakkeina heti vasemman yläkulman tietolaatikon (yläpalkin) alla. Kuvakkeet pysyvät paikallaan, eivätkä ne mene muiden tietojen päälle. Jaetulla ruudulla jokaisella pelaajalla on omat kuvakkeensa omassa ruudussaan. Kuvakkeet ovat tarpeeksi isoja kosketusnäytölle.
- Vasemman reunan pinossa näkyy edelleen aarrepussin määrä 🎒, mutta voimien nimet eivät ole enää siinä.

### Korjaukset
- **Värisevät "Kissanystävä päällä!"- ja "Onnenrengas päällä!" -laatikot.** Kun Kissan kulkunen tai Kultainen minirengas oli repussa, vihreä "… päällä!" -ilmoitus keskellä ruutua luotiin uudelleen joka päivityksellä, joten se ei kadonnut koskaan ja liikkui hiljakseen ylös ja alas. Syy oli se, että peli tallensi näiden kahden voiman tilan eri nimellä kuin millä se vertasi edellistä tilaa, joten voima näytti joka kerta juuri kytkeytyneen päälle. Vertailu on nyt korjattu, ja pelin aikana voimat näkyvät vain kuvakkeina.
- **Virhe "HYYTE-koukku kaatui: G.RingGeometry is not a constructor".** Kissatrampoliinin pomppurengas ja vesipyssyn roiskerenkaat yrittivät käyttää rengasmuotoa, jota pelin mukana tulevassa Three.js-versiossa ei ole, joten rengas ei piirtynyt. Renkaat piirretään nyt toisella tavalla, ja virhe on poissa.

## Versio 3.22

### Lisäykset
- Ei lisäyksiä tässä versiossa.

### Muutokset
- Ei muutoksia tässä versiossa.

### Korjaukset
- **Hahmon pään yllä näkyi kaksi vihreää palkkia.** Nimikyltin (esim. Mikko) alla olevan 100/100-elämäpalkin lisäksi sen alapuolella näkyi vanha oranssireunainen vihreä elämäpalkki, joka näytti irralliselta läpikuultavalta laatikolta keskellä ruutua. Vanha palkki näytti saman elämäarvon kuin nimikyltin palkki, joten se on nyt piilotettu. Elämäpisteet näkyvät edelleen nimikyltin 100/100-palkissa ja ruudun kulman tiedoissa.

## Versio 3.21.2

### Lisäykset
- Ei lisäyksiä tässä versiossa.

### Muutokset
- Palautelomakkeen otsikko on nyt **📮 Palaute Mikolle**, ja lähetetyn palautteen kuittaus on **Kiitos! Palaute lähti Mikolle 📮**.

### Korjaukset
- Ei korjauksia tässä versiossa.
