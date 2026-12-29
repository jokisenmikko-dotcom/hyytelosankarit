# Hyytelösankarit – julkaisutiedot

Tässä tiedostossa näkyvät nykyinen versio ja kaksi edellistä. Jokaisessa versiossa järjestys on: Lisäykset, Muutokset, Korjaukset.

## Versio 3.21.1

### Lisäykset
- Ei lisäyksiä tässä versiossa.

### Muutokset
- **📮 Palaute toimitetaan nyt isän Gmailiin.** Lasten bugiraportit, parannusehdotukset ja lisäysideat lähtevät suoraan isälle. Laitteelle aiemmin tallentuneet palautteet lähetetään automaattisesti, kun peli avataan nettiyhteyden kanssa.

### Korjaukset
- Palautteet, jotka tallentuivat laitteelle ennen pelin sulkemista tai päivittämistä, lähtevät nyt automaattisesti isälle. Aiemmin jonoon jäänyt palaute ei lähtenyt pelin uudelleenavauksen jälkeen.

## Versio 3.21

### Lisäykset
- **📮 Palaute isälle**: lapset voivat lähettää pelistä bugiraportteja, parannusehdotuksia ja lisäysideoita isän Gmailiin. Lomakkeessa valitaan 🐞 Bugi, 💡 Parannusehdotus tai ✨ Lisäysidea, napautetaan valmiita vaihtoehtoja (esim. *jäin jumiin*, *kamera*, *ohjaimet*, *uusi ase*, *uusi eläin*), kirjoitetaan halutessa omin sanoin ja kerrotaan nimi (valmiiksi täytetty).
- Palautelomake aukeaa kahdesta paikasta: alkuvalikon napista **📮 Palaute & ideat** (PS4-ohjainvinkin alla) ja pelin **Valikko**-ikkunan napista **📮 Lähetä palaute / bugi**. Pelin aikana napin painallus pysäyttää valikkoon paluun lähtölaskennan, joten peli ei poistu.
- Viestiin liitetään automaattisesti pelin versio, aika, laite, näytön koko, ohjaimet, pelaajamäärä, pelimuoto, hahmon paikka ja sijainti sekä viimeisimmät virheet. Pelin aikana mukaan voi liittää kuvakaappauksen (oletuksena päällä, voi ottaa pois). Alkuvalikosta lähetettäessä mukaan tulee viimeisin pelipaikka.
- Lomake toimii kosketuksella, hiirellä, näppäimistöllä ja peliohjaimella (ristiohjain/tatti siirtää, A/✕ valitsee, B/○ sulkee).
- Jos lähetys ei onnistu tai lähetysosoitetta ei ole vielä otettu käyttöön, palaute tallentuu peliin ja lähtee itsestään myöhemmin. Peräkkäisten lähetysten välissä on 20 sekunnin tauko.
- Lähetystä varten on Google Apps Script -ohjelma (`docs/apps_script/Code.gs`) ja suomenkielinen asennusohje (`docs/apps_script/ASENNUS.md`). Viestit kulkevat vain oman Google-tilin kautta, eikä sähköpostiosoitetta ole kirjoitettu koodiin.

### Muutokset
- Pelin Valikko-ikkunassa voi nyt siirtää kohdistusta ohjaimen ristiohjaimella tai näppäimistön nuolilla ja valita kohdalla olevan napin A/✕- tai Enter-näppäimellä.
- Alkuvalikon PS4-ohjainvinkki ja uusi palautepainike ovat nyt Pelaaja 1:n ohjaimella valittavissa.

### Korjaukset
- Ei korjauksia tässä versiossa.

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

