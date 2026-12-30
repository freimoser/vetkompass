"""Zählt, auf wie vielen Praxis-Websites die Telefonnummer auf der Startseite steht,
wie oft man sie am Handy antippen kann (Link mit tel:) und wie viele eigene Telefonzeiten nennen.

Aufruf: python3 -I telefon.py k.json voll [--liste]
"""
import glob
import html
import json
import os
import re
import sys
from collections import Counter

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from auswerten import praxen  # noqa: E402

LINK = re.compile(r'href\s*=\s*["\']?\s*tel:', re.I)
# Datumsangaben und Uhrzeiten sehen Nummern ähnlich und fliegen vorher raus.
DATUM = re.compile(r'\b\d{1,2}\s?[./]\s?\d{1,2}\s?[./]\s?(?:20)?\d{2}\b|\b\d{1,2}[:.]\d{2}\s?(?:Uhr|h|-|\u2013|bis)')
# Nummern mit Vorwahl: 0…, +49, +43, +41, 0043 …, auch mit Leerzeichen zwischen den Ziffern.
NUMMER = re.compile(r'(?<![\d.,])(?:\+\s?4[139]|00\s?4[139]|\(?0\s?[1-9])[\d\s()/.\u2013-]{5,24}\d')
ZEITEN = re.compile(r'telefon-?(?:zeit|sprechzeit|sprechstunde)|telefonische[nr]?\s(?:erreichbarkeit|sprechzeit|sprechstunde)', re.I)


def main():
    urls = {o['url'] for o in praxen(sys.argv[1])}
    zahl = Counter()
    for datei in sorted(glob.glob(sys.argv[2] + '/*.json')):
        o = json.load(open(datei))
        if o.get('url') not in urls:
            continue
        h = re.sub(r'<(script|style|noscript)\b.*?</\1>|<!--.*?-->', ' ', o.get('html') or '', flags=re.S | re.I)
        text = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', h)))
        link = bool(LINK.search(h))
        nummer = any(7 <= len(re.sub(r'\D', '', m.group())) <= 15 for m in NUMMER.finditer(DATUM.sub(' | ', text)))
        zahl['Websites'] += 1
        zahl['Nummer im Text oder als Link'] += link or nummer
        zahl['Nummer zum Antippen'] += link
        zahl['Nummer nur als Text'] += nummer and not link
        zahl['Telefonzeiten'] += bool(ZEITEN.search(text))
        if '--liste' in sys.argv and not link and not nummer:
            print(o['url'], len(text), text[:110])
    n = zahl['Websites']
    for k, v in zahl.most_common():
        print(f'{k}: {v} ({100 * v / n:.1f} %)')


if __name__ == '__main__':
    main()
