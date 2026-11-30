# Hyytelösankarit – julkaisutiedot

Tässä tiedostossa näkyvät nykyinen versio ja kaksi edellistä. Jokaisessa versiossa järjestys on: Lisäykset, Muutokset, Korjaukset.

## Versio 3.8

### Lisäykset
- TV:n matikkapelissä Edistynyt-alue kattaa nyt koko yläkoulun (luokat 7–9, OPS 2014): trigonometrian alkeet (sini, kosini, tangentti suorakulmaisessa kolmiossa ja Pythagoraan lause), algebra (lausekkeet, yhtälöt, yhtälöparit, funktiot ja suora, potenssit, juuret, polynomien alkeet) sekä joukko-oppi (joukot, osajoukot, yhdiste, leikkaus, erotus ja Vennin diagrammit). Oppitunneissa on selkeä selitys, työstetyt esimerkit ja vihjeelliset tehtävät. Tehtävät arvotaan, jotta ne eivät toistu heti.
- Oppitunnit ja testit avautuvat isoon, TV-kehyksellä varustettuun ruutuun, jotta teksti on luettava 14 tuuman läppärillä, tabletilla ja puhelimella.
- Suorituksista saa matikkapisteitä pistetaulukkoon (pelaajan nimen mukaan, sama tallenne kuin muilla tuloksilla). Tietyissä rajoissa saa merkkejä, arvonimiä ja palkintohattuja (Laskupipo, Tohtorinhattu) sekä myöhemmin hohtavan jäljen. Saman helpon testin uusiminen tuottaa vähemmän pisteitä.

### Muutokset
- Aulan osiot Uutta, Julkaisutiedot ja Asetukset siirrettiin sivun alalaitaan, jotta pelin voi aloittaa suoraan perusasetuksista ja nimistä.
- Aloita-nappi pysyy näkyvissä sivun ylälaidassa, kun selaa alaspäin (tietokone, iPad ja puhelin). Se ei peitä nimikenttiä.
- Pelitilojen nimet ovat nyt **Kyläseikkailu** (tutki maailmaa, tee töitä ja kerää kolikoita; ei voittajaa) ja **Pistetaisto** (aloitus areenalta vastakkain; enemmän pisteitä voittava).
- Julkaisutiedot näyttävät nyt versiot 3.8, 3.7 ja 3.6.

### Korjaukset
- Pienellä TV-ruudulla pitkät oppitunnit olisivat jääneet ahtaiksi; opiskelu tapahtuu nyt isossa ruudussa pelin sisällä.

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

