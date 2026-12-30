"""Ruft verlinkte Stellenseiten von Praxis-Websites ab und wertet sie aus. Aufruf: stellen.py k.json ordner [--belege]

Je Adresse ein Abruf, robots.txt wird beachtet. Gemeinsame Stellenseiten von Ketten zählen einmal."""
import concurrent.futures as cf
import hashlib
import html
import json
import os
import re
import sys
import urllib.parse
import urllib.robotparser

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from auswerten import praxen  # noqa: E402
from holen import UA, hol  # noqa: E402
from marketing import stellen  # noqa: E402

MERKMAL = {
    'Tierärzte': r'(?:tier(?:ä|ae)rzt(?:e|in|innen)?|tierarzt|tiermediziner(?:in)?)[^.!?]{0,60}(?:\(?\s?[mwdfgx]\s?[/|,]\s?[mwdfgx]\s?[/|,]\s?[mwdfgxa*]\s?\)?|gesucht)|(?:suchen|suche|verstärkung)[^.!?]{0,90}(?:tier(?:ä|ae)rzt|tierarzt)(?!praxis|lich)',
    'TFA': r'\bTFAs?\b|tiermedizinische[nrs]?\s+(?:[(/]?\w*[)/]?\s?)?fachangestellte|tierarzthelfer',
    'Ausbildung': r'auszubildende|\bazubis?\b|ausbildungs(?:platz|plätze|stelle|beginn)|ausbildung\s+(?:zur|zum|als)',
    'Praktikum': r'praktik(?:um|a|ant)',
    'keine Stelle frei': r'(?:derzeit|aktuell|zur ?zeit|momentan|im moment)[^.!?]{0,40}(?:keine|nicht)[^.!?]{0,40}(?:stellen?|gesucht|besetzt|vakan)|(?:keine|nicht)[^.!?]{0,20}(?:offenen?|freien?) stellen?|alle stellen (?:sind )?besetzt',
    'Vier-Tage-Woche': r'(?:4|vier)[\s-]*tage[\s-]*woche',
    'Fortbildung': r'fort-?\s?(?:und|&|/)?\s?(?:weiter)?bildung|weiterbildung',
    'ohne Nacht-, Not- oder Wochenenddienst': r'(?:\bkeine?n?\b|\bohne\b)[^.!?•✔]{0,30}(?:not|nacht|wochenend)[\w/-]*\s?-?(?:\s?(?:und|oder|&|/)\s?[\w-]*)?dienst',
    'Start- oder Wechselprämie': r'startbonus|wechselprämie|antrittsprämie|wechselbonus|willkommens?(?:prämie|bonus)',
    'Gehalt umschrieben': r'(?:übertarif|überdurchschnitt|leistungsgerecht|leistungsorientiert|attraktiv|angemessen|fair|gut|sehr gut|außertarif)\w*[^.!?]{0,30}(?:gehalt|gehälter|vergütung|bezahlung|entlohnung|verdienst)|übertariflich',
}
# Beträge ab 10 Euro mit Bezug auf Lohn oder Gehalt. Jeder Treffer wird danach von Hand gelesen.
BETRAG = re.compile(r'\d{1,3}(?:[.’\']\d{3})?(?:,\d{2}|,-)?\s?(?:€|euro\b|eur\b|chf\b)|(?:€|chf)\s?\d', re.I)
FREMD = re.compile(r'domainprofi|tierarztportal')  # keine Seiten einer Praxis
LOHN = re.compile(r'gehalt|vergütung|verdien|lohn|brutto|stunde|monat|jahr', re.I)


def rein(h):
    h = re.sub(r'<(script|style|noscript|template)\b.*?</\1>|<!--.*?-->', ' ', h, flags=re.S | re.I)
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', h))).strip()


def laden(u, ordner):
    f = os.path.join(ordner, hashlib.md5(u.encode()).hexdigest() + '.json')
    if os.path.exists(f):
        return json.load(open(f))
    o = {'url': u}
    b = urllib.parse.urlsplit(u)
    try:
        rp, frei = urllib.robotparser.RobotFileParser(), True
        try:
            rp.parse(hol(f'{b.scheme}://{b.netloc}/robots.txt', 100000)[1].splitlines())
            frei = rp.can_fetch(UA, u)
        except Exception:
            pass
        if frei:
            o['ziel'], o['html'] = hol(urllib.parse.quote(u, safe=':/?&=%#+,;@~!'))
        else:
            o['fehler'] = 'robots'
    except Exception as e:
        o['fehler'] = f'{type(e).__name__}: {e}'[:120]
    json.dump(o, open(f, 'w'))
    return o


def lohn(t):
    aus = []
    for m in BETRAG.finditer(t):
        um = t[max(0, m.start() - 70) : m.end() + 50]
        if LOHN.search(um):
            aus.append(um)
    return aus


if __name__ == '__main__':
    P, ordner = praxen(sys.argv[1]), sys.argv[2]
    os.makedirs(ordner, exist_ok=True)
    ziele = {}
    for o in P:
        for l in stellen(o):
            u = urllib.parse.urljoin(o['ziel'], l[0].strip()).split('#')[0]
            if u.startswith('http') and not FREMD.search(u) and not re.search(r'\.(?:pdf|docx?|jpe?g|png)$', u, re.I):
                ziele.setdefault(u, o['ziel'])
                break
    with cf.ThreadPoolExecutor(24) as ex:
        S = list(ex.map(lambda u: laden(u, ordner), ziele))
    T = [(o['url'], o['html'], rein(o['html'])) for o in S if o.get('html') and len(rein(o['html'])) > 300]
    print('Praxen', len(P), 'Stellenseiten', len(ziele), 'lesbar', len(T))
    n = len(T)

    def zeile(name, k):
        print(f'{name}: {k} = {100 * k / n:.1f} %')

    for name, p in MERKMAL.items():
        zeile(name, sum(bool(re.search(p, t, re.I)) for _, _, t in T))
    zeile('Betrag mit Lohnbezug (vor Handprüfung)', sum(bool(lohn(t)) for _, _, t in T))
    zeile('E-Mail', sum(bool(re.search(r'mailto:|[\w.-]+@[\w-]+\.\w|\(at\)|\[at\]|cdn-cgi/l/email', h, re.I)) for _, h, _ in T))
    zeile('WhatsApp', sum(bool(re.search(r'wa\.me|api\.whatsapp|whatsapp', h, re.I)) for _, h, _ in T))
    zeile('Datei-Upload im Formular', sum(bool(re.search(r'<input[^>]*type=["\']?file', h, re.I)) for _, h, _ in T))
    zeile('JobPosting', sum('JobPosting' in h for _, h, _ in T))
    if '--belege' in sys.argv:
        for u, _, t in T:
            if x := lohn(t):
                print('LOHN', u[8:75], '|', ' // '.join(x[:3]))
