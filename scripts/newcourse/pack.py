# python3 pack.py claremont : /tmp/<id>.npz + vectors -> public/away/<id>.json (Newport course format + land) and <id>.webp
import json,sys,os,math,numpy as np,cv2,re
from scipy import ndimage as nd
from shapely.geometry import Polygon,LineString,Point,MultiPolygon,box
from shapely.ops import unary_union,nearest_points
id=sys.argv[1]; __file__=os.path.abspath(__file__); sys.argv=['build.py',id]; exec(open(os.path.join(os.path.dirname(__file__),'build.py')).read().split("s=1100/max")[0])
META=_c['meta']; ccw=lambda r:r
nds=np.where(np.isfinite(nds),nds,0); dem=demft.copy()
bad=(dem<dem.max()*.2)&bool(META.get('river')) # no survey over open water: level it with the bank
if bad.any():
    lv=np.percentile(dem[nd.binary_dilation(bad,iterations=12)&~nd.binary_dilation(bad,iterations=2)],10); dem[bad]=lv; nds[nd.binary_dilation(bad,iterations=3)]=0; print('water level ft',lv)
# ---------------------------------------------------------------- wide water from the survey gap
WAT=[]
if META.get('river'):
    n1=cv2.resize(ph[...,0].astype(np.float32),(Wd,Ht),interpolation=cv2.INTER_AREA); m=((cv2.GaussianBlur(n1,(0,0),2)<62)|bad).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41))); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)); nds[m>0]=0
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    for c in cs:
        if cv2.contourArea(c)>9000: p=Polygon([(X0+q[0][0],Y1-q[0][1]) for q in c]).buffer(0).simplify(2); WAT+= [g for g in getattr(p,'geoms',[p])]
    for w in WAT: F.append(['w',[[[round(x,1),round(y,1)] for x,y in list(w.exterior.coords)[:-1]]]])
    R.clear()
# ---------------------------------------------------------------- vectors
r1=lambda L:[[round(a[0]*2)/2,round(a[1]*2)/2] for a in L]; clip=box(X0,Y0,X1,Y1); near=unary_union([LineString(h['line']) for h in holes.values()])
simp=lambda L,t:list(LineString(L).simplify(t).coords)
RW={'motorway':13,'trunk':11,'primary':9,'secondary':8.5,'tertiary':8,'residential':7,'unclassified':7,'service':4.5,'track':3}
cart=[];roads=[];bld=[];park=[]; HAZ=unary_union([Polygon(f[1][0]).buffer(0) for f in F if f[0] in'gb'])
RB={m['ref'] for e in E if e['type']=='relation' and (e.get('tags',{}).get('building') or e.get('tags',{}).get('building:part')) for m in e['members'] if m['type']=='way' and m.get('role')!='inner'} if WT else set() # big hotels are mapped as relations
for e in E:
    t=dict(e.get('tags',{}),**({'building':'yes'} if e['id'] in RB and e['type']=='way' else {}));
    if e['type']!='way': continue
    p=way(e)
    if len(p)<2 or LineString(p).distance(near)>260: continue
    g=LineString(p).intersection(clip); parts=[q for q in getattr(g,'geoms',[g]) if q.geom_type=='LineString' and len(q.coords)>1]
    if t.get('golf')=='cartpath' or t.get('highway')in('path','track','footway') and (t.get('golf_cart') or prop.contains(LineString(p).centroid)): cart+=[r1(simp(q.coords,.7)) for q in parts]
    elif t.get('highway') in RW: roads+=[[RW[t['highway']],r1(simp(q.coords,.8))] for q in parts]
    elif t.get('railway')=='rail': roads+=[[3.5,r1(simp(q.coords,.8))] for q in parts]
    elif t.get('building') and closed(e) and clip.contains(Polygon(p).centroid): bld.append(r1(simp(p,.4))[:-1])
    elif t.get('amenity')=='parking' and closed(e): park.append(r1(simp(p,1)))
streams=[[[round(a,1),round(b,1)] for a,b in s] for s in S]
print('ndvi',end='');print('cart',len(cart),'roads',len(roads),'bld',len(bld),'park',len(park),'streams',len(streams))
# ---------------------------------------------------------------- trees: measured heights, one crown per peak
keep=np.zeros(nds.shape,np.uint8)
def cut(k,grow):
    for kk,rs in F:
        if kk==k:
            g=Polygon(rs[0]).buffer(0).buffer(grow)
            for q in getattr(g,'geoms',[g]):
                if not q.is_empty: cv2.fillPoly(keep,[px(q.exterior.coords,1).round().astype(np.int32)],1)
cut('g',3);cut('b',.5);cut('t',.5);cut('f',-2.5);cut('w',-1)
for b in bld: cv2.fillPoly(keep,[px(list(Polygon(b).buffer(1.5).exterior.coords),1).round().astype(np.int32)],1)
if 'low' in META:
    for q_ in park: cv2.fillPoly(keep,[px(q_,1).round().astype(np.int32)],1)
H=nds.astype(np.float32); lap=np.abs(cv2.Laplacian(H,cv2.CV_32F)); rough=cv2.blur((lap>.6).astype(np.float32),(7,7))
pb=ph.astype(np.float32); ph1=cv2.resize(pb,(Wd,Ht),interpolation=cv2.INTER_AREA)
if META['bands']=='rgbn': nir,red,grn,blu=ph1[...,3],ph1[...,0],ph1[...,1],ph1[...,2]
else: nir,red,grn=ph1[...,0],ph1[...,1],ph1[...,2]; blu=grn
ndv=(nir-red)/(nir+red+1)
live=cv2.GaussianBlur(ndv,(0,0),1.2)>META.get('live',-1)
mask=(H>META.get('low',2.2))&(keep==0)&(rough>.12)&live # smooth and flat on top = roof, solar panel, truck
mask=nd.binary_opening(mask,iterations=1)|((H>5)&(keep==0)&(rough>.2)&live); lab,n=nd.label(mask); ar=nd.sum(mask,lab,range(1,n+1)); mask&=~np.isin(lab,1+np.flatnonzero(ar<4))
if META.get('inside') is not None: # city course: past the fence, tall and leafy-looking usually means a tower in shade
    im_=np.zeros(mask.shape,np.uint8); cv2.fillPoly(im_,[px(prop.buffer(META['inside']).exterior.coords,1).round().astype(np.int32)],1); mask&=(im_>0)&(H<24)
for x,y,r in META.get('gone',[]): yy,xx=np.ogrid[:Ht,:Wd]; mask&=~((xx-(x-X0))**2+(yy-(Y1-y))**2<=r*r)
ln=np.zeros(mask.shape,np.uint8)
for h in holes.values(): cv2.polylines(ln,[px(h['line'],1).round().astype(np.int32)],False,1,1)
dn=nd.distance_transform_edt(ln==0)
Hs=cv2.GaussianBlur(np.where(mask,H,0).astype(np.float32),(0,0),1.0); pk=(Hs==nd.maximum_filter(Hs,5))&mask&(dn<META.get('far',300)); d=nd.distance_transform_edt(mask)
lf1=cv2.resize(lf.astype(np.float32),(Wd,Ht),interpolation=cv2.INTER_AREA)
ln_,lr_=(lf1[...,META.get('lnir',0)],lf1[...,META.get('lred',1)]); con=cv2.GaussianBlur((ln_-lr_)/(ln_+lr_+1),(0,0),1.5) # leaf-off colour infrared: evergreens stay bright
print('leaf-off index on trees',np.percentile(con[mask],[10,50,90]).round(2) if mask.any() else ''); CT=META['con']
if META.get('summer'): con=-cv2.GaussianBlur(ln_,(0,0),1.6); print('nir on trees',np.percentile(con[mask],[10,30,50,70,90]).round()) # summer photo: evergreens are darker in near infrared
if id=="spring": con=np.where(cv2.GaussianBlur(H,(0,0),3)>17,1.,-1.) # Georgia pines stand tall over the hardwoods
if SEA is not None: con=np.where(cv2.GaussianBlur(H,(0,0),3)>6.5,1.,-1.) # pines and cypress tall, live oaks low
if 'talls' in META: con=np.where(cv2.GaussianBlur(H,(0,0),3)>META['talls'],1.,-1.) # the South: pines stand over the oaks
if 'evergreen' in META and mask.any(): CT=np.percentile(con[mask],100*(1-META['evergreen'])) # share of the woods that is pine, hemlock, spruce or fir
left=mask.copy(); T=[]
def plant(y,x,sc,mincov=.42):
    h=max(float(H[max(0,y-1):y+2,max(0,x-1):x+2].max()),2.4)*1.0936; r=min(2.0+.2*h,6.4)*sc; r=min(r,max(1.7,d[y,x]+1.5)); R0=9
    y0,y1,x0,x1=y-R0,y+R0+1,x-R0,x+R0+1
    if y0<0 or x0<0 or y1>Ht or x1>Wd: return
    yy,xx=np.mgrid[-R0:R0+1,-R0:R0+1]; D=yy**2+xx**2<=r*r; s=left[y0:y1,x0:x1]
    if (s&D).sum()<mincov*D.sum(): return
    s&=~(yy**2+xx**2<=(r*.92)**2); T.append((X0+x+.5,Y1-y-.5,r,h,int(con[y,x]>CT)))
ys,xs=np.nonzero(pk)
for i in np.argsort(-Hs[ys,xs]): plant(ys[i],xs[i],1 if dn[ys[i],xs[i]]<180 else 1.5)
for _ in range(6):
    q=nd.distance_transform_edt(left); m=(q==nd.maximum_filter(q,5))&(q>1.6)&(dn<META.get('far',300)); y,x=np.nonzero(m); n0=len(T)
    for i in np.argsort(-q[y,x]): plant(y[i],x[i],.9 if dn[y[i],x[i]]<180 else 1.5)
    if len(T)==n0: break
if 'trees' in CF:
    T=[(x,y,r,h*1.0,int(p)) for x,y,r,h,p in json.load(open(CF['trees'])) if X0<x<X1 and Y0<y<Y1 and not keep[int(Y1-y),int(x-X0)]]; mask=np.zeros((Ht,Wd),np.uint8)
    for x,y,r,h,p in T: cv2.circle(mask,(int(x-X0),int(Y1-y)),int(round(r)),1,-1)
    mask=mask>0
print('trees',len(T),'conifer',round(np.mean([t[4] for t in T]),2),'height yd',np.percentile([t[3] for t in T],[5,50,95]).round(1))
def lane(h,n=0):
    L=LineString(h['line']); far,half=CF.get('lanes',{}).get(str(n),(60,5.5)); return LineString([L.interpolate(0),L.interpolate(min(far/2,L.length)),L.interpolate(min(far,L.length))]).buffer(half) # cf.lanes {"10":[yards out, yards each side]} opens a tee that trees close off more than in the photo
LANES=unary_union([lane(h,n) for n,h in holes.items()]); n0=len(T); T=[t for t in T if LANES.distance(Point(t[0],t[1]))>t[2]*.8]; print('cleared from tee lanes',n0-len(T))
B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
def enc(x,y,r,h):
    a=int(np.clip(round(x),0,1023));b=int(np.clip(round(y),0,2047));r=int(np.clip(round((r-1.5)/.6),0,15));h=int(np.clip(round(h-2),0,31)); v=((a<<11|b)<<4|r)<<5|h; return ''.join(B64[(v>>s)&63] for s in(24,18,12,6,0))
NK=-(-Wd//1024) if Wd>2048 else 2; NV=-(-Ht//2048); Q={c:[[] for _ in range(NK*NV)] for c in(0,1)}
for x,y,r,h,c in T: k=int(round(x-X0))//1024; j=min(NV-1,int(round(y-Y0))//2048); Q[c][j*NK+k].append(enc(x-X0-1024*k,y-Y0-2048*j,r,h))
trees=[''.join(sorted(Q[c][k])) for c in(1,0) for k in range(NK*NV)]
# ---------------------------------------------------------------- ground elevation, half feet on a 6-yd grid
c=6; nx=Wd//c+1; ny=Ht//c+1; Ds=cv2.GaussianBlur(dem.astype(np.float32),(0,0),1.6)
gx,gy=np.meshgrid(np.arange(nx)*c,Ht-np.arange(ny)*c); Z=cv2.remap(Ds,(gx-.5).astype(np.float32),(gy-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); V=np.round(Z*2).astype(int); base=int(V.min()); V-=base
B62='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'; m=[]
for row in V:
    pv=0
    for v in row:
        q=v-pv+31
        m.append(B62[q] if 0<=q<62 else '_'+B62[v//3844]+B62[v//62%62]+B62[v%62]); pv=v
Eo=dict(x0=X0,y0=Y0,c=c,nx=nx,ny=ny,base=base,m=''.join(m)); print('elev ft',base/2,(base+V.max())/2)
# ---------------------------------------------------------------- out of bounds
play=unary_union([Polygon(f[1][0]).buffer(0).buffer(4) for f in F if f[0] in'gtfb'and Polygon(f[1][0]).buffer(0).distance(near)<60]+[near.buffer(6)])
big=[Polygon(f[1][0]).buffer(0) for f in F if f[0]=='w']; big=[b.intersection(box(X0+5,Y0+5,X1-5,Y1-5)) for b in big if b.area>4000 and b.intersection(prop).area>.12*b.area]
ob=unary_union([prop,play]+big).buffer(3).buffer(-3)
if SEA is not None: ob=unary_union([ob,SEA.intersection(box(X0+5,Y0+5,X1-5,Y1-5)).intersection(near.buffer(330))]).buffer(24).buffer(-24)
ob=ob.buffer(0); ob=max(getattr(ob,'geoms',[ob]),key=lambda g:g.area); ob=Polygon(ob.exterior,[r for r in ob.interiors if Polygon(r).area>2*4840]).simplify(.6)
OB=r1(list(ob.exterior.coords)[:-1])
for r in ob.interiors: # homes inside the course: one ring, joined to the outside by a line with no width
    q=r1(list(r.coords)[:-1]); i,j=min(((i,j) for i in range(len(OB)) for j in range(len(q))),key=lambda k:math.hypot(OB[k[0]][0]-q[k[1]][0],OB[k[0]][1]-q[k[1]][1])); OB=OB[:i+1]+q[j:]+q[:j+1]+OB[i:]; print('inner property line',len(q),'pts')
st=[]
for L in [ob.exterior]+list(ob.interiors):
    n=int(L.length/22)
    for i in range(n):
        t=L.interpolate((i+.5)*L.length/n)
        if t.distance(near)<110 and (SEA is None or SEA.distance(t)>45): st.append([round(t.x*2)/2,round(t.y*2)/2])
print('property acres',round(ob.area/4840,1),'stakes',len(st))
# ---------------------------------------------------------------- holes
Dg=cv2.GaussianBlur(dem.astype(np.float32),(0,0),1.2); el=lambda x,y:float(cv2.remap(Dg,np.float32([[x-X0-.5]]),np.float32([[Y1-y-.5]]),cv2.INTER_LINEAR)[0,0])
Hs_=[]; tees=[Polygon(f[1][0]).buffer(0) for f in F if f[0]=='t']; greens=[(i,Polygon(f[1][0]).buffer(0)) for i,f in enumerate(F) if f[0]=='g']
for n in sorted(holes):
    h=holes[n]; mh=META['holes'][n-1]; line=[list(p) for p in h['line']]; gi,gp=min(greens,key=lambda g:g[1].distance(Point(line[-1]))); assert gp.distance(Point(line[-1]))<15,(n,)
    C=gp.centroid; line[-1]=[C.x,C.y]; a0=line[0]
    ang=math.atan2(C.x-a0[0],C.y-a0[1]); a=ang; ca,sa=math.cos(a),math.sin(a) # green straight up
    tr=lambda p:[(p[0]-a0[0])*ca-(p[1]-a0[1])*sa,(p[0]-a0[0])*sa+(p[1]-a0[1])*ca]; inv=lambda p:[a0[0]+p[0]*ca+p[1]*sa,a0[1]-p[0]*sa+p[1]*ca]
    c0=tr([C.x,C.y]); g=[tr(p) for p in gp.exterior.coords]; GP=Polygon(g); minx,miny,maxx,maxy=GP.bounds
    # green: cubic through the bare-earth survey, eased only where the survey is steeper than a real green can putt
    A=[];z=[]
    for x in np.arange(minx-1,maxx+2,1):
        for y in np.arange(miny-1,maxy+2,1):
            if GP.buffer(.8).contains(Point(x,y)): u,v=(x-c0[0])/15,(y-c0[1])/15; A.append([1,u,v,u*u,u*v,v*v,u**3,u*u*v,u*v*v,v**3]); z.append(el(*inv([x,y])))
    A=np.array(A);z=np.array(z); lam=np.diag([0,0,0]+[3]*3+[9]*4); k=np.linalg.solve(A.T@A+lam,A.T@(z-z.mean())); 
    def sl(k): u,v=A[:,1],A[:,2]; return np.hypot(k[1]+2*k[3]*u+k[4]*v+3*k[6]*u*u+2*k[7]*u*v+k[8]*v*v,k[2]+k[4]*u+2*k[5]*v+k[7]*u*u+2*k[8]*u*v+3*k[9]*v*v)/45
    raw=sl(k).mean(); f=min(1,.022/raw,.04/np.percentile(sl(k),95)); k=k*f
    # tees: mapped boxes at the start of the hole, played from the card yardage
    path=LineString([tr(p) for p in line]); L0=path.length; box_=[]
    for t in tees:
        q=tr([t.centroid.x,t.centroid.y]); s=path.project(Point(q))
        if path.distance(Point(q))<META.get('teew',16) and s<L0*.45 and t.area<1500 and min((LineString(o['line']).distance(t) for m,o in holes.items() if m!=n),default=1e9)>=(min(12,path.distance(Point(q))) if path.distance(Point(q))<16 else path.distance(Point(q))): box_.append((round(L0-s),q,Polygon([tr(p) for p in t.exterior.coords])))
    yd=[];tf=[]; d0=np.array(path.coords[1])-np.array(path.coords[0]); d0=d0/np.hypot(*d0)
    def along(left):
        if left<=L0: p=path.interpolate(L0-left); return [p.x,p.y]
        return list(np.array(path.coords[0])-d0*(left-L0))
    NO=[Polygon([tr(p) for p in f[1][0]]).buffer(3) for f in F if f[0] in 'gbw' and Polygon(f[1][0]).distance(LineString(line) if WT else Point(a0))<(40 if WT else 60)]
    TT=[(tr((t[0],t[1])),t[2]) for t in T if math.hypot(t[0]-a0[0],t[1]-a0[1])<90 or path.distance(Point(tr((t[0],t[1]))))<12]
    from shapely.affinity import affine_transform
    OBt=affine_transform(ob,[ca,-sa,sa,ca,-a0[0]*ca+a0[1]*sa,-a0[0]*sa-a0[1]*ca]).buffer(-3)
    clear=lambda q:not any(z.contains(Point(q)) for z in NO) and all(math.hypot(q[0]-c[0],q[1]-c[1])>r+2 for c,r in TT) and OBt.contains(Point(q))
    for i,y in enumerate(mh['yd']):
        # card yardage first; stand on a mapped tee box when one is within a few yards, otherwise on open turf at that yardage
        best=None
        for cand in range(0,60,2):
            for sgn in (1,-1):
                yy=min(y,L0+22)+sgn*cand; q=along(yy)
                if yy>L0+22 or yy<60: continue
                for s,cq,poly in box_:
                    pp=nearest_points(poly.buffer(-1.2) if not poly.buffer(-1.2).is_empty else poly,Point(q))[0]
                    if pp.distance(Point(q))<max(9,META.get('teew',16)-4) and abs(L0-path.project(pp)-min(yy,L0))<=6 and (best is None or cand+pp.distance(Point(q))*(1 if pp.distance(Point(q))<9 else .25)<best[0]): best=(cand+pp.distance(Point(q))*(1 if pp.distance(Point(q))<9 else .25),[pp.x,pp.y],yy)
                if clear(q) and (best is None or cand+7<best[0]): best=(cand+7,q,yy)
            if best and best[0]<=cand: break
        q,yy=best[1],best[2]; y=y if abs(yy-y)<=8 else round(yy)
        if yd and y>=yd[-1]: y,q=yd[-1],tf[-1]
        yd.append(int(round(y))); tf.append([round(q[0],1),round(q[1],1)])
    ed=GP.exterior; spots=[(x,y) for x in np.arange(math.ceil(minx),maxx) for y in np.arange(math.ceil(miny),maxy) if GP.contains(Point(x,y)) and ed.distance(Point(x,y))>=4.05]
    grad=lambda x,y:(lambda u,v:math.hypot(k[1]+2*k[3]*u+k[4]*v+3*k[6]*u*u+2*k[7]*u*v+k[8]*v*v,k[2]+k[4]*u+2*k[5]*v+k[7]*u*u+2*k[8]*u*v+3*k[9]*v*v)/45)((x-c0[0])/15,(y-c0[1])/15)
    worst=lambda x,y:max(grad(x,y),grad(x+1,y),grad(x-1,y),grad(x,y+1),grad(x,y-1))
    lim=.0295; ok=[s for s in spots if worst(*s)<=lim] or sorted(spots,key=lambda s:grad(*s))[:max(1,len(spots)//4)]
    # spread the holes out: middle first, then whichever legal spot sits farthest from the ones already cut
    pins=[]; gap=5 if len(ok)>70 else 4 if len(ok)>25 else 3; mid=min(ok,key=lambda s:math.hypot(s[0]-c0[0],s[1]-c0[1])); P_=[mid]
    while len(P_)<6:
        s=max(ok,key=lambda s:min(math.hypot(s[0]-p[0],s[1]-p[1]) for p in P_))
        if min(math.hypot(s[0]-p[0],s[1]-p[1]) for p in P_)<gap: break
        P_.append(s)
    W_=maxx-minx;D_=maxy-miny; names=dict(Front=(0,-1),Back=(0,1),Left=(-1,0),Right=(1,0),Sunday=(.7,.7)); rest=P_[1:]; pins=[['Middle',float(mid[0]),float(mid[1])]]
    pairs=sorted((-(((s[0]-c0[0])*w[0]+(s[1]-c0[1])*w[1])/math.hypot(*w)-.8*abs((s[0]-c0[0])*w[1]-(s[1]-c0[1])*w[0])/math.hypot(*w)),nm,s) for s in rest for nm,w in names.items()); un=set();us=set()
    for _,nm,s in pairs:
        if nm in un or s in us: continue
        un.add(nm);us.add(s);pins.append([nm,float(s[0]),float(s[1])])
    xsn=[tr(p)[0] for p in line]
    Hs_.append(dict(n=n,par=mh['par'],si=mh['si'],yd=yd,line=[[round(v,1) for v in p] for p in line],o=[round(v,1) for v in a0],a=round(a,5),g=gi,pin=[round(C.x,1),round(C.y,1)],f=[],len=round(L0),fr=[round(min(xsn)-160),round(c0[1]+90),round(max(xsn)-min(xsn)+320),round(c0[1]+180)],tm='',tw=0,th=0,gc=[round(v,2) for v in c0],gk=[round(float(v),3) for v in k],pins=pins,graw=round(raw*100,1),tf=tf))
    print(n,'par',mh['par'],'yd',yd,'path',round(L0),'boxes',[b[0] for b in box_],'green',round(W_),'x',round(D_),'slope% raw',round(raw*100,1),'x',round(f,2),'pins',len(pins),'rise ft',round(el(C.x,C.y)-el(*a0)))
# ---------------------------------------------------------------- ground colour
for k_ in ('pb','ph1','nir','red','grn','blu','ndv','H','lap','rough','A'): globals().pop(k_,None) # a big course runs out of memory otherwise
f4=lambda *q:np.array(q,np.float32)
gm=cv2.resize(mask.astype(np.uint8),(ph.shape[1],ph.shape[0]),interpolation=cv2.INTER_NEAREST)>0
a=ph[...,:3].astype(np.float32); 
if META['bands']!='rgbn': a=np.stack([a[...,1],a[...,2],a[...,2]],-1)
v=a.mean(-1); hard=np.zeros(v.shape,np.uint8)
for p in cart: cv2.polylines(hard,[px(p).round().astype(np.int32)],False,1,10)
for w,p in roads: cv2.polylines(hard,[px(p).round().astype(np.int32)],False,1,int(w*2+8))
for p in bld+park: cv2.fillPoly(hard,[px(p).round().astype(np.int32)],1)
for k,rs in F:
    if k in 'bwg': cv2.fillPoly(hard,[px(rs[0]).round().astype(np.int32)],1)
hard=cv2.dilate(hard,np.ones((7,7),np.uint8)); dk=np.percentile(v,18); ok=(~(cv2.dilate(gm.astype(np.uint8),np.ones((11,11)))>0)&(cv2.GaussianBlur(v,(0,0),1.5)>dk)&(hard==0)).astype(np.float32)
out=np.zeros_like(a); ws=np.zeros(v.shape,np.float32)
for s in(3,8,20,60,160):
    f=max(1,int(s/3)); sm=lambda im:cv2.resize(cv2.GaussianBlur(cv2.resize(im,None,fx=1/f,fy=1/f,interpolation=cv2.INTER_AREA),(0,0),s/f),(v.shape[1],v.shape[0]))
    kk=sm(ok); mm=np.stack([sm(a[...,i]*ok) for i in range(3)],-1)/(kk[...,None]+1e-4); u=(1-ws)*np.clip(kk*2.2,0,1); out+=mm*u[...,None]; ws+=u
out/=ws[...,None]+1e-4; del a,mm,kk,u,hard,ok; nearm=cv2.resize((dn<100).astype(np.uint8),(v.shape[1],v.shape[0]))>0; mean=out[nearm].mean(0)
dd=out[...,0]-out[...,1]; dry=np.clip((dd-np.median(dd[nearm]))/14,-1,1); lum=np.clip((out.mean(-1)-mean.mean())/45,-1,1)
g=np.array(META.get('turf',[80,124,58]),np.float32)+lum[...,None]*f4(20,17,14)+np.clip(dry,0,1)[...,None]*f4(46,14,18)
if SEA is not None and not META.get('norock'): # cliffs and rock between the turf and the water
    sm=np.zeros(v.shape,np.uint8)
    for p in getattr(SEA,'geoms',[SEA]): cv2.fillPoly(sm,[px(p.exterior.coords).round().astype(np.int32)],1)
    dsea=nd.distance_transform_edt(sm==0)/2; rk=((cv2.GaussianBlur(v,(0,0),2)<150)&(dsea<45)&(cv2.resize(dem.astype(np.float32),(v.shape[1],v.shape[0]))<62)).astype(np.float32); rk=cv2.GaussianBlur(rk,(0,0),2.5)[...,None]; g=g*(1-rk)+f4(136,122,98)*rk
out=dd=dry=lum=None
wood=cv2.GaussianBlur(gm.astype(np.float32),(0,0),5)[...,None]; g*=1-wood; g+=f4(44,70,36)*wood
rng=np.random.default_rng(4); g+=(cv2.GaussianBlur(rng.standard_normal(v.shape,np.float32),(0,0),3)*18)[...,None]*f4(1,1,.8)
G_=cv2.resize(np.clip(g,0,255).astype(np.float32),None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA).astype(np.uint8); OUT=META.get('out',id); O=GAME+'/public/away/'; os.makedirs(O,exist_ok=True); cv2.imwrite(O+OUT+'.webp',G_[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,68])
J=dict(id=OUT,F=F,R=R,H=Hs_,B=OB,E=Eo,land=dict(x0=X0,y0=Y0,w=Wd,h=Ht,img='away/'+OUT+'.webp',trees=trees,cart=cart,roads=roads,bld=bld,park=park,streams=streams,ob=OB,stakes=st,**(dict(tv=NV) if NV>1 else {}),**(dict(bog=1) if CF.get('wet') else {})))
s=json.dumps(J,separators=(',',':')); open(O+OUT+'.json','w').write(s); import gzip; print('json',len(s),'gz',len(gzip.compress(s.encode())),'webp',os.path.getsize(O+OUT+'.webp'),G_.shape)
