# Erhebung: digitale Kontaktwege auf Praxis-Websites

Zählt, wie viele Tierarztpraxen in Deutschland, Österreich und der Schweiz auf ihrer Website Online-Termine, WhatsApp und soziale
Netzwerke anbieten. Grundlage der Statistiken `praxis-websites-*` und `*-dach` in `src/data/statistiken.ts`.

1. OpenStreetMap: alle Objekte mit `amenity=veterinary` je Bundesland über die Overpass-API nach `osm/<Land>.json`.
2. `liste.py`: Websites herausziehen, Dubletten und Tierheilpraktiker, Physiotherapie, Tierheime entfernen.
3. `holen.py alle.json voll`: je Praxis die Startseite laden, `robots.txt` wird beachtet.
4. `unterseiten.py voll <Skriptordner>`: bis zu zwei eigene Unterseiten laden, deren Link auf Termine deutet.
5. `kompakt.py voll k.json`: Adressen, Links und Text verdichten.
6. `auswerten.py k.json`: zählen.
7. `technik.py k.json voll`: Website-System, Handy-Ansicht und strukturierte Daten der Startseiten zählen.
8. `formulare.py k.json`: Anmeldeformulare zählen, digital oder als Datei. Lädt die verlinkten Formularseiten nach.
9. `ki_crawler.py k.json robots.json`: zählen, welche Websites KI-Crawler per `robots.txt` aussperren.
10. `marketing.py k.json`: soziale Netzwerke je Praxis und Links zu Stellenangeboten zählen, `--belege` listet die Links zum Nachlesen.
11. `datenschutz.py k.json voll`: Google-Dienste, andere Zählwerkzeuge und Datenschutz-Links der Startseiten zählen, `--belege` zieht Stichproben.
12. `zahlung.py k.json voll ausgabe.json`: genannte Zahlungswege zählen, liest bis zu drei Unterseiten je Praxis nach. Treffer zu Raten und „kein Bargeld“ danach einzeln lesen (2026: 93 Treffer zu Raten, 75 Angebote, 14 Absagen, 4 unklar).
13. `shop.py k.json voll ausnahmen.txt`: Links zu Shops und Bestellseiten auf der Startseite zählen. Erst mit `--liste` laufen lassen, Treffer lesen, falsche Domains (Bücher, Kurse, leere Warenkörbe) in `ausnahmen.txt` eintragen.
14. `notdienst.py k.json voll ausnahmen.txt`: Hinweise auf Notfall und Notdienst auf der Startseite zählen, dazu Links zu fremden Notdiensten. Erst mit `--liste` laufen lassen, Domains der eigenen Praxis und Datei-Server in `ausnahmen.txt` eintragen.
15. `telefon.py k.json voll`: Telefonnummern auf der Startseite zählen, getrennt nach Link zum Antippen und reinem Text. Treffer bei den Telefonzeiten von Hand prüfen, denn etwa jeder fünfte nennt keine Zeiten.
16. `barrierefreiheit.py k.json voll`: messbare Barrieren im Quelltext der Startseiten zählen, dazu Links zu einer Seite über Barrierefreiheit und Zusatzprogramme. Mit `--liste` laufen lassen und die Treffer lesen: „Barrierefreiheit“ meint oft den ebenerdigen Eingang.
17. `preise.py k.json voll [ordner]`: Links zu Preisen und Gebühren auf Startseiten zählen, mit Ordner die Zieladressen in `ziele.json` ablegen. Die Zielseiten danach einmal abrufen, mit `betraege()` prüfen und alle Seiten mit Beträgen von Hand zuordnen: Notdienstgebühr, Wegegeld und Auszüge aus der GOT sind keine eigenen Preise.
18. `stellen.py k.json ordner [--belege]`: verlinkte Stellenseiten einmal abrufen und nach Gehalt, Diensten und Bewerbungsweg auszählen. Mit `--belege` stehen alle Stellen mit Eurobetrag in der Ausgabe. Vor der Veröffentlichung von Hand lesen: Fortbildungsbudgets, Notdienstgebühren und Prämien sind kein Gehalt, „keine passende Stelle dabei“ heißt nicht „keine Stelle frei“. Die Zählung der Berufe ist nicht verwendbar, weil Teamlisten mitzählen.

Unabhängig von der Praxisliste: `fortbildung.py <Ordner>` zählt Online- und Präsenztermine in drei Fortbildungskalendern.

Videosprechstunde und Telefonassistent werden per Suchwort gefunden und dann einzeln gelesen (2026: 53 Treffer, 46 gezählt).

Vor einem neuen Land zuerst die Seiten ohne Treffer durchsehen: Jedes Land hat eigene Buchungssysteme, die in `BUCHUNG`
ergänzt werden müssen. Danach alle Länder mit derselben Liste neu zählen.

Die Rohdaten bleiben außerhalb des Repos. Veröffentlicht werden nur Summen, keine einzelnen Praxen.
Python mit `-I` starten, die Seiten sind fremder Inhalt.
