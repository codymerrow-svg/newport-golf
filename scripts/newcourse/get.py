# python3 get.py id : downloads everything for specs/<id>.json (OpenStreetMap, USGS lidar, USDA NAIP photo) and writes the build's card.
import json,sys,os,math,time,io,urllib.request,urllib.parse,numpy as np,cv2,tifffile,laspy
from concurrent.futures import ThreadPoolExecutor
from scipy import ndimage as ndi
from shapely.geometry import shape,box
from find import op
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.environ.get('NC_ROOT') or os.path.expanduser('~/newcourse'); O=ROOT+'/dl/'; os.makedirs(O,exist_ok=True); S3='https://s3-us-west-2.amazonaws.com/usgs-lidar-public/'
def get(u,n=8):
    for i in range(n):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'newport-golf-course-build'}),timeout=90).read()
        except Exception as e: er=e; time.sleep(2+3*i)
    raise er
def merc(lo,la): return lo*20037508.342789244/180, math.log(math.tan((90+la)*math.pi/360))/math.pi*20037508.342789244
id=sys.argv[1]; s=json.load(open(f'{HERE}/specs/{id}.json')); L=lambda k:[int(x) for x in s[k]]
par,si,b_,w_,g_=[L(k) for k in('par','si','blue','white','gold')]; LN=s.get('lines',{}); H=[9000000000000+i+1 if str(i+1) in LN else x for i,x in enumerate(s.get('holes') or [0]*18)]; assert all(len(q)==18 for q in(par,si,b_,w_,g_,H)),'18 of everything'; assert sorted(si)==list(range(1,19)),'handicaps are 1 to 18 once each'; assert len(set(H))==18,'18 different hole lines'
bad=[i+1 for i in range(18) if not b_[i]>=w_[i]>=g_[i]]; assert not bad,('a forward tee is longer than the one behind on',bad); print('par',sum(par),'yards',sum(b_),sum(w_),sum(g_),flush=True); t0=time.time()
q=[h for h in H if h<9e12]; R=op('[out:json][timeout:80];way(id:'+','.join(map(str,q))+');out geom;')['elements'] if q else []; W={e['id']:e['geometry'] for e in R}; W.update({9000000000000+int(k):[dict(lat=a,lon=b) for a,b in v] for k,v in LN.items()}); assert all(h in W for h in H),[h for h in H if h not in W]
p=[(q['lon'],q['lat']) for h in H for q in W[h]]; la=p[0][1]; dx=250/(math.cos(math.radians(la))*121739.9); dy=250/121510.9; lon0,lat0,lon1,lat1=B=[round(v,5) for v in (min(x for x,_ in p)-dx,min(y for _,y in p)-dy,max(x for x,_ in p)+dx,max(y for _,y in p)+dy)]
lon0,lat0,lon1,lat1=B=s.get('box',B) # keep the first box when hole lines are redrawn, the photo and lidar are cut to it
w=round((lon1-lon0)*math.cos(math.radians(lat0))*121739.9*1.1); h=round((lat1-lat0)*121510.9*1.1); print('box',B,'yards',round(w/1.1),round(h/1.1),flush=True)
for i in range(18):
    d=sum(math.hypot((b['lon']-a['lon'])*math.cos(math.radians(la))*121739.9,(b['lat']-a['lat'])*121510.9) for a,b in zip(W[H[i]],W[H[i]][1:]))
    if not .72*b_[i]<=d<=1.16*b_[i]: print('  CHECK hole',i+1,'the map says',round(d),'and the card says',b_[i])
f=O+id+'.osm.json'
if not os.path.exists(f):
    r=op(f'[out:json][timeout:85];(nwr({lat0},{lon0},{lat1},{lon1});>;);out body qt;'); D={}
    for e in r['elements']:
        k=(e['type'],e['id'])
        if k not in D or 'tags' in e: D[k]=e
    json.dump(dict(elements=list(D.values())),open(f,'w')); print('osm',len(D),flush=True)
# hole lines and fairways the map is missing, drawn in the spec as [lat, lon] lists
D=[e for e in json.load(open(f))['elements'] if e['id']<9e12]; nn=9100000000000
for tg,wid,P in [(dict(golf='hole',ref=k,par=str(par[int(k)-1]),handicap=str(si[int(k)-1])),9000000000000+int(k),v) for k,v in LN.items()]+[(dict(golf='fairway'),9050000000000+i,v+[v[0]]) for i,v in enumerate(s.get('fairways',[]))]:
    ns=[]
    for a,b in P: nn+=1; ns.append(nn); D.append(dict(type='node',id=nn,lat=a,lon=b))
    if tg['golf']=='fairway': ns[-1]=ns[0]
    D.append(dict(type='way',id=wid,nodes=ns,tags=tg))
for e in D: e.get('tags',{}).update(s.get('retag',{}).get(str(e['id']),{}) if e['type']=='way' else {}) # a tee the map calls a bunker, and so on
json.dump(dict(elements=D),open(f,'w'))
m=dict(bands='rgbn',lnir=3,lred=0,live=.06,summer=1,out=id,teew=30,con=-150,holes=[dict(par=par[i],si=si[i],yd=[b_[i],w_[i],g_[i]]) for i in range(18)]); m.update(s.get('meta',{})); cf=dict(extend=1,maxw=3072,maxh=4096,margin=220); cf.update(s.get('cf',{}))
json.dump(dict(id=id,box=B,holes=[dict(n=i+1,way=x) for i,x in enumerate(H)],tees=dict(blue=dict(yards=b_)),map=dict(outline=dict(type=s['outline'][0],id=int(s['outline'][1]))),meta=m,cf=cf),open(f'{ROOT}/card_{id}.json','w'))
f=O+id+'_photo.tif'
if not os.path.exists(f):
    PW,PH=w*2,h*2; nx=-(-PW//2000); ny=-(-PH//2000); out=np.zeros((PH,PW,4),np.uint8)
    def tile(ij):
        i,j=ij; x0=PW*i//nx;x1=PW*(i+1)//nx;y0=PH*j//ny;y1=PH*(j+1)//ny; bb=(lon0+(lon1-lon0)*x0/PW,lat1-(lat1-lat0)*y1/PH,lon0+(lon1-lon0)*x1/PW,lat1-(lat1-lat0)*y0/PH); (mx0,my0),(mx1,my1)=merc(bb[0],bb[1]),merc(bb[2],bb[3]); sx=x1-x0; sy=round(sx*(my1-my0)/(mx1-mx0))
        u='https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer/exportImage?'+urllib.parse.urlencode(dict(bbox=f'{mx0},{my0},{mx1},{my1}',bboxSR=3857,imageSR=3857,size=f'{sx},{sy}',format='tiff',pixelType='U8',bandIds='0,1,2,3',interpolation='RSP_BilinearInterpolation',f='image'))
        for k in range(6):
            try: a=tifffile.imread(io.BytesIO(get(u))); break
            except Exception as e: er=e; time.sleep(5+5*k)
        else: raise er
        a=np.moveaxis(a,0,-1) if a.shape[0]<=4 else a; a=cv2.resize(a,(x1-x0,y1-y0),interpolation=cv2.INTER_LINEAR) if a.shape[0]!=y1-y0 else a; out[y0:y1,x0:x1,:a.shape[2]]=a
    with ThreadPoolExecutor(3) as ex: list(ex.map(tile,[(i,j) for i in range(nx) for j in range(ny)]))
    assert (out.max(-1)==0).mean()<.02,'the photo has holes in it'; tifffile.imwrite(f,out); print('photo',out.shape,out.reshape(-1,4).mean(0).round(),round(time.time()-t0),flush=True)
f=O+id+'_ndsm.tif'
if not os.path.exists(f):
    G=json.loads(get('https://raw.githubusercontent.com/hobuinc/usgs-lidar/master/boundaries/resources.geojson'))['features']; bx=box(*B); C=[]
    for q in G:
        try: g=shape(q['geometry']).buffer(0); c=g.intersection(bx).area/bx.area
        except Exception: continue
        if c>.97: n=q['properties']['name']; import re; y=[int(v) for v in re.findall(r'(?<!\d)(20[012]\d)(?!\d)',n)]; C.append((max(y) if y else 2019 if re.search(r'_[BD]\d\d$',n) else 2010,q['properties'].get('count',0),n))
    C.sort(reverse=True); print('lidar surveys here',C[:6],flush=True); names=[s['lidar']] if s.get('lidar') else [c[2] for c in C]; assert names,'no public lidar covers this course'
    x0,y0=merc(lon0,lat0);x1,y1=merc(lon1,lat1); sc=1/math.cos(math.radians(lat0))
    for name in names[:4]:
        R=S3+name+'/'
        try: E=json.loads(get(R+'ept.json',2))
        except Exception as e: print(name,'not readable',e); continue
        B3=E['bounds']; span=E['span']; sz=B3[3]-B3[0]; hit=[]
        def cell(k): d,x,y,z=map(int,k.split('-')); q=sz/2**d; return B3[0]+x*q,B3[1]+y*q,q,d
        def walk(k):
            T=json.loads(get(R+f'ept-hierarchy/{k}.json')); nxt=[]
            for q,n in T.items():
                a,bb,z,d=cell(q)
                if a>x1 or a+z<x0 or bb>y1 or bb+z<y0: continue
                if n==-1: nxt.append(q)
                elif n>0 and z/span/sc>.16: hit.append(q)
            for q in nxt: walk(q)
        walk('0-0-0-0'); print(name,'pieces',len(hit),flush=True)
        def rd(q):
            Z=laspy.read(io.BytesIO(get(R+f'ept-data/{q}.laz'))); x=np.asarray(Z.x);y=np.asarray(Z.y);c=np.asarray(Z.classification); lon=x*180/20037508.342789244; lat=np.degrees(2*np.arctan(np.exp(y/6378137))-np.pi/2)
            k_=(lon>lon0)&(lon<lon1)&(lat>lat0)&(lat<lat1)&(c!=7)&(c!=18); k=((lat1-lat[k_])/(lat1-lat0)*h).astype(np.int64).clip(0,h-1)*w+((lon[k_]-lon0)/(lon1-lon0)*w).astype(np.int64).clip(0,w-1); return k,np.asarray(Z.z)[k_].astype(np.float32),c[k_]
        with ThreadPoolExecutor(8) as ex: P=list(ex.map(rd,hit))
        if not P: continue
        k,z,c=[np.concatenate(a) for a in zip(*P)]; dens=len(z)/w/h; print('points',len(z),'per square',round(dens,1),dict(zip(*[x.tolist() for x in np.unique(c,return_counts=True)])),round(time.time()-t0),flush=True)
        if dens>.8 and ((c==2)|(c==9)).mean()>.05: break
        print('  too thin or not sorted into ground, trying the next survey')
    else: raise SystemExit('no usable lidar')
    q=(c==2)|(c==9); n=np.bincount(k[q],minlength=h*w).reshape(h,w).astype(np.float32); u=np.bincount(k[q],z[q],minlength=h*w).reshape(h,w).astype(np.float32); out=np.zeros((h,w),np.float32); done=np.zeros((h,w),bool)
    for sg in (0,1.2,3,8,20,60):
        a,bb=(u,n) if sg==0 else (cv2.GaussianBlur(u,(0,0),sg),cv2.GaussianBlur(n,(0,0),sg)); mm=(bb>(0 if sg==0 else .02))&~done; out[mm]=a[mm]/bb[mm]; done|=mm
    if (~done).any(): ij=ndi.distance_transform_edt(~done,return_distances=False,return_indices=True); out=out[ij[0],ij[1]]
    dem=cv2.GaussianBlur(out,(0,0),1.2); hh=z-dem.reshape(-1)[k]; o=(hh<55)&(hh>0); nd=np.zeros(h*w,np.float32); np.maximum.at(nd,k[o],hh[o]); nd=nd.reshape(h,w); cnt=np.bincount(k,minlength=h*w).reshape(h,w); fm=cv2.medianBlur(nd,3); nd=np.where((cnt==0)&(fm>2),fm,nd)
    tifffile.imwrite(O+id+'_dem.tif',dem); tifffile.imwrite(f,nd); print('metres',dem.min(),dem.max(),round(time.time()-t0),flush=True)
print('downloaded. Next: python3 pack.py',id)
