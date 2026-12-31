import numpy as np,pickle,subprocess
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100;BK=pickle.load(open('bank.pkl','rb'));rng=np.random.default_rng(7)
for k in('horn','cello','violin'):BK[k]={g+12:v for g,v in BK[k].items()}
BK['nylon'][75]=BK['nylon'].pop(74);[BK['piano8'].pop(g,0) or BK['piano5'].pop(g,0) for g in(105,108)]
f=lambda m:440*2**((m-69)/12)
def flt(x,kind,fc,o=2):return sosfilt(butter(o,np.clip(np.array(fc)/(SR/2),1e-4,.99),kind,output='sos'),x,axis=-1)
class Trk:
    def __init__(s,sec):s.L=np.zeros((2,int(sec*SR)));s.S=np.zeros_like(s.L)
    def add(s,t,x,g=1,pan=0,send=0):
        i=int(t*SR);n=min(len(x),s.L.shape[1]-i)
        if n<=0 or i<0:return
        a=(pan+1)*np.pi/4;v=np.stack([x[:n]*np.cos(a),x[:n]*np.sin(a)])*g*1.2;s.L[:,i:i+n]+=v;s.S[:,i:i+n]+=v*send
    def mix(s,rv,wet=1,lp=5500):
        n=int(rv*SR);t=np.arange(n)/SR;ir=np.random.default_rng(3).normal(size=(2,n))*np.exp(-6.9*t/rv)*np.minimum(1,t/.012);ir=flt(flt(ir,'low',lp),'high',180);ir/=np.sqrt((ir**2).sum(1,keepdims=True))
        w=np.stack([fftconvolve(s.S[c],ir[c])[:s.L.shape[1]] for c in(0,1)]);return s.L+w*wet
def env(n,a,r):
    e=np.ones(n);A=min(n,int(a*SR));R=min(n,int(r*SR))
    if A:e[:A]=np.linspace(0,1,A)
    if R:e[-R:]*=np.cos(np.linspace(0,np.pi/2,R))**2
    return e
def smp(k,m,dur,a=.002,r=.25,lay=0):
    b=BK[k];g=min(b,key=lambda q:abs(q-m));x=b[g][min(lay,len(b[g])-1)];ra=2**((m-g)/12);n=int((dur+r)*SR);idx=np.arange(n)*ra;y=np.interp(idx,np.arange(len(x)),x,right=0);pk=np.abs(x[:SR*2]).max();avail=int(len(x)/ra)
    if avail<n:n=avail;y=y[:n]
    return y/pk*env(n,a,r)
def osc(m,dur,kind='saw',det=0,pw=.5,a=.004,r=.05,vib=0):
    n=int((dur+r)*SR);t=np.arange(n)/SR;o=np.zeros(n)
    for d in((-det,det) if det else (0,)):
        fr=f(m+d/100);p=fr*t+rng.random()
        if vib:p=p+vib*np.maximum(0,np.minimum(1,(t-.18)/.2))*np.sin(2*np.pi*5.6*t)
        K=int(min(40,15000/fr))
        for h in range(1,K+1):
            if kind=='saw':c=1/h
            elif kind=='sq':c=np.sin(np.pi*h*pw)/h
            elif kind=='tri':c=(1/h**2 if h%2 else 0)
            if c:o+=c*np.sin(2*np.pi*h*p)
    return o*.5*env(n,a,r)
def fm(m,dur,ratio=2,ix=3,dec=.4,a=.002,r=.1):
    n=int((dur+r)*SR);t=np.arange(n)/SR;w=2*np.pi*f(m)*t;return np.sin(w+ix*np.exp(-t/dec*2)*np.sin(ratio*w))*env(n,a,r)
def kick(p=48,l=.28,cl=.4):t=np.arange(int(l*SR))/SR;return np.sin(2*np.pi*(p*t+(130/28)*(1-np.exp(-28*t))))*np.exp(-t*9)*env(len(t),.001,.03)+cl*rng.normal(size=len(t))*np.exp(-t*300)
def noise(l,d,lo,hi):t=np.arange(int(l*SR))/SR;return flt(rng.normal(size=len(t))*np.exp(-t*d),'band',[lo,hi])*env(len(t),.0005,.01)
def snare(tone=190,l=.22,d=16):t=np.arange(int(l*SR))/SR;return .6*np.sin(2*np.pi*tone*t+2*np.exp(-t*50))*np.exp(-t*24)+1.1*noise(l,d,900,9500)
def gated():x=noise(.24,2.5,500,8000)*1.0;x[:len(x)]*=env(len(x),0,.03);y=snare();x[:len(y)]+=y[:len(x)];return x
hat=lambda l=.05,d=70:noise(l,d,7000,16000)
def tom(p):t=np.arange(int(.35*SR))/SR;return np.sin(2*np.pi*(p*t+p*.03*(1-np.exp(-20*t))))*np.exp(-t*9)+.2*noise(.35,30,300,4000)[:len(t)]
# ---- the Newport tune: my own, in D. (beats, midi)
A=[(1.5,66),(.5,67),(1,69),(1,74), (1.5,73),(.5,69),(2,64), (.5,62),(.5,64),(1,66),(1.5,71),(.5,69), (1,69),(.5,67),(.5,66),(2,67),
   (1.5,66),(.5,67),(1,69),(1,78), (1,76),(1,74),(1.5,71),(.5,73), (1,74),(1,71),(.5,73),(.5,71),(1,69), (4,74)]
B=[(.5,71),(.5,73),(1,74),(1.5,78),(.5,76), (1,74),(1,71),(2,67), (.5,69),(.5,71),(1,74),(1,78),(1,81), (3,76),(1,73),
   (.5,74),(.5,73),(1,71),(1.5,78),(.5,74), (1,71),(1,74),(2,79), (1,78),(1,76),(1,74),(1,71), (2,73),(2,76)]
CA=[(50,(62,66,69)),(49,(61,64,69)),(47,(62,66,69)),(43,(62,67,71)),(54,(62,66,69)),(43,(62,67,71)),(52,(62,64,67),45,(62,64,69)),(50,(62,66,69))]
CB=[(47,(62,66,71)),(43,(62,67,71)),(50,(62,66,69)),(45,(61,64,69)),(47,(62,66,71)),(43,(62,67,71)),(52,(64,67,71)),(45,(61,64,69))]
def halves(c):return [(c[0],c[1]),(c[2],c[3])] if len(c)==4 else [(c[0],c[1])]*2
def line(tune,b0=0):
    b=b0
    for d,m in tune:yield b,d,m;b+=d
def out(x,name,lufs=-16):
    x=x/np.abs(x).max()*.8;(x.T*32767).astype('<i2').tofile('t.raw')
    subprocess.run(f"ffmpeg -y -v error -f s16le -ar 44100 -ac 2 -i t.raw -af loudnorm=I={lufs}:TP=-2.5:LRA=11,silenceremove=stop_periods=-1:stop_duration=1.2:stop_threshold=-62dB -ar 44100 -c:a libmp3lame -q:a 2 '{name}.mp3'",shell=True,check=True)
hu=lambda s=.008:rng.normal()*s
# ---- 1 Clubhouse: piano, strings, horn
def clubhouse():
    q=60/72;T=Trk(46*q+4);t0=.15
    P=lambda b,d,m,v,pan=0:T.add(max(0,t0+b*q+hu()),smp('piano8' if v>.6 else 'piano5',m,d*q,r=.5),v*(1+rng.normal()*.05),pan,.35)
    for b in range(2):
        for i,m in enumerate((50,57,62,66,69,66,62,57)):P(b*4+i*.5,1.6,m,.42,-.15)
    o=8
    for bar,c in enumerate(CA):
        for h,(bs,ch) in enumerate(halves(c)):
            last=bar==7
            if last and h:break
            b=o+bar*4+h*2;w=[bs-12 if bs>=45 and not last else bs,ch[0]-5 if False else ch[0]-12+ (7 if False else 0),ch[1]-12,ch[2]-12]
            for i,m in enumerate((bs,ch[0]-12+0 if ch[0]-12>bs else ch[1]-12,ch[2]-12,ch[1])):P(b+i*.5,2.2 if not last else 6,m,.36 if i else .46,-.2)
            for m in ch:
                T.add(max(0,t0+b*q-.05),smp('violin',m if m<72 else m,(2 if not last else 7)*q,a=.35,r=.7),.06+.022*bar/2,.35,.6)
            T.add(max(0,t0+b*q-.05),smp('cello',bs if bs>=48 else bs,(2 if not last else 7)*q,a=.25,r=.7),.17+.012*bar,.25,.5)
    for b,d,m in line(A,o):
        P(b,d*1.05 if b<o+28 else 7,m,.62,.1)
        if b>=o+16:P(b,d,m-12,.38,.05);T.add(t0+b*q-.04,smp('violin',m,(d if b<o+28 else 6)*q,a=.12,r=.35),.24,-.3,.7)
    for b,d,m in ((o+16,4,66),(o+20,4,67),(o+24,2,67),(o+26,2,64),(o+28,7,62)):T.add(t0+b*q,smp('horn',m,d*q,a=.12,r=.6),.17,-.45,.7)
    for i,m in enumerate((74,78,81,86)):P(o+30+i*.5,5,m,.34,.2)
    out(T.mix(2.6,.9),'1 Clubhouse')
# ---- 2 Back porch: fingerpicked guitar and flute
def porch():
    q=60/86;T=Trk(46*q+4);t0=.15
    def pick(b,bs,ch,beats,v=.5):
        pat=(bs,ch[1]-12,ch[0],ch[2]-12,bs+7 if bs+7<ch[0] else bs,ch[1]-12,ch[1],ch[2]-12)
        for i in range(int(beats*2)):T.add(t0+(b+i*.5+(.04 if i%2 else 0))*q+hu(.005),smp('steel',pat[i%8],1.6*q,r=.3),v*(1.0 if i%4==0 else .62),-.35,.22)
    pick(0,50,(62,66,69),4);pick(4,43,(62,67,71),4)
    o=8
    for bar,c in enumerate(CA[:7]):
        if len(c)==4:pick(o+bar*4,c[0],c[1],2);pick(o+bar*4+2,c[2],c[3],2)
        else:pick(o+bar*4,c[0],c[1],4)
        for h,(bs,ch) in enumerate(halves(c)):
            if bar>=4:T.add(t0+(o+bar*4+h*2)*q-.04,smp('cello',bs,2*q,a=.2,r=.5),.2,.3,.5);T.add(t0+(o+bar*4+h*2)*q-.04,smp('violin',ch[1],2*q,a=.3,r=.5),.09,.4,.6)
    for i,m in enumerate((50,57,62,66,69,74)):T.add(t0+(o+28)*q+i*.045,smp('steel',m,8*q,r=1),.5,-.3+i*.08,.3)
    T.add(t0+(o+28)*q,smp('cello',50,6*q,a=.3,r=1.2),.2,.3,.5)
    for b,d,m in line(A,o):
        dd=d if b<o+28 else 6;T.add(t0+b*q+hu(),smp('nylon',m,dd*q*1.05,r=.4),.95,.12,.3)
        if b>=o+16:
            x=smp('flute',m,dd*q*.96,a=.06,r=.18);T.add(t0+b*q,x,.26,.35,.6)
    out(T.mix(1.8,.8),'2 Back Porch')
# ---- 3 Insert Coin: 80s arcade
def coin():
    q=60/122;T=Trk(70*q+2.5);D=Trk(70*q+2.5);t0=.05
    for i,m in enumerate((74,78,81,86,90,93)):T.add(t0+i*.055,osc(m,.05,'sq',pw=.25,r=.02),.3,0,.3)
    o=2;ks=kick(50);gs=gated()
    for bar,c in enumerate(CA+CB):
        for h,(bs,ch) in enumerate(halves(c)):
            b=o+bar*4+h*2;r=bs-12 if bs>47 else bs
            for i in range(4):
                x=osc(r+(12 if i%2 else 0),.4*q,'saw',r=.02);T.add(t0+(b+i*.5)*q,flt(x,'low',900 if i%2 else 650),.95)
            seq=[*ch,ch[0]+12]
            for i in range(8):T.add(t0+(b+i*.25)*q,osc(seq[(0,1,2,3,2,1,2,3)[i]]+12,.16*q,'sq',pw=.25,r=.03),.13,.55 if i%2 else -.55,.35)
            for m in ch:T.add(t0+b*q,flt(osc(m,1.95*q,'saw',det=9,a=.05,r=.15),'low',2400),.1,(m-66)/9,.4)
        for i in range(4):
            b=o+bar*4+i;D.add(t0+b*q,ks,.95)
            if i%2:D.add(t0+b*q,gs,.5,0,.25)
            D.add(t0+b*q,hat(),.22,.2);D.add(t0+(b+.5)*q,hat(.13,22),.26,.2)
        if bar%8==7:
            for i,p in enumerate((190,190,150,150,115,115,85,85)):D.add(t0+(o+bar*4+2+i*.25)*q,tom(p),.5,.5-i*.14,.3)
    for tune,b0 in((A,o),(B,o+32)):
        for b,d,m in line(tune,b0):
            hi=12 if b0==o else 0;x=osc(m+hi,d*q*.93,'sq',pw=.5 if b0==o else .25,r=.04,vib=.035)+.6*osc(m+hi,d*q*.93,'saw',det=8,r=.04)
            T.add(t0+b*q,flt(x,'low',5200),.38,0,.35);T.add(t0+(b+.75)*q,flt(x,'low',2500),.08,.6,.3);T.add(t0+(b+1.5)*q,flt(x,'low',1800),.045,-.6,.3)
    e=o+64
    for m in(38,50,62,66,69,74,78):T.add(t0+e*q,flt(osc(m,3.4*q,'saw',det=8,r=.8),'low',2600),.2,(m-60)/40,.5)
    for i,m in enumerate((74,78,81,86,81,86,90,98)):T.add(t0+(e+i*.25)*q,osc(m,.1,'sq',pw=.25,r=.05),.22,0,.5)
    D.add(t0+e*q,ks,1);D.add(t0+e*q,noise(1.4,3,4000,15000),.3,0,.4);out(T.mix(1.4,.75)+D.mix(.5,.5)*.85,'3 Insert Coin 80s',-15)
# ---- 4 Cartridge: 90s console
def cart():
    q=60/104;T=Trk(52*q+2.5);D=Trk(52*q+2.5);t0=.05;sw=lambda b:b+(.055 if abs((b*4)%2-1)<.01 else 0);kk=kick(56,.2,.7);sn=snare(210,.18,20)
    def hit(b,ch,g=.5):
        for m in ch:T.add(t0+b*q,flt(osc(m,.22*q,'saw',det=14,r=.12),'low',4500),g*.42,0,.5);T.add(t0+b*q,smp('horn',m if m<66 else m-12,.3*q,a=.004,r=.12),g*.5,.2,.4)
    hit(0,(50,62,66,69));hit(.75,(50,62,66,69),.4);hit(1.5,(52,64,67,71));hit(2.5,(55,67,71,74))
    for i,p in enumerate((170,170,130,95)):D.add(t0+(3+i*.25)*q,tom(p),.45,.4-i*.25)
    o=4;rt=lambda bs:bs-12 if bs>=50 else bs
    for bar,c in enumerate(CA+CB[4:]):
        hs=halves(c);r0,r1=rt(hs[0][0]),rt(hs[1][0]);b=o+bar*4
        for p,m,d,g in((0,r0,.4,1),(.75,r0+12,.15,.8),(1,r0,.2,.7),(1.5,r0+7,.3,.85),(2,r1,.4,1),(2.75,r1+12,.15,.85),(3.25,r1+10,.2,.75),(3.5,r1+12,.3,.8)):
            x=fm(m,d*q,1,3.2,.12,r=.03)+.5*osc(m,d*q,'tri',r=.03);x[:400]+=noise(400/SR,200,1500,6000)[:400]*.8;T.add(t0+sw(b+p)*q,x,.5*g)
        for h,(bs,ch) in enumerate(hs):
            for p in(.5,1.25,1.75) if h==0 else (.5,1.5):
                for m in ch:T.add(t0+sw(b+h*2+p)*q,fm(m,.2*q,1,1.6,.3,r=.06)+.35*fm(m+12,.2*q,1,.4,.2,r=.06),.13,-.35,.25)
            for m in ch:T.add(t0+(b+h*2)*q,flt(osc(m,1.9*q,'saw',det=11,a=.12,r=.2),'low',1500),.055,(m-66)/8,.4)
        for p in(0,.75,1.75,2.5):D.add(t0+sw(b+p)*q,kk,.95 if p in(0,2.5) else .6)
        for p,g in((1,.8),(3,.8),(2.25,.18),(3.75,.22)):D.add(t0+sw(b+p)*q,sn,g*.8,0,.18)
        for i in range(16):D.add(t0+sw(b+i*.25)*q,hat(.04,90) if i%8!=6 else hat(.14,20),(.2 if i%2==0 else .1),.3)
    for tune,b0 in((A,o),(B[15:],o+32)):
        for b,d,m in line(tune,b0):
            up=12 if b0==o else 0;x=fm(m+up,d*q*.95,2,1.8,.5,r=.12,a=.01)+.4*fm(m+up,d*q*.95,7,.8,.08,r=.12)+.35*osc(m+up,d*q*.95,'sq',r=.12,vib=.03)
            T.add(t0+sw(b)*q,x,.3,.05,.4);T.add(t0+sw(b+.75)*q,flt(x,'low',2200),.07,-.6,.4)
    e=o+48;hit(e,(38,50,62,66,69,74),.9);D.add(t0+e*q,kk,1);D.add(t0+e*q,noise(1.3,3.2,4000,15000),.3,0,.4)
    for i,m in enumerate((74,78,81,86,90)):T.add(t0+(e+.5+i*.25)*q,fm(m,.8,2,1.5,.5,r=.7),.2,-.4+i*.2,.5)
    y=T.mix(1.1,.75)+D.mix(.45,.5)*.8;y=flt(y,'low',13500);out(y,'4 Cartridge 90s',-15)
# ---- 5 Game Day: 2000s sports-game rock
def gameday():
    q=60/148;T=Trk(72*q+2.5);D=Trk(72*q+2.5);G=np.zeros((2,T.L.shape[1]));t0=.05;kk=kick(54,.22,.9);sn=snare(200,.24,13)
    def chug(b,bs,d,mute,g=1):
        while bs>50:bs-=12
        for s in(0,1):
            x=sum(smp('steel',m,d*q*(.55 if mute else 1),r=.05) if m>=38 else smp('steel',38,d*q*(.55 if mute else 1),r=.05)*0+smp('steel',m+12,d*q,r=.05) for m in(bs,bs+7,bs+12))
            if mute:x=flt(x,'low',900)*1.2
            i=int((t0+b*q+.004+s*.011+abs(hu(.003)))*SR);n=min(len(x),G.shape[1]-i);G[s,i:i+n]+=x[:n]*g
    o=8
    for i in range(4):D.add(t0+i*2*q/2,hat(.05,60),.5)
    for bar in range(1,2):pass
    for b,bs in((4,50),(5.5,49),(7,45)):chug(b,bs,1.4 if b<7 else 1,False);D.add(t0+b*q,kk,1);D.add(t0+b*q,noise(.9,5,4000,15000),.25)
    seqs=CA+CB
    for bar,c in enumerate(seqs):
        hs=halves(c);b=o+bar*4;big=bar>=8
        for h,(bs,ch) in enumerate(hs):
            if big:chug(b+h*2,bs,1.9,False)
            else:
                for i in range(4):chug(b+h*2+i*.5,bs,.5,i%4!=0 ,.95)
            for i in range(4):
                r=bs-12 if bs>=45 else bs;x=osc(r,.46*q,'saw',r=.02);T.add(t0+(b+h*2+i*.5)*q,np.tanh(flt(x,'low',700)*2.2),.4)
            if big:
                for m in ch:T.add(t0+(b+h*2)*q,flt(osc(m+12,1.95*q,'saw',det=12,a=.03,r=.1),'low',3200),.05,(m-66)/7,.4)
        for p in((0,1.5,2,2.5) if not big else (0,.5,2,2.5)):D.add(t0+(b+p)*q,kk,.95)
        for p in(1,3):D.add(t0+(b+p)*q,sn,.8,0,.22)
        for i in range(8):D.add(t0+(b+i*.5)*q,hat(.16,16) if big else hat(.05,60),.24 if i%2==0 else .16,.3)
        if bar in(0,8,12):D.add(t0+b*q,noise(1.8,2.6,3500,15000),.3,-.3,.3)
        if bar%8==7:
            for i in range(8):D.add(t0+(b+2+i*.25)*q,sn if i<4 else tom(150-10*i),.45+.05*i,.3-i*.1)
    for tune,b0 in((A,o),(B,o+32)):
        for b,d,m in line(tune,b0):
            x=osc(m,d*q*.95,'saw',det=7,r=.06,vib=.04)+.5*osc(m+12,d*q*.95,'sq',r=.06,vib=.04);x=np.tanh(flt(x,'low',4800)*1.6)
            T.add(t0+b*q,x,.26,0,.35);T.add(t0+(b+1)*q,flt(x,'low',2500),.05,.5,.4)
    e=o+64;chug(e,50,7,False,1.1);D.add(t0+e*q,kk,1);D.add(t0+e*q,noise(2.2,2,3500,15000),.35,0,.4)
    for m in(62,66,69,74):T.add(t0+e*q,osc(m,5*q,'saw',det=9,r=1),.07,(m-67)/9,.5)
    g=flt(G,'high',90);g=np.tanh(g*5.5);g=flt(flt(g,'low',4300,3),'high',110)
    out(T.mix(1.0,.6)+g*.27+D.mix(.6,.6)*.85,'5 Game Day 2000s',-15)
if __name__=='__main__':
    import sys
    for fn in(clubhouse,porch,coin,cart,gameday):
        if len(sys.argv)<2 or fn.__name__ in sys.argv[1:]:fn()
