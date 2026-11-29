import json
for tag in ['390x844','768x1024']:
    d=json.load(open('docs/redesign/reference/hero-composition-%s.json' % tag,encoding='utf-8'))
    r=d.get('result') or {}
    print('=====', tag, 'err', d.get('jsError'))
    print('heroRect', r.get('heroRect'), '| canvases', json.dumps(r.get('canvases'), ensure_ascii=False)[:500])
    for t in r.get('tree', []):
        if t['d'] <= 1 or t['own'] or t['tag'] in ('CANVAS','TEXTAREA','BUTTON','H1','SVG','IMG'):
            print('  '*t['d'] + t['tag'], t['rect'], t['pos'], ('op=' + t['op'] if t['op'] != '1' else ''), ('kids=%d' % t['nKids']), '|', t['cls'][:80], '|', repr(t['own'][:50]))
