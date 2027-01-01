# python3 ground.py id : the photo under the map, trees painted out, graded to the game's daylight -> public/away/<id>.webp
import numpy as np,cv2,sys,json,os
import scipy.ndimage as nd
id=sys.argv[1]; shade=float(sys.argv[2]) if len(sys.argv)>2 else 1.1
out=os.path.join(os.environ.get('NC_GAME') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')),'public/away',id+'.webp')
z=np.load(f'/tmp/{id}.npz',allow_pickle=True)
ph=z['ph'] if 'ph' in z else None
a=ph[...,:3].astype(np.float32); H,W=a.shape[:2]
if id in('windsor','springfield'): # near-infrared, red, green: build a natural-looking colour
    n,r_,g_=a[...,0],a[...,1],a[...,2]; a=np.stack([r_*.92+n*.06,g_*.72+n*.24,g_*.74+r_*.08],-1)
mk=z['mask'] if 'mask' in z.files else z['nds']>2
gm=cv2.resize(mk.astype(np.uint8),(W,H),interpolation=cv2.INTER_NEAREST)
v=a.mean(-1); dk=np.percentile(v,12)
bad=(cv2.dilate(gm,np.ones((7,7),np.uint8))>0)|(cv2.GaussianBlur(v,(0,0),1.5)<dk)
ok=(~bad).astype(np.float32); fill=np.zeros_like(a); ws=np.zeros((H,W),np.float32)
for s in(3,8,20,60,160):
    f=max(1,int(s/3)); sm=lambda im:cv2.resize(cv2.GaussianBlur(cv2.resize(im,None,fx=1/f,fy=1/f,interpolation=cv2.INTER_AREA),(0,0),s/f),(W,H))
    kk=sm(ok); mm=np.stack([sm(a[...,i]*ok) for i in range(3)],-1)/(kk[...,None]+1e-4); u=(1-ws)*np.clip(kk*2.2,0,1); fill+=mm*u[...,None]; ws+=u
fill/=ws[...,None]+1e-4
soft=cv2.GaussianBlur(bad.astype(np.float32),(0,0),1.6)[...,None]
wood=cv2.GaussianBlur(gm.astype(np.float32),(0,0),4)[...,None]
g=a*(1-soft)+fill*soft
# grade: lift to the game's daylight, keep the photo's own colour
p5,p95=np.percentile(g[ok>0],[4,96]); g=(g-p5)/(p95-p5)*150+62; m=g.mean(-1,keepdims=True); g=m+(g-m)*1.18
warm=dict(papago=[1.05,.99,.86],pacific=[1.03,1.0,.86],mountain=[.93,1.04,.8]).get(id,[1,1,.9]); g=g*np.array(warm,np.float32)
if id not in('papago','springfield','windsor'): # take the colour cast out: open ground should be a warm green, not blue or grey
    r_,g_,b_=[float(np.median(g[...,i][ok>0])) for i in range(3)]; fr=np.clip(.9*g_/r_,.9,1.12) if r_<.9*g_ else 1; fb=np.clip(.68*g_/b_,.7 if id=='wynn' else .64,1) if b_>.66*g_ else 1; g=g*np.array([fr,1,fb],np.float32); print('cast',round(float(fr),2),round(float(fb),2))
g=g*(1-wood*.55)+np.array([52,66,38],np.float32)*wood*.55
if shade:
    d=z['dem'].astype(np.float32); d=cv2.GaussianBlur(d,(0,0),1.6); gy,gx=np.gradient(d); k=(.62*gx+.62*gy); k=cv2.resize(k,(W,H)); s=np.clip(k*shade,-1,1)[...,None]; g=np.where(s>0,g+(255-g)*s*.22,g*(1+s*.42))
G=cv2.resize(np.clip(g,0,255).astype(np.float32),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
b=cv2.GaussianBlur(G,(0,0),1.1); G=np.clip(G+(G-b)*.55,0,255).astype(np.uint8)
q=64
while True:
    cv2.imwrite(out,G[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,q]); k=os.path.getsize(out)//1024
    if k<=380 or q<=34: break
    q-=6
print(id,G.shape,k,'KB q',q)
