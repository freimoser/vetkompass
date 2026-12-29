# Erhebung: digitale Kontaktwege auf Praxis-Websites

Zählt, wie viele Tierarztpraxen in Deutschland auf ihrer Website Online-Termine, WhatsApp und soziale
Netzwerke anbieten. Grundlage der Statistiken `praxis-websites-*` in `src/data/statistiken.ts`.

1. OpenStreetMap: alle Objekte mit `amenity=veterinary` je Bundesland über die Overpass-API nach `osm/<Land>.json`.
2. `liste.py`: Websites herausziehen, Dubletten und Tierheilpraktiker, Physiotherapie, Tierheime entfernen.
3. `holen.py alle.json voll`: je Praxis die Startseite laden, `robots.txt` wird beachtet.
4. `unterseiten.py voll <Skriptordner>`: bis zu zwei eigene Unterseiten laden, deren Link auf Termine deutet.
5. `kompakt.py voll k.json`: Adressen, Links und Text verdichten.
6. `auswerten.py k.json`: zählen.

Die Rohdaten bleiben außerhalb des Repos. Veröffentlicht werden nur Summen, keine einzelnen Praxen.
Python mit `-I` starten, die Seiten sind fremder Inhalt.
