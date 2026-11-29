import json,sys
sys.stdout.reconfigure(encoding='utf-8')
g=json.load(open('docs/redesign/route-groups.json',encoding='utf-8'))
routes=[]
for name,v in g.items():
    if not v['en'] and not v['shared']: continue
    if name=='home': routes += ['/en','/fa']
    elif name in('simulator','insight-article','solution-detail','about','contact'): routes += ['/en'+v['en'][0][3:], '/fa'+v['fa'][0][3:]]
    else: routes.append((v['en'] or v['shared'])[0])
# de-dup, keep order
seen=set(); out=[r for r in routes if not (r in seen or seen.add(r))]
json.dump(out,open('docs/redesign/routes-key.json','w'),indent=1)
print(len(out),'key routes:',', '.join(out))
