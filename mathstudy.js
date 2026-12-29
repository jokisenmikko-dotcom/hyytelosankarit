// mathstudy.js – 3.9: yläkoulun (OPS 2014, lk 7–9) oppitunnit ja testit + merkit
(function () {
  const H = window.HYYTE;
  const recent = new Map();

  function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[randInt(0, arr.length - 1)]; }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = randInt(0, i); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function uniq(xs) { return [...new Set(xs)]; }
  function fi(n) {
    if (typeof n === 'number' && !Number.isInteger(n)) return String(Math.round(n * 1000) / 1000).replace('.', ',');
    return String(n).replace('.', ',');
  }
  function mcq(text, answer, wrongs, extra) {
    const opts = shuffle(uniq([answer, ...wrongs].map(x => fi(x)))).slice(0, 4);
    if (!opts.includes(fi(answer))) opts[0] = fi(answer);
    const options = shuffle(opts);
    while (options.length < 4) options.push(fi(Number(String(answer).replace(',', '.')) + options.length));
    return Object.assign({ text, answer: fi(answer), options: options.slice(0, 4), unit: '', entry: false, hint: '' }, extra || {});
  }
  function entryQ(text, answer, extra) {
    return Object.assign({ text, answer: fi(answer), options: null, unit: '', entry: true, hint: '' }, extra || {});
  }
  function fresh(topic, make) {
    const arr = recent.get(topic) || [];
    for (let i = 0; i < 16; i++) {
      const q = make();
      const s = q.text + '=' + q.answer;
      if (!arr.includes(s)) {
        arr.push(s);
        if (arr.length > 24) arr.shift();
        recent.set(topic, arr);
        return q;
      }
    }
    return make();
  }

  const VENN = `<svg viewBox="0 0 260 160" width="260" height="160" aria-hidden="true">
    <circle cx="100" cy="80" r="62" fill="#74c0fc" fill-opacity=".55" stroke="#1864ab" stroke-width="2"/>
    <circle cx="160" cy="80" r="62" fill="#ffd43b" fill-opacity=".5" stroke="#e67700" stroke-width="2"/>
    <text x="70" y="84" font-size="18" font-weight="700" fill="#102430">A</text>
    <text x="178" y="84" font-size="18" font-weight="700" fill="#102430">B</text>
    <text x="122" y="84" font-size="14" font-weight="700" fill="#102430">A∩B</text>
  </svg>`;

  const TOPICS = [
    { id: 'murtoluvut2', name: 'Murtoluvut', group: 'Luvut', diff: 1, lesson: 'Murtoluku kertoo, kuinka suuri osa kokonaisuudesta on kyseessä. 1/2 on puolet, 1/4 neljäsosa. Samannimiset murtoluvut lasketaan yhteen osoittajat yhteenlaskemalla: 1/5 + 2/5 = 3/5. Erinimiset muutetaan ensin samannimisiksi (esim. 1/2 + 1/4 = 2/4 + 1/4 = 3/4). Supistaminen jakaa osoittajan ja nimittäjän samalla luvulla.',
      pages: [
        { title: 'Mikä on murtoluku?', html: '<p>Murtoluku <b>a/b</b> tarkoittaa, että kokonainen on jaettu <b>b</b> yhtä suureen osaan ja niistä otetaan <b>a</b> osaa. Viiva on jakolasku: 3/4 = 3 : 4.</p><p><b>Osoittaja</b> on ylhäällä (kuinka monta osaa), <b>nimittäjä</b> alhaalla (kuinka monaan osaan kokonainen on jaettu).</p>' },
        { title: 'Laskeminen ja supistaminen', html: '<p><b>Esimerkki 1.</b> 1/5 + 2/5 = 3/5, koska nimittäjä pysyy samana ja osoittajat lasketaan yhteen.</p><p><b>Esimerkki 2.</b> 1/2 + 1/4: yhteinen nimittäjä on 4, joten 2/4 + 1/4 = 3/4.</p><p><b>Esimerkki 3.</b> 4/8 supistetaan jakamalla kaksilla: 4/8 = 1/2.</p>' },
        { title: 'Ennen testiä', html: '<p>Muista: erinimiset murtoluvut tarvitsevat yhteisen nimittäjän. Vertailussa pienempi nimittäjä tarkoittaa isompaa osaa, kun osoittaja on 1 (1/2 &gt; 1/4).</p>' }
      ] },
    { id: 'desimaalit', name: 'Desimaalit', group: 'Luvut', diff: 1, lesson: 'Desimaaliluku merkitsee osia kymmenjärjestelmässä. 0,5 on sama kuin 1/2 ja 0,25 on 1/4. Pilkun paikka kertoo, onko kyse kymmenesosista vai sadasosista. Yhteen- ja vähennyslaskussa pilkut asetetaan allekkain.',
      pages: [
        { title: 'Desimaaliluku', html: '<p>Desimaalipilkku erottaa kokonaisosan ja murto-osan. Ensimmäinen numero pilkun jälkeen on kymmenesosia, toinen sadasosia: 3,14 = 3 + 1/10 + 4/100.</p><p>Hyödyllisiä muunnoksia: 0,5 = 1/2, 0,25 = 1/4, 0,75 = 3/4, 0,1 = 1/10.</p>' },
        { title: 'Esimerkkejä', html: '<p><b>Esimerkki 1.</b> 1,5 + 0,7. Laske kymmenesosat: 5 + 7 = 12 kymmenesosaa = 1 kokonainen ja 2 kymmenesosaa, joten tulos on 2,2.</p><p><b>Esimerkki 2.</b> 3,40 − 1,15 = 2,25. Aseta pilkut allekkain kuin ne olisivat samanarvoisia paikkoja.</p>' }
      ] },
    { id: 'prosentit', name: 'Prosentit', group: 'Luvut', diff: 1, lesson: 'Prosentti tarkoittaa sadasosaa: 1 % = 1/100. 20 % luvusta 50 on 0,20 · 50 = 10. Prosenttiosuus saadaan jakamalla osa kokonaisuudella ja kertomalla sadalla. 1/4 = 25 %.',
      pages: [
        { title: 'Mitä prosentti on?', html: '<p>Sana <b>prosentti</b> merkitsee sadasosaa. 100 % on kokonainen, 50 % on puolet, 25 % on neljäsosa, 10 % on kymmenesosa.</p><p>Kaava: <b>p % luvusta a</b> = (p/100) · a. Esimerkiksi 20 % luvusta 50 = 0,20 · 50 = 10.</p>' },
        { title: 'Esimerkkejä', html: '<p><b>Esimerkki 1.</b> Paljonko on 10 % luvusta 80? 0,10 · 80 = 8.</p><p><b>Esimerkki 2.</b> Kuinka monta prosenttia on 15 luvusta 60? (15 : 60) · 100 % = 0,25 · 100 % = 25 %.</p><p><b>Esimerkki 3.</b> Paita maksaa 40 € ja on 25 % alennuksessa. Alennus on 10 €, uusi hinta 30 €.</p>' }
      ] },
    { id: 'negatiiviset', name: 'Negatiiviset luvut', group: 'Luvut', diff: 1, lesson: 'Negatiiviset luvut ovat nollaa pienempiä, esimerkiksi −3. Lukusuoralla ne ovat nollan vasemmalla puolella. −3 + 8 = 5, koska kahdeksan askelta oikealle nollan yli. Kahden negatiivisen summa on negatiivinen: −2 + (−4) = −6.',
      pages: [
        { title: 'Lukusuora', html: '<p>Nollan vasemmalla puolella ovat negatiiviset luvut (−1, −2, −3…), oikealla positiiviset. Lämpömittari ja velka ovat arkisia esimerkkejä: −4 °C on neljä astetta pakkasta.</p>' },
        { title: 'Laskusäännöt', html: '<p><b>Esimerkki 1.</b> −3 + 8: lähde kohdasta −3 ja kulje 8 askelta oikealle → 5.</p><p><b>Esimerkki 2.</b> 5 − 9 = −4.</p><p><b>Esimerkki 3.</b> −2 + (−4) = −6 (kaksi liikettä vasemmalle).</p><p>Miinus merkin edessä oleva luku vaihtaa merkin: −(−3) = 3.</p>' }
      ] },
    { id: 'potenssit', name: 'Potenssit', group: 'Luvut', diff: 1, lesson: 'Potenssi on lyhyt tapa merkitä toistoa: 2³ = 2 · 2 · 2 = 8. Kanta on luku, jota kerrotaan, eksponentti kertoo montako kertaa. 10² = 100 ja 10³ = 1000. n⁰ = 1 (kun n ≠ 0).',
      pages: [
        { title: 'Potenssimerkintä', html: '<p>Kirjoitus <b>a<sup>n</sup></b> tarkoittaa, että kanta <b>a</b> kerrotaan itsellään <b>n</b> kertaa. 2³ = 2·2·2 = 8, 5² = 25, 10⁴ = 10 000.</p><p>Erityisesti a¹ = a ja a⁰ = 1 (kun a ei ole 0).</p>' },
        { title: 'Esimerkkejä', html: '<p><b>Esimerkki 1.</b> 3² · 3¹ = 3³ = 27 (sama kanta: eksponentit lasketaan yhteen).</p><p><b>Esimerkki 2.</b> (2³) = 8, ei 6. Potenssi ei ole sama kuin kertolasku 2·3.</p>' }
      ] },
    { id: 'juuret', name: 'Juuret', group: 'Luvut', diff: 2, lesson: 'Neliöjuuri √a on se ei-negatiivinen luku, jonka neliö on a. √9 = 3, koska 3·3 = 9. Juuri ja potenssi ovat käänteisiä: (√a)² = a, kun a ≥ 0. Yläkoulussa lasketaan myös yksinkertaisia kuutiojuuria, esimerkiksi ∛8 = 2.',
      pages: [
        { title: 'Neliöjuuri', html: '<p><b>Neliöjuuri</b> √a vastaa kysymykseen: mikä ei-negatiivinen luku kertaa itsensä on a? √16 = 4, koska 4² = 16. √0 = 0. Negatiivisella luvulla ei ole reaalista neliöjuurta.</p><p>Tarkkoja arvoja kannattaa muistaa: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100.</p>' },
        { title: 'Esimerkkejä', html: '<p><b>Esimerkki 1.</b> √49 = 7, koska 7·7 = 49.</p><p><b>Esimerkki 2.</b> √(9·4) = √9 · √4 = 3·2 = 6. Juuri voidaan jakaa tulon tekijöihin, kun luvut ovat vähintään nolla.</p><p><b>Esimerkki 3.</b> Kuutiojuuri: ∛27 = 3, koska 3·3·3 = 27.</p>' }
      ] },
    { id: 'lausekkeet', name: 'Lausekkeet', group: 'Algebra', diff: 2, lesson: 'Lauseke on laskutoimitusten jono, jossa voi olla lukuja ja kirjaimia (muuttujia). 2x + 3 tarkoittaa: ota x kahdesti ja lisää kolme. Samanmuotoiset termit yhdistetään: 3x + 5x = 8x. Sijoittaminen tarkoittaa, että kirjaimen paikalle laitetaan luku: kun x = 4, 2x + 3 = 11.',
      pages: [
        { title: 'Muuttuja ja termi', html: '<p>Kirjain, esimerkiksi <b>x</b>, on <b>muuttuja</b>: se voi saada eri arvoja. Lausekkeessa 2x + 3 on kaksi termiä: 2x ja 3. Luku 2 on kerroin, 3 on vakiotermi.</p><p>Kertomerkin voi jättää pois kirjaimen edestä: 2 · x = 2x.</p>' },
        { title: 'Yhdistäminen ja sijoitus', html: '<p><b>Esimerkki 1.</b> 3x + 5x − 2 = 8x − 2 (samanmuotoiset termit yhteen).</p><p><b>Esimerkki 2.</b> Sijoita x = 4 lausekkeeseen 2x + 3: 2·4 + 3 = 11.</p><p><b>Esimerkki 3.</b> 2(x + 4) = 2x + 8 (osittelulaki: kerroin jaetaan molemmille termeille).</p>' }
      ] },
    { id: 'yhtalot', name: 'Yhtälöt', group: 'Algebra', diff: 2, lesson: 'Yhtälössä yhtäsuuruusmerkin molemmin puolin on yhtä paljon. Jos x + 7 = 15, vähennetään molemmilta puolilta 7, jolloin x = 8. Tavoite on selvittää tuntematon. Samaa toimintoa pitää käyttää yhtälön molemmilla puolilla, jotta vaakakupit pysyvät tasassa.',
      pages: [
        { title: 'Yhtälö on vaaka', html: '<p>Yhtälö väittää, että vasen ja oikea puoli ovat yhtä suuret. Tuntematon x on luku, joka tekee väitteen todeksi.</p><p>Sääntö: voit lisätä, vähentää, kertoa tai jakaa <b>molemmat puolet</b> samalla luvulla (nollalla ei saa jakaa).</p>' },
        { title: 'Esimerkkejä askelittain', html: '<p><b>Esimerkki 1.</b> x + 7 = 15. Vähennä 7 molemmilta: x = 8. Tarkistus: 8 + 7 = 15.</p><p><b>Esimerkki 2.</b> 3x = 18. Jaa molemmat kolmella: x = 6.</p><p><b>Esimerkki 3.</b> 2x + 5 = 17. Vähennä 5 → 2x = 12, jaa 2:lla → x = 6.</p>' }
      ] },
    { id: 'yhtaloparit', name: 'Yhtälöparit', group: 'Algebra', diff: 3, lesson: 'Yhtälöpari on kaksi yhtälöä, joissa on samat tuntemattomat, yleensä x ja y. Ratkaisu on lukupari (x, y), joka toteuttaa molemmat yhtälöt yhtä aikaa. Sijoitusmenetelmässä ratkaistaan ensin toinen tuntematon ja sijoitetaan se toiseen yhtälöön. Yhteenlaskumenetelmässä yhtälöt lasketaan yhteen niin, että toinen tuntematon häviää.',
      pages: [
        { title: 'Kaksi ehtoa yhtä aikaa', html: '<p>Yksi yhtälö kahdella tuntemattomalla ei riitä: esimerkiksi x + y = 10 toteutuu monella parilla (3+7, 4+6…). Toinen yhtälö valitsee yhden parin.</p><p>Ratkaisu merkitään usein (x, y) = (3, 2).</p>' },
        { title: 'Sijoitus askelittain', html: '<p><b>Esimerkki.</b> x + y = 10 ja x = y + 2.</p><p>Sijoita ensimmäiseen: (y + 2) + y = 10 → 2y + 2 = 10 → 2y = 8 → y = 4. Sitten x = 4 + 2 = 6. Tarkistus: 6 + 4 = 10 ja 6 = 4 + 2. Molemmat täyttyvät.</p>' },
        { title: 'Yhteenlasku', html: '<p><b>Esimerkki.</b> x + y = 8 ja x − y = 2. Laske yhtälöt yhteen: 2x = 10 → x = 5. Sijoita: 5 + y = 8 → y = 3. Pari on (5, 3).</p>' }
      ] },
    { id: 'funktiot', name: 'Funktiot ja suora', group: 'Algebra', diff: 3, lesson: 'Funktio liittää jokaiseen lähtöarvoon tasan yhden tuloksen, merkitään y = f(x). Suoran yhtälö on y = kx + b, jossa k on kulmakerroin (kuinka jyrkästi suora nousee) ja b on vakiotermi (kohta, jossa suora leikkaa y-akselin). Kun x kasvaa yhdellä, y kasvaa k:n verran.',
      pages: [
        { title: 'Mikä funktio on?', html: '<p>Funktion voi ajatella koneena: syötät x:n, saat y:n. Sääntö voi olla esimerkiksi f(x) = 2x + 1. Silloin f(3) = 2·3 + 1 = 7.</p><p>Arvot voi koota taulukoksi: x = 0, 1, 2 → y = 1, 3, 5.</p>' },
        { title: 'Suora y = kx + b', html: '<p><b>Kulmakerroin k</b> kertoo jyrkkyyden. Jos k = 2, suora nousee kaksi yksikköä, kun x kasvaa yhdellä. Jos k on negatiivinen, suora laskee.</p><p><b>vakiotermi b</b> on y:n arvo, kun x = 0 (leikkaus y-akselin kanssa).</p><p><b>Esimerkki.</b> y = 3x + 1. Kun x = 0, y = 1. Kun x = 2, y = 7. Kulmakerroin on 3.</p>' }
      ] },
    { id: 'polynomit', name: 'Polynomien alkeet', group: 'Algebra', diff: 3, lesson: 'Polynomi on termien summa, joissa muuttujan potenssit ovat luonnollisia lukuja, esimerkiksi 2x² + 3x − 5. Aste on korkein eksponentti (tässä 2). Polynomeja voi laskea yhteen yhdistämällä samanmuotoiset termit ja kertoa osittelulailla: (x + 2)(x + 3) = x² + 5x + 6.',
      pages: [
        { title: 'Termi, aste, vakiotermi', html: '<p>Polynomissa 2x² + 3x − 5 on kolme termiä. Toisen asteen termi on 2x², ensimmäisen 3x, vakiotermi −5. Polynomin <b>aste</b> on 2.</p><p>Ensimmäisen asteen polynomi on suora, toisen asteen polynomi liittyy paraabeliin (tätä tarvitaan myöhemmin).</p>' },
        { title: 'Yhteen- ja kertolasku', html: '<p><b>Esimerkki 1.</b> (2x² + 3x) + (x² − x + 4) = 3x² + 2x + 4.</p><p><b>Esimerkki 2.</b> (x + 2)(x + 3): kerro kaikki kaikilla (osittelu): x·x + x·3 + 2·x + 2·3 = x² + 3x + 2x + 6 = x² + 5x + 6.</p>' }
      ] },
    { id: 'pintaalat', name: 'Geometria ja pinta-alat', group: 'Geometria', diff: 1, lesson: 'Suorakulmion pinta-ala on kanta · korkeus. Kolmion pinta-ala on kanta · korkeus / 2. Neliön pinta-ala on sivun neliö, s · s. Ympyrän pinta-ala on πr² ja piiri 2πr. Tilavuuksia: suorakulmaisen särmiön V = pituus · leveys · korkeus.',
      pages: [
        { title: 'Pinta-alan kaavat', html: '<p>Pinta-ala kertoo, kuinka suuren alueen kuvio peittää.</p><ul><li>Suorakulmio: A = a · b</li><li>Neliö: A = s²</li><li>Kolmio: A = a · h / 2</li><li>Ympyrä: A = πr², piiri P = 2πr (π ≈ 3,14)</li></ul>' },
        { title: 'Esimerkkejä', html: '<p><b>Esimerkki 1.</b> Suorakulmio 6 cm ja 4 cm: A = 24 cm², piiri 20 cm.</p><p><b>Esimerkki 2.</b> Kolmio, kanta 8 cm ja korkeus 5 cm: A = 20 cm².</p><p><b>Esimerkki 3.</b> Laatikko 3 m · 2 m · 4 m: tilavuus 24 m³.</p>' }
      ] },
    { id: 'pythagoras', name: 'Pythagoraan lause', group: 'Geometria', diff: 2, lesson: 'Suorakulmaisessa kolmiossa hypotenuusan (pitkän sivun, suoran kulman vastaisen sivun) neliö on kateettien neliöiden summa: a² + b² = c². Tätä kutsutaan Pythagoraan lauseeksi. Se toimii myös toisin päin: jos a² + b² = c², kolmio on suorakulmainen. Helppo kolmikko on 3, 4, 5, koska 9 + 16 = 25.',
      pages: [
        { title: 'Kateetit ja hypotenuusa', html: '<p>Suorakulmaisessa kolmiossa on yksi 90 asteen kulma. Sen viereiset sivut ovat <b>kateetteja</b> (a ja b). Suoran kulman vastakkainen sivu on <b>hypotenuusa</b> c, kolmion pisin sivu.</p><p>Lause: <b>a² + b² = c²</b>.</p>' },
        { title: 'Esimerkkejä', html: '<p><b>Esimerkki 1.</b> Kateetit 3 ja 4. c² = 9 + 16 = 25, joten c = 5. Tämä 3–4–5-kolmio kannattaa muistaa.</p><p><b>Esimerkki 2.</b> Kateetti 5, hypotenuusa 13. Toinen kateetti: b² = 13² − 5² = 169 − 25 = 144, joten b = 12. (5–12–13 on toinen klassinen kolmikko.)</p><p>Ota aina neliöjuuri viimeiseksi, ja muista yksikkö (cm, m).</p>' }
      ] },
    { id: 'trigonometria', name: 'Trigonometria', group: 'Geometria', diff: 3, lesson: 'Trigonometria tutkii suorakulmaisen kolmion sivujen ja kulmien yhteyttä. Sini on vastaisen kateetin ja hypotenuusan suhde, kosini viereisen kateetin ja hypotenuusan suhde, tangentti vastaisen ja viereisen kateetin suhde. Lyhenteet: sin, cos, tan. Kulmalle α pätee sin α = vastainen / hypotenuusa, cos α = viereinen / hypotenuusa, tan α = vastainen / viereinen.',
      pages: [
        { title: 'Kolme perussuhdetta', html: '<p>Valitse ensin kulma (ei suora kulma). Siihen nähden:</p><ul><li><b>vastainen kateetti</b> = kulman vastakkainen sivu</li><li><b>viereinen kateetti</b> = kulman vieressä oleva kateetti</li><li><b>hypotenuusa</b> = pisin sivu</li></ul><p>Kaavat:</p><p>sin α = vastainen / hypotenuusa<br>cos α = viereinen / hypotenuusa<br>tan α = vastainen / viereinen</p><p>Muistisääntö (suomeksi): <i>vain viisaat hymyilevät</i> eli V/H, Vi/H, V/Vi – tai kansainvälinen SOH-CAH-TOA.</p>' },
        { title: 'Työesimerkki', html: '<p>Kolmiossa hypotenuusa on 10 ja kulman α vastainen kateetti 6. Silloin sin α = 6/10 = 0,6. Jos viereinen on 8, cos α = 8/10 = 0,8 ja tan α = 6/8 = 0,75. Huomaa yhteys Pythagoraaseen: 6² + 8² = 10².</p><p>Jos tunnet kulman ja yhden sivun, voit laskea toisen sivun. Esimerkiksi jos sin 30° = 1/2 ja hypotenuusa on 8, vastainen = 4.</p>' },
        { title: 'Tarkista aina kulma', html: '<p>Sama sivu voi olla yhdelle kulmalle vastainen ja toiselle viereinen. Piirrä kolmio ja merkitse kulma ennen suhteen kirjoittamista. Testissä käytetään selkeitä lukuja, jotta suhde sievenee.</p>' }
      ] },
    { id: 'joukot', name: 'Joukko-oppi', group: 'Joukko-oppi', diff: 2, lesson: 'Joukko on kokoelma alkioita, merkitään aaltosulkeilla: A = {1, 2, 3}. Alkio kuuluu joukkoon merkillä ∈, esimerkiksi 2 ∈ A. Osajoukko ⊆ tarkoittaa, että kaikki A:n alkiot kuuluvat myös B:hen. Yhdiste A ∪ B sisältää alkiot, jotka ovat A:ssa tai B:ssä, leikkaus A ∩ B ne jotka ovat molemmissa, erotus A \\ B ne jotka ovat A:ssa mutta eivät B:ssä. Vennin diagrammi piirtää joukot päällekkäisinä ympyröinä.',
      pages: [
        { title: 'Joukko ja alkio', html: '<p>Joukko merkitään isolla kirjaimella, alkiot listataan aaltosulkeissa ilman toistoa. Järjestys ei merkitse: {1, 2, 3} = {3, 1, 2}.</p><p>2 ∈ A luetaan „2 kuuluu joukkoon A”. 5 ∉ A luetaan „5 ei kuulu A:han”. Tyhjä joukko ∅ ei sisällä yhtään alkiota.</p><p>B on A:n <b>osajoukko</b> (B ⊆ A), jos jokainen B:n alkio on myös A:ssa. {1, 2} ⊆ {1, 2, 3}.</p>' },
        { title: 'Yhdiste, leikkaus, erotus', html: '<p>Olkoon A = {1, 2, 3} ja B = {3, 4}.</p><ul><li>Yhdiste A ∪ B = {1, 2, 3, 4} (kaikki, ei tuplia)</li><li>Leikkaus A ∩ B = {3} (yhteiset)</li><li>Erotus A \\ B = {1, 2} (A:ssa mutta ei B:ssä)</li></ul><p>Nämä näkyvät Vennin diagrammissa: vasen ympyrä on A, oikea B, päällekkäisosa leikkaus.</p>' + VENN },
        { title: 'Vennin diagrammi arjessa', html: '<p>Ajattele A = „tykkää pitsasta” ja B = „tykkää pastasta”. Leikkaus on ne, jotka tykkäävät molemmista. Yhdiste on kaikki, jotka tykkäävät ainakin toisesta. Erotus A \\ B on pitsan ystävät, jotka eivät pidä pastasta.</p><p>Testissä lasketaan alkioiden lukumääriä kuvasta tai listoista. Laske huolella, älä laske leikkauksen alkioita kahteen kertaan yhdisteessä: |A ∪ B| = |A| + |B| − |A ∩ B|.</p>' + VENN }
      ] },
  ];

  const GROUPS = ['Luvut', 'Algebra', 'Geometria', 'Joukko-oppi'];

  function topicOf(id) { return TOPICS.find(t => t.id === id); }

  function gen(topic, opts) {
    if (H.mathbank && H.mathbank.gen) return H.mathbank.gen(topic, opts);
    return fresh(topic, () => genOnce(topic));
  }

  function genOnce(topic) {
    if (topic === 'murtoluvut2') {
      const k = randInt(0, 3);
      if (k === 0) { const a = randInt(1, 3), b = randInt(1, 4 - a), n = pick([4, 5, 6, 8]); return mcq(`${a}/${n} + ${b}/${n} = ?`, `${a + b}/${n}`, [`${a + b}/${n * 2}`, `${a}/${b + n}`, `${Math.max(1, a + b - 1)}/${n}`], { hint: 'Samannimiset: laske osoittajat yhteen, nimittäjä pysyy.' }); }
      if (k === 1) return mcq('Mikä on yhtä suuri kuin 2/4?', '1/2', ['1/4', '2/2', '1/3'], { hint: 'Supista jakamalla osoittaja ja nimittäjä kahdella.' });
      if (k === 2) return mcq('1/2 + 1/4 = ?', '3/4', ['2/6', '1/6', '2/4'], { hint: 'Yhteinen nimittäjä 4: 1/2 = 2/4, joten 2/4 + 1/4 = 3/4.' });
      return mcq('3/5 − 1/5 = ?', '2/5', ['2/0', '4/5', '3/4'], { hint: 'Samannimiset: vähennä osoittajat, nimittäjä pysyy 5.' });
    }
    if (topic === 'desimaalit') {
      const k = randInt(0, 3);
      if (k === 0) { const a = randInt(11, 29) / 10, b = randInt(3, 12) / 10; const ans = Math.round((a + b) * 10) / 10; return mcq(`${fi(a)} + ${fi(b)} = ?`, fi(ans), [fi(ans + 0.1), fi(Math.round((a + b) * 10) / 100), fi(ans - 0.2)], { hint: 'Laske kymmenesosat yhteen ja muista ylitys kymmeneen.' }); }
      if (k === 1) return mcq('0,25 on sama kuin…', '1/4', ['1/2', '1/5', '2/5'], { hint: '0,25 = 25/100, joka supistuu lukuun 1/4.' });
      if (k === 2) { const a = randInt(20, 49) / 10, b = randInt(5, 15) / 10; const ans = Math.round((a - b) * 10) / 10; return mcq(`${fi(a)} − ${fi(b)} = ?`, fi(ans), [fi(ans + 0.2), fi(a + b), fi(Math.abs(ans) + 1)], { hint: 'Aseta pilkut allekkain ja vähennä paikkapaikalta.' }); }
      return mcq('1,5 on sama kuin…', '3/2', ['1/5', '15/100', '5/2'], { hint: '1,5 = 15/10 = 3/2.' });
    }
    if (topic === 'prosentit') {
      const k = randInt(0, 3);
      if (k === 0) { const a = pick([20, 40, 50, 80, 200]); const p = pick([10, 20, 25, 50]); const ans = a * p / 100; return mcq(`Mikä on ${p} % luvusta ${a}?`, ans, [p, a - p, ans * 2, a / p], { hint: `${p} % = ${fi(p / 100)}. Kerro: ${fi(p / 100)} · ${a}.` }); }
      if (k === 1) return mcq('Kuinka monta prosenttia on 1/4?', '25 %', ['4 %', '14 %', '40 %'], { hint: '1/4 = 0,25 = 25/100 = 25 %.' });
      if (k === 2) { const whole = pick([40, 50, 80, 100]); const part = whole * pick([1, 2, 4]) / 10; const p = Math.round(part / whole * 100); return mcq(`Kuinka monta prosenttia on ${part} luvusta ${whole}?`, p + ' %', [String(part) + ' %', (100 - p) + ' %', (p / 10) + ' %'], { hint: 'Laske (osa : koko) · 100 %.' }); }
      return mcq('Paita maksaa 40 € ja on 25 % alennuksessa. Mikä on uusi hinta?', 30, [10, 15, 35], { hint: 'Alennus on 0,25 · 40 = 10 €, joten uusi hinta 40 − 10 = 30 €.', unit: '€' });
    }
    if (topic === 'negatiiviset') {
      const k = randInt(0, 3);
      if (k === 0) { const a = randInt(2, 8), b = randInt(a + 1, 12); return mcq(`−${a} + ${b} = ?`, b - a, [-(b - a), a + b, -(a + b)], { hint: `Lähde luvusta −${a} ja kulje ${b} askelta oikealle.` }); }
      if (k === 1) { const a = randInt(3, 9), b = randInt(a + 1, 14); return mcq(`${a} − ${b} = ?`, a - b, [b - a, a + b, -(a + b)], { hint: `${a} ei riitä vähentämään ${b}, joten tulos on negatiivinen: ${a - b}.` }); }
      if (k === 2) { const a = randInt(2, 7), b = randInt(2, 7); return mcq(`−${a} + (−${b}) = ?`, -(a + b), [a + b, a - b, -(a - b)], { hint: 'Kaksi liikettä vasemmalle: summaa itseisarvot ja pidä miinus.' }); }
      return mcq('−(−5) = ?', 5, [-5, 0, -10], { hint: 'Kaksi miinusta kumoavat toisensa: −(−5) = 5.' });
    }
    if (topic === 'potenssit') {
      const k = randInt(0, 3);
      if (k === 0) { const a = pick([2, 3, 4, 5, 10]); const n = a === 10 ? randInt(2, 3) : 2; const ans = a ** n; return mcq(`${a}${n === 2 ? '²' : n === 3 ? '³' : '^'+n} = ?`, ans, [a * n, a + n, a ** (n + 1) / a], { hint: `${a} kerrotaan itsellään ${n} kertaa.` }); }
      if (k === 1) return mcq('2³ = ?', 8, [6, 9, 16], { hint: '2 · 2 · 2 = 8, ei 2 · 3.' });
      if (k === 2) return mcq('10³ = ?', 1000, [30, 100, 10000], { hint: '10 · 10 · 10 = 1000.' });
      return mcq('5⁰ = ?', 1, [0, 5, 10], { hint: 'Mikä tahansa nollasta poikkeava luku potenssiin 0 on 1.' });
    }
    if (topic === 'juuret') {
      const squares = [4, 9, 16, 25, 36, 49, 64, 81, 100];
      const k = randInt(0, 3);
      if (k === 0) { const s = pick(squares); return mcq(`√${s} = ?`, Math.sqrt(s), [s / 2, Math.sqrt(s) + 1, s - 1], { hint: `Mikä luku kertaa itsensä on ${s}?` }); }
      if (k === 1) return mcq('√(9 · 4) = ?', 6, [13, 36, 5], { hint: '√(9·4) = √9 · √4 = 3 · 2 = 6.' });
      if (k === 2) return mcq('∛27 = ?', 3, [9, 6, 13], { hint: 'Mikä luku kolmesti kerrottuna on 27? 3·3·3 = 27.' });
      const s = pick([16, 36, 64, 81]); return entryQ(`√${s} = ?`, Math.sqrt(s), { hint: `${Math.sqrt(s)} · ${Math.sqrt(s)} = ${s}.` });
    }
    if (topic === 'lausekkeet') {
      const k = randInt(0, 3);
      if (k === 0) { const a = randInt(2, 6), b = randInt(2, 6), x = randInt(2, 8); return entryQ(`Sijoita x = ${x} lausekkeeseen ${a}x + ${b}. Mikä arvo saadaan?`, a * x + b, { hint: `Laske ${a} · ${x} + ${b}.` }); }
      if (k === 1) { const a = randInt(2, 7), b = randInt(1, 6); return mcq(`Yhdistä termit: ${a}x + ${b}x = ?`, `${a + b}x`, [`${a + b}`, `${a}x${b}x`, `${a * b}x`], { hint: 'Samanmuotoiset termit: kertoimet yhteen, x säilyy.' }); }
      if (k === 2) { const a = randInt(2, 5), b = randInt(2, 8); return mcq(`Supista: ${a}(x + ${b}) = ?`, `${a}x + ${a * b}`, [`${a}x + ${b}`, `${a}x + ${b}`, `x + ${a * b}`], { hint: `Osittelu: ${a} · x ja ${a} · ${b}.` }); }
      const a = randInt(2, 5), b = randInt(1, 4), c = randInt(1, 5); return mcq(`Yhdistä: ${a}x + ${c} + ${b}x = ?`, `${a + b}x + ${c}`, [`${a + b + c}x`, `${a}x + ${b + c}`, `${a + c}x + ${b}`], { hint: `x-termit: ${a} + ${b} = ${a + b}. Vakio ${c} jää.` });
    }
    if (topic === 'yhtalot') {
      const k = randInt(0, 3);
      if (k === 0) { const a = randInt(4, 16), x = randInt(3, 14); return entryQ(`x + ${a} = ${a + x}. Mikä on x?`, x, { hint: `Vähennä ${a} molemmilta puolilta.` }); }
      if (k === 1) { const a = randInt(2, 8), x = randInt(2, 12); return entryQ(`${a}x = ${a * x}. Mikä on x?`, x, { hint: `Jaa molemmat puolet luvulla ${a}.` }); }
      if (k === 2) { const a = randInt(2, 6), b = randInt(2, 15), x = randInt(2, 10); return entryQ(`${a}x + ${b} = ${a * x + b}. Mikä on x?`, x, { hint: `Vähennä ensin ${b}, saat ${a}x = ${a * x}. Jaa sitten luvulla ${a}.` }); }
      const a = randInt(2, 5), x = randInt(3, 9); return entryQ(`${a}(x + 1) = ${a * (x + 1)}. Mikä on x?`, x, { hint: `Voit jakaa ensin luvulla ${a}: x + 1 = ${x + 1}, joten x = ${x}.` });
    }
    if (topic === 'yhtaloparit') {
      const k = randInt(0, 2);
      if (k === 0) {
        const y = randInt(2, 8), d = randInt(2, 6), x = y + d, s = x + y;
        return entryQ(`x + y = ${s} ja x = y + ${d}. Mikä on y?`, y, { hint: `Sijoita x: (y + ${d}) + y = ${s} → 2y = ${s - d} → y = ${y}.` });
      }
      if (k === 1) {
        const y = randInt(2, 7), x = randInt(3, 9), s = x + y, d = x - y;
        return mcq(`x + y = ${s} ja x − y = ${d}. Mikä on pari (x, y)?`, `(${x}, ${y})`, [`(${y}, ${x})`, `(${s}, ${d})`, `(${x}, ${d})`], { hint: `Laske yhtälöt yhteen: 2x = ${s + d} → x = ${x}. Sitten y = ${s} − x.` });
      }
      const y = randInt(1, 6), x = randInt(2, 8);
      return entryQ(`x + y = ${x + y} ja y = ${y}. Mikä on x?`, x, { hint: `Sijoita y = ${y} ensimmäiseen yhtälöön.` });
    }
    if (topic === 'funktiot') {
      const k = randInt(0, 3);
      if (k === 0) { const a = randInt(2, 5), b = randInt(0, 6), x = randInt(1, 6); return entryQ(`f(x) = ${a}x + ${b}. Mikä on f(${x})?`, a * x + b, { hint: `Sijoita x = ${x}: ${a}·${x} + ${b}.` }); }
      if (k === 1) { const a = randInt(2, 6), b = randInt(1, 8); return mcq(`Suoralla y = ${a}x + ${b} kulmakerroin on…`, a, [b, a + b, -a], { hint: 'Muodossa y = kx + b luku k on kulmakerroin (x:n kerroin).' }); }
      if (k === 2) { const a = randInt(2, 5), b = randInt(1, 7); return mcq(`Missä kohdassa y = ${a}x + ${b} leikkaa y-akselin?`, b, [a, 0, a + b], { hint: 'Y-akseli: x = 0, joten y = b = ' + b + '.' }); }
      const a = randInt(2, 4), b = randInt(1, 5), x = 3; return entryQ(`y = ${a}x + ${b}. Mikä on y, kun x = ${x}?`, a * x + b, { hint: `y = ${a}·${x} + ${b}.` });
    }
    if (topic === 'polynomit') {
      const k = randInt(0, 3);
      if (k === 0) return mcq('Mikä on polynomin 2x² + 3x − 5 aste?', 2, [3, 1, 5], { hint: 'Aste on korkein eksponentti, tässä x² → 2.' });
      if (k === 1) { const a = randInt(1, 4), b = randInt(1, 4); return mcq(`(${a}x² + 2x) + (${b}x² + x) = ?`, `${a + b}x² + 3x`, [`${a + b}x² + 2x`, `${a}x² + ${b}x`, `${a + b}x³`], { hint: `Yhdistä x²-termit ${a}+${b} ja x-termit 2+1.` }); }
      if (k === 2) { const a = randInt(1, 4), b = randInt(2, 5); return mcq(`(x + ${a})(x + ${b}) = ?`, `x² + ${a + b}x + ${a * b}`, [`x² + ${a * b}x + ${a + b}`, `x² + ${a + b}`, `x² + ${a}x + ${b}`], { hint: `Osittelu: x² + ${b}x + ${a}x + ${a * b} = x² + ${a + b}x + ${a * b}.` }); }
      return mcq('Mikä on polynomin x³ + 4x + 1 vakiotermi?', 1, [4, 3, 0], { hint: 'Vakiotermi on termi ilman x:ää, tässä +1.' });
    }
    if (topic === 'pintaalat') {
      const k = randInt(0, 3);
      if (k === 0) { const a = randInt(4, 12), b = randInt(3, 10); return mcq(`Suorakulmion sivut ${a} cm ja ${b} cm. Pinta-ala?`, a * b, [2 * (a + b), a + b, a * b * 2], { unit: 'cm²', hint: 'A = kanta · korkeus.' }); }
      if (k === 1) { const a = pick([6, 8, 10, 12]), h = pick([4, 5, 6, 8]); return mcq(`Kolmion kanta ${a} cm, korkeus ${h} cm. Pinta-ala?`, (a * h) / 2, [a * h, a + h, 2 * a + h], { unit: 'cm²', hint: 'Kolmion ala on kanta · korkeus / 2.' }); }
      if (k === 2) { const s = randInt(4, 11); return mcq(`Neliön sivu on ${s} cm. Pinta-ala?`, s * s, [4 * s, 2 * s, s * s * 2], { unit: 'cm²', hint: 'Neliön ala on sivu².' }); }
      const a = randInt(2, 5), b = randInt(2, 4), c = randInt(2, 5); return mcq(`Laatikon sivut ${a} m, ${b} m ja ${c} m. Tilavuus?`, a * b * c, [a * b, 2 * (a * b + b * c + a * c), a + b + c], { unit: 'm³', hint: 'V = pituus · leveys · korkeus.' });
    }
    if (topic === 'pythagoras') {
      const triples = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [9, 12, 15], [8, 15, 17]];
      const [a, b, c] = pick(triples);
      const k = randInt(0, 2);
      if (k === 0) return entryQ(`Suorakulmaisen kolmion kateetit ovat ${a} ja ${b}. Kuinka pitkä on hypotenuusa?`, c, { unit: '', hint: `${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, joten c = ${c}.` });
      if (k === 1) return entryQ(`Kateetti on ${a} ja hypotenuusa ${c}. Kuinka pitkä on toinen kateetti?`, b, { hint: `b² = ${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}, joten b = ${b}.` });
      return mcq(`Onko kolmio, jonka sivut ovat ${a}, ${b} ja ${c}, suorakulmainen?`, 'kyllä', ['ei', 'vain jos 3-4-5', 'ei voi tietää'], { hint: `Tarkista a² + b² = c²: ${a * a} + ${b * b} = ${c * c}.` });
    }
    if (topic === 'trigonometria') {
      const k = randInt(0, 4);
      if (k === 0) return mcq('sin α on…', 'vastainen / hypotenuusa', ['viereinen / hypotenuusa', 'vastainen / viereinen', 'hypotenuusa / vastainen'], { hint: 'Sini = vastainen kateetti jaettuna hypotenuusalla.' });
      if (k === 1) return mcq('cos α on…', 'viereinen / hypotenuusa', ['vastainen / hypotenuusa', 'vastainen / viereinen', 'viereinen / vastainen'], { hint: 'Kosini = viereinen kateetti jaettuna hypotenuusalla.' });
      if (k === 2) return mcq('tan α on…', 'vastainen / viereinen', ['vastainen / hypotenuusa', 'viereinen / hypotenuusa', 'viereinen / vastainen'], { hint: 'Tangentti = vastainen jaettuna viereisellä, hypotenuusa ei ole mukana.' });
      if (k === 3) return mcq('Hypotenuusa 10, vastainen 6. Mikä on sin α?', '0,6', ['0,8', '1,6', '6'], { hint: 'sin α = 6/10 = 0,6.' });
      return mcq('Viereinen 8, hypotenuusa 10. Mikä on cos α?', '0,8', ['0,6', '1,25', '8'], { hint: 'cos α = 8/10 = 0,8.' });
    }
    if (topic === 'joukot') {
      const k = randInt(0, 4);
      if (k === 0) return mcq('A = {1, 2, 3}, B = {3, 4}. Mikä on A ∩ B?', '{3}', ['{1, 2, 3, 4}', '{1, 2}', '{3, 4}'], { hint: 'Leikkaus = alkiot, jotka kuuluvat molempiin. Vain 3 on yhteinen.', venn: true });
      if (k === 1) return mcq('A = {1, 2, 3}, B = {3, 4}. Mikä on A ∪ B?', '{1, 2, 3, 4}', ['{3}', '{1, 2}', '{3, 4}'], { hint: 'Yhdiste kokoaa kaikki alkiot ilman toistoa.', venn: true });
      if (k === 2) return mcq('A = {1, 2, 3}, B = {3, 4}. Mikä on A \\ B?', '{1, 2}', ['{4}', '{3}', '{1, 2, 3, 4}'], { hint: 'Erotus A \\ B = A:n alkiot, jotka eivät ole B:ssä.', venn: true });
      if (k === 3) return mcq('Onko {1, 2} ⊆ {1, 2, 3}?', 'kyllä', ['ei', 'vain jos 3 kuuluu myös', 'ei voi tietää'], { hint: 'Jokainen alkio 1 ja 2 kuuluu isompaan joukkoon, joten kyseessä on osajoukko.' });
      return mcq('|A| = 5, |B| = 4, |A ∩ B| = 2. Mikä on |A ∪ B|?', 7, [9, 3, 11], { hint: '|A ∪ B| = |A| + |B| − |A ∩ B| = 5 + 4 − 2 = 7. Leikkausta ei lasketa kahdesti.' });
    }
    return mcq('1 + 1 = ?', 2, [0, 1, 3], { hint: 'Lämmin tarkistus.' });
  }

  // ---------- merkit (badges) ----------
  const BADGES = [
    { id: 'tahti', icon: '🌟', name: 'Ensimmäinen tähti', how: 'Suorita ensimmäinen oppitunti tai testi.', title: 'Aloittelija' },
    { id: 'kertotaulumestari', icon: '✖️', name: 'Kertotaulumestari', how: 'Täydellinen kertotaulutesti (5/5).', title: 'Kertotaulumestari' },
    { id: 'laskusankari', icon: '🦸', name: 'Laskusankari', how: '25 oikeaa vastausta yhteensä.' },
    { id: 'perusteet', icon: '🧱', name: 'Perusteiden osaaja', how: 'Tee testi kaikista luokkien 3–4 aiheista.' },
    { id: 'murtolukutaitaja', icon: '🍕', name: 'Murtolukutaitaja', how: 'Oppitunti ja testi aiheista Murtolukujen alkeet ja Murtoluvut.' },
    { id: 'yhtalonseikkailija', icon: '⚖️', name: 'Yhtälönselvittäjä', how: 'Yhtälötesti vähintään 4/5.' },
    { id: 'kolmionkaveri', icon: '📐', name: 'Kolmion kaveri', how: 'Suorita Pythagoraan lauseen ja trigonometrian oppitunnit.' },
    { id: 'kulmanarvoitus', icon: '📏', name: 'Trigonometrian alkaja', how: 'Trigonometriatesti vähintään 4/5.', title: 'Kulmien tutkija', hat: 'mathcap' },
    { id: 'joukkojen-tutkija', icon: '🔵', name: 'Joukkojen tutkija', how: 'Joukko-opin oppitunti ja testi.' },
    { id: 'algebran-seikkailija', icon: '🔤', name: 'Algebran seikkailija', how: 'Oppitunnit: lausekkeet, yhtälöt, yhtälöparit, funktiot ja polynomit.' },
    { id: 'ylakoulun-polku', icon: '🎒', name: 'Yläkoulun polku', how: 'Kaikkien Edistynyt-aiheiden oppitunti ja testi.' },
    { id: 'peraanantamaton', icon: '🔥', name: 'Peräänantamaton', how: '8 oikeaa vastausta putkeen.' },
    { id: 'opiskelija', icon: '📚', name: 'Oma-aloitteinen opiskelija', how: '10 eri oppituntia suoritettu.' },
    { id: 'tarkka', icon: '🎯', name: 'Tarkka laskija', how: 'Kolme täydellistä testiä (5/5).' },
    { id: 'pronssikyna', icon: '🥉', name: 'Pronssinen kynä', how: '50 matikkapistettä.', hat: 'laskupipo', threshold: 50 },
    { id: 'hopeaviivoitin', icon: '🥈', name: 'Hopeinen viivoitin', how: '150 matikkapistettä.', threshold: 150 },
    { id: 'kultakompassi', icon: '🥇', name: 'Kultainen kompassi', how: '350 matikkapistettä.', threshold: 350, trail: 'gold' },
    { id: 'matikkamestari', icon: '🎓', name: 'Matikkamestari', how: '600 matikkapistettä.', title: 'Matikkamestari', hat: 'mathcap', threshold: 600 },
    { id: 'lukujenlordi', icon: '👑', name: 'Lukujen lordi', how: '1000 matikkapistettä.', title: 'Lukujen lordi', trail: 'stars', threshold: 1000 },
  ];

  const PERUS_IDS = ['kertotaulut', 'plusmiinus', 'jako', 'murtoluvut', 'mitat', 'geometria', 'sanalliset'];
  const ALGEBRA_LESSONS = ['lausekkeet', 'yhtalot', 'yhtaloparit', 'funktiot', 'polynomit'];

  function evaluateBadges(m) {
    const has = (id, kind) => !!(m.topics && m.topics[id] && m.topics[id][kind]);
    const testBest = (id) => (m.topics && m.topics[id] && m.topics[id].best) || 0;
    const got = new Set();
    if ((m.lessons || 0) >= 1 || (m.tests || 0) >= 1) got.add('tahti');
    if (testBest('kertotaulut') >= 5) got.add('kertotaulumestari');
    if ((m.correct || 0) >= 25) got.add('laskusankari');
    if (PERUS_IDS.every(id => (testBest(id) >= 1) || (m.topics && m.topics[id] && m.topics[id].tests))) {
      if (PERUS_IDS.every(id => m.topics && m.topics[id] && m.topics[id].tests >= 1)) got.add('perusteet');
    }
    if (has('murtoluvut', 'tests') && has('murtoluvut2', 'lessons') && has('murtoluvut2', 'tests')) got.add('murtolukutaitaja');
    if (testBest('yhtalot') >= 4) got.add('yhtalonseikkailija');
    if (has('pythagoras', 'lessons') && has('trigonometria', 'lessons')) got.add('kolmionkaveri');
    if (testBest('trigonometria') >= 4) got.add('kulmanarvoitus');
    if (has('joukot', 'lessons') && has('joukot', 'tests')) got.add('joukkojen-tutkija');
    if (ALGEBRA_LESSONS.every(id => has(id, 'lessons'))) got.add('algebran-seikkailija');
    if (TOPICS.every(t => has(t.id, 'lessons') && has(t.id, 'tests'))) got.add('ylakoulun-polku');
    if ((m.bestStreak || 0) >= 8) got.add('peraanantamaton');
    const lessonTopics = Object.keys(m.topics || {}).filter(id => m.topics[id].lessons >= 1).length;
    if (lessonTopics >= 10) got.add('opiskelija');
    if ((m.perfect || 0) >= 3) got.add('tarkka');
    const pts = m.points || 0;
    BADGES.forEach(b => { if (b.threshold && pts >= b.threshold) got.add(b.id); });
    return [...got];
  }

  function mathTitle(m) {
    const earned = new Set(m && m.badges || []);
    const order = ['lukujenlordi', 'matikkamestari', 'kulmanarvoitus', 'kertotaulumestari', 'tahti'];
    for (const id of order) {
      if (earned.has(id)) {
        const b = BADGES.find(x => x.id === id);
        if (b && b.title) return b.title;
      }
    }
    return '';
  }

  function pointsFor(ev) {
    // ev: lesson | test
    if (ev.type === 'lesson') return ev.repeat ? 2 : 12;
    const meta = topicOf(ev.topic);
    const base = ev.area === 'perus' ? 15 : (meta && meta.diff === 3 ? 35 : meta && meta.diff === 2 ? 28 : 25);
    const att = Math.max(1, ev.attempt || 1);
    const decay = att === 1 ? 1 : att === 2 ? 0.45 : 0.2;
    const acc = (ev.correct || 0) / Math.max(1, ev.total || 5);
    let pts = Math.round(base * acc * decay);
    if (att === 1 && ev.correct === ev.total) pts += 8;
    return Math.max(0, pts);
  }

  // ---------- HTML study overlay ----------
  let cssOk = false;
  function ensureCss() {
    if (cssOk) return;
    cssOk = true;
    const s = document.createElement('style');
    s.id = 'hyyte-mathstudy-css';
    s.textContent = `
      .hyyte-tvgame.study{padding:max(4px, env(safe-area-inset-top)) 8px 8px;z-index:60;pointer-events:none;background:rgba(6,10,20,.82)}
      .hyyte-tvgame.study .tv-frame{pointer-events:auto;width:min(1180px,96vw);height:min(94vh,980px);max-height:94vh;display:flex;flex-direction:column;border-radius:28px 28px 18px 18px;background:#1a1d24;border:10px solid #2b2f38;box-shadow:0 0 0 6px #111, 0 18px 50px #000a, inset 0 0 0 3px #f6c445;overflow:hidden;position:relative}
      .hyyte-tvgame.study .tv-frame:before{content:"";position:absolute;left:50%;bottom:-16px;width:42%;height:16px;transform:translateX(-50%);background:#222;border-radius:0 0 8px 8px}
      .hyyte-tvgame.study .tv-top{flex:0 0 auto;display:flex;justify-content:space-between;align-items:center;padding:8px 16px;background:linear-gradient(#2c313c,#1f232b);color:#f6c445;font:800 15px system-ui,sans-serif}
      .hyyte-tvgame.study .tv-top small{color:#c9d4de;font-weight:650}
      .hyyte-tvgame.study .tv-screen{flex:1 1 auto;overflow:auto;background:#ebfbee;color:#102430;padding:16px 18px 20px;-webkit-overflow-scrolling:touch}
      .hyyte-tvgame.study .tv-bottom{flex:0 0 auto;display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:8px 12px;background:#14181f;color:#ffe7c8;font:650 13px system-ui,sans-serif}
      .hyyte-tvgame.study h2{margin:0 0 10px;font-size:clamp(22px,3vw,30px)}
      .hyyte-tvgame.study h3{margin:12px 0 8px;font-size:20px}
      .hyyte-tvgame.study p,.hyyte-tvgame.study li{font:600 17px/1.55 system-ui,sans-serif}
      .hyyte-tvgame.study .ms-groups{display:flex;flex-direction:column;gap:12px}
      .hyyte-tvgame.study .ms-group h3{margin:0 0 6px;color:#186429}
      .hyyte-tvgame.study .ms-list{display:flex;flex-direction:column;gap:6px}
      .hyyte-tvgame.study .ms-item,.hyyte-tvgame.study .ms-btn{min-height:48px;border-radius:12px;border:2px solid #8ce99a;background:#fff;color:#186429;font:800 16px system-ui,sans-serif;padding:8px 12px;text-align:left;cursor:pointer}
      .hyyte-tvgame.study .ms-item.on,.hyyte-tvgame.study .ms-btn.primary{background:#37b24d;color:#fff;border-color:#2b8a3e}
      .hyyte-tvgame.study .ms-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
      .hyyte-tvgame.study .ms-q{font:800 22px/1.4 system-ui,sans-serif;margin:8px 0 14px;white-space:pre-line}
      .hyyte-tvgame.study .ms-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      @media (max-width:640px){ .hyyte-tvgame.study .ms-opts{grid-template-columns:1fr} }
      .hyyte-tvgame.study .ms-opt{min-height:56px;border-radius:14px;border:3px solid #8ce99a;background:#fff;font:800 18px system-ui,sans-serif;cursor:pointer}
      .hyyte-tvgame.study .ms-opt.on{background:#f6c445;border-color:#e67700}
      .hyyte-tvgame.study .ms-entry{width:100%;min-height:56px;font:800 28px system-ui,sans-serif;text-align:center;border-radius:12px;border:3px solid #37b24d;margin-bottom:10px;box-sizing:border-box}
      .hyyte-tvgame.study .ms-keys{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-width:420px;margin:0 auto}
      .hyyte-tvgame.study .ms-keys button{min-height:52px;font:800 20px system-ui,sans-serif;border-radius:10px;border:2px solid #2b8a3e;background:#fff;cursor:pointer}
      .hyyte-tvgame.study .ms-hint{background:#fff3bf;border:2px solid #f59f00;border-radius:12px;padding:10px 12px;margin:10px 0;font:650 16px/1.45 system-ui,sans-serif}
      .hyyte-tvgame.study .ms-fb{font:800 24px/1.4 system-ui,sans-serif;padding:24px 8px;text-align:center}
      .hyyte-tvgame.study .ms-fb.ok{color:#2b8a3e} .hyyte-tvgame.study .ms-fb.try{color:#e67700}
      .hyyte-tvgame.study .ms-pages{color:#2b8a3e;font-weight:800;margin-bottom:8px}
      .hyyte-tvgame.study svg{display:block;margin:8px auto;max-width:100%}
      .hyyte-tvgame.tvsmall.study{padding:2px 4px}
      .hyyte-tvgame.tvsmall .tv-top,.hyyte-tvgame.tvsmall .tv-bottom{display:none!important}
      .hyyte-tvgame.tvsmall.study .tv-frame{border-radius:10px}
      .hyyte-tvgame.tvsmall.study .tv-screen{padding:6px 10px}
      .hyyte-tvgame.tvsmall.study .ms-q{font-size:18px;margin:2px 0 6px}
      .hyyte-tvgame.tvsmall.study .ms-opt{min-height:40px;font-size:16px}
      .hyyte-tvgame.tvsmall.study .ms-opts{grid-template-columns:repeat(4,1fr);gap:6px}
      .hyyte-tvgame.tvsmall.study .ms-pages{margin-bottom:2px}
    `;
    document.head.appendChild(s);
  }

  function screenOf(st) {
    return (st && st._screen) || document.getElementById('hyyte-math-screen');
  }

  function render(st, handlers) {
    ensureCss();
    const el = screenOf(st);
    if (!el) return;
    const h = handlers || {};
    const act = (fn) => (ev) => { ev.preventDefault(); fn(); h.refresh && h.refresh(); };
    if (st.mode === 'menu') {
      const area = st.area === 'edistynyt' ? 'edistynyt' : 'perus';
      if (area === 'edistynyt') {
        el.innerHTML = `<h2>Edistynyt · yläkoulu (7.–9. lk)</h2>
          <p>Oppitunnit on kirjoitettu itseopiskeluun: lue selitys ja esimerkit, sitten testi. Vihjeet auttavat askelittain.</p>
          <div class="ms-groups">${GROUPS.map(g => {
            const items = TOPICS.filter(t => t.group === g);
            return `<div class="ms-group"><h3>${g}</h3><div class="ms-list">${items.map(t =>
              `<button type="button" class="ms-item" data-id="${t.id}">${t.name}</button>`).join('')}</div></div>`;
          }).join('')}</div>
          <div class="ms-row"><button type="button" class="ms-btn" data-id="takaisin">← Takaisin perusosioon</button></div>`;
      } else {
        const PERUS = (H.tvgames && H.tvgames.perusTopics && H.tvgames.perusTopics()) || [];
        el.innerHTML = `<h2>Matikkapeli · luokat 3–4</h2>
          <p>Hauskoja testejä. Edistyneessä osiossa on yläkoulun oppitunteja (trigonometria, algebra, joukko-oppi).</p>
          <div class="ms-list">${PERUS.map(t => `<button type="button" class="ms-item" data-id="${t.id}">${t.name}</button>`).join('')}</div>
          <div class="ms-row"><button type="button" class="ms-btn primary" data-id="edistynyt">Edistynyt · yläkoulu (7.–9. lk)</button></div>`;
      }
      el.querySelectorAll('[data-id]').forEach(b => b.addEventListener('click', act(() => h.pick && h.pick(b.dataset.id))));
      return;
    }
    if (st.mode === 'lesson') {
      const meta = topicOf(st.topic) || { name: st.lessonName, pages: [{ title: st.lessonName, html: `<p>${st.lesson || ''}</p>` }] };
      const pages = meta.pages || [{ title: meta.name, html: `<p>${meta.lesson || st.lesson || ''}</p>` }];
      const i = Math.max(0, Math.min(pages.length - 1, st.lessonPage || 0));
      const page = pages[i];
      el.innerHTML = `<div class="ms-pages">Oppitunti: ${meta.name || ''} · sivu ${i + 1}/${pages.length}</div>
        <h2>${page.title || meta.name}</h2>
        <div class="ms-lesson">${page.html || ''}</div>
        <div class="ms-row">
          ${i > 0 ? '<button type="button" class="ms-btn" data-act="prev">← Edellinen</button>' : ''}
          ${i < pages.length - 1 ? '<button type="button" class="ms-btn primary" data-act="next">Seuraava →</button>' : '<button type="button" class="ms-btn primary" data-act="test">Aloita testi</button>'}
          ${i < pages.length - 1 ? '<button type="button" class="ms-btn" data-act="test">Siirry testiin</button>' : ''}
        </div>`;
      // typo fix below after write? I'll fix Siirry testiin
      el.querySelector('[data-act="prev"]')?.addEventListener('click', act(() => { st.lessonPage = i - 1; }));
      el.querySelector('[data-act="next"]')?.addEventListener('click', act(() => { st.lessonPage = i + 1; }));
      el.querySelector('[data-act="test"]')?.addEventListener('click', act(() => h.startTest && h.startTest()));
      try { el.closest('.tv-screen')?.scrollTo?.(0, 0); } catch (_) {}
      return;
    }
    if (st.mode === 'feedback') {
      el.innerHTML = `<div class="ms-fb ${st._pass && !/Melkein|yritys/.test(st.feedback || '') ? 'ok' : 'try'}">${st.feedback || ''}</div>
        <div class="ms-row" style="justify-content:center"><button type="button" class="ms-btn primary" data-act="cont">Jatka</button></div>`;
      el.querySelector('[data-act="cont"]').addEventListener('click', act(() => h.continueFb && h.continueFb()));
      return;
    }
    if (st.mode === 'done') {
      const award = st._award || {};
      el.innerHTML = `<h2>Hienosti jaksoit loppuun!</h2>
        <p class="ms-q">Sait ${st.correct} / ${st.qTotal} oikein. ${award.points ? 'Pisteitä pistetaulukkoon: +' + award.points + ' (yhteensä ' + award.total + ').' : ''}</p>
        ${award.badges && award.badges.length ? `<p>Uusi merkki: ${award.badges.map(b => (b.icon || '') + ' ' + b.name).join(', ')}!</p>` : ''}
        <p>Jokainen yritys opettaa. Saman testin voi uusia, mutta uusintapisteet pienenevät – kannattaa kokeilla myös uutta aihetta.</p>
        <div class="ms-row"><button type="button" class="ms-btn primary" data-act="menu">Takaisin valikkoon</button></div>`;
      el.querySelector('[data-act="menu"]').addEventListener('click', act(() => h.toMenu && h.toMenu()));
      return;
    }
    if (st.mode === 'question' && st.question) {
      const q = st.question;
      const hintOpen = !!st.showHint;
      el.innerHTML = `<div class="ms-pages">Tehtävä ${st.qIndex + 1} / ${st.qTotal}${st.lessonName ? ' · ' + st.lessonName : ''}</div>
        <p class="ms-q">${q.text}${q.unit ? ' <small>(' + q.unit + ')</small>' : ''}</p>
        ${q.venn ? VENN : ''}
        ${hintOpen && q.hint ? `<div class="ms-hint"><b>Vihje:</b> ${q.hint}</div>` : ''}
        ${q.entry
          ? `<input class="ms-entry" id="hyyte-math-entry" inputmode="decimal" value="${st.typed || ''}" autocomplete="off">
             <div class="ms-keys">${['1','2','3','4','5','6','7','8','9','0','−',',','⌫','OK'].map(k => `<button type="button" data-k="${k}">${k}</button>`).join('')}</div>`
          : `<div class="ms-opts">${(q.options || []).map((o, i) => `<button type="button" class="ms-opt${st.cursor === i ? ' on' : ''}" data-i="${i}">${o}</button>`).join('')}</div>`}
        <div class="ms-row">
          <button type="button" class="ms-btn" data-act="hint">${hintOpen ? 'Piilota vihje' : 'Näytä vihje'}</button>
          <button type="button" class="ms-btn" data-act="lesson">Katso oppituntia</button>
          <button type="button" class="ms-btn" data-act="qmenu">◀ Valikkoon</button>
        </div>`;
      el.querySelector('[data-act="qmenu"]')?.addEventListener('click', act(() => h.toMenu && h.toMenu()));
      el.querySelector('[data-act="hint"]')?.addEventListener('click', act(() => { st.showHint = !st.showHint; }));
      el.querySelector('[data-act="lesson"]')?.addEventListener('click', act(() => h.peekLesson && h.peekLesson()));
      el.querySelectorAll('.ms-opt').forEach(b => b.addEventListener('click', act(() => h.answer && h.answer(q.options[Number(b.dataset.i)]))));
      const entry = el.querySelector('#hyyte-math-entry');
      if (entry) {
        entry.addEventListener('input', () => { st.typed = entry.value; });
        entry.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' && st.typed) { e.preventDefault(); h.answer && h.answer(st.typed); h.refresh && h.refresh(); } });
        el.querySelectorAll('.ms-keys [data-k]').forEach(b => b.addEventListener('click', act(() => {
          const k = b.dataset.k;
          if (k === '⌫') st.typed = String(st.typed || '').slice(0, -1);
          else if (k === 'OK') { if (st.typed) h.answer && h.answer(st.typed); }
          else if (k === '−') st.typed = (st.typed || '').startsWith('-') ? String(st.typed).slice(1) : ('-' + (st.typed || ''));
          else st.typed = (st.typed || '') + (k === ',' ? ',' : k);
        })));
        setTimeout(() => entry.focus(), 30);
      }
    }
  }

  if (H.stats) H.stats.BADGES = BADGES;
  H.mathstudy = {
    TOPICS, GROUPS, BADGES, VENN,
    topicOf, gen, evaluateBadges, mathTitle, pointsFor,
    edistTopics: () => TOPICS.map(t => ({ id: t.id, name: t.name, group: t.group, hasLesson: true, lesson: t.lesson })),
    render, ensureCss,
    lessonOf: (id) => { const t = topicOf(id); return t ? t.lesson : ''; },
    pagesOf: (id) => { const t = topicOf(id); return t ? t.pages : []; },
    probe: function () { return H.mathbank && H.mathbank.probe.apply(null, arguments); },
    verify: function () { return H.mathbank && H.mathbank.verify.apply(null, arguments); },
    resetSeen: function () { return H.mathbank && H.mathbank.resetSeen.apply(null, arguments); },
    allTopics: function () { return (H.mathbank && H.mathbank.allTopics()) || []; },
    normKey: function () { return H.mathbank && H.mathbank.normKey.apply(null, arguments); },
  };
})();
