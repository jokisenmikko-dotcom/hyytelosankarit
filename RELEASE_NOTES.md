# Hyytelösankarit – julkaisutiedot

Tässä tiedostossa näkyvät nykyinen versio ja kaksi edellistä. Jokaisessa versiossa järjestys on: Lisäykset, Muutokset, Korjaukset.

## Versio 3.10

### Lisäykset
- Tabletti- ja puhelinversiossa on isot, peukalolle sopivat toimintanapit liikutatin rinnalla. Aina näkyvissä ovat Hyppy, Käytä, Lompakko, Kartta, Kamera ja Valikko. Lisäksi näkyvät tarvittaessa Nouse (sohvalta), Kanava (TV), Nouse kyytiin / Poistu (ajoneuvo), Juokse, Ase, Vaihda, Liuku ja Syö.
- Sohvalta pääsee ylös Nouse-napilla. Aiemmin nousu onnistui vain Backspace-näppäimellä, jota tabletissa ei ole.
- Napit toimivat yhtä aikaa tatin kanssa (useampi sormi). Ne näkyvät vain kosketuslaitteilla.

### Muutokset
- Toimintanapit on sijoitettu oikealle (tai kahden pelaajan tabletissa kummankin puolen kulmaan), puoliksi läpinäkyvinä ja isommalla tekstillä. TV-ruutu jättää tilaa kulmanapeille.
- Julkaisutiedot näyttävät nyt versiot 3.10, 3.9 ja 3.8.

### Korjaukset
- Tabletissa näkyivät usein vain tatit: toimintanapit olivat kapeassa pystyrivissä, jäivät TV-ruudun alle tai niiden tekstit katkesivat, eikä sohvalta päässyt ylös ilman näppäimistöä.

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
