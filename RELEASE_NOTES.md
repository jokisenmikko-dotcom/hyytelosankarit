# Hyytelösankarit – julkaisutiedot

Tässä tiedostossa näkyvät nykyinen versio ja kaksi edellistä. Jokaisessa versiossa järjestys on: Lisäykset, Muutokset, Korjaukset.

## Versio 3.6

### Lisäykset
- TV:ssä on uusi **ristinolla**-peli: kaksi pelaajaa samalla koneella tai tietokonetta vastaan. Pelataan näppäimistöllä, peliohjaimella tai kosketuksella, suomeksi.
- TV:ssä on uusi **matikkapeli**: hauskoja testejä Suomen opetussuunnitelman (OPS 2014) mukaan luokille 3–4 (noin 8–10 v): kertotaulut, yhteen- ja vähennyslasku, jakolasku, murtolukujen alkeet, mittayksiköt, geometria ja sanalliset tehtävät. **Edistynyt**-alueella on lyhyitä oppitunteja ja testejä 11–14-vuotiaille (luokat 5–8): murtoluvut, desimaalit, prosentit, negatiiviset luvut, yhtälöt, potenssit sekä geometria ja pinta-alat. Palaute on kannustavaa, ei ankaraa.
- Maanalainen **kiviovi** erottuu selvästi jo ennen avaamista: lämmin värinen kivi, kultainen kehys, hehku, nuoli ja kyltti. Lähellä näkyy myös vihje.
- Pelikarttaa on laajennettu (raja 315 → 400). Vanhat paikat toimivat ennallaan; minikartta ja teleportin karttavalinta seuraavat uutta rajaa.

### Muutokset
- TV-kanavat: Hyytelö-Kakkonen on korvattu ristinollalla ja Pikkuväen uutiset matikkapelillä. Pomppupallo ja Kuutiojuoksu säilyvät.
- Julkaisutiedot näyttävät nyt versiot 3.6, 3.5 ja 3.4.

### Korjaukset
- Lentokentän ympärillä ollut näkymätön este on poistettu. Koneeseen pääsee kävellen pihalta, ja koneen nokka osoittaa kiitotien ja matkan suuntaan.
- Kun TV-peli alkaa, kamera ja pelinäkymä vievät pelaajan television ääreen (ei olohuoneen sohvan eteen).

## Versio 3.5

### Lisäykset
- Peliin voi koskea sormella: vasemmalla virtuaaliohjain, oikealla isot napit (Hyppy, Käytä, Lompakko, Kartta/teleportti, Kamera, Valikko). Kameran suuntaa käännetään pyyhkäisemällä.
- Aula ja valikot on suunniteltu isoille sormikohteille. Puhelimessa peli alkaa yhdellä pelaajalla; tabletissa (vaaka) voi pelata kahta pelaajaa, kummallakin oma kosketuspuoli. Peliohjaimet toimivat yhä.
- Uusi grafiikkataso **Mobiili** valitaan automaattisesti kosketuslaitteilla: matala kuvapistetiheys, ei varjoja, lyhyempi näköetäisyys, ei otsalampun valoa.
- Vaakasuunnan vihje ja kokoruutupainike (aulassa ja pelissä).
- Asennettava kotinäyttöön (PWA): suomenkielinen nimi, kuvakkeet, toimii ilman nettiä ensimmäisen latauksen jälkeen. Ohje: MOBIILI_ASENNUS.md.

### Muutokset
- Tietokoneen näppäimistö- ja ohjainkäyttö säilyy ennallaan. Kosketusnäytöt näkyvät vain sormilaitteilla.
- Julkaisutiedot näyttävät nyt versiot 3.5, 3.4 ja 3.3.

### Korjaukset
- Service worker rekisteröidään vain http- ja https-osoitteissa, joten peli avautuu edelleen tietokoneella suoraan index.html-tiedostosta (file://).

## Versio 3.4

### Lisäykset
- Ruoanlaiton reseptilistassa näet edistymisen: rivi täyttyy vihreäksi sitä mukaa kun aineksia on koossa, ja on kokonaan vihreä kun ruoka on valmis laitettavaksi.
- Jääkaapissa on valmiina kaikki tavalliset mausteet (suola, pippuri, paprika, curry, kaneli, valkosipuli, basilika, oregano, tilli, chili, inkivääri, timjami, meirami, vanilja ja muskotti). Niitä voi käyttää kokatessa.
- Kun ruoka valmistuu, se ilmestyy automaattisesti ruokapöytään. Voit istua tuolille ja syödä: lautanen tyhjenee ja tulee pieni onnenbonus.
- Jokaisella hahmolla on oma lompakko ja siihen oma nappi (pelaaja 1: B, pelaaja 2: −, ohjain: View / Create). Aulakortti näyttää kartoituksen.
- Lompakon mekaniikat: avaamalla näet setelit, kolikot, kirjastokortin, perhekuvan, kuitit ja tarrat; voit maksaa kojuilla, sirkus- ja lentolipun; lahjoittaa kolikon kaverille; säästää kotona possuun, joka kasvaa pientä korkoa; löytää kadonneita kolikoita maailmalta; pudottaa lompakon ja löytää tai palauttaa sen. Yhteistyötilassa uudet kolikot noudattavat session rahakattoa (24 / pelaaja).
- Maan alla voi kaivaa lapiolla merkityn tunnelin naapurin taloon. Reitti on merkitty hehkuvin merkein, köydellä, nuolilla ja edistymispalkilla, jotta kukaan ei eksy. Molemmat naapurit voivat kaivaa omalta puoleltaan, jolloin tunneli valmistuu nopeammin. Valmis tunneli on leveä, ja sitä kuljetaan first person -kameralla kuten muutakin maanalaista. Tikkaat vievät naapurin autotalliin.
- Teleporttiase avaa kartan, josta valitaan kohde hiirellä, kosketuksella tai ohjaimen kursorilla. Pelin pitää hyväksyä paikka: sen on oltava kartalla ja käveltävissä (ei seinän sisällä).

### Muutokset
- Lentokenttä on siirretty kylän lähelle (noin x=−88, z=−92), jotta sinne pääsee jalan tai autolla.
- Lentokone näyttää enemmän oikealta koneelta: runko ikkunoineen, viistot siivet, pyrstö ja sivuvakaajat, moottorit, laskutelineet, ohjaamon lasit ja yksinkertainen maalaus.
- Autotallin salaluukun vipu on sivuseinällä, ei luukun kohdalla, jotta siihen ei osu vahingossa.
- Tästä versiosta alkaen jokaisen päivityksen mukana tulee nämä suomenkieliset julkaisutiedot (aula ja RELEASE_NOTES.md).

### Korjaukset
- Seinien läpi ei enää pidä päästä kävelemään (talo, autotalli, sirkus ja muut rakennukset). Myös reitti salaluukusta maan alle on korjattu.
- Maanalaiset käytävät ja köysisilta ovat leveämpiä, jotta kukaan ei jää jumiin.
- Sirkuksesta poistuttaessa ilmestytään aivan teltan oven eteen, ei kauas sivuun.
- Konsolivirhe `wrapToMoon is not defined` aseissa on poistettu.
