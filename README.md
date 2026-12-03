# Manic Miner — Kristallikuilu

Yhden luolan kunnianosoitus vuoden 1983 Manic Minerille. Grafiikka, luola ja äänet ovat omia. Peli pyörii selaimessa tietokoneella ja puhelimessa samasta sivusta.

Miner Willy kerää neljä avainta ja pääsee ylähyllyn portista ulos. Ilma loppuu minuutin kuluttua.

## Käynnistys

Riippuvuuksia ei ole. Avaa `index.html` selaimessa.

Julkaisu Renderissä on **Static Site**: ei palvelinta, ei buildia. Tiedosto `render.yaml` määrittää sen. GitHub-repon voi pitää yksityisenä; pelin osoite on silti julkinen `*.onrender.com`.

Jos haluat tarjoilla sivun paikalliselta palvelimelta:

```bash
python3 -m http.server 8765
```

Avaa sitten [http://127.0.0.1:8765/](http://127.0.0.1:8765/). Puhelimella sama osoite toimii, kun puhelin on samassa verkossa ja käytät tietokoneen osoitetta `127.0.0.1`:n sijaan. Kosketusnäytöllä alareunaan tulevat vasen, oikea ja hyppy.

## Ohjaus

| Toiminto | Näppäimet | Puhelin |
| --- | --- | --- |
| Kävely | nuolet vasen/oikea, tai A ja D | ◀ ▶ |
| Hyppy | välilyönti, nuoli ylös, W tai Z | HYPPI |
| Aloitus ja uudelleen | mikä tahansa näppäin tai napautus | HYPPI tai napautus ruutua |

Hyppää läheltä reunaa. Ilmassa suuntaa voi vielä ohjata.

## Miten luola toimii

Reitti nousee vasemmalta alhaalta kohti oikean yläkulman valokuilua.

1. Kerää neljä timanttia. Yläpalkki näyttää tilanteen muodossa `0/4`.
2. Kun kaikki on koossa, portti aukeaa. Kävele tai hyppää sen sisään.
3. Piikit kuilun pohjalla tappavat. Ylähyllyllä kulkee robotti, johon osuminen tappaa. Hyvin pitkä putous tappaa myös.
4. Ilmapalkki tyhjenee noin minuutissa. Sen loppuminen tappaa.
5. Elämiä on kolme. Kuolema palauttaa luolan alkuun: avaimet ja ilma nollautuvat. Kun elämät loppuvat, peli päättyy ja sen voi aloittaa alusta.

Ruutu on 320×220 pikselin piirtoalue, joka skaalautuu ikkunaan. Logiikka päivittyy kiinteästi 60 kertaa sekunnissa.
