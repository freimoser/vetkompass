"""Ruft je Praxis nur die Startseite ab (robots.txt beachtet), speichert HTML. Aufruf: holen.py liste.json zielordner"""
import sys,json,os,hashlib,urllib.request,urllib.robotparser,urllib.parse,ssl,concurrent.futures as cf
UA='praxiswebsite-statistik/1.0'
CTX=ssl.create_default_context(cafile='/etc/ssl/cert.pem')
def hol(u,n=900000):
    r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA,'Accept':'text/html,*/*','Accept-Language':'de'}),timeout=15,context=CTX)
    return r.geturl(),r.read(n).decode(r.headers.get_content_charset() or 'utf-8','replace')
def eins(p):
    u,z=p; f=os.path.join(z,hashlib.md5(u.encode()).hexdigest()+'.json')
    if os.path.exists(f): return
    o={'url':u}
    try:
        b=urllib.parse.urlsplit(u); rp=urllib.robotparser.RobotFileParser(); erlaubt=True
        try: rp.parse(hol(f'{b.scheme}://{b.netloc}/robots.txt',100000)[1].splitlines()); erlaubt=rp.can_fetch(UA,u)
        except Exception: pass
        if not erlaubt: o['fehler']='robots'
        else: o['ziel'],o['html']=hol(u)
    except Exception as e: o['fehler']=f'{type(e).__name__}: {e}'[:150]
    json.dump(o,open(f,'w'))
if __name__=='__main__':
    l=json.load(open(sys.argv[1])); os.makedirs(sys.argv[2],exist_ok=True)
    with cf.ThreadPoolExecutor(24) as ex: list(ex.map(eins,[(u,sys.argv[2]) for u in l]))
