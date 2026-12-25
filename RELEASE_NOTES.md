# Hyytelösankarit – julkaisutiedot

Tässä tiedostossa näkyvät nykyinen versio ja kaksi edellistä. Jokaisessa versiossa järjestys on: Lisäykset, Muutokset, Korjaukset.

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

