"""Zählt, welche Praxis-Websites KI-Crawler per robots.txt aussperren. Aufruf: ki_crawler.py k.json robots.json

Lädt je Domain nur die robots.txt und legt sie in robots.json ab. Ein zweiter Aufruf nutzt die Ablage."""
import collections
import concurrent.futures as cf
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.robotparser

from auswerten import praxen
from holen import hol

# Suche und Antworten: OAI-SearchBot, PerplexityBot, Claude-SearchBot. Training: GPTBot, ClaudeBot, Google-Extended, CCBot.
BOTS = ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Claude-SearchBot', 'GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot']


def laden(ziel):
    b = urllib.parse.urlsplit(ziel)
    try:
        t = hol(f'{b.scheme}://{b.netloc}/robots.txt', 200000)[1]
        # Manche Server liefern statt der Datei eine HTML-Seite.
        return '' if re.search(r'<(?:html|!doctype|body)', t[:2000], re.I) else t
    except urllib.error.HTTPError as e:
        return '' if e.code in (404, 410) else None
    except Exception:
        return None


def gesperrt(text, bot, ziel):
    rp = urllib.robotparser.RobotFileParser()
    rp.parse(text.lstrip('\ufeff').splitlines())
    b = urllib.parse.urlsplit(ziel)
    return not rp.can_fetch(bot, f'{b.scheme}://{b.netloc}/')


if __name__ == '__main__':
    P = praxen(sys.argv[1])
    ablage = json.load(open(sys.argv[2])) if os.path.exists(sys.argv[2]) else {}
    offen = [o['ziel'] for o in P if o['ziel'] not in ablage]
    with cf.ThreadPoolExecutor(24) as ex:
        ablage.update(zip(offen, ex.map(laden, offen)))
    json.dump(ablage, open(sys.argv[2], 'w'))
    G = [(o['ziel'], ablage[o['ziel']]) for o in P if ablage[o['ziel']] is not None]
    n = len(G)
    print('geprüft', n, 'von', len(P), '| ohne robots.txt', sum(not t.strip() for _, t in G))
    S = {bot: {z for z, t in G if gesperrt(t, bot, z)} for bot in BOTS}
    for bot in BOTS:
        print(f'{bot}: {len(S[bot])} = {100 * len(S[bot]) / n:.1f} %')
    ki = set().union(*(S[b] for b in BOTS[2:]))
    print('mindestens ein KI-Crawler', len(ki), f'{100 * len(ki) / n:.1f} %', '| davon Google offen', len(ki - S['Googlebot']))
    print('nennt einen KI-Crawler', sum(bool(re.search('|'.join(BOTS[2:]), t, re.I)) for _, t in G))
