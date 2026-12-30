"""Zählt Online- und Präsenztermine in drei öffentlichen Fortbildungskalendern.

Aufruf: python3 -I -B fortbildung.py <Ordner für die Seiten>
Lädt fehlende Seiten mit curl nach und gibt nur Summen aus.
"""
import collections, html, os, re, subprocess, sys, time

OETK = 'https://www.tieraerztekammer.at'
OETK_START = OETK + '/oeffentlicher-bereich/fortbildung/veranstaltungskalender'
GST = 'https://www.gstsvs.ch/de/veranstaltungskalender?tx_solrgstsvs_eventcalendar%5Bpage%5D='
VETSTAGE = 'https://www.vetstage.de/fortbildungen/fortbildungskalender'
AGENT = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36'

HYBRID_ORT = re.compile(r'hybrid|in präsenz|bzw\. online|und (auch )?online|\+ online|berlin/online', re.I)
ONLINE_ORT = re.compile(
    r'online|onine|webinar|web-?\s?seminar|e-?learning|zoom|@\s*home|moodle|www\.|https?:|akademie\.vet|'
    r'livestream|virtuell|on.?demand|videokonferenz|webex', re.I)
ONLINE_TITEL = re.compile(r'webinar|web-?seminar|e-?learning|online', re.I)


def lade(ordner, name, url):
    pfad = os.path.join(ordner, name)
    if not os.path.exists(pfad):
        subprocess.run(['curl', '-sSfL', '-m', '40', '-A', AGENT, '-o', pfad, '--', url], check=True)
        time.sleep(0.4)
    with open(pfad, encoding='utf8', errors='ignore') as f:
        return f.read()


def text(x):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', x))).strip()


def art(ort, titel):
    if HYBRID_ORT.search(ort) or re.search(r'hybrid|on-location', titel, re.I):
        return 'hybrid'
    return 'online' if ONLINE_ORT.search(ort) or ONLINE_TITEL.search(titel) else 'vor Ort'


def melde(name, c):
    n = sum(c.values())
    print(f'{name}: {n} Einträge, online {c["online"]} ({100 * c["online"] / n:.1f} %), '
          f'hybrid {c["hybrid"]}, vor Ort {c["vor Ort"]}')


def oetk(ordner):
    start = lade(ordner, 'oetk.html', OETK_START)
    jahr = int(re.search(r'alle Termine in (\d{4})', text(start)).group(1))
    seiten = {jahr: start}
    for richtung, ende in ((-1, 2019), (1, jahr + 2)):
        h = start
        for j in range(jahr + richtung, ende, richtung):
            m = re.search(r'href="([^"]*userlist[^"]*year%5D=' + str(j) + r'[^"]*)"', h)
            if not m:
                break
            h = seiten[j] = lade(ordner, f'oetk-{j}.html', OETK + html.unescape(m.group(1)))
    for j, h in sorted(seiten.items()):
        eintraege = {}
        for tr in re.findall(r'(?s)<tr[^>]*>(.*?)</tr>', h):
            td = [text(x) for x in re.findall(r'(?s)<td[^>]*>(.*?)</td>', tr)]
            nr = re.search(r'event%5D=(\d+)', tr)
            if nr and len(td) >= 3 and re.match(r'\d\d\.\d\d\.\d{4}', td[0]):
                eintraege[nr.group(1)] = art(td[1], td[2])
        melde(f'Österreichische Tierärztekammer {j}', collections.Counter(eintraege.values()))


def gst(ordner):
    eintraege = {}
    for seite in range(1, 60):
        treffer = re.findall(r'(?s)<a class="row" href="/de/veranstaltungskalender/veranstaltung/(\d+)">(.*?)</a>',
                             lade(ordner, f'gst-{seite}.html', GST + str(seite)))
        neu = {nr: x for nr, x in treffer if nr not in eintraege}
        for nr, x in neu.items():
            sp = [text(z) for z in re.findall(r'(?s)<div class="extensionDefault--list-col[^>]*>(.*?)</div>', x)]
            eintraege[nr] = art(sp[2], sp[1])
        if not neu:
            break
    melde('GST, kommende Termine', collections.Counter(eintraege.values()))


def vetstage(ordner):
    start = lade(ordner, 'vetstage.html', VETSTAGE + '/berufsgruppe/tieraerzte')
    c = collections.Counter()
    for monat in sorted(set(re.findall(r'monatsuebersicht/(\d{4}-\d\d)/berufsgruppe/tieraerzte', start))):
        h = lade(ordner, f'vetstage-{monat}.html', f'{VETSTAGE}/monatsuebersicht/{monat}/berufsgruppe/tieraerzte')
        for x in re.split(r'<div class="d-flex align-items-start"', h)[1:]:
            t = [z.strip() for z in html.unescape(re.sub(r'<[^>]+>', '\n', x)).split('\n') if z.strip()]
            c[art(t[t.index('·') + 2], '')] += 1
    melde('VetStage, kommende Termine für Tierärzte', c)


if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    oetk(sys.argv[1])
    gst(sys.argv[1])
    vetstage(sys.argv[1])
