# Hyytelösankarit – tallennusmuoto ja tuleva synkronointi

Versio 3.7. Tulokset elävät selaimen `localStorage`-tilassa **tällä originilla** (esim. `https://jokisenmikko-dotcom.github.io` on eri kuin `file://`). Kerros on suunniteltu niin, että myöhemmin voidaan lisätä kotiverkon synkronointi (Proxmox LXC, kevyt HTTP + SQLite) ilman tiedostomuodon rikkomista.

## Paikalliset avaimet

Kaikki avaimet alkavat `hyyte-`. Vanhat arvot luetaan edelleen. Useimmat JSON-avaimet kääritään:

```json
{
  "_hyyte": 1,
  "schemaVersion": 1,
  "updatedAt": 1732982400000,
  "deviceId": "uuid",
  "data": { }
}
```

`H.load` palauttaa aina `data`-kentän (tai vanhan kääreettömän arvon). Seuraavat avaimet pysyvät raakana merkkijonona, koska pelimoottori lukee ne suoraan: `players`, `p1`…`p12`, `devices`, `hunger-min`, `run-kmh`, `arcade`, `dash-diff`, `rope-color`, `fullscreen`.

`hyyte-save-device` = tämän laitteen id. `hyyte-save-index` = kaikkien avainten `updatedAt`.

### Mitä tallennetaan

| Avain | Sisältö |
|---|---|
| `stats` | Pistetaulukko nimen mukaan (pelit, tienestit, kikka, haaste, kävely/ajo, työt, palikka) |
| `names` | Lempinimet p1–p12 |
| `money-pN` | Kolikot |
| `wallet-x-pN` | Possu, tarrat, kuitit, kortti, kuva |
| `bag-pN` | Nälkä ja reppu |
| `shop-pN` | Kaupasta ostetut |
| `home-pN` | Kodin arkku |
| `fridge-pN`, `cookshelf-pN` | Jääkaappi ja hylly |
| `palikka-pN` | Palikkamaan reppu |
| `palikka-maailma-v22` | Palikkamaan maailma |
| `village-chest` | Kylän yhteinen arkku |
| `pN`, `players`, `devices` | Hahmot, aseet, värit, pelaajamäärä, ohjaimet |
| `gfx`, `gfx-manual`, `hunger-min`, `run-kmh`, `arcade`, `dash-diff`, `rope-color`, `fullscreen` | Asetukset |
| `enn-auki`, `uutta31-dismissed` | Aulan korttien tila |
| `tvgames` | Matikkapelin nähdyt kysymykset (`math.seen`: pelaaja → aihe → avainlista) sekä muu TV-pelien tila. Tuonti yhdistää listat (enintään 120 avainta per aihe). Ristinolla ei tallenna kesken jäänyttä peliä. |

IndexedDB:tä ei käytetä.

## Vientitiedosto (`hyytelosankarit_tulokset_YYYY-MM-DD.json`)

```json
{
  "format": "hyytelosankarit-save",
  "schemaVersion": 1,
  "exportedAt": "2026-11-30T19:00:00.000Z",
  "deviceId": "…",
  "records": {
    "stats": {
      "key": "stats",
      "kind": "stats",
      "updatedAt": 1732982400000,
      "deviceId": "…",
      "schemaVersion": 1,
      "data": { }
    }
  }
}
```

`kind`: `stats` | `names` | `money` | `wallet` | `bag` | `shop` | `home` | `kitchen` | `palikka-inv` | `world` | `chest` | `setup` | `settings` | `tvgames`.

Tuonti **yhdistää**: pisteissä ja rahoissa otetaan parempi (kikkailun paras kierrosaika pienempi voittava), listat yhdistetään, puuttuvia avaimia ei pyyhitä. Sama tiedosto voidaan tuoda uudelleen ilman tuplausta. `migrations()` ketjuttaa tulevat skeemat (nyt v1).

## Tuleva kotiverkon synkka (ei toteutettu 3.7:ssä)

Palvelin voi olla aina päällä oleva Proxmox LXC: kevyt HTTP (esim. Caddy + pieni Node/Go/Python) ja SQLite. Peli toimii offline-first: muutokset jäävät laitteelle, synkka tehdään kun palvelin näkyy.

Ehdotettu rajapinta (v1, sama tietue kuin yllä):

- `GET /v1/health`
- `POST /v1/sync` body `{ deviceId, schemaVersion, records: { key: { updatedAt, data, kind } } }` → vastaus `{ records }` palvelimen yhdistetyillä arvoilla. Asiakas ajaa saman `mergeByKind`-funktion (pistemaksimi / uudempi asetus).
- `GET /v1/save` koko tilanne varalle.
- `PUT /v1/save` kokonainen snapshot (harvinainen palautus).

Taulu esimeriksi: `saves(record_key TEXT, updated_at INTEGER, device_id TEXT, kind TEXT, data_json TEXT, PRIMARY KEY(record_key))`.

Tunnistus myöhemmin (perhekohtainen avain / laitetunnus), HTTPS kotiverkossa. Google Drive -txt ei ole tarpeen, kun vientitiedosto ja tämä API käyttävät samaa JSON-muotoa. Palvelimen osoite voidaan lisätä Asetuksiin ilman tallennemuodon muutosta (`syncUrl` kuuluu asetuksiin, ei record-skeemaan).

## Tulosten siirto toiselle osoitteelle (esim. tiedostosta GitHub-peliin)

Selain muistaa tulokset vain samassa osoitteessa. Tietokoneella tiedostosta avattu peli (`file://`) ja GitHub-peli ovat eri paikkoja, joten tulokset eivät siirry itsestään.

1. Päivitä **sama kansio**, josta peliä on ennen avattu, versioon 3.7 (pura uusi zip vanhan päälle, älä vaihda kansion paikkaa). Avaa sama `index.html` kuin aina.
2. Aulassa avaa **Asetukset – tulokset tällä laitteella** ja paina **Vie tulokset**. Tiedosto on `hyytelosankarit_tulokset_YYYY-MM-DD.json` (yleensä Lataukset-kansiossa). Jos lataus ei onnistu, paina **Kopioi teksti**.
3. Avaa peli osoitteessa https://jokisenmikko-dotcom.github.io/hyytelosankarit/
4. Aulassa avaa Asetukset, paina **Tuo tulokset** ja valitse juuri tallennettu tiedosto (tai **Liitä teksti** ja liitä kopioitu sisältö).
5. Peli yhdistää tiedot: parhaat pisteet säilyvät, mitään ei pyyhitä. Lue yhteenveto.

Sama tiedosto voidaan tuoda myös toiselle laitteelle (tabletti, puhelin). Myöhemmin kotiverkon synkka voi hoitaa tämän automaattisesti.
