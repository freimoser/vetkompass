"""Zählt Google-Dienste, andere Zählwerkzeuge und Datenschutz-Links der Startseiten. datenschutz.py k.json ordner [--belege]

Gelesen wird der ausgelieferte Quelltext. Was erst ein Skript nachlädt, bleibt unsichtbar. Cookie-Banner zählen wir nicht,
weil viele Baukästen sie erst im Browser erzeugen.

eingebunden: die Adresse des Skripts steht im Quelltext, auch wenn ein Banner es bis zur Einwilligung sperrt.
direkt: der Browser lädt Stylesheet, Skript oder Rahmen schon beim Öffnen der Seite."""
import collections
import glob
import json
import multiprocessing
import random
import re
import sys

from auswerten import praxen

TAG = re.compile(r'<(?:script|link|iframe)\b[^>]*>', re.I)


def direkt(tags, muster):
    for tag in tags:
        if re.search(r'type\s*=\s*["\']?text/(?:plain|template)|rel\s*=\s*["\']?(?:preconnect|dns-prefetch)', tag, re.I):
            continue
        m = re.search(r'(?<![\w-])(?:src|href)\s*=\s*["\']?([^"\'\s>]+)', tag, re.I)
        if m and re.search(muster, m[1].replace('&amp;', '&'), re.I):
            return True
    return False


def merkmale(o):
    h = re.sub(r'<!--.*?-->', ' ', o['html'], flags=re.S).replace('\\/', '/')
    tags = TAG.findall(re.sub(r'<noscript\b.*?</noscript>', ' ', h, flags=re.S | re.I))
    links = [h[m.start() : m.start() + 600].split('</a>')[0] for m in re.finditer(r'<a\b', h, re.I)]
    analytics = bool(re.search(r'googletagmanager\.com/(?:gtag/js|gtm\.js)|google-analytics\.com/(?:analytics|ga|urchin|gtag/js)', h, re.I))
    return {
        'Google Analytics oder Tag Manager eingebunden': analytics,
        # Kennungen mit UA- gehören zu Universal Analytics, das keine Daten mehr verarbeitet
        'davon nur altes Universal Analytics': analytics
        and bool(re.search(r'UA-\d{4,}-\d', h))
        and not re.search(r'["\'=](?:G|GTM|GT|AW)-[A-Z0-9]{5,}', h),
        'Google Fonts direkt': direkt(tags, r'fonts\.googleapis\.com/')
        or bool(re.search(r'@import\s*(?:url\()?["\']?(?:https?:)?//fonts\.googleapis\.com', h, re.I)),
        'Google Maps direkt': direkt(tags, r'maps\.googleapis\.com/|google\.[a-z.]+/maps|//maps\.google\.'),
        'Google reCAPTCHA direkt': direkt(tags, r'(?:google\.com|recaptcha\.net)/recaptcha'),
        'Meta-Pixel eingebunden': bool(re.search(r'connect\.facebook\.net/[^"\']*/fbevents\.js', h)),
        'Matomo eingebunden': bool(re.search(r'(?:matomo|piwik)\.(?:js|php)', h, re.I)),
        'Datenschutz-Link': any(re.search(r'datenschutz|privacy|dsgvo|protection[- ]des[- ]donn|confidentialit|data-?protection', a, re.I) for a in links),
    }


def lesen(datei):
    o = json.load(open(datei))
    return (o['url'], o['ziel'], merkmale(o)) if 'html' in o else None


if __name__ == '__main__':
    urls = {o['url'] for o in praxen(sys.argv[1])}
    with multiprocessing.Pool(4) as pool:
        seiten = [s for s in pool.imap(lesen, sorted(glob.glob(sys.argv[2] + '/*.json')), 32) if s and s[0] in urls]
    c = collections.Counter(k for s in seiten for k, v in s[2].items() if v)
    print('Seiten', len(seiten))
    for k in seiten[0][2]:
        print(f'{k}: {c[k]} = {100 * c[k] / len(seiten):.1f} %')
        if '--belege' in sys.argv:
            random.seed(3)
            for wert in (True, False):
                treffer = [s[1] for s in seiten if s[2][k] is wert]
                print('  ja' if wert else '  nein', random.sample(treffer, min(8, len(treffer))))
