# Hyytelösankarit – julkaisutiedot

Tässä tiedostossa näkyvät nykyinen versio ja kaksi edellistä. Jokaisessa versiossa järjestys on: Lisäykset, Muutokset, Korjaukset.

## Versio 3.20.1

### Lisäykset
- Automaattinen E2E-tarkistus varmistaa, että kaikkien 43 aseen jokainen muokattava parametri vaikuttaa oikeasti peliin tai tehosteisiin ja että oletusarvot vastaavat v3.19-tasapainoa.
- Blaster-, Raidetykki- ja Teleportti-aseille lisätty värilliset säde- ja hehkutehosteet muokattavan värin ja paksuuden mukaan.

### Muutokset
- **Cheetah-vesipyssy** on nyt pelatessa selvästi isompi ja paremmin esillä sivukulmassa (CHEETAH-kylkiteksti ja avoin kahvarunko näkyvät selkeästi kamerassa), vesisuihku on paksumpi ja kirkkaampi, ja asevalintalistan valokuvakuvake on suurempi.
- Kännykän kaksinpelin ylä-HUD ja kosketusnapit ovat entistä tiiviimpiä (nälkä, kolikot ja talkoot vierekkäin, kello ei enää peitä Pelaaja 2:n nimeä), ja alkuvalikon PS4-ohjainvinkki näkyy heti yläreunassa ilman vieritystä.

### Korjaukset
- Kytketty loput aseiden muokkausparametrit oikeaan pelikäyttäytymiseen kaikilla 43 aseella (lähitaisteluaseiden ulottuvuus/voima/nopeus, ansojen koko ja tulinopeus, laserin/raidetykin/blasterin paksuus, kantama ja väri, magneettien ja gravitaation kantama ja voima, peilin koko ja nopeus, teleportin latausnopeus ja hehku, kanisterin kesto ja lisävauhti, jakoavaimen korjausvoima ja erikoisaseiden kesto/kantama).
- Palautettu kaikkien aseiden oletusarvot täsmälleen v3.19:n alkuperäisiin arvoihin (mm. lammasaseen nopeus 10, erikoisaseiden kantama 12 m ja oikeat oletuskestot).
- Korjattu kännykän kaksinpelin vihjerivillä näkyneet raa'at `[Vaihda]`- ja `[Kamera]`-merkit luettavaan muotoon (`Vaihda = ase · Kamera = kuvakulma`).

## Versio 3.20

### Lisäykset
- Uusi valittava ase: **Vesipyssy** (Cheetah-vesipyssy) omalla yksityiskohtaisella 3D-mallilla (harmaa kulmikas runko, turkoosi suutin ja korkki, hopeinen yläkisko, valkoinen avoin kahvarunko, turkoosi liipaisin & kahvapinta sekä oranssi logo ja CHEETAH-teksti) ja aidolla kuvakkeella valintalistassa. Ampuu jatkuvaa kastelevaa vesisuihkua ja vesiroiskeita.
- Aseiden ominaisuuksien ja värin muokkaus: jokaisen aseen kohdalla valintataulukossa on nyt ⚙-muokkausnappi. Voit vaihtaa aseen päävärin sekä säätää 2–4 asekohtaista ominaisuutta järkevissä rajoissa (esim. Limapyssyssä liman sitkoisuus 1–10 s, lentonopeus, möhkäleen paksuus ja väri; Vesipyssyssä suihkun nopeus, paksuus, pisaramäärä ja veden väri). Asetukset tallentuvat pelaajakohtaisesti ja palautuvat oletuksiin yhdellä napilla. Toimii hiirellä, kosketuksella, näppäimistöllä ja peliohjaimella.
- **🐱 Kissatrampoliini & Ilmapallopop** jokaisen pelaajan kotitalon etupihalla heti näkyvissä peliä aloittaessa: pompi korkealle komboja keräten ja poksauta leijuvat ilmapallot (myös kultainen kissapallo +5 kolikkoa!) joko hyppäämällä tai ampumalla Vesipyssyllä.
- Alkuvalikkoon lisätty klikattava vinkki (**"Pojat, pleikan ohjaimet voi liittää kännykkään peliohjaimiksi kaksinpeleihin :)"**), josta aukeavat selkeät suomenkieliset Bluetooth-paritusohjeet kahdelle PS4-ohjaimelle Android-puhelimessa.

### Muutokset
- Kännykän kaksinpelin jaettu ruutu on nyt paljon tiiviimpi: pienempi HUD ja kompakti kosketusasettelu vaaka-asennossa, jotta pelimaailma näkyy selkeästi.
- Kahden PS4/PS5/Xbox-ohjaimen tuki puhelimessa: kumpikin ohjain ohjaa omaa pelaajaansa, kosketusohjaimet piiloutuvat kokonaan peliohjaimia käytettäessä ja PS4-ohjaimet tunnistetaan omalla nimellään.

### Korjaukset
- Korjattu vika, jossa toisen pelaajan kosketusliikeohjain (tatti) ei näkynyt ollenkaan kännykän näytöllä kaksinpelissä.

## Versio 3.19

### Lisäykset
- Kuusipuureunukset (InstancedMesh) kaikille maakartoille: sekä Maan kylä- ja Pistetaisto-kartan kaikki neljä reunaa että kaikkien viiden lentomatkakohteen (Kiina, Egypti, Japani, Yhdysvallat, Ruotsi) reunat on nyt merkitty tiheällä kaksirivisellä kuusimetsällä. Planeetoilla on omat luonnolliset kallio- ja kraatterivallinsa.
- Laajennetun Maan ulkokehälle lisätty luonnonmaisemaa: kuusimetsäsaarekkeita, kumpareita, kiviä ja niittykukkia.
- Planeettojen 4-tasoinen Megaluola (kaikilla planeetoilla, näkyy planeetan Kartta-listassa nimellä 🕳️ Megaluola (4 tasoa) ja pinnalla loistavana kaksoiskristalliporttina):
  - Neljä päällekkäistä, laajaa 96 × 96 m luolakerrosta alas päin: Taso 1 (Ylägalleria, −15 m), Taso 2 (Sinikristallihalli, −45 m), Taso 3 (Meripihka- & magmaholvit, −85 m) ja Taso 4 (Tähtiytimen syvin holvi, −130 m).
  - Leveät 8 m rampit ylös ja alas, opastuslyhdyt ja -kyltit, reaaliaikainen syvyys-HUD, pomppukristallit, pikapaluukristalli syvimmästä holvista ylös, lapio- ja aarreyhteensopivuus sekä piilotettu 🐱 Kristallikissan alttari syvimmässä holvissa.

### Muutokset
- Kaikki kartat on laajennettu 4× suuremmiksi pinta-alaltaan (2× leveys × 2× syvyys):
  - Maa (Kyläseikkailu & Pistetaisto): 800 × 800 m → 1600 × 1600 m (raja ±400 → ±800), maanpinta, sumu, piirtoetäisyys ja teleporttikartta päivitetty.
  - Lentomatkakohteet (Kiina, Egypti, Japani, Yhdysvallat, Ruotsi): säde 70 m → 140 m (4× pinta-ala).
  - Kuu (säde 120 m → 240 m) ja kaikki 10 aurinkokunnan planeettaa/kuuta (säde 2×, 4× pinta-ala) hajautetuilla keskipisteillä ja 12×4 LOD-maisemalohkoilla.
- Teleporttikartta Maassa näyttää nyt kuusimetsän vihreän kehyksen ja sallii siirtymisen koko neliönmuotoiselle kartalle; planeettakartassa Megaluola erottuu violettina timanttimerkkinä.

### Korjaukset
- Sirkuksen sisätila ja autotallin salaluukku siirretty turvallisesti uuden ±800 m Maan kartan ulkopuolelle, ja Kuun alueraja päivitetty seuraamaan earthLimit()-rajaa.
