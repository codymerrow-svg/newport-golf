# python3 find.py LAT LON : what OpenStreetMap has for a course. Lists every hole line, and the 18 to use when the numbers are clear.
import json,sys,math,time,collections,urllib.request,urllib.parse
def op(q):
    er=None
    for i in range(5):
        for u in ('https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter'):
            try: return json.load(urllib.request.urlopen(urllib.request.Request(u,data=urllib.parse.urlencode({'data':q}).encode(),headers={'User-Agent':'newport-golf-course-build'}),timeout=90))
            except Exception as e: er=e; time.sleep(4+4*i)
    raise er
if __name__=='__main__':
    la,lo=map(float,sys.argv[1:3]); r=sys.argv[3] if len(sys.argv)>3 else 1700
    E=op(f'[out:json][timeout:80];(way["golf"](around:{r},{la},{lo});nwr["leisure"="golf_course"](around:{r},{la},{lo}););out tags geom;')['elements']
    g=collections.Counter(e.get('tags',{}).get('golf') for e in E if e['type']=='way'); print('mapped:',dict(g))
    for e in E:
        if e.get('tags',{}).get('leisure')=='golf_course': print('outline',e['type'],e['id'],e['tags'].get('name'),{k:v for k,v in e['tags'].items() if k in('holes','par','website','access')})
    H=[e for e in E if e['type']=='way' and e.get('tags',{}).get('golf')=='hole']; yd=lambda G:sum(math.hypot((b['lon']-a['lon'])*math.cos(math.radians(la))*121739.9,(b['lat']-a['lat'])*121510.9) for a,b in zip(G,G[1:])); by=collections.defaultdict(list)
    for h in H: t=h['tags']; by[t.get('ref','?')].append(h['id']); print('hole',t.get('ref'),t.get('name',''),'par',t.get('par'),'hcp',t.get('handicap'),round(yd(h['geometry'])),'yd way',h['id'],round(h['geometry'][0]['lat'],5),round(h['geometry'][0]['lon'],5))
    if all(len(by[str(i)])==1 for i in range(1,19)): print('HOLES',json.dumps([by[str(i)][0] for i in range(1,19)]))
    else: print('numbers missing or repeated:',[i for i in range(1,19) if len(by[str(i)])!=1])
