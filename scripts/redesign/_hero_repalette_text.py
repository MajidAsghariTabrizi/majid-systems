"""Text-aware follow-up for the hero re-palette: red text -> danger tone; chart labels over bars."""
import os, re, sys
sys.stdout.reconfigure(encoding='utf-8')
BASE = 'public/insights/heroes'
files = []
for d in ('', 'fa'):
    files += [os.path.join(BASE, d, f) for f in sorted(os.listdir(os.path.join(BASE, d))) if f.endswith('.svg')]
n_red = n_bar = 0
for f in files:
    t = open(f, encoding='utf-8').read(); new = t
    # red text on the dark page -> danger tone (7.5:1)
    new, k = re.subn(r'(<text\b[^>]*?\bfill=")#b8473f(")', r'\g<1>#f08c78\2', new); n_red += k
    if f.endswith('14.svg'):
        new, k1 = re.subn(r'(<rect\b[^>]*?\bfill="#c9c1ba"[^>]*?\bopacity=")0\.5(")', r'\g<1>0.26\2', new)
        new, k2 = re.subn(r'(<text\b[^>]*?\bfill=")(?:#948c88|#c9c1ba)(">[0-9.]+x</text>)', r'\g<1>#f4efe8\2', new)
        n_bar += k1 + k2
    if new != t:
        open(f, 'w', encoding='utf-8', newline='\n').write(new)
print('red text nodes fixed:', n_red, '| chart bars/labels fixed:', n_bar)
