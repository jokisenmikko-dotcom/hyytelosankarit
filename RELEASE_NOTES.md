# Hyytelösankarit – julkaisutiedot

Tässä tiedostossa näkyvät nykyinen versio ja kaksi edellistä. Jokaisessa versiossa järjestys on: Lisäykset, Muutokset, Korjaukset.

## Versio 3.9

### Lisäykset
- Matikkapelin kysymyspankki on laajennettu: jokaisesta aiheesta (luokat 3–4 ja kaikki Edistynyt-aiheet, kuten murtoluvut, desimaalit, prosentit, negatiiviset luvut, yhtälöt, potenssit, juuret, lausekkeet, yhtälöparit, funktiot, polynomit, Pythagoraan lause, trigonometria, joukko-oppi, geometria, mitat, sanalliset ja kertotaulut) saadaan noin 30–50 erilaista kysymystä. Kysymyksissä on vaihtelevia suomenkielisiä sanamuotoja, ei pelkkiä lukujen vaihdoksia.
- Peli muistaa kunkin pelaajan äskettäin näkemät kysymykset aiheittain. Tallenne on avaimessa `tvgames` (kenttä `math.seen`) ja siirtyy viennissä ja tuonnissa. Uusi kierros ei toista edellisen kierroksen kysymyksiä. Kun pankki on kierretty, se sekoitetaan uudelleen.

### Muutokset
- Julkaisutiedot näyttävät nyt versiot 3.9, 3.8 ja 3.7.

### Korjaukset
- Samalla kierroksella saattoi tulla samoja kysymyksiä (esimerkiksi kaikki viisi murtolukutehtävää identtisiä), koska joissain aiheissa oli vain muutama valmis kysymys eikä kierroksen sisällä estetty toistoa. Nyt sama kysymys ei toistu kierroksen aikana (vertailu normalisoidun tekstin ja vastauksen perusteella).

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
