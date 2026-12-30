"""Prüft Startseiten von Praxis-Websites auf Merkmale, die im Quelltext messbar sind:
Sprachangabe, Bilder ohne Alternativtext, leere Links, Formularfelder ohne Beschriftung,
Zoom-Sperre, Links zu einer Seite über Barrierefreiheit und bekannte Zusatzprogramme (Overlays).

Aufruf: python3 -I barrierefreiheit.py k.json voll [--liste]
"""
import glob
import json
import os
import re
import sys
from collections import Counter
from html.parser import HTMLParser

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from auswerten import praxen  # noqa: E402

# Nur Links zu einer eigenen Seite, denn im Text meint „Barrierefreiheit“ oft den ebenerdigen Eingang.
WORT = re.compile(r'barrierefreiheit|accessibility[\s_-]*statement|digitale[\s_-]*barriere', re.I)
KEINE_WEBSITE = re.compile(r'reisen|parkm|behindertengerecht', re.I)  # Links zu Praxisräumen und Reisen
LINK = re.compile(r'<a\b[^>]*?href\s*=\s*["\']?([^"\'\s>]*)[^>]*>(.*?)</a>', re.I | re.S)
# Ohne freistehende Kürzel: „PlayPauseA11y“ (Voreinstellung eines Baukastens) und der Vorname Dorothea sind keine Zusatzprogramme.
OVERLAY = re.compile(r'eye-?able|userway\.org|accessibe\.com|acsbapp|equalweb|audioeye|accessibility-(?:plugin-)?onetap|pojo-a11y|pojo-accessibility|\bea11y-widget|digiaccess\.org|accessiway|wp-accessibility-helper|assistlayer', re.I)
OHNE_FELD = {'hidden', 'submit', 'button', 'image', 'reset'}


class Seite(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.lang = None
        self.zoom = False
        self.bilder = self.ohne_alt = 0
        self.links = self.leer = 0
        self.felder = []
        self.labels = set()
        self.label_tiefe = 0
        self.offen = None
        self.h1 = 0

    def handle_starttag(self, tag, attrs):
        a = {k: (v or '') for k, v in attrs}
        hat = {k for k, _ in attrs}
        name = (a.get('aria-label') or a.get('aria-labelledby') or a.get('title') or '').strip()
        if tag == 'html' and self.lang is None:
            self.lang = (a.get('lang') or a.get('xml:lang') or '').strip().lower()
        elif tag == 'meta' and a.get('name', '').lower() == 'viewport':
            c = a.get('content', '').replace(' ', '').lower()
            m = re.search(r'maximum-scale=([\d.]+)', c)
            self.zoom = 'user-scalable=no' in c or 'user-scalable=0' in c or bool(m and float(m.group(1).strip('.') or 9) < 2)
        elif tag == 'img':
            versteckt = a.get('role') in ('presentation', 'none') or a.get('aria-hidden') == 'true'
            pixel = a.get('width') in ('0', '1') or a.get('height') in ('0', '1')
            if not pixel:
                self.bilder += 1
                if 'alt' not in hat and not name and not versteckt:
                    self.ohne_alt += 1
            if self.offen and (a.get('alt', '').strip() or name):
                self.offen['name'] = True
        elif tag == 'a' and 'href' in hat:
            self.ende()
            self.offen = {'name': bool(name), 'aus': a.get('aria-hidden') == 'true'}
        elif tag == 'svg' and self.offen and name:
            self.offen['name'] = True
        elif tag == 'label':
            self.label_tiefe += 1
            if a.get('for'):
                self.labels.add(a['for'])
        elif tag == 'h1':
            self.h1 += 1
        elif tag in ('input', 'select', 'textarea') and a.get('type', 'text').lower() not in OHNE_FELD:
            self.felder.append((a.get('id'), bool(name) or self.label_tiefe > 0))
        elif self.offen and name:
            self.offen['name'] = True

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)

    def ende(self):
        if self.offen:
            if not self.offen['aus']:
                self.links += 1
                self.leer += not self.offen['name']
            self.offen = None

    def handle_endtag(self, tag):
        if tag == 'a':
            self.ende()
        elif tag == 'label' and self.label_tiefe:
            self.label_tiefe -= 1

    def handle_data(self, data):
        if self.offen and data.strip():
            self.offen['name'] = True


def main():
    urls = {o['url'] for o in praxen(sys.argv[1])}
    z = Counter()
    bilder = ohne = 0
    for datei in sorted(glob.glob(sys.argv[2] + '/*.json')):
        o = json.load(open(datei))
        if o.get('url') not in urls:
            continue
        roh = o.get('html') or ''
        h = re.sub(r'<(script|style|noscript|template)\b.*?</\1>|<!--.*?-->', ' ', roh, flags=re.S | re.I)
        s = Seite()
        s.feed(h)
        s.close()
        s.ende()
        text = re.sub(r'<[^>]+>', ' ', h)
        lose = sum(1 for i, ok in s.felder if not ok and i not in s.labels)
        wort = next((f'{u} | {t}' for u, t in ((u, re.sub(r'<[^>]+>|\s+', ' ', t).strip()) for u, t in LINK.findall(h)) if WORT.search(u + ' ' + t) and not KEINE_WEBSITE.search(u + ' ' + t)), '')
        extra = bool(OVERLAY.search(roh))
        fehler = {
            'Sprache fehlt': not s.lang,
            'Bild ohne Alternativtext': s.ohne_alt > 0,
            'leerer Link': s.leer > 0,
            'Feld ohne Beschriftung': lose > 0,
        }
        z['Websites'] += 1
        for k, v in fehler.items():
            z[k] += v
        z['mindestens ein Merkmal'] += any(fehler.values())
        z['Zoom gesperrt'] += s.zoom
        z['mit Bildern'] += s.bilder > 0
        z['mit Feldern'] += bool(s.felder)
        z['genau eine H1'] += s.h1 == 1
        z['Link zur Barrierefreiheit'] += bool(wort)
        z['Zusatzprogramm'] += extra
        z['Rahmen oder fast leer'] += len(re.sub(r'\s+', ' ', text)) < 200
        bilder += s.bilder
        ohne += s.ohne_alt
        if '--liste' in sys.argv:
            print(json.dumps([o['url'], s.lang, s.bilder, s.ohne_alt, s.links, s.leer, len(s.felder), lose, s.zoom, wort, (OVERLAY.search(roh) or [''])[0]], ensure_ascii=False))
    n = z['Websites']
    for k, v in z.most_common():
        print(f'{k}: {v} ({100 * v / n:.1f} %)')
    print(f'Bilder: {bilder}, ohne Alternativtext {ohne} ({100 * ohne / bilder:.1f} %)')


if __name__ == '__main__':
    main()
