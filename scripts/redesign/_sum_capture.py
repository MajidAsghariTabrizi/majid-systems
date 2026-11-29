import json,sys,collections
sys.stdout.reconfigure(encoding='utf-8')
d=json.load(open(sys.argv[1],encoding='utf-8'))
for r in d:
    r['failedRequests'] = [f for f in r.get('failedRequests', []) if '?_rsc=' not in f]
print('records', len(d), '| errors', sum(1 for r in d if r.get('error')), '| non-200', sum(1 for r in d if r.get('status')!=200))
print('console errors total', sum(len(r.get('consoleErrors',[])) for r in d), '| failed requests total', sum(len(r.get('failedRequests',[])) for r in d))
for r in d:
    if r.get('consoleErrors') or r.get('failedRequests') or r.get('error') or r.get('status')!=200:
        pass
shared = sorted(set(r['route'] for r in d if r.get('consoleErrors') or r.get('failedRequests')))
print('routes with console/failed (prefetch to canonical origin on shared routes):', len(shared), shared[:30])
for vp in ([1440,900],[390,844]):
    s=[r for r in d if r['viewport']==vp]; c=[r['checks'] for r in s if r.get('checks')]
    print('== viewport', vp, 'n', len(s))
    print('  overflowX>0:', [(r['route'], r['checks']['overflowX']) for r in s if r.get('checks') and r['checks']['overflowX']>0][:12])
    print('  contrast checked', sum(x['contrast']['checked'] for x in c), 'fails', sum(x['contrast']['fails'] for x in c), 'unknownBg', sum(x['contrast']['unknownBg'] for x in c), 'onLight', sum(x['contrast']['onLight'] for x in c))
    print('  pages with contrast fails:', sum(1 for x in c if x['contrast']['fails']), '| small targets', sum(x['targets']['small'] for x in c), 'of', sum(x['targets']['total'] for x in c), '| headingJumps', sum(x['headingJumps'] for x in c), '| h1!=1', [(r['route'], r['checks']['h1']) for r in s if r.get('checks') and r['checks']['h1']!=1][:8], '| imgNoAlt', sum(x['imgNoAlt'] for x in c), '| faded', sum(x['faded'] for x in c))
    print('  docH median', sorted(x['docH'] for x in c)[len(c)//2], 'max', max(x['docH'] for x in c))
    lcp=sorted(x['perf']['lcp']['t'] for x in c if x['perf']['lcp']); print('  lab LCP ms p50/p90/max', lcp[len(lcp)//2], lcp[int(len(lcp)*.9)], lcp[-1], '| CLS max', max(x['perf']['cls'] for x in c), '| requests p50', sorted(x['perf']['requests'] for x in c)[len(c)//2], '| KB p50', sorted(x['perf']['bytes'] for x in c)[len(c)//2]//1024, 'max', max(x['perf']['bytes'] for x in c)//1024)
top=sorted(c, key=lambda x:-x['contrast']['fails'])[:6]
for x in top: print('  worst contrast', x['contrast']['fails'], x['contrast']['samples'][:2])
