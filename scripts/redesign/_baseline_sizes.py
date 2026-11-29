import json,sys,collections,gzip
sys.stdout.reconfigure(encoding='utf-8')
d=json.load(open('docs/redesign/CONTENT_BASELINE.json',encoding='utf-8'))
size=collections.Counter(); cnt=collections.Counter()
for r,c in d['routes'].items():
    for k,v in c.items():
        size[k]+=len(json.dumps(v,ensure_ascii=False)); cnt[k]+=1
tot=sum(size.values())
print('total route bytes', tot, 'static', len(json.dumps(d['static'])))
for k,v in size.most_common(): print('%-14s %9d %5.1f%%  per route %7d' % (k,v,100*v/tot,v/max(1,cnt[k])))
raw=open('docs/redesign/CONTENT_BASELINE.json','rb').read()
print('raw',len(raw),'gzip',len(gzip.compress(raw,9)))
b=d['routes']['/en']
print('body len',len(b['body']),'| sample:',b['body'][:300])
print('ids sample',b['ids'][:12], len(b['ids']))
print('controls sample',b['controls'][:4])
print('links sample',b['links'][:4])
