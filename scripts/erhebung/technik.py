"""Zählt Technik der Startseiten: Website-System, Handy-Ansicht, https, strukturierte Daten. technik.py k.json ordner"""
import collections
import glob
import json
import re
import sys

from auswerten import praxen

# Nur Merkmale, die das System selbst in die Seite schreibt. Nennungen im Text zählen nicht.
SYSTEME = [
    ('WordPress', r'/wp-content/|/wp-includes/|content=["\']WordPress'),
    ('Wix', r'static\.wixstatic\.com|static\.parastorage\.com'),
    ('Jimdo', r'assets\.jimstatic\.com|jimcdn\.com|jimdo-|content=["\']Jimdo'),
    ('IONOS', r'mywebsite-editor|cdn\.website-start\.de|cdn\.initial-website|content=["\']?(?:IONOS|MyWebsite)|cdn\.eu\.mywebsite'),
    ('Strato', r'strato-editor|cm4all|content=["\']STRATO'),
    ('Duda', r'website-editor\.net|dudaone|multiscreensite'),
    ('Squarespace', r'static1\.squarespace\.com'),
    ('One.com', r'content=["\']One\.com'),
    ('Webflow', r'content=["\']Webflow|website-files\.com|assets-global\.website'),
    ('TYPO3', r'typo3temp|typo3conf|content=["\']TYPO3|/_assets/[0-9a-f]{32}/'),
    ('Joomla', r'content=["\']Joomla|/media/jui/|/media/system/js/|/media/vendor/joomla'),
    ('Contao', r'content=["\']Contao|/system/modules/|assets/contao|/files/theme'),
    ('Drupal', r'content=["\']Drupal|/sites/default/files'),
]
BAUKASTEN = {'Wix', 'Jimdo', 'IONOS', 'Strato', 'Duda', 'Squarespace', 'One.com', 'Webflow'}


def system(h):
    return next((n for n, r in SYSTEME if re.search(r, h, re.I)), None)


if __name__ == '__main__':
    U = {o['url'] for o in praxen(sys.argv[1])}
    c, m, n = collections.Counter(), collections.Counter(), 0
    for f in glob.glob(sys.argv[2] + '/*.json'):
        o = json.load(open(f))
        if o['url'] not in U or 'html' not in o:
            continue
        n += 1
        h = o['html']
        s = system(h)
        c[s] += 1
        m['Baukasten'] += s in BAUKASTEN
        m['Handy-Ansicht'] += bool(re.search(r'<meta[^>]*name=["\']?viewport', h, re.I))
        m['https'] += o['ziel'].startswith('https')
        ld = ' '.join(re.findall(r'<script[^>]*ld\+json[^>]*>(.*?)</script>', h, re.S | re.I))
        m['strukturierte Daten'] += bool(ld)
        m['Praxis ausgezeichnet'] += bool(re.search(r'"@type"\s*:\s*(?:\[[^\]]*)?"(?:VeterinaryCare|LocalBusiness|MedicalBusiness|MedicalClinic|AnimalHospital|Physician|MedicalOrganization)', ld))
        m['abgeschnitten'] += len(h) >= 1_000_000
    for name, z in (*c.most_common(), *m.most_common()):
        print(f'{name}: {z} = {100 * z / n:.1f} %')
    print('Seiten', n)
