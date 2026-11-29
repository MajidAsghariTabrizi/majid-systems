import json,sys
sys.stdout.reconfigure(encoding='utf-8')
d=json.load(open(sys.argv[1],encoding='utf-8'))
for vp in ([1440,900],[390,844]):
    s=[r for r in d if r['viewport']==vp and r.get('checks')]
    cls=sorted([(r['checks']['perf']['cls'],r['route']) for r in s if r['checks']['perf']['cls']>0.05],reverse=True)
    print(vp,'CLS>0.05:',len(cls),' >0.1:',sum(1 for c,_ in cls if c>0.1),' worst:',cls[:8])
    lcp=sorted([(r['checks']['perf']['lcp']['t'] if r['checks']['perf']['lcp'] else -1, r['checks']['perf']['lcp']['tag'] if r['checks']['perf']['lcp'] else None, r['route']) for r in s],reverse=True)
    print(vp,'LCP worst 6:',lcp[:6])
    big=sorted([(r['checks']['perf']['bytes']//1024,r['checks']['perf']['requests'],r['route']) for r in s],reverse=True)
    print(vp,'heaviest 5 (KB, req, route):',big[:5])
    lt=sorted([(r['checks']['targets']['small'],r['checks']['targets']['total'],r['route']) for r in s],reverse=True)
    print(vp,'small targets worst 5:',lt[:5])
    hj=[(r['checks']['headingJumps'],r['route']) for r in s if r['checks']['headingJumps']]
    print(vp,'heading jumps routes:',len(hj),hj[:6])
    fd=sorted([(r['checks']['faded'],r['route']) for r in s if r['checks']['faded']],reverse=True)
    print(vp,'faded text nodes after scroll:',fd[:8])
