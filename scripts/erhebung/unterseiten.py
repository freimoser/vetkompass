"""Ruft je Praxis bis zu zwei eigene Unterseiten ab, deren Link auf Termine deutet. stufe2.py ordner"""
import sys,json,glob,re,html,urllib.parse,urllib.robotparser,concurrent.futures as cf
sys.path.insert(0,sys.argv[2]); from holen import hol,UA
def eins(f):
    o=json.load(open(f))
    if 'html' not in o or 'unter' in o: return
    host=urllib.parse.urlsplit(o['ziel']).netloc.removeprefix('www.'); k={}
    for a,x in re.findall(r'<a[^>]*href=["\']([^"\']*)["\'][^>]*>(.*?)</a>',o['html'],re.S):
        x=re.sub(r'<[^>]+>|\s+',' ',x); u=urllib.parse.urljoin(o['ziel'],html.unescape(a).strip()).split('#')[0]
        s=urllib.parse.urlsplit(u)
        if s.scheme not in('http','https') or s.netloc.removeprefix('www.')!=host or u==o['ziel']: continue
        p=(3 if re.search(r'online|buch|en-?ligne|book',x+s.path,re.I) else 1) if re.search(r'termin(?!ologie)|online.{0,3}buch|rendez-?vous|\brdv\b|appuntament|prenota|booking',x+s.path,re.I) else 0
        if p: k[u]=max(k.get(u,0),p)
    o['unter']={}
    rp=urllib.robotparser.RobotFileParser(); ok=False
    if k:
        b=urllib.parse.urlsplit(o['ziel'])
        try: rp.parse(hol(f'{b.scheme}://{b.netloc}/robots.txt',100000)[1].splitlines()); ok=True
        except Exception: pass
    for u in sorted(k,key=lambda u:-k[u])[:2]:
        if ok and not rp.can_fetch(UA,u): continue
        try: o['unter'][u]=hol(u)[1]
        except Exception as e: o['unter'][u]=''
    json.dump(o,open(f,'w'))
with cf.ThreadPoolExecutor(24) as ex: list(ex.map(eins,glob.glob(sys.argv[1]+'/*.json')))
