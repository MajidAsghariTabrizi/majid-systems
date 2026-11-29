"""Inventory colour literals in CSS (outside custom-property definitions) to design the migration map."""
import re,sys,os,collections,json
sys.stdout.reconfigure(encoding='utf-8')
root='src/app'
inv=collections.defaultdict(lambda: {'color':0,'bg':0,'border':0,'other':0,'files':collections.Counter(),'props':collections.Counter()})
tokdefs=0
for dp,dn,fn in os.walk(root):
    for f in fn:
        if not f.endswith('.css'): continue
        p=os.path.join(dp,f); t=open(p,encoding='utf-8').read()
        # strip comments
        t2=re.sub(r'/\*.*?\*/','',t,flags=re.S)
        # custom property definitions (token values) - count separately
        for m in re.finditer(r'(?m)^\s*--[\w-]+\s*:[^;]*;',t2): tokdefs+=1
        t3=re.sub(r'(?m)^\s*--[\w-]+\s*:[^;]*;','',t2)
        for m in re.finditer(r'(?P<prop>[-\w]+)\s*:\s*(?P<val>[^;{}]+)',t3):
            prop=m.group('prop').lower(); val=m.group('val')
            for c in re.findall(r'#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)',val):
                kind='color' if prop=='color' else 'bg' if prop.startswith('background') else 'border' if 'border' in prop or 'outline' in prop or prop in('fill','stroke') else 'other'
                e=inv[c.lower()]; e[kind]+=1; e['files'][f]+=1; e['props'][prop]+=1
print('token definitions:',tokdefs,'| distinct colour literals:',len(inv),'| total uses:',sum(sum(v[k] for k in('color','bg','border','other')) for v in inv.values()))
rows=sorted(inv.items(),key=lambda kv:-(sum(kv[1][k] for k in('color','bg','border','other'))))
print('%-22s %5s %5s %5s %5s  %s'%('literal','color','bg','bord','oth','files / props'))
for c,e in rows[:90]:
    print('%-22s %5d %5d %5d %5d  %s | %s'%(c,e['color'],e['bg'],e['border'],e['other'],','.join('%s:%d'%(k,v) for k,v in e['files'].most_common(3)),','.join('%s:%d'%(k,v) for k,v in e['props'].most_common(3))))
json.dump({c:{k:(v if not isinstance(v,collections.Counter) else dict(v)) for k,v in e.items()} for c,e in inv.items()},open('docs/redesign/_colour-inventory.json','w'),indent=1)
