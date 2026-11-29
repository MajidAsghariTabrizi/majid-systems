import json,sys,os
sys.path.insert(0,'scripts/redesign'); sys.stdout.reconfigure(encoding='utf-8')
import importlib.util
spec=importlib.util.spec_from_file_location('cb','scripts/redesign/_content_baseline.py'); cb=importlib.util.module_from_spec(spec); spec.loader.exec_module(cb)
a=cb.load_results('before-content-2')
b=json.load(open('docs/redesign/CONTENT_BASELINE.json',encoding='utf-8'))['routes']
diff={}
for route,rec in b.items():
    now=cb.compact(a[route])
    ks=[k for k,v in rec.items() if k!='status' and now.get(k)!=v]
    if ks: diff[route]=ks
print('compared',len(b),'| routes with any differing field:',len(diff))
for r,ks in list(diff.items())[:12]: print(' ',r,ks)
