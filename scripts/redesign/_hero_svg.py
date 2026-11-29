import os,re,collections,sys
sys.stdout.reconfigure(encoding='utf-8')
base='public/insights/heroes'
files=sorted(f for f in os.listdir(base) if f.endswith('.svg'))
fa=sorted(f for f in os.listdir(os.path.join(base,'fa')) if f.endswith('.svg'))
print('en heroes',len(files),'| fa heroes',len(fa),'| KB',round(sum(os.path.getsize(os.path.join(base,f)) for f in files)/1024))
s=open(os.path.join(base,'17.svg'),encoding='utf-8').read()
print('17.svg len',len(s)); print(s[:700].replace('\n',' | '))
cols=collections.Counter()
for f in files:
    t=open(os.path.join(base,f),encoding='utf-8').read()
    for m in re.finditer(r'(fill|stroke)="(#[0-9a-fA-F]{3,8})"',t): cols[(m.group(1),m.group(2).lower())]+=1
    for m in re.finditer(r'<(?:rect|path|circle|polygon|g|text|image|linearGradient|filter|pattern)\b',t): cols[('el',re.match(r'<(\w+)',m.group(0)).group(1))]+=1
print('top colours:',cols.most_common(40))
