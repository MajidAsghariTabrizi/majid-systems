import json,sys
d=json.load(open('docs/redesign/reference/audit-pages.json',encoding='utf-8'))
want=sys.argv[1:] or [p['url'] for p in d]
for p in d:
    if p['url'] not in want: continue
    dom=p.get('dom') or {}
    print('=================', p['url'], 'status', p.get('status'), 'doc', dom.get('docSize'), 'timing', dom.get('timing'), 'errors', p.get('pageErrors'))
    r=dom.get('root') or {}
    print('  bodyBg', r.get('bodyBg'), 'bodyBgImage', r.get('bodyBgImage'), 'font', (r.get('font') or '')[:50], r.get('fontSize'), '| counts', dom.get('counts'), '| anims', dom.get('animCount'))
    print('  shots', p.get('shots'))
    print('  --- headings')
    for h in (dom.get('headings') or [])[:14]:
        print('   ', h['tag'], (h['x'], h['y'], h['w'], h['h']), 'measure=%s' % h['measure'], '%s/%s w%s ls=%s' % (h['size'], h['lh'], h['weight'], h['ls']), h['color'], h['transform'], '|', h['font'][:26], '|', h['text'][:70])
    print('  --- blocks')
    for b in (dom.get('blocks') or [])[:9]:
        print('   ', b['tag'], b['rect'], 'content=%s' % (b['contentBox'],), 'bg=%s' % b['bg'], 'bgi=%s' % (b['bgImage'],), 'r=%s' % b['radius'], '|', b['cls'][:60], '|', b['text'][:50])
    hd=dom.get('header') or {}
    print('  --- header', hd.get('rect'), hd.get('bg'), hd.get('position'), [ (a['text'], a['href'].replace('https://darkwoods.ai','')) for a in hd.get('links',[])][:12])
    for b in (hd.get('buttons') or [])[:6]: print('     hbtn', b['rect'], b.get('aria'), b['text'][:20])
    ft=dom.get('footer') or {}
    print('  --- footer', ft.get('rect'), ft.get('bg'), len(ft.get('links',[])), 'links')
    print('  --- buttons')
    for b in (dom.get('buttons') or [])[:6]:
        print('    ', b['tag'], '%sx%s' % (b['w'], b['h']), 'bg=%s' % b['bg'], 'color=%s' % b['color'], 'r=%s' % b['radius'], 'pad=%s' % b['pad'], '%s w%s' % (b['size'], b['weight']), '|', b['text'][:24])
    vc=dom.get('css',{}).get('valueCensus',{})
    print('  --- type census', json.dumps({k: vc.get(k, [])[:6] for k in ['fontSizes','colors','backgrounds','radii']}, ensure_ascii=False)[:900])
