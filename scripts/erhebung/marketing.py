"""Zählt soziale Netzwerke je Praxis und Verweise auf Stellenangebote. marketing.py k.json [--belege]"""
import collections
import re
import sys

from auswerten import KANAL, praxen

NETZE = ('Facebook', 'Instagram', 'YouTube', 'TikTok')
# Nur Links zählen. Ein Satz wie „Wir suchen Verstärkung“ im Fließtext ist nicht sicher zuzuordnen.
WORT = (
    r'jobs?|karriere|stellen(?:angebote?|anzeigen?|ausschreibung(?:en)?|markt|gesuche?)|(?:freie|offene|unsere) stellen?|'
    r'jobangebote?|bewerbung(?:en)?|jetzt bewerben|bewirb dich|arbeiten bei|(?:mitarbeiter|tfa|tierarzt|tierärztin|verstärkung)[^|]{0,25} gesucht|'
    r"emplois?|offres? d['’]emploi|carri[eè]res?|postes? (?:vacants?|ouverts?)|lavora con noi"
)
TEXT = re.compile(rf'(?<!\w)(?:{WORT})(?!\w)', re.I)
ZIEL = re.compile(
    r'(?:[/#.]|//)(?:jobs?|karriere|stellen(?:angebote?|anzeigen?|ausschreibung(?:en)?|markt)?|offene-stellen|freie-stellen|'
    r'jobangebote?|bewerbung(?:en)?|emplois?|carrieres?)(?=[/\-_.#?]|$)',
    re.I,
)
# Keine Praxis-Websites, deren Stellenangebote nichts mit einer Praxis zu tun haben: Gemeinde, Reiseportal, Versicherung.
FREMD = re.compile(r'\.gv\.at/|360alpenland|agila\.de')


def netze(o):
    return [n for n in NETZE if any(re.search(KANAL[n], l[0], re.I) for l in o['links'])]


def stellen(o):
    if FREMD.search(o['ziel']):
        return []
    return [l for l in o['links'] if TEXT.search(l[1]) or ZIEL.search(l[0])]


if __name__ == '__main__':
    P = praxen(sys.argv[1])
    n = len(P)
    print('lesbare Praxis-Websites', n)

    def zeile(name, k):
        print(f'{name}: {k} = {100 * k / n:.1f} %')

    je = collections.Counter(min(len(netze(o)), 3) for o in P)
    zeile('mindestens ein Netzwerk', n - je[0])
    for k in range(4):
        zeile(f'{k}{" oder mehr" if k == 3 else ""} Netzwerke', je[k])
    zeile('Link zu Stellenangeboten', sum(bool(stellen(o)) for o in P))
    zeile('  davon Standorte von AniCura', sum(bool(stellen(o)) and 'anicura.' in o['ziel'] for o in P))
    if '--belege' in sys.argv:
        for o in P:
            if s := stellen(o):
                print(o['ziel'][:50], '|', s[0][1][:50], '|', s[0][0][-60:])
