import json
d=json.load(open('docs/redesign/reference/audit-home-viewports.json',encoding='utf-8'))
for r in d:
    print('== viewport', r['viewport'], 'doc(scrollW,scrollH,innerW,bg)=', r.get('doc'))
    print('   h1:', json.dumps(r.get('h1'), ensure_ascii=False)[:420])
    for k in ['menuButtons','menu','menuShot','menuClosedShot','focusAfterClose','menuError','error']:
        if k in r: print('   ', k, ':', json.dumps(r[k], ensure_ascii=False)[:1500])
