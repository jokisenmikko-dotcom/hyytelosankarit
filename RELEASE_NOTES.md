# Hyytelösankarit – julkaisutiedot

Tässä tiedostossa näkyvät nykyinen versio ja kaksi edellistä. Jokaisessa versiossa järjestys on: Lisäykset, Muutokset, Korjaukset.

## Versio 3.7

### Lisäykset
- Tulokset, nimet, kolikot, possu, tavarat ja asetukset tallentuvat tälle laitteelle versioituna. Selainta pyydetään pitämään tallenne pysyvänä; tila näkyy Asetuksissa.
- Asetuksissa on **Vie tulokset** (lataa tiedoston `hyytelosankarit_tulokset_YYYY-MM-DD.json`; iPhonessa ja iPadissa voi myös kopioida tekstin) ja **Tuo tulokset** (tiedosto tai liitetty teksti). Tuonti yhdistää: parhaat pisteet säilyvät, mitään ei pyyhitä. Virheellinen tiedosto hylätään selkeällä suomenkielisellä viestillä.
- Tallennemuoto on suunniteltu tulevaa kotiverkon synkkaa varten (esim. Proxmox LXC). Ohje: SAVE_FORMAT.md.

### Muutokset
- Julkaisutiedot näyttävät nyt versiot 3.7, 3.6 ja 3.5.

### Korjaukset
- GitHub-osoitteessa tulokset näyttivät tyhjiltä, koska selaimen muisti on eri kuin tietokoneella tiedostosta avatussa pelissä. Nyt tulokset voi siirtää viennillä ja tuonnilla, ja ne säilyvät tällä sivulla tällä laitteella. Päivitä ensin vanha pelikansio versioon 3.7 (sama paikka), vie tulokset, avaa GitHub-peli ja tuo tiedosto. Tarkemmat askeleet ovat tiedostossa SAVE_FORMAT.md.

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

