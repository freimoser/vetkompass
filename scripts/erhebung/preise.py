"""Zählt Links zu Preisen und Gebühren auf Startseiten und prüft, ob die verlinkte Seite Beträge nennt.
Aufruf: preise.py k.json voll-ordner [seiten-ordner]"""
import glob
import html
import json
import os
import re
import sys
from urllib.parse import urljoin, urlparse

from auswerten import praxen

TEXT = re.compile(
    r'\bGOT\b|geb(?:ü|ue)hren|\bpreis(?:e|liste|en|gestaltung)?\b|\btarif|\bkosten\b|tierarztkosten|behandlungskosten|honorar|\bprix\b|\bprezzi\b',
    re.I,
)
ADRESSE = re.compile(
    r'(?:^|[/_-])(?:got|geb(?:ü|ue|u|%c3%bc|u%cc%88)hren\w*|preise?|preisliste|tarife?s?|kosten|tierarztkosten|behandlungskosten|prix|honorare?)(?=$|[/_.?#-])',
    re.I,
)
# Von Hand geprüft: Gemeinden, Versicherer, Domainhändler, Katzenhotel, Chat-Links und Versicherungsvergleiche.
KEINE_PREISSEITE = r'\.gv\.at|voels\.at|urlaubsregion|agila\.de|domainname\.de|katzenhotel|wa\.me|versicherungen-im-vergleich'
AMTLICH = r'gesetze-im-internet|bundestieraerztekammer|tieraerzteverband|tieraerzte-hamburg'
# Ohne „Fr.“, denn das ist auf Praxisseiten meist der Freitag.
BETRAG = re.compile(
    r'(?:€|\bEUR\b|\bEuro\b|\bCHF\b)\s?\d{1,4}(?:[.,]\d{2}|[.,][-–])?|\b\d{1,4}(?:[.,](?:\d{2}|[-–]+))?\s?(?:€|EUR\b|Euro\b|CHF\b)',
    re.I,
)


def rein(x):
    x = re.sub(r'<(script|style|noscript|template)\b.*?</\1>|<!--.*?-->', ' ', x, flags=re.S | re.I)
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', x))).strip()


def preislinks(o):
    h = re.sub(r'<(script|style|noscript|template)\b.*?</\1>|<!--.*?-->', ' ', o['html'], flags=re.S | re.I)
    aus = []
    for u, a in re.findall(r'<a\b[^>]*?href\s*=\s*["\']?([^"\'\s>]*)[^>]*>(.*?)</a>', h, re.S | re.I):
        a, u = rein(a), html.unescape(u)
        if ((TEXT.search(a) and len(a) < 90) or ADRESSE.search(u)) and not re.search(KEINE_PREISSEITE, o['url'] + u + a, re.I):
            aus.append(urljoin(o['url'], u))
    # Eigene Seiten zuerst, amtliche Texte danach.
    return sorted(dict.fromkeys(aus), key=lambda u: bool(re.search(AMTLICH, u)))


def betraege(text):
    """Verschiedene Beträge ohne Telefonkosten je Minute."""
    return {re.sub(r'\D', '', m[0]) for m in BETRAG.finditer(text) if not re.match(r'\s*(?:/|pro|je)\s*min', text[m.end():], re.I)}


def main():
    gueltig = {o['url'] for o in praxen(sys.argv[1])}
    alle = [o for f in sorted(glob.glob(sys.argv[2] + '/*.json')) if (o := json.load(open(f)))['url'] in gueltig]
    mit = {o['url']: l for o in alle if (l := preislinks(o))}
    amt = [u for u, l in mit.items() if re.search(AMTLICH, l[0])]
    got = sum(bool(re.search(r'\bGOT\b|Geb(?:ü|ue)hrenordnung', rein(o['html']), re.I)) for o in alle)
    n = len(alle)
    print(f'{n} Startseiten')
    for name, z in (('GOT im Text', got), ('Link zu Preisen oder Gebühren', len(mit)), ('davon nur amtlicher Text', len(amt))):
        print(f'  {name}: {z} ({100 * z / n:.1f} %)')
    if len(sys.argv) > 3:
        json.dump({u: l[0] for u, l in mit.items() if u not in amt}, open(os.path.join(sys.argv[3], 'ziele.json'), 'w'))


if __name__ == '__main__':
    main()
