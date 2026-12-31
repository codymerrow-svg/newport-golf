import json,sys,numpy as np,cv2
id=sys.argv[1]; J=json.load(open(f'/home/claude/work/public/away/{dict(eastman="grantham",ocean="granitewake",spring="rosinwood",lake="heronbell",wynn="neonorbit",erin="kettlecrown",pacific="gullbreak",tobacco="emberhollow",harbour="lanternsound",caledonia="mossveil",mountain="sprucenotch",conway="cathedral",pembroke="suncook",papago="sundial",pit="blastrock",bethpage="blackthorn",old="greyfriar",sawgrass="gatorbasin",torrey="glidercliffs",oakmont="steelfurrow",kapalua="tradewindridge",scottsdale="coliseumsands",mtwash="cogvalley",shinnecock="longfescue",chambers="gravelworks",valhalla="bluegrassfalls",wolfcreek="slotcanyon").get(id,id)}.json')); d=np.load(f'/tmp/{id}.npz'); L=J['land']; X0,Y1=L['x0'],L['y0']+L['h']
im=d['ph'][...,:3][...,::-1].copy(); at={c:i for i,c in enumerate('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_')}
for q,s in enumerate(L['trees']):
    for i in range(0,len(s),5):
        v=0
        for c in s[i:i+5]: v=v*64+at[c]
        nv=L.get('tv',1);nk=len(L['trees'])//2//nv;x=(q%(nk*nv)%nk)*1024+(v>>20);y=(q%(nk*nv)//nk)*2048+((v>>9)&2047);r=1.5+((v>>5)&15)*.6; cv2.circle(im,(int(x*2),int((L['h']-y)*2)),int(r*2),(0,255,255) if q<len(L['trees'])//2 else (255,255,255),1,cv2.LINE_AA)
px=lambda p:(int((p[0]-X0)*2),int((Y1-p[1])*2))
for i,p in enumerate(L['ob']): cv2.line(im,px(p),px(L['ob'][i-1]),(0,0,255),2)
for c in L['cart']:
    for a,b in zip(c,c[1:]): cv2.line(im,px(a),px(b),(255,0,255),1)
x0,y0,x1,y1=[int(v)*2 for v in sys.argv[2:6]] if len(sys.argv)>=6 else (0,0,im.shape[1],im.shape[0]); print(im.shape,x0,y0,x1,y1); im=im[y0:y1,x0:x1]; s=1500/max(im.shape[:2]); cv2.imwrite('/tmp/v.jpg',cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA))
