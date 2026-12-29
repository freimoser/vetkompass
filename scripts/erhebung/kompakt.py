"""Verdichtet jede Praxis auf Adressen, Links und Text. kompakt.py ordner ziel.json"""
import sys,json,glob,re,html
from multiprocessing import Pool
def eins(f):
    try: o=json.load(open(f))
    except Exception: return None
    r={'url':o['url'],'fehler':o.get('fehler'),'ziel':o.get('ziel'),'unter':list(o.get('unter',{}))}
    if 'html' not in o: return r
    adr=set(); L=[]; tx=''
    for h in [o['html'],*o.get('unter',{}).values()]:
        h=h.replace('\\/','/')
        adr|={a[:200] for a in re.findall(r'(?:https?:)?//[\w-]+\.[^\s"\'<>\\)]{1,400}',h)}
        for teil in re.split(r'<[aA]\s',h)[1:]:
            teil=teil[:3000]; m=re.search(r'href\s*=\s*["\']([^"\']*)["\']',teil)
            if m: L.append([html.unescape(m[1])[:300],re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]*>',' ',teil.split('</a>')[0].partition('>')[2]))).strip()[:120]])
        s=re.sub(r'<(script|style)\b.*?</\1>',' ',h,flags=re.S|re.I); tx+=' '+html.unescape(re.sub(r'<[^>]*>',' ',s))
    r.update(adr=[html.unescape(a) for a in adr],links=L,text=re.sub(r'\s+',' ',tx)[:60000],n=len(o['html']))
    return r
if __name__=='__main__':
    with Pool(6) as p: E=[x for x in p.imap_unordered(eins,sorted(glob.glob(sys.argv[1]+'/*.json')),20) if x]
    json.dump(sorted(E,key=lambda x:x['url']),open(sys.argv[2],'w')); print(len(E))
