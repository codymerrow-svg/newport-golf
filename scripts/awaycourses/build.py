# Builds one away course from raw public data into the game's own course format. python3 build.py claremont
import json,sys,math,re,os,numpy as np,cv2,tifffile
from scipy import ndimage as nd
from shapely.geometry import Polygon,LineString,Point,MultiPolygon,box
from shapely.ops import unary_union,nearest_points
U='/mnt/user-data/uploads/newport-golf-v10/gis/away/'; id=sys.argv[1]
CF={'claremont':dict(box=(-72.365,43.353,-72.346,43.368),way=1185313158,dem=('cl_dem.tif',),ndsm='cl_ndsm.tif',photo='cl_naip23.tif',leafoff='cl_cir22.tif',seed=3),
    'spring':dict(box=(-82.0340,33.4920,-82.0110,33.5120),way=871993734,holes=(854913181,854915607,854940639,854940645,854940652,854940657,854949697,855188617,854913182,855188624,855657864,855657869,855657881,855658985,856563246,856563253,856563261,856563268),osm='/home/claude/gis/away/dl/spring.osm.json',dem=('/home/claude/gis/away/dl/sp_dem.tif',),ndsm='/home/claude/gis/away/dl/sp_ndsm.tif',photo='/home/claude/gis/away/dl/sp_photo.tif',leafoff='/home/claude/gis/away/dl/sp_photo.tif',seed=13,margin=230),
    'ocean':dict(box=(-121.9535,36.5560,-121.9260,36.5745),proprel=3741806,osm='/home/claude/gis/away/dl/ocean.osm.json',sea='/home/claude/gis/away/dl/ocean.json',skip=(7036989,),beach=(7036986,7036987),dem=('/home/claude/gis/away/dl/oc_dem.tif',),ndsm='/home/claude/gis/away/dl/oc_ndsm.tif',photo='/home/claude/gis/away/dl/oc_int.tif',leafoff='/home/claude/gis/away/dl/oc_int.tif',seed=11,margin=190,maxw=3072),
    'eastman':dict(box=(-72.133,43.493,-72.108,43.513),way=1245378460,inner=(1245378461,1245378462,1245378463),dem=('ea_dem.tif',),ndsm='ea_ndsm.tif',photo='ea_naip23.tif',leafoff='ea_cir22.tif',seed=9,margin=138),
    'springfield':dict(box=(-72.4825,43.3325,-72.4655,43.3495),way=841789037,dem=('sf_dem.tif',),dsm='sf_dsm.tif',photo='/home/claude/gis/away/dl/sf_cir.tif',leafoff='/home/claude/gis/away/dl/sf_cir.tif',seed=21,margin=150,start={10:(908,1129)}),
    'windsor':dict(box=(-72.401,43.497,-72.386,43.512),way=745969146,dem=('wi_dem.tif',),dsm='wi_dsm.tif',photo='wi_cir.tif',leafoff='wi_cir.tif',seed=5),
    'dunes':dict(box=(-78.808,33.755,-78.79,33.772),way=793663795,dem=('dem.tif',),trees='dn/trees.json',photo='aerial.jpg',rel=(18994958,18994959,19009505,12301174),leafoff='aerial.jpg',seed=7)}.get(id)
WT=CF is None
if WT: # World Tour course: everything comes from the card and the starter list
    _c=json.load(open(f'/home/claude/gis/worldtour/cards/{id}.json')); _s=json.load(open('/home/claude/gis/worldtour/starter.json'))['courses'][id]; _d='/home/claude/gis/away/dl/'+id; _o=_c['map'].get('outline')
    CF=dict(box=_s['box'],holes=tuple(h['way'] for h in _c['holes']),osm=_d+'.osm.json',dem=(_d+'_dem.tif',),ndsm=_d+'_ndsm.tif',photo=_d+'_photo.tif',leafoff=_d+'_photo.tif',**({('way' if _o['type']=='way' else 'proprel'):_o['id']} if _o else {}),**json.load(open('wt_cf.json')).get(id,{}))
lon0,lat0,lon1,lat1=CF['box']; SX=math.cos(math.radians(lat0))*121739.9; SY=121510.9
loc=lambda q:((q[0]-lon0)*SX,(q[1]-lat0)*SY)
BW,BH=(lon1-lon0)*SX,(lat1-lat0)*SY
E=json.load(open(CF.get('osm',U+id+'.osm.json')))['elements']; N={e['id']:(e['lon'],e['lat']) for e in E if e['type']=='node'}; W={e['id']:e for e in E if e['type']=='way'}
way=lambda e:[loc(N[n]) for n in e['nodes'] if n in N]
closed=lambda e:len(e['nodes'])>3 and e['nodes'][0]==e['nodes'][-1]
prop=Polygon(way(W[CF['way']]),[way(W[i]) for i in CF.get('inner',())]).buffer(0) if 'way' in CF else None
SEA=None
if 'proprel' in CF:
    from shapely.ops import polygonize
    rel=lambda i:max(polygonize(unary_union([LineString(way(W[m['ref']])) for e in E if e['type']=='relation' and e['id']==i for m in e['members'] if m['type']=='way' and m['ref'] in W])),key=lambda p:p.area)
    prop=rel(CF['proprel'])
if 'ways' in CF: prop=unary_union([Polygon(way(W[i])).buffer(12) for i in CF['ways']]).buffer(-12); prop=max(getattr(prop,'geoms',[prop]),key=lambda p:p.area); prop=Polygon(prop.exterior)
if 'sea' in CF: _q=[Polygon(r[0],r[1:]).buffer(0) for r in json.load(open(CF['sea']))]; SEA=unary_union(_q) if CF.get('allsea') else max(_q,key=lambda p:p.area)
OV=json.load(open('cards_'+id+'.json')) if os.path.exists('cards_'+id+'.json') else {}
_p=f'/home/claude/awaytry/public/away/{id}.json'; _m=json.load(open('meta.json'))[id]['holes']; pack=json.load(open(_p))['holes'] if os.path.exists(_p) else [dict(par=h['par'],y=h['yd']) for h in _m]
# ---- holes
holes={}
for e in E:
    t=e.get('tags',{})
    if e['type']=='way' and t.get('golf')=='hole' and (e['id'] in CF['holes'] if 'holes' in CF else True) and (WT or LineString(way(e)).centroid.within(prop.buffer(40))): holes[CF['holes'].index(e['id'])+1 if WT else int(re.sub(r'\D','',t['ref']))]=dict(line=way(e),par=int(t.get('par',4)),si=int(t.get('handicap') or 0))
print(id,'holes',sorted(holes))
if CF.get('extend'): # the map starts some holes at a forward tee: walk the line back to the card's back tee
    _T=[Polygon(way(e)).buffer(0) for e in E if e['type']=='way' and closed(e) and e.get('tags',{}).get('golf')=='tee']; _B=_c['tees']['blue']['yards']
    for n,h in sorted(holes.items()):
        L=h['line']; need=_B[n-1]-LineString(L).length
        if need<14: continue
        a,b=L[0],L[1]; d=math.hypot(b[0]-a[0],b[1]-a[1]); u=((b[0]-a[0])/d,(b[1]-a[1])/d); best=None
        for t in _T:
            c=t.centroid; s_=-((c.x-a[0])*u[0]+(c.y-a[1])*u[1]); l_=abs((c.x-a[0])*u[1]-(c.y-a[1])*u[0])
            if s_<8 or l_>(95 if n in CF.get('free',()) else max(16,min(60,s_*.7))) or min((LineString(o['line']).distance(t) for m_,o in holes.items() if m_!=n),default=99)<(1 if n in CF.get('free',()) else 9): continue
            sc=abs(math.hypot(c.x-b[0],c.y-b[1])-d-need)+.2*l_
            if sc<(110 if n in CF.get('free',()) else 34) and (best is None or sc<best[0]): best=(sc,(c.x,c.y),'box')
        if best is None:
            k=need
            while prop is not None and k>12 and not prop.buffer(-7).contains(Point(a[0]-u[0]*k,a[1]-u[1]*k)): k-=4
            if k>12: best=(0,(a[0]-u[0]*k,a[1]-u[1]*k),'straight back')
        if best: h['line']=[best[1]]+L[1:]; print('back tee',n,best[2],round(LineString(L).length),'->',round(LineString(h['line']).length),'card',_B[n-1])
for n_,q_ in CF.get('start',{}).items(): holes[n_]['line'][0]=q_
near=unary_union([LineString(h['line']) for h in holes.values()])
if prop is None: # no mapped boundary: the corridors themselves plus every tee, green and fairway beside them
    prop=unary_union([near.buffer(CF.get('wide',62))]+[Polygon(way(e)).buffer(18) for e in E if e['type']=='way' and closed(e) and e.get('tags',{}).get('golf') in('green','fairway','tee','bunker') and LineString(way(e)).distance(near)<30]).buffer(120).buffer(-120); prop=max(getattr(prop,'geoms',[prop]),key=lambda p:p.area); prop=Polygon(prop.exterior)
    if 'sweep' in CF: # everything between the course and the ocean belongs to it
        from shapely.affinity import translate
        prop=Polygon(max(getattr(_g:=unary_union([translate(prop,-k,0) for k in range(0,CF['sweep'],12)]).buffer(10).buffer(-10),'geoms',[_g]),key=lambda p:p.area).exterior)
if CF.get('multi'): # property mapped in several pieces: all of them, every hole's corridor, and the walk from each green to the next tee
    from shapely.ops import polygonize as _pz
    _r=next(e for e in E if e['type']=='relation' and e['id']==CF['proprel']); _w=lambda role:list(_pz(unary_union([LineString(way(W[m['ref']])) for m in _r['members'] if m['type']=='way' and m['ref'] in W and (m.get('role') or 'outer')==role])) )
    _q=unary_union([q.buffer(0) for q in _w('outer')]).difference(unary_union([q.buffer(0) for q in _w('inner')]))
    _h=[holes[i]['line'] for i in sorted(holes)]; prop=unary_union([_q]+[LineString(l).buffer(CF['multi']) for l in _h]+[LineString([a[-1],b[0]]).buffer(14) for a,b in zip(_h,_h[1:]+_h[:1])]).buffer(8).buffer(-8)
    prop=max(getattr(prop,'geoms',[prop]),key=lambda p:p.area); print('pieces',len(getattr(_q,'geoms',[_q])),'joined acres',round(prop.area/4840))
K={'fairway':'f','green':'g','bunker':'b','tee':'t','water_hazard':'w','lateral_water_hazard':'w','driving_range':'d'}
F=[]
for e in E:
    t=e.get('tags',{})
    if e['id'] in CF.get('skip',()): continue
    k=K.get(t.get('golf')) or ('w' if t.get('natural')=='water' and t.get('water')!='river' else None)
    if e['type']=='way' and k and closed(e):
        p=Polygon(way(e)).buffer(0)
        if p.is_empty or p.area<3 or near.distance(p)>150: continue
        F.append([k,[[ [round(x,1),round(y,1)] for x,y in list(g.simplify(.25).exterior.coords)[:-1]] for g in (p.geoms if isinstance(p,MultiPolygon) else [p])]])
    if e['type']=='relation' and (k or t.get('natural') in('water','wetland')):
        if t.get('natural') in('water','wetland') and e['id'] in CF.get('rel',()):
            from shapely.ops import polygonize,unary_union as uu
            mk=lambda role:list(polygonize(uu([LineString(way(W[m['ref']])) for m in e['members'] if m['type']=='way' and m['ref'] in W and len(way(W[m['ref']]))>1 and (m.get('role') or 'outer')==role])))
            a=uu([q.buffer(0) for q in mk('outer')]).difference(uu([q.buffer(0) for q in mk('inner')])).intersection(box(0,0,BW,BH))
            for q in getattr(a,'geoms',[a]):
                if q.area>400 and near.distance(q)<230: q=q.simplify(.8); F.append(['w',[[[round(x,1),round(y,1)] for x,y in list(r.coords)[:-1]] for r in [q.exterior]+[i for i in q.interiors if Polygon(i).area>60]]]); print('water',e['id'],round(q.area/4840,1),'ac')
            continue
        from shapely.ops import polygonize
        ring=lambda role:[list(q.exterior.coords) for q in polygonize(unary_union([LineString(way(W[m['ref']])) for m in e['members'] if m['type']=='way' and m['ref'] in W and len(way(W[m['ref']]))>1 and (m.get('role') or 'outer')==role]))]
        outs,inn=ring('outer'),ring('inner')
        for o in outs:
            po=Polygon(o).buffer(0)
            if near.distance(po)<150: F.append([k or 'w',[[[round(x,1),round(y,1)] for x,y in r[:-1]] for r in [o]+[i for i in inn if po.contains(Polygon(i).representative_point())]]])
if WT: # tee boxes and greens that sit inside a big waste area are turf, not sand
    _g=unary_union([Polygon(f[1][0]).buffer(0).buffer(1.5 if f[0]=='t' else .4) for f in F if f[0] in 'tg'])
    def _cut(f):
        q=Polygon(f[1][0],[r for r in f[1][1:] if len(r)>3]).buffer(0)
        if f[0]!='b' or not q.intersects(_g): return [f]
        q=q.difference(_g); return [['b',[[[round(x,1),round(y,1)] for x,y in list(r.coords)[:-1]] for r in [p.exterior]+list(p.interiors)]] for p in getattr(q,'geoms',[q]) if p.area>4]
    F=[z for f in F for z in _cut(f)]
if CF.get('teefair'): # forward tees tagged as tiny fairways: small mown pads beside the first part of a hole are tee boxes
    n_=0
    for f in F:
        q=Polygon(f[1][0]).buffer(0)
        if f[0]!='f' or q.area>CF['teefair']: continue
        for h in holes.values():
            l=LineString(h['line']); s_=l.project(q.centroid)
            if l.distance(q)<22 and s_<l.length*.5: f[0]='t'; n_+=1; break
    print('small fairways read as tees',n_)
if CF.get('halves'): # one mapped green shared by two holes: each hole gets the half nearest its own flag
    from shapely.ops import nearest_points as _np
    for f in [f for f in F if f[0]=='g']:
        q=Polygon(f[1][0]).buffer(0); e_=[(n,h['line'][-1]) for n,h in holes.items() if q.distance(Point(h['line'][-1]))<6]
        if len(e_)!=2: continue
        (n1,a),(n2,c)=e_; m=((a[0]+c[0])/2,(a[1]+c[1])/2); d=math.hypot(c[0]-a[0],c[1]-a[1]); u=((c[0]-a[0])/d,(c[1]-a[1])/d); H_=lambda s:Polygon([(m[0]+u[1]*300,m[1]-u[0]*300),(m[0]-u[1]*300,m[1]+u[0]*300),(m[0]-u[1]*300+s*u[0]*300,m[1]+u[0]*300+s*u[1]*300),(m[0]+u[1]*300+s*u[0]*300,m[1]-u[0]*300+s*u[1]*300)]); F.remove(f); print('double green',n1,n2,'flags apart',round(d))
        for s in(-1,1):
            p=q.intersection(H_(s)); p=max(getattr(p,'geoms',[p]),key=lambda g:g.area); F.append(['g',[[[round(x,1),round(y,1)] for x,y in list(p.exterior.coords)[:-1]]]])
G=[(i,Polygon(f[1][0])) for i,f in enumerate(F) if f[0]=='g']
R=[];S=[]
for e in E:
    t=e.get('tags',{}); 
    if e['type']!='way' or not t.get('waterway') or t.get('tunnel'): continue
    L=LineString(way(e)) if len(way(e))>1 else None
    if L is None or near.distance(L)>170: continue
    (R if t['waterway'] in('river','canal') else S if t['waterway'] in('stream','ditch','drain') else []).append([[round(x,1),round(y,1)] for x,y in L.simplify(.6).coords])
MG=CF.get('margin',230)
xs=[x for h in holes.values() for x,_ in h['line']]; ys=[y for h in holes.values() for _,y in h['line']]
X0,X1,Y0,Y1=[int(v) for v in(max(0,min(xs)-MG),min(BW,max(xs)+MG),max(0,min(ys)-MG),min(BH,max(ys)+MG))]; Wd,Ht=X1-X0,Y1-Y0; assert Wd<CF.get('maxw',2048) and Ht<CF.get('maxh',2048),(Wd,Ht); print('frame',X0,X1,Y0,Y1,Wd,'x',Ht)
if SEA is not None:
    fr=box(X0,Y0,X1,Y1); rr=lambda q:[[[round(x,1),round(y,1)] for x,y in list(r.coords)[:-1]] for r in [q.exterior]+[i for i in q.interiors if Polygon(i).area>40]]
    for i in CF.get('beach',()):
        q=rel(i).difference(SEA).intersection(fr).buffer(-.5).buffer(.5).simplify(.8)
        for p in getattr(q,'geoms',[q]):
            if p.area>150: F.append(['b',rr(p)[:1]]); print('beach yd2',round(p.area))
    for r_ in ([way(W[i]) for i in CF.get('beachway',())]+(json.load(open(CF['beachring'])) if 'beachring' in CF else [])):
        q=Polygon(r_).buffer(0).difference(SEA).intersection(fr).simplify(.8)
        for p in getattr(q,'geoms',[q]):
            if p.area>150: F.append(['b',rr(p)[:1]]); print('beach yd2',round(p.area))
    SEA=SEA.intersection(fr).simplify(.7)
    for p in getattr(SEA,'geoms',[SEA]):
        if p.area>200: F.append(['w',rr(p)]); print('sea acres',round(p.area/4840))
def ras(fn,res=1,inter=cv2.INTER_LINEAR):
    a=cv2.imread(os.path.join(U,fn))[...,::-1] if fn.endswith('jpg') else tifffile.imread(os.path.join(U,fn)); a=np.moveaxis(a,0,-1) if a.ndim==3 and a.shape[0]<=5 else a; h,w=a.shape[:2]; a=a.astype(np.float32); a[np.abs(a)>1e6]=np.nan if a.ndim==2 else 0
    x=X0+(np.arange(int(Wd*res))+.5)/res; y=Y1-(np.arange(int(Ht*res))+.5)/res; gx,gy=np.meshgrid(x,y)
    if a.ndim==2 and np.isnan(a).any(): a=np.where(np.isnan(a),np.nanmedian(a),a)
    b=[cv2.remap(a[...,i] if a.ndim==3 else a,(gx/BW*w-.5).astype(np.float32),((BH-gy)/BH*h-.5).astype(np.float32),inter) for i in range(a.shape[2] if a.ndim==3 else 1)]; return np.stack(b,-1) if len(b)>1 else b[0]
dem=ras(CF['dem'][0]); demft=dem*3.28084
nds=dem*0 if 'trees' in CF else ras(CF['ndsm']) if 'ndsm' in CF else ras(CF['dsm'])-dem
print('dem ft',demft.min(),demft.max(),'height m',np.percentile(nds,[50,90,99,99.9]))
res=2; px=lambda p,r=res:((np.asarray(p,float)-[X0,Y1])*[r,-r]); at=lambda im,x,y,r=1:im[min(im.shape[0]-1,max(0,int((Y1-y)*r))),min(im.shape[1]-1,max(0,int((x-X0)*r)))]
ph=ras(CF['photo'],2); lf=ras(CF['leafoff'],2); print('photo',ph.shape,[round(float(ph[...,i].mean())) for i in range(ph.shape[2])],'leaf',lf.shape,[round(float(lf[...,i].mean())) for i in range(lf.shape[2])])
np.savez_compressed(f'/tmp/{id}.npz',dem=demft,nds=nds,ph=ph.astype(np.uint8),lf=lf.astype(np.uint8))
json.dump(dict(F=F,R=R,S=S,X=[X0,X1,Y0,Y1],holes=holes,G=[g[0] for g in G]),open(f'/tmp/{id}_v.json','w'))
im=np.clip(ph[...,:3],0,255).astype(np.uint8)[...,::-1].copy()
COL={'f':(80,255,80),'g':(0,255,255),'b':(200,230,255),'w':(255,120,0),'t':(255,0,255),'d':(80,200,80)}
for k,rs in F:
    for r in rs: cv2.polylines(im,[px(r).round().astype(np.int32)],True,COL[k],2,cv2.LINE_AA)
for r in S+R: cv2.polylines(im,[px(r).round().astype(np.int32)],False,(255,200,0),2)
for n,h in holes.items(): cv2.polylines(im,[px(h['line']).round().astype(np.int32)],False,(255,255,255),2,cv2.LINE_AA); x,y=px(h['line'][0]); cv2.putText(im,str(n),(int(x),int(y)),0,1.6,(0,0,255),4,cv2.LINE_AA); print(n,'par',h['par'],pack[n-1]['par'],'len',round(LineString(h['line']).length),'card',pack[n-1]['y'],'si',h['si'])
cv2.polylines(im,[px(list(prop.exterior.coords)).round().astype(np.int32)],True,(0,255,255),2)
s=1100/max(im.shape[:2]); a=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); v=np.clip(nds/25*255,0,255).astype(np.uint8); b=cv2.applyColorMap(cv2.resize(v,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_AREA),cv2.COLORMAP_VIRIDIS); cv2.imwrite(f'/tmp/{id}_ov.jpg',np.hstack([a,b]))
