import numpy as np,subprocess,glob,os,re,pickle
SR=44100;N='node_modules/'
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True);return np.frombuffer(r.stdout,np.float32).copy()
PC=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def midi(n):
    m=re.match(r'([A-G])(#|s)?(-?\d)',n);return PC[m[1]]+(1 if m[2] else 0)+12*(int(m[3])+1)
def pitch(x,guess):
    # refine around the named note, testing octaves, by autocorrelation
    a=x[int(.25*SR):int(.25*SR)+16384]
    if len(a)<8000:a=x[2000:2000+8192]
    a=a-a.mean();n=len(a);f=np.fft.rfft(a*np.hanning(n),4*n);ac=np.fft.irfft(abs(f)**2);best=[]
    for o in (-24,-12,0,12,24):
        T=SR/(440*2**((guess+o-69)/12));lo,hi=int(T*.955),int(T*1.05)+2
        if lo<8 or hi>n//2:continue
        k=lo+np.argmax(ac[lo:hi]);best.append((ac[k]/ac[0],o,69+12*np.log2(SR/k/440)))
    return best
def trim(x):
    e=np.abs(x);i=np.argmax(e>e.max()*.03);return x[max(0,i-60):]
def bank(files,name):
    out={}
    for f in files:
        try:g=midi(name(os.path.basename(f)))
        except Exception as e:continue
        x=trim(load(f));out.setdefault(g,[]).append((f,x))
    return out
if __name__=='__main__':
    B={}
    B['piano5']=bank(glob.glob(N+'@audio-samples/piano-velocity5/audio/*'),lambda b:b)
    B['piano8']=bank(glob.glob(N+'@audio-samples/piano-velocity8/audio/*'),lambda b:b)
    B['piano11']=bank(glob.glob(N+'@audio-samples/piano-velocity11/audio/*'),lambda b:b)
    B['nylon']=bank(glob.glob(N+'tonejs-instrument-guitar-nylon-mp3/*.mp3'),lambda b:b)
    B['steel']=bank(glob.glob(N+'tonejs-instrument-guitar-acoustic-mp3/*.mp3'),lambda b:b)
    B['flute']=bank(glob.glob(N+'tonejs-instrument-flute-mp3/*.mp3'),lambda b:b)
    nm=lambda b:re.search(r'(?<![A-Za-z])([A-G]#?\d)',b.replace('_',' '))[1]
    for k,p in (('horn','1/VSCO-2-CE/Brass/F Horn/sus/*'),('cello','2/VSCO-2-CE/Strings/Cello Section/susvib/*'),('violin','2/VSCO-2-CE/Strings/Violin Section/susVib/*')):B[k]=bank(glob.glob(N+'@minicut/music-samples-'+p),nm)
    for k,b in B.items():
        bad=[]
        for g in sorted(b):
            s=pitch(b[g][0][1],g);top=max(s) if s else None;z=[q for q in s if q[1]==0];bad.append(f"{g}:{(max(s)[1] if s else '?')}/{(z[0][2]-g)*100 if z else 0:.0f}c")
        print(k,len(b),' '.join(bad))
    pickle.dump({k:{g:[x for _,x in v] for g,v in b.items()} for k,b in B.items()},open('bank.pkl','wb'))
