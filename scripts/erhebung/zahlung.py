"""Zählt, welche Zahlungswege Praxis-Websites nennen. zahlung.py k.json ordner ausgabe.json

Gelesen werden die gespeicherte Startseite und bis zu drei verlinkte Unterseiten zu Kosten, Zahlung, Ablauf oder Praxis.
robots.txt wird beachtet. Gezählt ist, was die Website nennt. Was am Empfang möglich ist, kann mehr sein."""
import collections
import concurrent.futures as cf
import glob
import html
import json
import re
import sys
import urllib.parse
import urllib.robotparser

from auswerten import praxen
from holen import UA, hol

KARTE = r'\bec[- ]?(?:karte|cash|zahlung|lastschrift)|giro-?(?:card|karte)|kartenzahlung|kredit-?karte(?!n?-?(?:nummer|daten|n?inhaber|informationen))|(?:mit|per) karte\b|bankkarte|debitkarte|postcard|postfinance|\bbankomat(?:-|karte|kass|/| und| oder| möglich)|\btwint\b|cartes? (?:de (?:cr[ée]dit|d[ée]bit)|bancaire)|par carte\b|carta di (?:credito|debito)'
RATEN = r'raten-?\s?zahl|teilzahlung|\bin (?:\w+ )?raten\b|medipay|cashpresso'
BAR = r'\bbar-?\s?zahlung|\bin bar\b|\bbar[ ,]+(?:oder|und|bezahl|zahl|ec|mit|per|/)|bargeld|(?:en |par |cash, |paiement )esp[èe]ces\b|esp[èe]ces \||au comptant|contanti'
HANDY = r'apple ?pay|google ?pay|kontaktlos|\btwint\b|\bwero\b'
MERKMALE = {'karte': KARTE, 'raten': RATEN, 'bar': BAR, 'handy': HANDY}
LINK = ((4, r'zahlung|bezahl|ratenzahl|finanzierung|paiement|pagament'), (3, r'kosten(?!los|frei)|preise|preisliste|gebühr|gebuehr|\bgot\b|tarif|honorar|\bprix\b'), (2, r'\bfaq\b|häufige|haeufige|fragen'), (1, r'\bagb\b|praxis-?info|service|ablauf|sprechzeit|sprechstunde|wissenswert|information|infos'))


def text(h):
    h = re.sub(r'<!--.*?-->|<(script|style|noscript)\b.*?</\1>', ' ', h, flags=re.S | re.I)
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', h)))


def unterseiten(o):
    host = urllib.parse.urlsplit(o['ziel']).netloc.removeprefix('www.')
    k = {}
    for a, x in re.findall(r'<a\b[^>]*href=["\']([^"\']*)["\'][^>]*>(.*?)</a>', o['html'], re.S | re.I):
        try:
            u = urllib.parse.urljoin(o['ziel'], html.unescape(a).strip()).split('#')[0]
            s = urllib.parse.urlsplit(u)
        except ValueError:
            continue
        if s.scheme not in ('http', 'https') or s.netloc.removeprefix('www.') != host or u == o['ziel']:
            continue
        if re.search(r'\.(?:pdf|jpe?g|png|docx?|zip)$|datenschutz|impressum|versicherung', s.path, re.I):
            continue
        w = text(x) + ' ' + s.path
        p = max((n for n, m in LINK if re.search(m, w, re.I)), default=0)
        if p:
            k[u] = max(k.get(u, 0), p)
    return sorted(k, key=lambda u: -k[u])[:3]


def lesen(datei):
    o = json.load(open(datei))
    if 'html' not in o:
        return None
    texte = [text(o['html'])]
    seiten = unterseiten(o)
    if seiten:
        b = urllib.parse.urlsplit(o['ziel'])
        rp = urllib.robotparser.RobotFileParser()
        ok = False
        try:
            rp.parse(hol(f'{b.scheme}://{b.netloc}/robots.txt', 100000)[1].splitlines())
            ok = True
        except Exception:
            pass
        for u in seiten:
            if ok and not rp.can_fetch(UA, u):
                continue
            try:
                texte.append(text(hol(urllib.parse.quote(u, safe=':/?&=%#+,;@~'))[1]))
            except Exception:
                pass
    return {'url': o['url'], 'ziel': o['ziel'], 'texte': texte}


def merkmale(r):
    return {k: [t[max(0, f.start() - 90) : f.end() + 90] for t in r['texte'] for f in re.finditer(p, t, re.I)][:4] for k, p in MERKMALE.items()}


if __name__ == '__main__':
    urls = {o['url'] for o in praxen(sys.argv[1])}
    with cf.ThreadPoolExecutor(32) as ex:
        alle = [r for r in ex.map(lesen, sorted(glob.glob(sys.argv[2] + '/*.json'))) if r and r['url'] in urls]
    json.dump(alle, open(sys.argv[3], 'w'), ensure_ascii=False)
    c = collections.Counter(k for r in alle for k, v in merkmale(r).items() if v)
    print(len(alle), 'Websites,', sum(len(r['texte']) for r in alle), 'Seiten gelesen', dict(c))
