import json,glob,re,urllib.parse
aus=re.compile(r'heilprakt|physio|osteopath|tierheim|tierschutz|thp|pferdeklinik der|universit|pension|hundeschule|wildtier|tierrettung',re.I)
S={};n=0;m=0;ids=set()
for f in sorted(glob.glob('osm/*.json')):
    for e in json.load(open(f))['elements']:
        if (e['type'],e['id']) in ids: continue
        ids.add((e['type'],e['id'])); t=e['tags']; n+=1
        u=(t.get('website') or t.get('contact:website') or t.get('url') or '').split(';')[0].strip()
        if not u: continue
        u=u if u.startswith('http') else 'https://'+u
        if '.' not in u or re.search(r'facebook|instagram|google\.|jameda|gelbeseiten|11880',u): continue
        m+=1
        if aus.search(t.get('name','')+' '+t.get('healthcare','')+u): continue
        s=urllib.parse.urlsplit(u); k=(s.netloc.lower().removeprefix('www.'),s.path.rstrip('/').lower())
        S.setdefault(k,{'url':u,'name':t.get('name',''),'land':f[4:6]})
json.dump([v['url'] for v in S.values()],open('alle.json','w')); json.dump(list(S.values()),open('praxen.json','w'))
print('Einträge',n,'mit Website',m,'eindeutig nach Ausschluss',len(S))
