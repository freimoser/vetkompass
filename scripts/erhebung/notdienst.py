"""Zählt, wie viele Praxis-Websites auf der Startseite Notfall oder Notdienst nennen,
wie viele dafür einen Link oder Menüpunkt haben und wie viele auf einen fremden Notdienst verweisen.

Aufruf: python3 -I notdienst.py k.json voll [ausnahmen.txt] [--liste]
ausnahmen.txt: je Zeile eine Domain, die kein Notdienst ist.
"""
import glob
import html
import json
import os
import re
import sys
from collections import Counter
from urllib.parse import urlparse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from auswerten import praxen  # noqa: E402

WORT = re.compile(r'\bnot(?:fall)?dienst|notf[aä]ll|bereitschaftsdienst|\burgence|emergenz|\burgenz', re.I)
LINK = re.compile(r'not-?(?:fall|f[aä]lle|dienst)|urgence|urgenz|emergenz', re.I)
SOZIAL = ('facebook.', 'instagram.', 'google.', 'goo.gl', 'youtube.', 'wa.me', 'whatsapp.', 'blogspot.', 'linkedin.')


def main():
    argumente = [a for a in sys.argv[1:] if not a.startswith('--')]
    liste = '--liste' in sys.argv
    aus = set(open(argumente[2]).read().split()) if len(argumente) > 2 else set()
    urls = {o['url'] for o in praxen(argumente[0])}
    zahl, domains = Counter(), Counter()
    for datei in sorted(glob.glob(argumente[1] + '/*.json')):
        o = json.load(open(datei))
        if o.get('url') not in urls:
            continue
        zahl['Websites'] += 1
        h = re.sub(r'<(script|style|noscript)\b.*?</\1>|<!--.*?-->', ' ', o.get('html') or '', flags=re.S | re.I)
        text = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', h)))
        zahl['nennt Notfall oder Notdienst'] += bool(WORT.search(text))
        eigen = urlparse(o['url']).netloc.lower().removeprefix('www.')
        link, fremd = False, set()
        for a in re.finditer(r'<a\b[^>]*?href=["\']([^"\']+)["\'][^>]*>(.*?)</a>', h, re.S | re.I):
            ziel = html.unescape(a.group(1)).strip()
            if not LINK.search(ziel + ' ' + html.unescape(re.sub(r'<[^>]+>', ' ', a.group(2)))):
                continue
            link = True
            p = urlparse(ziel)
            d = p.netloc.lower().removeprefix('www.')
            if p.scheme.startswith('http') and d and d != eigen and d not in aus and not any(s in d for s in SOZIAL):
                fremd.add(d)
        zahl['Link oder Menüpunkt dazu'] += link
        zahl['Link zu einem fremden Notdienst'] += bool(fremd)
        domains.update(fremd)
    n = zahl['Websites']
    for k, v in zahl.most_common():
        print(f'{k}: {v} ({100 * v / n:.1f} %)')
    if liste:
        for d, v in domains.most_common():
            print(v, d)


if __name__ == '__main__':
    main()
