import json,glob,re,sys
import numpy as np, cv2
L=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
lum=lambda rgb:float((L(np.asarray(rgb,float)/255)*[.2126,.7152,.0722]).sum())
rows=[]
for f in sorted(glob.glob('chk/*.json')):
    d=json.load(open(f)); im=cv2.imread(f[:-5]+'.png')[:,:,::-1]; H,W=im.shape[:2]; T=d['t']
    lap=set()
    for i,a in enumerate(T):
        for b in T[i+1:]:
            if a['s']==b['s']: continue
            w=min(a['x']+a['w'],b['x']+b['w'])-max(a['x'],b['x']); h=min(a['y']+a['h'],b['y']+b['h'])-max(a['y'],b['y'])
            if w>3 and h>4 and w*h>.12*min(a['w']*a['h'],b['w']*b['h']): lap.add((a['s'],b['s']))
    cut={t['s'] for t in T if t['x']<-1 or t['x']+t['w']>W+1 or (t['y']+t['h']>H+2 and t['y']<H-2 and 'ask' not in d['a'])}
    weak=[]
    for t in T:
        x0,x1,y0,y1=[int(max(0,v)) for v in(t['x'],t['x']+t['w'],t['y'],t['y']+t['h'])]
        p=im[y0:y1,x0:x1].reshape(-1,3)
        if len(p)<20: continue
        bg=np.median(p,0); m=[float(v) for v in re.findall(r'[\d.]+',t['c'])]
        if t['c'].startswith('color('): m=[v*255 if v<=1 else v for v in m[:3]]+m[3:]
        o=t['o']*(m[3] if len(m)>3 else 1); fg=np.array(m[:3])*o+bg*(1-o)
        a,b=lum(fg),lum(bg); c=(max(a,b)+.05)/(min(a,b)+.05)
        if c<(3 if t['f']>=24 else 4.5): weak.append((round(c,1),t['s']))
    g=cv2.cvtColor(im,cv2.COLOR_RGB2GRAY); mask=np.ones_like(g,bool)
    for t in T: mask[int(max(0,t['y']-3)):int(t['y']+t['h']+3),int(max(0,t['x']-3)):int(t['x']+t['w']+3)]=False
    e=cv2.magnitude(cv2.Sobel(g,cv2.CV_32F,1,0),cv2.Sobel(g,cv2.CV_32F,0,1)); busy=float((e[mask]>90).mean()*100)
    seen={}
    for t in T: seen[t['s'],round(t['y'])]=t
    rows.append(dict(W=d['W'],a=d['a'],pieces=len({t['s'] for t in T}),words=sum(t['words'] for t in {t['s']:t for t in T}.values()),small=len({t['s'] for t in T if t['f']<12}),lap=sorted(lap),cut=sorted(cut),weak=sorted(set(weak)),busy=round(busy,1),over=d['over']))
json.dump(rows,open('judge.json','w'))
if len(sys.argv)>1:
    for r in rows: print(r['W'],r['a'].ljust(24),'words',r['words'],'pieces',r['pieces'],'small',r['small'],'busy',r['busy'],'LAP',r['lap'][:4],'CUT',r['cut'][:3],'WEAK',len(r['weak']),r['weak'][:3])
