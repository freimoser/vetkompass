"""Zählt Fachartikel in PubMed je Aufnahmejahr (Create Date, je Artikel genau ein Jahr). Aufruf: pubmed.py"""
import json
import ssl
import time
import urllib.parse
import urllib.request

KONTEXT = ssl.create_default_context(cafile='/etc/ssl/cert.pem')
URL = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?'
VET = 'veterinar*[tiab]'
KI = '("artificial intelligence"[tiab] OR "machine learning"[tiab] OR "deep learning"[tiab] OR "large language model*"[tiab] OR chatgpt[tiab])'
SUCHEN = {
    'KI': KI,
    'Telemedizin': '(telemedicine[tiab] OR telehealth[tiab] OR teleconsult*[tiab] OR teletriage[tiab] OR "video consult*"[tiab])',
    'alle': '',
}
THEMEN = {
    'Bildgebung': '(radiograph*[tiab] OR radiolog*[tiab] OR ultraso*[tiab] OR "computed tomography"[tiab] OR "magnetic resonance"[tiab] OR imaging[tiab])',
    'Sprachmodelle': '("large language model*"[tiab] OR chatgpt[tiab] OR "generative AI"[tiab] OR "generative artificial intelligence"[tiab])',
    'Pathologie und Zytologie': '(patholog*[tiab] OR cytolog*[tiab] OR histolog*[tiab])',
    'Ausbildung': '(student*[tiab] OR "veterinary education"[tiab] OR curricul*[tiab])',
    'Hund oder Katze': '(dog[tiab] OR dogs[tiab] OR canine[tiab] OR cat[tiab] OR cats[tiab] OR feline[tiab])',
    'Rind': '(cattle[tiab] OR cow[tiab] OR cows[tiab] OR bovine[tiab] OR dairy[tiab])',
    'Pferd': '(horse[tiab] OR horses[tiab] OR equine[tiab])',
}


def zahl(*teile):
    q = urllib.parse.urlencode({'db': 'pubmed', 'retmode': 'json', 'retmax': 0, 'term': ' AND '.join(t for t in teile if t)})
    for versuch in range(4):
        try:
            r = json.load(urllib.request.urlopen(URL + q, context=KONTEXT, timeout=30))
            time.sleep(0.4)
            return int(r['esearchresult']['count'])
        except Exception:
            time.sleep(2 + 2 * versuch)
    raise SystemExit('PubMed antwortet nicht')


if __name__ == '__main__':
    for name, suche in SUCHEN.items():
        print(name, {j: zahl(VET, suche, f'{j}[crdt]') for j in range(2015, 2027)})
    print('KI 2026 nach Thema', {n: zahl(VET, KI, t, '2026[crdt]') for n, t in THEMEN.items()})
