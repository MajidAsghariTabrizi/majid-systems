"""Re-palette the programmatic insight hero illustrations (public/insights/heros) for the dark system.
Same drawing, same text; only colours move. Usage: _hero_repalette.py [--apply]"""
import collections, os, re, sys
sys.stdout.reconfigure(encoding='utf-8')
BASE = 'public/insights/heres'
BASE = 'public/insights/heroes'
MAP = {
    '#efe7db': '#0c0b0d',  # paper -> page stage
    '#e9e1d5': '#141216',
    '#fffdf8': '#1c191e',  # node fill -> raised
    '#f9f5ee': '#1c191e',
    '#f5f1e9': '#f4efe8',  # light text/fill -> ink-1
    '#faf3e8': '#f4efe8',
    '#ffffff': '#1c191e',
    '#29242a': '#f4efe8',  # ink -> ink-1
    '#342a26': '#1c191e',
    '#6c6065': '#948c88',  # muted -> ink-3
    '#62535b': '#948c88',
    '#77696c': '#948c88',
    '#826f70': '#c9c1ba',
    '#bdada4': '#4a4447',  # border -> hairline strong
    '#d9cfc4': '#2e2a2e',
    '#e6ddd2': '#1c191e',
    '#542b3a': '#8a3a58',  # brand fill keeps ivory text >= 4.5
    '#3c1c29': '#5a2540',
    '#ab5836': '#e39663',  # copper -> amber
    '#884329': '#c97a4a',
    '#a73e41': '#b8473f',  # red keeps ivory text readable
    '#8c3a2b': '#b8473f',
    '#e7c5a6': '#d8b494',
    '#1f5c45': '#6cd0ac',
    '#0b7a55': '#6cd0ac',
}
def lum(h):
    h=h.lstrip('#'); r,g,b=(int(h[i:i+2],16)/255 for i in (0,2,4))
    f=lambda v: v/12.92 if v<=0.03928 else ((v+0.055)/1.055)**2.4
    return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)
def cr(a,b):
    x,y=sorted([lum(a),lum(b)],reverse=True); return (x+.05)/(y+.05)
files=[]
for d in ('', 'fa'):
    p=os.path.join(BASE,d)
    files += [os.path.join(p,f) for f in sorted(os.listdir(p)) if f.endswith('.svg')]
census=collections.Counter(); apply='--apply' in sys.argv; changed=0
for f in files:
    t=open(f,encoding='utf-8').read()
    for c in re.findall(r'#[0-9a-fA-F]{6}\b', t): census[c.lower()]+=1
    new=t
    for src,dst in MAP.items():
        new=re.sub(re.escape(src)+r'(?![0-9a-fA-F])', dst, new, flags=re.I)
    if new!=t:
        changed+=1
        if apply: open(f,'w',encoding='utf-8',newline='\n').write(new)
print('files',len(files),'| changed',changed,'| mode','apply' if apply else 'dry-run')
unmapped=[(c,n) for c,n in census.most_common() if c not in MAP and c not in {v.lower() for v in MAP.values()}]
print('colours (census):', ', '.join('%s:%d'%(c,n) for c,n in census.most_common(45)))
print('unmapped:', unmapped)
print('check ivory on brand-map:', round(cr('#f4efe8','#8a3a58'),2), '| on red-map:', round(cr('#f4efe8','#b8473f'),2), '| on copper-map:', round(cr('#f4efe8','#c97a4a'),2))
