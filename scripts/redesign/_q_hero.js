// Hero composition: element tree with text and rects (depth-limited), and big-type elements.
const q = (s, r) => [...(r || document).querySelectorAll(s)];
const cs = (el) => getComputedStyle(el);
const textOf = (el) => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
const rect = (el) => { const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)]; };
const big = q('body *').filter((el) => { if (!el.childNodes.length) return false; const s = cs(el); return parseFloat(s.fontSize) >= 40 && (el.innerText || '').trim() && s.display !== 'none' && el.getBoundingClientRect().width > 0; }).slice(0, 40).map((el) => { const s = cs(el); return { tag: el.tagName, cls: String(el.className || '').slice(0, 90), text: textOf(el).slice(0, 80), rect: rect(el), font: s.fontFamily.slice(0, 44), size: s.fontSize, weight: s.fontWeight, lh: s.lineHeight, ls: s.letterSpacing, color: s.color, opacity: s.opacity, transform: s.transform.slice(0, 50), style: (el.getAttribute('style') || '').slice(0, 160), bg: s.backgroundColor, bgi: s.backgroundImage === 'none' ? null : s.backgroundImage.slice(0, 160) }; });
const hero = document.querySelector('canvas') ? document.querySelector('canvas').closest('section') || document.querySelector('canvas').parentElement : null;
const tree = [];
const walk = (el, d, path) => {
  if (!el || d > 9 || tree.length > 150) return;
  const r = el.getBoundingClientRect(); const s = cs(el);
  const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
  if (r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden')
    tree.push({ d, path, tag: el.tagName, cls: String(el.className || '').slice(0, 110), rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], pos: s.position, op: s.opacity, tf: s.transform === 'none' ? null : s.transform.slice(0, 60), own: own.slice(0, 90), nKids: el.children.length, attrs: Object.fromEntries([...el.attributes].filter((a) => /^(aria-label|placeholder|data-[\w-]+|role|type)$/.test(a.name)).map((a) => [a.name, (a.value || '').slice(0, 60)])) });
  [...el.children].forEach((c, i) => walk(c, d + 1, path + '>' + i));
};
walk(hero, 0, 'h');
return { heroRect: hero ? rect(hero) : null, big, tree, canvases: q('canvas').map((c) => ({ rect: rect(c), w: c.width, h: c.height, attrs: Object.fromEntries([...c.attributes].map((a) => [a.name, (a.value || '').slice(0, 100)])), vis: cs(c).visibility, disp: cs(c).display })) };