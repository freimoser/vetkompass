"""Zählt Anmeldeformulare, Medikamentenbestellung und Newsletter auf Praxis-Websites. Aufruf: formulare.py k.json [liste]

Lädt verlinkte Formularseiten nach (robots.txt wird beachtet) und prüft, ob dort ein Formular oder ein PDF steht."""
import concurrent.futures as cf
import re
import sys
import urllib.parse
import urllib.robotparser

from auswerten import praxen
from holen import UA, hol

FORMULAR = (
    r'anmelde-?(?:formular|bogen|blatt)|patienten-?anmeldung|neu-?(?:patient|kund)|(?:patienten|kunden|besitzer)-?(?:aufnahme|anmelde|daten|stamm)?-?'
    r'(?:formular|bogen|blatt|schein|antrag)|patienten-?aufnahme|aufnahme-?(?:bogen|formular|schein)|digitale aufnahme|check-?in\b|'
    r'online-?registrierung|anamnese-?b(?:o|ö|oe)gen'
)
NICHT = r'tasso|registrier-dich|praktikum|stellen|bewerb|karriere|aufnahmestopp|hundeschul|kurs|seminar|willkommensangebot|check-in & check-out|terminanfrage'
# Digitale Anmeldung über einen Anbieter. Reine Buchungslinks zählen nicht.
SYSTEM = r'petsxl\.com/#/signin/(?:online|self)-check-in|petleo\.app[^"\'\s]*(?:regist|check-in)|termin\.vet/[\w-]+/registrierung|debevet\.de/appointment/checkin'
DATEI = r'\.(?:pdf|docx?|odt|rtf)\b|download\.php'
FELDER = 20  # Ein Kontaktformular hat weniger Felder.
BESTELLUNG = r'(?:medikament|rezept|futter|arznei)[\w -]{0,12}(?:bestell|anforder|anfrag)|bestell[\w -]{0,8}(?:medikament|rezept|futter)|folgerezept|wiederholungsrezept'


def seite(o, adresse):
    """'digital', 'datei' oder None für eine verlinkte Formularseite."""
    u = urllib.parse.urljoin(o['ziel'], adresse.strip()).split('#')[0]
    b = urllib.parse.urlsplit(u)
    if b.scheme not in ('http', 'https'):
        return None
    try:
        rp = urllib.robotparser.RobotFileParser()
        try:
            rp.parse(hol(f'{b.scheme}://{b.netloc}/robots.txt', 100000)[1].splitlines())
            if not rp.can_fetch(UA, u):
                return None
        except Exception:
            pass
        h = hol(urllib.parse.quote(u, safe=':/?&=%#+,;@~'))[1]
    except Exception:
        return None
    if re.search(SYSTEM, h, re.I):
        return 'digital'
    for f in re.findall(r'<form\b.*?</form>', h, re.S | re.I):
        if len(re.findall(r'<(?:input(?![^>]*type=["\']?(?:hidden|submit|search|button))|textarea|select)\b', f, re.I)) >= FELDER:
            return 'digital'
    return 'datei' if re.search(r'href=["\'][^"\']*(?:anmelde|patient|kunde|aufnahme|formular|bogen)[^"\']*\.(?:pdf|docx?)', h, re.I) else None


def einordnen(o):
    if any(re.search(SYSTEM, a, re.I) for a in o['adr'] + [l[0] for l in o['links']]):
        return 'digital', ''
    h = [l for l in o['links'] if re.search(FORMULAR, l[0] + ' ' + l[1], re.I) and not re.search(NICHT, l[0] + ' ' + l[1], re.I)]
    seiten = list(dict.fromkeys(l[0].split('#')[0] for l in h if not re.search(DATEI, l[0], re.I)))[:3]
    art = {seite(o, a) for a in seiten if a}
    if 'digital' in art:
        return 'digital', seiten[0]
    d = [l for l in h if re.search(DATEI, l[0], re.I)]
    if d or 'datei' in art:
        return 'datei', (d[0][0] if d else seiten[0])
    return ('unklar', seiten[0]) if seiten else (None, '')


if __name__ == '__main__':
    P = praxen(sys.argv[1])
    with cf.ThreadPoolExecutor(16) as ex:
        E = list(ex.map(einordnen, P))
    for art in ('digital', 'datei', 'unklar'):
        k = sum(e[0] == art for e in E)
        print(f'Anmeldeformular {art}: {k} = {100 * k / len(P):.1f} %')
    for name, p in (('Bestellung', BESTELLUNG), ('Newsletter', r'newsletter')):
        k = sum(any(re.search(p, l[0] + ' ' + l[1], re.I) for l in o['links']) for o in P)
        print(f'{name}: {k} = {100 * k / len(P):.1f} %')
    if len(sys.argv) > 2:
        for o, e in zip(P, E):
            if e[0] and e[1]:
                print(e[0], e[1][-110:])
