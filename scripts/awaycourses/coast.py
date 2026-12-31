# python3 coast.py id : sea polygons (course yards) from coastline ways -> dl/<id>_sea.json, or says there is none
import json,sys,math
from shapely.geometry import LineString,Point,box
from shapely.ops import unary_union,polygonize
from ids import BOX
for id in sys.argv[1:]:
    lon0,lat0,lon1,lat1=BOX[id]; SX=math.cos(math.radians(lat0))*121739.9; SY=121510.9; loc=lambda q:((q[0]-lon0)*SX,(q[1]-lat0)*SY); BW,BH=(lon1-lon0)*SX,(lat1-lat0)*SY
    E=json.load(open(f'/home/claude/gis/away/dl/{id}.osm.json'))['elements']; N={e['id']:(e['lon'],e['lat']) for e in E if e['type']=='node'}
    C=[LineString([loc(N[n]) for n in e['nodes'] if n in N]) for e in E if e['type']=='way' and e.get('tags',{}).get('natural')=='coastline']
    other=[(e['type'],e['id'],e['tags'].get('natural'),e['tags'].get('name')) for e in E if e.get('tags',{}).get('natural') in('beach','water','bay','wetland') and (e['type']=='relation' or e['tags'].get('natural')=='beach')]
    print(id,'coast',len(C),other[:12])
    if not C: continue
    B=box(0,0,BW,BH); L=unary_union(C).intersection(B)
    if L.is_empty: print(' coastline outside the frame'); continue
    P=[p for p in polygonize(unary_union([B.exterior,L]))]; sea=[]
    for p in P:
        for c in C:
            hit=False
            for a,b in zip(c.coords,c.coords[1:]):
                d=math.hypot(b[0]-a[0],b[1]-a[1])
                if d>.5 and p.contains(Point((a[0]+b[0])/2+(b[1]-a[1])/d*.4,(a[1]+b[1])/2-(b[0]-a[0])/d*.4)): hit=True; break
            if hit: sea.append(p); break
    json.dump([[list(p.exterior.coords)]+[list(i.coords) for i in p.interiors] for p in sea],open(f'/home/claude/gis/away/dl/{id}_sea.json','w')); print(' sea acres',[round(p.area/4840) for p in sea],'box',round(BW),round(BH))
