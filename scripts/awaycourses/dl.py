# raw public data for one course: OSM box, lidar (EPT), NAIP photo -> the files build.py expects
import json,sys,os,math,time,io,urllib.request,urllib.parse,numpy as np,cv2,tifffile,laspy
from concurrent.futures import ThreadPoolExecutor
from scipy import ndimage as ndi
from ids import ids,LID,BOX
from cand import op
O='/home/claude/gis/away/dl/'; S3='https://s3-us-west-2.amazonaws.com/usgs-lidar-public/'
def get(u,n=6):
    for i in range(n):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'newport-golf-course-build'}),timeout=90).read()
        except Exception as e: er=e; time.sleep(2+2*i)
    raise er
def merc(lo,la): return lo*20037508.342789244/180, math.log(math.tan((90+la)*math.pi/360))/math.pi*20037508.342789244
def run(id):
    lon0,lat0,lon1,lat1=b=BOX[id]; w=round((lon1-lon0)*math.cos(math.radians(lat0))*121739.9*1.1); h=round((lat1-lat0)*121510.9*1.1); t0=time.time()
    f=O+id+'.osm.json'
    if not os.path.exists(f):
        r=op(f'[out:json][timeout:85];(nwr({lat0},{lon0},{lat1},{lon1});>;);out body qt;'); D={}
        for e in r['elements']:
            k=(e['type'],e['id'])
            if k not in D or 'tags' in e: D[k]=e
        json.dump(dict(elements=list(D.values())),open(f,'w')); print(id,'osm',len(D),flush=True)
    f=O+id+'_photo.tif'
    if not os.path.exists(f):
        # photo: Web Mercator bbox-free, plain lon/lat grid, 4 bands
        PW,PH=w*2,h*2; nx=-(-PW//2000); ny=-(-PH//2000); out=np.zeros((PH,PW,4),np.uint8)
        def tile(ij):
            i,j=ij; x0=PW*i//nx;x1=PW*(i+1)//nx;y0=PH*j//ny;y1=PH*(j+1)//ny
            bb=(lon0+(lon1-lon0)*x0/PW,lat1-(lat1-lat0)*y1/PH,lon0+(lon1-lon0)*x1/PW,lat1-(lat1-lat0)*y0/PH)
            (mx0,my0),(mx1,my1)=merc(bb[0],bb[1]),merc(bb[2],bb[3]); sx=x1-x0; sy=round(sx*(my1-my0)/(mx1-mx0)) # square pixels, or the server widens the box
            u='https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer/exportImage?'+urllib.parse.urlencode(dict(bbox=f'{mx0},{my0},{mx1},{my1}',bboxSR=3857,imageSR=3857,size=f'{sx},{sy}',format='tiff',pixelType='U8',bandIds='0,1,2,3',interpolation='RSP_BilinearInterpolation',f='image'))
            a=tifffile.imread(io.BytesIO(get(u))); a=np.moveaxis(a,0,-1) if a.shape[0]<=4 else a; a=cv2.resize(a,(x1-x0,y1-y0),interpolation=cv2.INTER_LINEAR) if a.shape[0]!=y1-y0 else a; out[y0:y1,x0:x1,:a.shape[2]]=a
        with ThreadPoolExecutor(4) as ex: list(ex.map(tile,[(i,j) for i in range(nx) for j in range(ny)]))
        tifffile.imwrite(f,out); print(id,'photo',out.shape,out.reshape(-1,4).mean(0).round(),round(time.time()-t0),flush=True)
    f=O+id+'_ndsm.tif'
    if not os.path.exists(f):
        R=S3+LID[id]+'/'; E=json.loads(get(R+'ept.json')); B=E['bounds']; span=E['span']; sz=B[3]-B[0]
        x0,y0=merc(lon0,lat0);x1,y1=merc(lon1,lat1); sc=1/math.cos(math.radians(lat0)); hit=[]
        def cell(k): d,x,y,z=map(int,k.split('-')); s=sz/2**d; return B[0]+x*s,B[1]+y*s,s,d
        def walk(k):
            H=json.loads(get(R+f'ept-hierarchy/{k}.json')); nxt=[]
            for q,n in H.items():
                a,b_,s,d=cell(q)
                if a>x1 or a+s<x0 or b_>y1 or b_+s<y0: continue
                if n==-1: nxt.append(q)
                elif n>0 and s/span/sc>.16: hit.append(q)
            for q in nxt: walk(q)
        walk('0-0-0-0'); print(id,'nodes',len(hit),flush=True)
        def rd(q):
            L=laspy.read(io.BytesIO(get(R+f'ept-data/{q}.laz'))); x=np.asarray(L.x);y=np.asarray(L.y); c=np.asarray(L.classification); lon=x*180/20037508.342789244; lat=np.degrees(2*np.arctan(np.exp(y/6378137))-np.pi/2)
            m=(lon>lon0)&(lon<lon1)&(lat>lat0)&(lat<lat1)&(c!=7)&(c!=18); k=((lat1-lat[m])/(lat1-lat0)*h).astype(np.int64).clip(0,h-1)*w+((lon[m]-lon0)/(lon1-lon0)*w).astype(np.int64).clip(0,w-1)
            return k,np.asarray(L.z)[m].astype(np.float32),c[m]
        with ThreadPoolExecutor(10) as ex: P=list(ex.map(rd,hit))
        k,z,c=[np.concatenate(a) for a in zip(*P)]; print(id,'points',len(z),dict(zip(*[x.tolist() for x in np.unique(c,return_counts=True)])),'per yd2',round(len(z)/w/h,1),round(time.time()-t0),flush=True)
        g=(c==2)|(c==9); n=np.bincount(k[g],minlength=h*w).reshape(h,w).astype(np.float32); s=np.bincount(k[g],z[g],minlength=h*w).reshape(h,w).astype(np.float32); out=np.zeros((h,w),np.float32); done=np.zeros((h,w),bool)
        for sg in (0,1.2,3,8,20,60):
            a,b_=(s,n) if sg==0 else (cv2.GaussianBlur(s,(0,0),sg),cv2.GaussianBlur(n,(0,0),sg)); m=(b_>(0 if sg==0 else .02))&~done; out[m]=a[m]/b_[m]; done|=m
        if (~done).any(): ij=ndi.distance_transform_edt(~done,return_distances=False,return_indices=True); out=out[ij[0],ij[1]]
        dem=cv2.GaussianBlur(out,(0,0),1.2); hh=z-dem.reshape(-1)[k]; o=(hh<55)&(hh>0); nd=np.zeros(h*w,np.float32); np.maximum.at(nd,k[o],hh[o]); nd=nd.reshape(h,w); cnt=np.bincount(k,minlength=h*w).reshape(h,w); fm=cv2.medianBlur(nd,3); nd=np.where((cnt==0)&(fm>2),fm,nd)
        tifffile.imwrite(O+id+'_dem.tif',dem); tifffile.imwrite(f,nd); print(id,'ground cover',round((n>0).mean(),2),'m',dem.min(),dem.max(),'tall',np.percentile(nd[nd>3],[10,50,90]) if (nd>3).any() else None,round(time.time()-t0),flush=True)
for id in sys.argv[1:] or ids:
    try: run(id)
    except Exception as e: import traceback; print(id,'FAILED',repr(e)[:300],flush=True)
print('all done')
