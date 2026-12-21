import pathlib as pl,json,subprocess,string,os,concurrent.futures,numpy as np
P=pl.Path
out=P('processed');out.mkdir(exist_ok=True)
words=list(dict.fromkeys(i[0] for i in json.load(open('../data'))))
def path(w):
 if w in string.ascii_uppercase:return P('en_US/U%04X.ogg'%ord(w.lower()))
 if w in ['six','nine']:return P('en_US/U0036.ogg' if w=='six' else 'en_US/U0039.ogg')
 return next(p for p in [P('en_US/'+w+'.ogg'),P(w+'.ogg'),P(w+'.mp3')] if p.is_file())
sr=24000
pcm=['-ar',str(sr),'-ac','1','-f','s16le']
def ff(args,blob=None):
 return subprocess.run(['ffmpeg','-v','error','-threads','1','-y']+args,input=blob,stdout=subprocess.PIPE,check=True).stdout
def code(x):return np.int16(np.clip(x*32767,-32767,32767)).tobytes()
def clean(w):
 f=out/(w+'.raw')
 if f.exists():return
 x=np.frombuffer(ff(['-i',str(path(w)),*pcm,'-']),dtype='<i2').astype('float32')/32768
 x=x-np.mean(x)
 q=sr//100; rms=np.sqrt((x[:len(x)//q*q].reshape(-1,q)**2).mean(axis=1))
 j=np.where(rms>max(.0015,rms.max()*.025))[0]
 x=x[max(0,(j[0]-7)*q):(j[-1]+12)*q]
 x*=min(.83/abs(x).max(),.117/np.sqrt((rms[rms>rms.max()*.11]**2).mean()))
 ramp=np.linspace(0,1,120)
 x[:120]*=ramp;x[-120:]*=ramp[::-1]
 f.write_bytes(code(x))
def encode(name,blob,slow=False):
 f=out/(name+'.mp3')
 if not f.exists():ff([*pcm,'-i','-']+(['-af','rubberband=tempo=0.76:pitch=1:formant=preserved'] if slow else [])+['-c:a','libmp3lame','-b:a','80k',str(f)],blob)
def silence(ms):return bytes(2*sr*ms//1000)
def process(w):
 normal=(out/(w+'.raw')).read_bytes();data=silence(95)+normal+silence(145)
 encode(w,data)
 if len(w)==1:return
 encode(w+'-slow',data,True)
 blob=silence(100);marks=[]
 for l in w.upper():
  start=len(blob)/(sr*2)
  blob+=silence(175) if l=='-' else (out/(l+'.raw')).read_bytes()
  marks.append([l,round(start,3),round(len(blob)/(sr*2),3)])
  blob+=silence(290)
 encode(w+'-spell',blob)
 return w,marks
if __name__=='__main__':
 allkeys=words+list(string.ascii_uppercase)
 with concurrent.futures.ThreadPoolExecutor(4) as e:
  list(e.map(clean,allkeys))
  m=dict(i for i in e.map(process,allkeys) if i)
 json.dump(m,open(out/'marks','w'))
 lengths=sorted((round((out/(w+'.raw')).stat().st_size/(2*sr),3),w)for w in allkeys)
 print(lengths[:6],lengths[-7:],m['moon'])
