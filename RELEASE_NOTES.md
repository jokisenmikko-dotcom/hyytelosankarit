# Hyytelösankarit – julkaisutiedot

Tässä tiedostossa näkyvät nykyinen versio ja kaksi edellistä. Jokaisessa versiossa järjestys on: Lisäykset, Muutokset, Korjaukset.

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

## Versio 3.18

### Lisäykset
- Pelihahmon siluettiviivat esteiden läpi: kun hahmo jää talon, tunnelin, kuntosalin seinän tai muun esteen sisään tai taakse, hahmon ääriviivat näkyvät oman pelaajan värisenä siluettina esteen läpi. Avoimella paikalla hahmo näkyy normaalisti ilman siluettia, ja ykköspersoonan kamerassa oma siluetti piiloutuu.
- Palapelikoju kylään (Kikkailuradan vieressä ja karttalistassa nimellä 🧩 Palapelikoju):
  - 10 kuvaa: pelin omat Kikkailuradan valokuvat (hyppypatjat ja verkko) sekä 8 uutta 8–12-vuotiaille sopivaa värikästä kuvaa (Avaruusmatka & Saturnus, Avaruuskissa Tähtipartio, Kilpa-auto & vauhtirata, Koralliriutta & aarre, Lohikäärmelinna, Metsän revontulet, Dinolaakso ja Hyytelösankarit kylässä).
  - Kolme pelityyppiä: perinteinen 🧩 Palapeli (lukitusulokkeilla ja tarjottimella), 🔀 Liukupeli (aina ratkeavaksi sekoitettu lauta) ja 🔄 Kääntöpeli (käännä palat oikein päin).
  - Palojen määrä säädettävissä vapaasti välillä 8–256 palaa (liukusäädin ja pikapainikkeet).
  - Lapsille sopivat asetukset: vaikeustasopikavalinnat (Helppo / Normaali / Vaikea / Mestari), Haamukuva (Päällä / Himmeä / Pois), Palojen kierto, Reunapalat ensin, Magneettiapu (Pehmeä / Normaali / Tarkka), Ajastin (Rento / Ota aika), Äänet, Esikatselu ja Vihje.
  - Vaikeustason mukainen pistesaalis ja kolikkopalkinto: isompi palamäärä ja vaikeammat asetukset antavat enemmän kolikoita lompakkoon ja pisteitä, ja omat ennätykset tallentuvat. Toimii hiirellä, kosketuksella, näppäimistöllä ja peliohjaimilla.

### Muutokset
- Karttalistaan lisätty 🧩 Palapelikoju nopeaa siirtymistä varten.
- Kuntosalin karttasiirto listaa nyt kunkin kodin oman kuntosalin oikeassa maailmankoordinaatissa ja jättää sen pois Pistetaistosta, jossa kotisaleja ei ole.

### Korjaukset
- Korjattu Kuntosalin kameravika: kartasta 🏋️ Kuntosaliin siirryttäessä pelaaja päätyi aiemmin väärään paikkaan tunnelin harmaan seinän sisään. Nyt pelaaja laskeutuu selkeästi ulos kuntosalin oven eteen kasvot sisäänkäyntiin päin.

## Versio 3.17

### Lisäykset
- Aarteita voi nyt jättää kotiin ja ottaa takaisin. Kodin pihalla on Aarrekaappi, Aarrearkku ja Aarrehylly. Arkkuun mahtuu 60 aarretta, kaappiin 12 ja hyllylle 8. Kaapissa ja hyllyllä jätetyt aarteet näkyvät esineinä, ja arkun päällä näkyvät viisi ensimmäistä. Kun menet lähelle ja painat Käytä-nappia, valikosta voi jättää aarteen, ottaa aarteen takaisin reppuun tai katsoa repun sisällön. Valikko toimii nuolilla ja WASD:lla, Xbox- ja PS5-ohjaimen ristiohjaimella tai tatilla (A/✕ valitsee, B/○ sulkee) sekä kosketuksella. Jokaisella pelaajalla on oma reppu ja oma koti, ja aarteet tallentuvat. Kaverin kaappia ja hyllyä voi katsoa, mutta ei ottaa.
- Aarrepussin saa auki missä vain: pidä Käytä-nappia pohjassa noin sekunnin (ohjaimessa □/X, näppäimistöllä E tai 2, kosketuksella Käytä-nappi). Lompakon valikossa on myös uusi 🎒 Aarrepussi -nappi.
- Yllätyslahjat: aarteen voi antaa lahjaksi kaverille (toiselle pelaajalle samassa pelissä) aarrepussin valikosta: Anna aarre lahjaksi → valitse aarre → valitse kaveri. Kaverin ruudulle tulee pomppiva lahjapaketti, joka aukeaa, ja siinä on hauska viesti. Kun kaveri on lähellä, ruudulle tulee muistutus lahjan antamisesta. Yksinpelissä lahjavalinta on harmaana.
- Aarteiden erikoisvoimat: kun aarre on repussa, siitä saa voiman. Hehkuva avaruusmuna: ei nälkää (nälkäpalkki ei laske). Kelluva kivi: painottomuus (korkeat, leijuvat hypyt ja hidas putoaminen). Myrskyn tuulikello: tuulenvauhti, 25 % nopeampi liike. Pikkuinen plasmapallo: tähtivalo, luolat valaistuvat kirkkaiksi ja ympärille tulee valoa. Kissan kulkunen: kissanystävä, planeettojen otukset tulevat luo eivätkä pakene. Rautameteoriitti: aarremagneetti, luolan aarteet liukuvat luoksesi ja hyppäävät reppuun. Kultainen minirengas: onnenrengas, maasta poimitut kolikot ovat tuplia. Voimat näkyvät pienenä kuvakkeena ja nimenä oman ruudun vasemmassa reunassa, ja niiden kuvaus näkyy repun valikossa. Kaappiin, hyllylle tai arkkuun jätetty aarre ei anna voimaa.

### Muutokset
- Vasemman yläkulman tekstit (pelaajan tiedot, oranssi ohjetekstit ja muut rivit) tulevat nyt yhteen pinoon, jossa rivit ovat aina allekkain eivätkä voi mennä päällekkäin. Se pätee kaikkialla: Maassa, planeetoilla, Kuussa, lentokohteissa, jaetulla ruudulla (2–4 pelaajaa), tabletilla ja puhelimella. Pitkä teksti rivittyy eikä peitä muita rivejä.
- Ilmoitukset (esim. "Löysit aarteen") tulevat nyt pinoon ruudun keskelle eivätkä pääse päällekkäin. Kerralla näkyy enintään neljä.
- Reppu- ja aarrevalikoissa lisätty kaikkien aarteiden voiman kuvaus.

### Korjaukset
- Saturnuksella (ja muissa kohteissa) oranssi ohjeteksti vasemmassa yläkulmassa meni päällekkäin muiden tekstien kanssa. Se on korjattu yleisesti kaikkiin kohteisiin.
- Aarrekaapin vanha ohje avasi vain katselun. Nyt kaapista voi jättää ja ottaa aarteita ja siirtää niitä turvallisesti ilman, että aarre katoaa tai kopioituu.
