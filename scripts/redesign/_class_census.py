import re,sys,os,collections
sys.stdout.reconfigure(encoding='utf-8')
root='src'
cnt=collections.Counter(); css=collections.Counter()
for dp,dn,fn in os.walk(root):
    for f in fn:
        p=os.path.join(dp,f)
        if f.endswith('.tsx'):
            t=open(p,encoding='utf-8').read()
            for m in re.finditer(r'className=\{?["\x27\x60]([^"\x27\x60]+)', t):
                for c in m.group(1).split():
                    if re.match(r'^[a-zA-Z][\w-]*$', c): cnt[c]+=1
        elif f.endswith('.css'):
            t=open(p,encoding='utf-8').read()
            for m in re.finditer(r'\.([a-zA-Z][\w-]*)', t):
                css[m.group(1)]+=1
print('distinct class tokens in TSX:', len(cnt), '| distinct class selectors in CSS:', len(css))
pre=collections.Counter()
for c,n in cnt.items():
    pre[c.split('-')[0] if '-' in c else c]+=n
print('prefix families (uses):', ', '.join('%s:%d'%(k,v) for k,v in pre.most_common(70)))
csspre=collections.Counter()
for c,n in css.items():
    csspre[c.split('-')[0] if '-' in c else c]+=n
print('css prefix families (rules):', ', '.join('%s:%d'%(k,v) for k,v in csspre.most_common(60)))
