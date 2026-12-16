const m = await import('../../src/content/solutions/index.ts');
console.log('FIELDS', Object.keys(m.SOLUTIONS[0]).join(','));
const by = {};
for (const s of m.SOLUTIONS) { const k = (s.domain ?? s.category ?? '?') + '/' + (s.readiness ?? '?'); (by[k] = by[k] || []).push(s.id); }
for (const k of Object.keys(by).sort()) console.log(k, '(' + by[k].length + '):', by[k].join(' '));
console.log('CATEGORIES', m.CATEGORIES.map((c) => c.key).join(','));
