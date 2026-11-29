import json,sys
d=json.load(open('docs/redesign/reference/hero-composition.json',encoding='utf-8'))
r=d.get('result') or {}
print('heroRect', r.get('heroRect'), '| canvases', json.dumps(r.get('canvases'), ensure_ascii=False)[:700])
print('--- big type ---')
for b in r.get('big', []): print(b['tag'], b['rect'], b['size'], b['weight'], b['lh'], b['ls'], b['color'], 'op=' + b['opacity'], '|', b['font'][:30], '|', b['text'][:60], '| tf', b['transform'], '| bg', b['bg'], b['bgi'])
print('--- hero tree (elements with own text or positioned) ---')
for t in r.get('tree', []):
    if t['own'] or t['pos'] in ('absolute','fixed','sticky') or t['tag'] in ('CANVAS','INPUT','TEXTAREA','FORM','H1','H2','P','BUTTON'):
        print('  '*t['d'] + t['tag'], t['rect'], t['pos'], ('op=' + t['op'] if t['op'] != '1' else ''), ('tf' if t['tf'] else ''), ('kids=%d' % t['nKids']), '|', t['cls'][:70], '|', repr(t['own'][:60]), t['attrs'] if t['attrs'] else '')
