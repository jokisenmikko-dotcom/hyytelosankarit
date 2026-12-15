# Hyytelösankarit – julkaisutiedot

Tässä tiedostossa näkyvät nykyinen versio ja kaksi edellistä. Jokaisessa versiossa järjestys on: Lisäykset, Muutokset, Korjaukset.

## Versio 3.16

### Lisäykset
- Kartta toimii nyt kaikilla ohjaimilla. Xbox-ohjaimella ja muilla ohjaimilla kartta aukeaa ja sulkeutuu, kun View-nappia (Back) pidetään pohjassa noin puoli sekuntia. PS5-ohjaimella sama tehdään pitämällä Create-nappia pohjassa, ja kosketuslevy toimii kuten ennen. Lyhyt View/Create-painallus avaa edelleen lompakon. Näppäimistöllä kartta aukeaa M-näppäimellä (P2: NumPad /) ja tabletilla Kartta-napilla. Ruudun alareunassa näkyy pieni ohje, jossa lukee oman laitteen karttanappi.
- Kartta aukeaa ja sulkeutuu pehmeästi liukuen. Listaa selataan ristiohjaimella tai tatilla, ja pohjassa pitäminen toistaa liikkeen. Valittu paikka näkyy korostettuna, ja kartalla näkyy sen merkki. Siirron jälkeen näkyy lyhyt kimallus ja häivytys. Kartta toimii pelaajakohtaisesti kahden pelaajan pelissä.
- Kartta toimii nyt myös lentomatkakohteissa. Lista näyttää lentokoneen ja kohteen nähtävyydet.
- Kissabongaus: maailmaan on piilotettu kissoja. Kun silität kissaa, se lasketaan mukaan. Löydettyjen kissojen määrä näkyy repussa (🐱 Kissabongaus). Kun löydät kaikki, saat palkinnon reppuun. Kissat on piilotettu planeetoille, Kuuhun, luoliin ja lentokohteisiin, joten etsi tarkkaan!
- Taivaalla näkyy planeetoilla ja Kuussa kissan tähtikuvio.
- Reppuun voi löytyä uusia kissan tavaroita: kissan kulkunen, taikalankakerä ja kissankorvapanta.
- Lentokohteisiin tuli uusia juttuja: Japanissa onnenkissa, Egyptissä kissapatsas, Kiinassa punaiset lyhdyt, USA:ssa puistonpenkki ja Ruotsissa juhannussalko.

### Muutokset
- Puhekuplat rivittävät tekstin ja sovittavat kokonsa tekstin mukaan, joten teksti mahtuu kuplaan aina. Kuplissa on hyvä kontrasti (tumma teksti valkoisella), ja kirjasin pysyy luettavana myös puhelimella, tabletilla ja jaetulla ruudulla.
- Puhekupla näkyy pidempään, noin 6–9 sekuntia tekstin pituuden mukaan, jotta lapset ehtivät lukea sen. Kun olento juoksee karkuun, kupla jää paikalleen eikä lennä pois ruudulta. Sama koskee eläinten ja muiden hahmojen puhekuplia.
- Alkuvalikon versionumero tulee nyt yhdestä paikasta (version.js), joten se päivittyy aina julkaisun mukana.

### Korjaukset
- Alkuvalikon otsikon alla luki yhä "versio 3.14" ja Uutta-teksti kertoi versiosta 3.14, ja Julkaisutiedot-kohdassa luki "versio 3.14", koska numerot oli kirjoitettu niihin kiinteästi eikä niitä päivitetty julkaisuissa. Nyt siinä näkyy oikea versio, ja alkuvalikon alareunassa näkyy myös versionumero.
- Saturnuksen ja muiden planeettojen olentojen puhekuplissa pitkä teksti ei mahtunut kuplaan, eikä sitä voinut lukea.
- Tabletin Kartta-napin napautus ei enää sulje karttaa heti.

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
