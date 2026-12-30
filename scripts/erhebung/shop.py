"""Zählt Verweise auf Shops und Bestellseiten auf den Startseiten der Praxen.

Aufruf: python3 -I shop.py k.json voll [ausnahmen.txt] [--liste]

ausnahmen.txt enthält je Zeile eine Domain, deren Treffer nach dem Lesen kein Shop war
(Bücher, Kurse, Gutscheine). Die Datei bleibt außerhalb des Repos.
"""
import glob
import html
import json
import os
import re
import sys
import urllib.parse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from auswerten import praxen  # noqa: E402

HAENDLER = re.compile(
    r'tierarzt24\.de|vet-concept\.|hills4me|futalis\.|petshop\.[a-z]+\.virbac|petshop\.vetoquinol|vetpet-shop|'
    r'vetfood\.ch|petplus\.ch|tierfutter-onlineshop|eltiga\.vetnative|napfcheck-shop', re.I)
SHOP = re.compile(r'\bshops?\b|shop\b|shop[/.]|shops\b|webshop|petshop|store\b|boutique', re.I)
KEIN_SHOP = re.compile(r'workshop|photoshop|zahlungsbed|/wp-content/|play\.google|apps\.apple|app store|store\.lupapets', re.I)
BESTELLEN = re.compile(r'bestell|(medikament|futter|rezept).{0,30}(anfrag|anford)', re.I)
KEINE_BESTELLUNG = re.compile(r'\babo\b|urlaub|gutschein|buch|portofrei|impfstoff', re.I)
LINK = re.compile(r'<a\b[^>]*href=["\']([^"\']+)["\'][^>]*>(.*?)</a>', re.S | re.I)


def domain(adresse):
    return urllib.parse.urlsplit(adresse).netloc.lower().removeprefix('www.')


def merkmale(basis, seite):
    m = set()
    for ziel, inhalt in LINK.findall(seite):
        ziel = urllib.parse.urljoin(basis, html.unescape(ziel))
        text = re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', ' ', inhalt))).strip()
        u = urllib.parse.urlsplit(ziel)
        alles = f'{u.netloc}{u.path} {text}'
        if HAENDLER.search(u.netloc):
            m.add('haendler')
            if 'tierarzt24' in u.netloc:
                m.add('tierarzt24')
        elif KEIN_SHOP.search(alles):
            continue
        elif SHOP.search(alles):
            m.add('shop')
        elif BESTELLEN.search(f'{u.path} {text}') and not KEINE_BESTELLUNG.search(alles):
            m.add('bestellen')
    return m


def main():
    liste, ordner = sys.argv[1:3]
    rest = [a for a in sys.argv[3:] if a != '--liste']
    ausnahmen = set(open(rest[0]).read().split()) if rest else set()
    urls = {p['url'] for p in praxen(liste)}
    zahl = dict.fromkeys(['shop oder haendler', 'haendler', 'tierarzt24', 'nur anderer shop', 'bestellseite'], 0)
    for datei in sorted(glob.glob(os.path.join(ordner, '*.json'))):
        o = json.load(open(datei))
        basis = o.get('ziel') or o.get('url')
        if o.get('url') not in urls or domain(basis) in ausnahmen:
            continue
        m = merkmale(basis, o.get('html') or '')
        zahl['shop oder haendler'] += bool(m & {'shop', 'haendler'})
        zahl['haendler'] += 'haendler' in m
        zahl['tierarzt24'] += 'tierarzt24' in m
        zahl['nur anderer shop'] += 'shop' in m and 'haendler' not in m
        zahl['bestellseite'] += 'bestellen' in m
        if m and '--liste' in sys.argv:
            print(domain(basis), *sorted(m))
    print(len(urls), 'Websites')
    for k, n in zahl.items():
        print(f'{k}: {n} ({100 * n / len(urls):.1f} %)')


main()
