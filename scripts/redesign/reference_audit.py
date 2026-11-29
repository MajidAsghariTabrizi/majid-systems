#!/usr/bin/env python3
"""Reference forensic audit for the Quantiviq redesign (Darkwoods reference).

Renders the reference in real Chromium through Playwright and records layout,
typography, colour, motion, rendering technology, network inventory and
screenshots. No reference artwork is copied into the product; captures are
audit evidence only. Usage:
  python scripts/redesign/reference_audit.py --home
  python scripts/redesign/reference_audit.py --pages
  python scripts/redesign/reference_audit.py --github
"""
import argparse
import json
import os
import re
import sys
import time
import urllib.request

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "docs", "redesign", "reference")
BASE = "https://darkwoods.ai"
VIEWPORTS = [(1920, 1080), (1440, 900), (1280, 800), (768, 1024), (390, 844), (360, 800)]
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) "
      "Chrome/156.0.0.0 Safari/537.36")

INIT_HOOK = r"""
(() => {
  window.__audit = { shaders: [], draws: {}, textures: 0, programs: 0 };
  window.__perf = { lcp: [], cls: 0, longtasks: [] };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__perf.lcp.push({ t: Math.round(e.startTime), size: e.size, el: e.element ? e.element.tagName + '.' + String(e.element.className || '').slice(0, 50) : null, url: e.url || null }); }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch (e) {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__perf.longtasks.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true }); } catch (e) {}
  const KW = ['raymarch', 'ray march', 'sdf', 'signed distance', 'fbm', 'noise', 'hash', 'gl_FragCoord', 'instanceMatrix', 'gl_InstanceID', 'textureLod', 'shadow', 'fog', 'mist', 'depth', 'normal', 'grain', 'dither', 'wind', 'sway', 'gl_VertexID', 'gl_Position', 'cubemap', 'samplerCube', 'Derivatives'];
  const wrap = (P, name, fn) => { const o = P[name]; if (!o) return; P[name] = function () { try { fn.apply(null, arguments); } catch (e) {} return o.apply(this, arguments); }; };
  const G = [[window.WebGL2RenderingContext, 'webgl2'], [window.WebGLRenderingContext, 'webgl1']];
  for (const [GL, tag] of G) {
    if (!GL) continue;
    wrap(GL.prototype, 'shaderSource', (shader, src) => {
      const s = String(src || '');
      const kw = {};
      for (const k of KW) { const c = (s.match(new RegExp(k.replace(' ', '\\s+'), 'gi')) || []).length; if (c) kw[k] = c; }
      const uniforms = [...new Set((s.match(/uniform\s+\w+\s+(\w+)/g) || []).map((u) => u.split(/\s+/).pop()))].slice(0, 90);
      window.__audit.shaders.push({ gl: tag, lines: s.split('\n').length, chars: s.length, stage: s.includes('gl_FragColor') || s.includes('gl_FragCoord') ? 'fragment' : (s.includes('gl_Position') ? 'vertex' : 'unknown'), version: (s.match(/#version\s+(\d+)/) || [])[1] || null, keywords: kw, uniforms, functions: [...new Set((s.match(/\b(?:float|vec[234]|mat[234]|void|int|bool)\s+([A-Za-z_]\w*)\s*\(/g) || []).map((f) => f.replace(/^.*?\s(\w+)\s*\($/, '$1')))].slice(0, 60), head: s.slice(0, 240) });
    });
    wrap(GL.prototype, 'texImage2D', () => { window.__audit.textures++; });
    wrap(GL.prototype, 'createProgram', () => { window.__audit.programs++; });
    for (const d of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
      wrap(GL.prototype, d, function () {
        const a = arguments; const key = tag + '.' + d;
        const rec = window.__audit.draws[key] || (window.__audit.draws[key] = { calls: 0, maxCount: 0, maxInstances: 0 });
        rec.calls += 1;
        if (key.includes('Arrays')) rec.maxCount = Math.max(rec.maxCount, a[2] || 0);
        else if (key.includes('Elements')) rec.maxCount = Math.max(rec.maxCount, a[3] || 0);
        if (key.includes('Instanced')) rec.maxInstances = Math.max(rec.maxInstances, key.includes('Arrays') ? (a[3] || 0) : (a[4] || 0));
      });
    }
  }
})();
"""

DOM_AUDIT = r"""
() => {
  const out = {};
  const q = (s, r) => [...(r || document).querySelectorAll(s)];
  const cs = (el) => getComputedStyle(el);
  const laid = (el) => { const r = el.getBoundingClientRect(); const s = cs(el); return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden'; };
  const shown = (el) => laid(el) && +cs(el).opacity > 0.02;
  const rect = (el) => { const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)]; };
  const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
  const textOf = (el) => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
  const bgOf = (el) => { let e = el; let n = 0; while (e && n < 12) { const s = cs(e); const m = s.backgroundColor.match(/[\d.]+/g); if (m && (m.length < 4 || +m[3] > 0.5)) return s.backgroundColor; if (s.backgroundImage && s.backgroundImage !== 'none') return 'img'; e = e.parentElement; n++; } return 'none'; };
  try { out.title = document.title; out.lang = document.documentElement.lang; out.dir = document.documentElement.dir;
    out.url = location.href;
    out.meta = Object.fromEntries(q('meta').filter((m) => m.name).slice(0, 40).map((m) => [m.name, (m.content || '').slice(0, 200)]));
    out.viewportMeta = (q('meta[name="viewport"]')[0] || {}).content || null;
    out.generator = (q('meta[name="generator"]')[0] || {}).content || null;
    out.docSize = [document.documentElement.scrollWidth, document.documentElement.scrollHeight];
    out.inner = [innerWidth, innerHeight];
    out.frameworkHints = { next: !!document.getElementById('__next'), nuxt: !!document.getElementById('__nuxt'), astro: !!q('astro-island').length, framer: !!q('[data-framer-name], script[src*="framerusercontent"], link[href*="framerusercontent"], [data-framer-appear-id]').length, webflow: !!document.documentElement.getAttribute('data-wf-site') || !!q('script[src*="webflow"]').length, svelte: !!document.getElementById('svelte'), gatsby: !!document.getElementById('___gatsby'), wp: !!q('link[href*="wp-content"], script[src*="wp-includes"]').length };
    const hb = cs(document.body); const hh = cs(document.documentElement);
    out.root = { htmlBg: hh.backgroundColor, bodyBg: hb.backgroundColor, bodyBgImage: hb.backgroundImage === 'none' ? null : hb.backgroundImage.slice(0, 200), color: hb.color, font: hb.fontFamily.slice(0, 120), fontSize: hb.fontSize, lineHeight: hb.lineHeight, letterSpacing: hb.letterSpacing, fontSmoothing: hb.webkitFontSmoothing, overflowX: getComputedStyle(document.documentElement).overflowX };
    const probe = document.createElement('span'); probe.textContent = 'Axq گپ 123'; document.body.appendChild(probe); const ps = cs(probe);
    out.bodyTextProbe = { font: ps.fontFamily.slice(0, 120), size: ps.fontSize, weight: ps.fontWeight, lh: ps.lineHeight, ls: ps.letterSpacing, color: ps.color, bg: bgOf(probe), dir: ps.direction }; probe.remove();
    const sel = (() => { try { const r = document.createRange(); const t = q('p')[0]; if (!t) return null; r.selectNodeContents(t); const s = getSelection(); s.removeAllRanges(); s.addRange(r); const c = cs(t); const v = { selBg: c.backgroundColor + ' | ' + getComputedStyle(t, '::selection').backgroundColor, selColor: getComputedStyle(t, '::selection').color }; s.removeAllRanges(); return v; } catch (e) { return null; } })();
    out.selection = sel;
  } catch (e) { out.err1 = String(e); }
  try {
    const vars = {}; const faces = []; let rules = 0, sheets = 0, blocked = 0; const sizes = {};
    const walk = (list, ctx) => { if (!list) return; for (const r of list) { rules++; if (r.type === 7) { faces.push({ family: (r.style.getPropertyValue('font-family') || '').replace(/["']/g, ''), weight: r.style.getPropertyValue('font-weight'), style: r.style.getPropertyValue('font-style'), display: r.style.getPropertyValue('font-display'), src: (r.style.getPropertyValue('src') || '').slice(0, 170) }); continue; }
      if (r.cssRules && r.cssRules.length) walk(r.cssRules, r.conditionText ? ctx + '@' + String(r.conditionText).slice(0, 40) : ctx);
      if (r.style) { const t = r.cssText; if (t.includes('--')) { const m = t.match(/--[\w-]+\s*:\s*[^;}]{1,140}/g); if (m) for (const d of m) { const i = d.indexOf(':'); const k = d.slice(0, i).trim(); if (!(k in vars)) vars[k] = { v: d.slice(i + 1).trim(), ctx: ((r.selectorText || '') + ' ' + ctx).trim().slice(0, 80) }; } }
        if (r.cssRules && r.cssRules.length) walk(r.cssRules, ctx); } } };
    for (const s of document.styleSheets) { sheets++; try { walk(s.cssRules, (s.href || 'inline').slice(-46)); } catch (e) { blocked++; } }
    for (const el of q('h1,h2,h3,h4,h5,h6,p,a,button,li,span,div')) { if (!shown(el)) continue; const s = cs(el); for (const [k, v] of [['fs', s.fontSize], ['lh', s.lineHeight], ['ls', s.letterSpacing], ['ff', s.fontFamily.slice(0, 50)], ['fw', s.fontWeight], ['pad', s.padding], ['gap', s.gap], ['br', s.borderRadius], ['col', s.color], ['bg', s.backgroundColor]]) { if (v && v !== 'normal' && v !== 'none' && v !== '0px' && v !== 'rgba(0, 0, 0, 0)' && v !== 'auto' && v !== 'normal normal normal 400px') { const kk = k + '|' + v; sizes[kk] = (sizes[kk] || 0) + 1; } } }
    const top = Object.entries(sizes).sort((a, b) => b[1] - a[1]);
    out.css = { sheets, rules, blocked, inlineStyleAttrs: q('[style]').length, varCount: Object.keys(vars).length, vars: Object.fromEntries(Object.entries(vars).slice(0, 300)), fontFaces: faces, valueCensus: { fontSizes: top.filter((x) => x[0].startsWith('fs|')).slice(0, 22), lineHeights: top.filter((x) => x[0].startsWith('lh|')).slice(0, 14), letterSpacing: top.filter((x) => x[0].startsWith('ls|')).slice(0, 14), fontFamilies: top.filter((x) => x[0].startsWith('ff|')).slice(0, 14), fontWeights: top.filter((x) => x[0].startsWith('fw|')).slice(0, 10), colors: top.filter((x) => x[0].startsWith('col|')).slice(0, 22), backgrounds: top.filter((x) => x[0].startsWith('bg|')).slice(0, 22), radii: top.filter((x) => x[0].startsWith('br|')).slice(0, 14), paddings: top.filter((x) => x[0].startsWith('pad|')).slice(0, 16), gaps: top.filter((x) => x[0].startsWith('gap|')).slice(0, 10) } };
    out.fonts = [...document.fonts].map((f) => ({ family: f.family, weight: f.weight, style: f.style, status: f.status }));
  } catch (e) { out.err2 = String(e); }
  try {
    out.headings = q('h1,h2,h3,h4').filter(shown).slice(0, 140).map((h) => { const s = cs(h); const r = h.getBoundingClientRect(); return { tag: h.tagName, text: textOf(h).slice(0, 150), x: Math.round(r.left), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height), font: s.fontFamily.slice(0, 90), size: s.fontSize, weight: s.fontWeight, lh: s.lineHeight, ls: s.letterSpacing, color: s.color, bg: bgOf(h), transform: s.textTransform, align: s.textAlign, measure: (() => { let w = 0; for (const n of h.childNodes) { if (n.nodeType === 3 && n.textContent.trim()) { const rg = document.createRange(); rg.selectNodeContents(n); const rr = rg.getBoundingClientRect(); if (rr.width) w = Math.max(w, rr.width); } else if (n.nodeType === 1) { const rr = n.getBoundingClientRect(); if (rr.width) w = Math.max(w, rr.width); } } return Math.round(w); })() }; });
    const census = {};
    for (const el of q('h1,h2,h3,h4,h5,h6,p,a,button,li,span,div,blockquote,figcaption,label,summary,time,small,strong,em,dt,dd,th,td')) { if (!shown(el)) continue; const t = (el.tagName === 'SPAN' || el.tagName === 'DIV') ? ownText(el) : textOf(el); if (!t) continue; const s = cs(el); const key = [el.tagName, s.fontFamily.slice(0, 70), s.fontSize, s.fontWeight, s.lineHeight, s.letterSpacing, s.textTransform, s.color, bgOf(el)].join(' | '); const c = census[key] || (census[key] = { n: 0, sample: t.slice(0, 80), widths: [] }); c.n++; if (c.widths.length < 60) c.widths.push(Math.round(el.getBoundingClientRect().width)); }
    out.textCensus = Object.entries(census).sort((a, b) => b[1].n - a[1].n).slice(0, 110).map(([k, v]) => { const w = v.widths.slice().sort((a, b) => a - b); return { key: k, n: v.n, sample: v.sample, wMin: w[0], wMed: w[w.length >> 1], wMax: w[w.length - 1] }; });
    out.links = q('a[href]').filter(shown).map((a) => ({ text: textOf(a).slice(0, 60), href: a.href, where: a.closest('header,nav') ? 'nav' : (a.closest('footer') ? 'footer' : 'body'), target: a.target || null })).slice(0, 260);
  } catch (e) { out.err3 = String(e); }
  try {
    const blocks = []; const vw = innerWidth; const seen = new Set();
    for (const el of q('body > *, body > * > *, main > *, main > * > *, main > * > * > *, section')) { if (!laid(el)) continue; const r = el.getBoundingClientRect(); if (r.width < vw * 0.5 || r.height < 140) continue; const tr = rect(el); const key = tr.join(','); if (seen.has(key)) continue; seen.add(key); const s = cs(el); const kids = q('h1,h2,h3,h4,p,a,button,li', el).filter(shown); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const k of kids) { const kr = k.getBoundingClientRect(); x0 = Math.min(x0, kr.left); x1 = Math.max(x1, kr.right); y0 = Math.min(y0, kr.top + scrollY); y1 = Math.max(y1, kr.bottom + scrollY); }
      blocks.push({ tag: el.tagName, cls: String(el.className || '').slice(0, 100), id: el.id || null, rect: tr, bg: s.backgroundColor, bgImage: s.backgroundImage === 'none' ? null : s.backgroundImage.slice(0, 150), radius: s.borderRadius, shadow: s.boxShadow === 'none' ? null : s.boxShadow.slice(0, 110), position: s.position, contentBox: kids.length ? [Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1)] : null, text: textOf(el).slice(0, 100) }); }
    out.blocks = blocks.slice(0, 70);
  } catch (e) { out.err4 = String(e); }
  try {
    const pack = (el) => { if (!el) return null; const s = cs(el); return { rect: rect(el), bg: s.backgroundColor, bgImage: s.backgroundImage === 'none' ? null : s.backgroundImage.slice(0, 120), position: s.position, backdrop: s.backdropFilter, border: s.borderBottomWidth + ' ' + s.borderBottomStyle + ' ' + s.borderBottomColor, z: s.zIndex, links: q('a', el).filter(shown).map((a) => ({ text: textOf(a).slice(0, 40), href: a.href, font: cs(a).fontFamily.slice(0, 60), size: cs(a).fontSize, weight: cs(a).fontWeight, ls: cs(a).letterSpacing, color: cs(a).color, rect: rect(a) })).slice(0, 50), buttons: q('button', el).filter(shown).map((b) => ({ text: textOf(b).slice(0, 40), aria: b.getAttribute('aria-label'), expanded: b.getAttribute('aria-expanded'), rect: rect(b) })).slice(0, 14) }; };
    out.header = pack(document.querySelector('header') || document.querySelector('nav'));
    out.footer = pack(document.querySelector('footer'));
    out.buttons = q('a,button').filter((b) => shown(b) && textOf(b)).map((b) => { const s = cs(b); const r = b.getBoundingClientRect(); return { tag: b.tagName, text: textOf(b).slice(0, 40), w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left), y: Math.round(r.top + scrollY), bg: s.backgroundColor, bgImage: s.backgroundImage === 'none' ? null : s.backgroundImage.slice(0, 110), color: s.color, border: s.borderTopWidth + ' ' + s.borderTopStyle + ' ' + s.borderTopColor, radius: s.borderRadius, pad: s.padding, gap: s.gap, font: s.fontFamily.slice(0, 60), size: s.fontSize, weight: s.fontWeight, ls: s.letterSpacing, shadow: s.boxShadow === 'none' ? null : s.boxShadow.slice(0, 90) }; }).filter((b) => b.h >= 28 && b.h <= 96 && b.w >= 56).slice(0, 44);
  } catch (e) { out.err5 = String(e); }
  try {
    out.media = q('canvas,video,img,picture,iframe,model-viewer').map((m) => { const r = m.getBoundingClientRect(); const o = { tag: m.tagName, attrs: Object.fromEntries([...m.attributes].slice(0, 10).map((a) => [a.name, (a.value || '').slice(0, 130)])), rect: [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)], laid: laid(m), src: m.currentSrc || m.src || m.data || null, natural: m.naturalWidth ? [m.naturalWidth, m.naturalHeight] : null, buffer: m.tagName === 'CANVAS' ? [m.width, m.height] : null, opacity: cs(m).opacity }; if (m.tagName === 'CANVAS') { try { const gl = m.getContext('webgl2') || m.getContext('webgl'); if (gl) { const dbg = gl.getExtension('WEBGL_debug_renderer_info'); o.gl = { version: gl.getParameter(gl.VERSION), glsl: gl.getParameter(gl.SHADING_LANGUAGE_VERSION), renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), vendor: dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR), attrs: gl.getContextAttributes(), maxTex: gl.getParameter(gl.MAX_TEXTURE_SIZE), samples: gl.getParameter(gl.SAMPLES) }; } } catch (e) { o.glErr = String(e).slice(0, 80); } } if (m.tagName === 'VIDEO') { o.video = { autoplay: m.autoplay, loop: m.loop, muted: m.muted, poster: m.poster || null, sources: q('source', m).map((s) => s.src) }; } return o; }).filter((m) => m.laid).slice(0, 90);
    out.counts = { canvas: q('canvas').length, svg: q('svg').length, img: q('img').length, video: q('video').length, iframe: q('iframe').length, elements: q('*').length };
  } catch (e) { out.err6 = String(e); }
  try {
    out.pinned = q('body *').filter((el) => shown(el) && ['fixed', 'sticky'].includes(cs(el).position)).slice(0, 40).map((el) => ({ tag: el.tagName, cls: String(el.className || '').slice(0, 80), position: cs(el).position, z: cs(el).zIndex, rect: rect(el), transform: cs(el).transform, bg: cs(el).backgroundColor }));
    out.animations = document.getAnimations().slice(0, 140).map((a) => { const t = a.effect && a.effect.target; const g = a.effect ? a.effect.getTiming() : {}; return { kind: a.constructor.name, name: a.animationName || a.transitionProperty || null, target: t ? t.tagName + '.' + String(t.className || '').slice(0, 50) : null, dur: g.duration, delay: g.delay, iter: g.iterations, easing: g.easing, fill: g.fill, state: a.playState }; });
    out.animCount = document.getAnimations().length;
    const keys = new Map();
    out.keyOf = null;
    out.reveal = q('body *').filter((el) => { if (!laid(el)) return false; const s = cs(el); const r = el.getBoundingClientRect(); return r.top > innerHeight * 0.6 && r.height > 16 && r.width > 30 && (+s.opacity < 0.98 || s.transform !== 'none'); }).slice(0, 200).map((el) => { const k = el.tagName + '|' + String(el.className || '').slice(0, 40) + '|' + Math.round(el.getBoundingClientRect().top + scrollY); return { k, opacity: +cs(el).opacity, transform: cs(el).transform }; });
    out.transformed = q('body *').filter((el) => laid(el) && cs(el).transform !== 'none').length;
  } catch (e) { out.err7 = String(e); }
  try { out.audit = window.__audit; out.perf = window.__perf; out.resources = performance.getEntriesByType('resource').map((r) => ({ name: r.name.slice(0, 220), type: r.initiatorType, xfer: r.transferSize, enc: r.encodedBodySize, dec: r.decodedBodySize, ms: Math.round(r.duration) })); out.timing = { dcl: Math.round(performance.timing.domContentLoadedEventEnd - performance.timing.navigationStart), load: Math.round(performance.timing.loadEventEnd - performance.timing.navigationStart), fcp: (() => { try { return Math.round(performance.getEntriesByName('first-contentful-paint')[0].startTime); } catch (e) { return null; } })() }; } catch (e) { out.err8 = String(e); }
  return out;
}
"""

SCROLL_PROBE = r"""
() => {
  const cs = (el) => getComputedStyle(el);
  const laid = (el) => { const r = el.getBoundingClientRect(); const s = cs(el); return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden'; };
  const items = [];
  for (const el of document.body.querySelectorAll('*')) { if (!laid(el)) continue; const r = el.getBoundingClientRect(); const s = cs(el); if (r.bottom < 0 || r.top > innerHeight) continue; if (r.height > innerHeight * 1.5 && r.width > innerWidth * 0.8) continue; if (+s.opacity < 0.98 || s.transform !== 'none') items.push(el.tagName + '|' + String(el.className || '').slice(0, 40) + '|' + Math.round(r.top + scrollY) + '|' + (+s.opacity).toFixed(2) + '|' + s.transform.slice(0, 60)); }
  const h = document.querySelector('header'); const hs = h ? cs(h) : null; const hr = h ? h.getBoundingClientRect() : null;
  return { y: Math.round(scrollY), max: document.documentElement.scrollHeight - innerHeight, faded: items.length, items: items.slice(0, 40), header: h ? { rect: [Math.round(hr.left), Math.round(hr.top), Math.round(hr.width), Math.round(hr.height)], bg: hs.backgroundColor, cls: String(h.className || '').slice(0, 80), transform: hs.transform, opacity: hs.opacity } : null, draws: JSON.parse(JSON.stringify((window.__audit || {}).draws || {})) };
}
"""

FPS_PROBE = r"""
() => new Promise((res) => { let n = 0; const t0 = performance.now(); const step = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(step); else res({ frames: n, ms: Math.round(performance.now() - t0), draws: (window.__audit || {}).draws || null }); }; requestAnimationFrame(step); })
"""


def dump(name, data):
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name)
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, indent=1)
    return path


def new_context(browser, w, h, **kw):
    return browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, user_agent=UA,
                               reduced_motion=kw.pop("reduced_motion", "no-preference"), **kw)


def settle(page, ms=3500):
    try:
        page.wait_for_load_state("load", timeout=45000)
    except Exception as exc:
        return "load-timeout: " + str(exc)[:80]
    try:
        page.evaluate("() => document.fonts ? document.fonts.ready.then(() => true) : true")
    except Exception:
        pass
    page.wait_for_timeout(ms)
    return "ok"


def auto_scroll(page, step_frac=0.8, pause=260):
    h = page.evaluate("() => document.documentElement.scrollHeight")
    vh = page.evaluate("() => innerHeight")
    y = 0
    while y < h:
        page.evaluate("v => window.scrollTo(0, v)", y)
        page.wait_for_timeout(pause)
        y += int(vh * step_frac)
        h = page.evaluate("() => document.documentElement.scrollHeight")
    page.evaluate("() => window.scrollTo(0, 0)")
    page.wait_for_timeout(900)


def shot(page, name, full=False):
    path = os.path.join(OUT, name + ".jpg")
    page.screenshot(path=path, type="jpeg", quality=82, full_page=full)
    return os.path.relpath(path, ROOT).replace("\\", "/")


def audit_home(browser):
    w, h = 1440, 900
    ctx = new_context(browser, w, h)
    ctx.add_init_script(INIT_HOOK)
    page = ctx.new_page()
    net = []
    console = []
    page.on("console", lambda m: console.append({"type": m.type, "text": m.text[:240]}) if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: console.append({"type": "pageerror", "text": str(e)[:240]}))
    page.on("response", lambda r: net.append({"url": r.url[:230], "status": r.status, "type": r.request.resource_type,
                                               "mime": (r.headers or {}).get("content-type", "")[:60],
                                               "len": (r.headers or {}).get("content-length")} if r.request.resource_type not in ("font",) or True else None))
    main = {"url": BASE + "/", "viewport": [w, h]}
    try:
        resp = page.goto(BASE + "/", wait_until="load", timeout=60000)
        main["status"] = resp.status if resp else None
        main["server"] = (resp.headers.get("server") if resp else None)
        main["via"] = (resp.headers.get("via") if resp else None)
        main["x_powered"] = (resp.headers.get("x-powered-by") if resp else None)
        main["cf_ray"] = bool(resp and resp.headers.get("cf-ray"))
    except Exception as exc:
        main["goto_error"] = str(exc)[:300]
    main["settle"] = settle(page, 4000)
    try:
        page.evaluate("() => window.scrollTo(0, 1)")
        page.wait_for_timeout(300)
        page.evaluate("() => window.scrollTo(0, 0)")
        page.wait_for_timeout(1200)
    except Exception:
        pass
    # frames over time (motion detection without input)
    frames = []
    for i in range(3):
        p = os.path.join(OUT, "_frame_t%d.jpg" % i)
        page.screenshot(path=p, type="jpeg", quality=85)
        frames.append(p)
        page.wait_for_timeout(1500)
    main["shots"] = {"first_viewport_1440x900": shot(page, "home-1440x900-first-viewport")}
    # pointer reaction frames
    for tag, (fx, fy) in {"pointer_tl": (0.2, 0.2), "pointer_br": (0.8, 0.8)}.items():
        page.mouse.move(w * fx, h * fy, steps=8)
        page.wait_for_timeout(900)
        p = os.path.join(OUT, "_frame_%s.jpg" % tag)
        page.screenshot(path=p, type="jpeg", quality=85)
        frames.append(p)
    page.mouse.move(w * 0.5, h * 0.5, steps=6)
    page.wait_for_timeout(500)
    try:
        main["fps"] = page.evaluate(FPS_PROBE)
    except Exception as exc:
        main["fps_error"] = str(exc)[:120]
    try:
        main["dom"] = page.evaluate(DOM_AUDIT)
    except Exception as exc:
        main["dom_error"] = str(exc)[:300]
    # hover states on header controls
    hover = []
    try:
        targets = page.query_selector_all("header a:visible, header button:visible, nav a:visible")
        for t in targets[:10]:
            style_js = """(el) => { const s = getComputedStyle(el); return { color: s.color, bg: s.backgroundColor, bgi: s.backgroundImage, transform: s.transform, opacity: s.opacity, border: s.borderBottomColor + s.borderBottomWidth, deco: s.textDecorationLine, ls: s.letterSpacing, filter: s.filter }; }"""
            before = t.evaluate(style_js)
            t.hover()
            page.wait_for_timeout(700)
            after = t.evaluate(style_js)
            diff = {k: [before[k], after[k]] for k in before if before[k] != after[k]}
            hover.append({"text": (t.inner_text() or "")[:40].replace("\n", " "), "tag": t.evaluate("e => e.tagName"), "href": t.get_attribute("href"), "diff": diff})
        page.mouse.move(w * 0.5, h * 0.6)
    except Exception as exc:
        hover.append({"error": str(exc)[:200]})
    main["hover"] = hover
    # scroll walkthrough with probes
    walk = []
    try:
        maxy = page.evaluate("() => document.documentElement.scrollHeight - innerHeight")
        y = 0
        i = 0
        while y <= maxy and i < 24:
            page.evaluate("v => window.scrollTo({ top: v, behavior: 'instant' })", y)
            page.wait_for_timeout(1100)
            probe = page.evaluate(SCROLL_PROBE)
            probe["shot"] = shot(page, "walk-1440-step%02d-y%d" % (i, y))
            walk.append(probe)
            y += int(h * 0.9)
            i += 1
            maxy = page.evaluate("() => document.documentElement.scrollHeight - innerHeight")
        page.evaluate("() => window.scrollTo(0, 0)")
    except Exception as exc:
        walk.append({"error": str(exc)[:200]})
    main["walk"] = walk
    try:
        doc_h = page.evaluate("() => document.documentElement.scrollHeight")
        main["docHeight"] = doc_h
        main["shots"]["full_page_1440"] = shot(page, "home-1440-full", full=doc_h < 16000) if doc_h < 16000 else "skipped: taller than 16000"
    except Exception as exc:
        main["full_error"] = str(exc)[:200]
    main["network"] = net[:400]
    main["console"] = console[:40]
    dump("audit-home-1440.json", main)
    ctx.close()
    return main


def audit_viewports(browser):
    out = []
    for (w, h) in VIEWPORTS:
        ctx = new_context(browser, w, h)
        ctx.add_init_script(INIT_HOOK)
        page = ctx.new_page()
        rec = {"viewport": [w, h]}
        try:
            page.goto(BASE + "/", wait_until="load", timeout=60000)
            rec["settle"] = settle(page, 3000)
            rec["shots"] = {"first_viewport": shot(page, "home-%dx%d-first-viewport" % (w, h))}
            rec["doc"] = page.evaluate("() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight, innerWidth, getComputedStyle(document.body).backgroundColor]")
            rec["h1"] = page.evaluate("() => { const e = document.querySelector('h1'); if (!e) return null; const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return { text: (e.innerText || '').slice(0, 160), font: s.fontFamily.slice(0, 80), size: s.fontSize, lh: s.lineHeight, ls: s.letterSpacing, weight: s.fontWeight, rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], color: s.color }; }")
            if w <= 390:
                # mobile menu walkthrough
                try:
                    btns = page.query_selector_all("header button:visible, nav button:visible")
                    rec["menuButtons"] = [{"aria": b.get_attribute("aria-label"), "text": (b.inner_text() or "")[:30]} for b in btns[:6]]
                    if btns:
                        btns[0].click()
                        page.wait_for_timeout(1200)
                        rec["menu"] = page.evaluate("""() => { const fixed = [...document.querySelectorAll('body *')].filter((e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return (s.position === 'fixed' || s.position === 'absolute') && r.width * r.height > innerWidth * innerHeight * 0.25; }).slice(0, 6).map((e) => ({ tag: e.tagName, cls: String(e.className || '').slice(0, 70), bg: getComputedStyle(e).backgroundColor, rect: [Math.round(e.getBoundingClientRect().left), Math.round(e.getBoundingClientRect().top), Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)], opacity: getComputedStyle(e).opacity, transform: getComputedStyle(e).transform })); const links = [...document.querySelectorAll('a')].filter((a) => { const r = a.getBoundingClientRect(); const s = getComputedStyle(a); return r.width > 0 && r.height > 0 && +s.opacity > 0.5 && s.visibility !== 'hidden' && r.top >= 0 && r.bottom <= innerHeight; }).map((a) => ({ text: (a.innerText || '').replace(/\\s+/g, ' ').slice(0, 40), href: a.href, size: getComputedStyle(a).fontSize, rect: [Math.round(a.getBoundingClientRect().left), Math.round(a.getBoundingClientRect().top), Math.round(a.getBoundingClientRect().width), Math.round(a.getBoundingClientRect().height)] })).slice(0, 40); return { fixed, links, bodyOverflow: getComputedStyle(document.body).overflow, htmlOverflow: getComputedStyle(document.documentElement).overflow }; }""")
                        rec["menuShot"] = shot(page, "home-%dx%d-menu-open" % (w, h))
                        page.keyboard.press("Escape")
                        page.wait_for_timeout(900)
                        rec["menuClosedShot"] = shot(page, "home-%dx%d-menu-closed" % (w, h))
                        rec["focusAfterClose"] = page.evaluate("() => document.activeElement ? document.activeElement.tagName + '.' + String(document.activeElement.className || '').slice(0, 40) : null")
                except Exception as exc:
                    rec["menuError"] = str(exc)[:240]
            page.close()
        except Exception as exc:
            rec["error"] = str(exc)[:300]
        out.append(rec)
        ctx.close()
    dump("audit-home-viewports.json", out)
    return out


def audit_reduced_motion(browser):
    ctx = new_context(browser, 1440, 900, reduced_motion="reduce")
    ctx.add_init_script(INIT_HOOK)
    page = ctx.new_page()
    rec = {}
    try:
        page.goto(BASE + "/", wait_until="load", timeout=60000)
        rec["settle"] = settle(page, 3000)
        rec["dom"] = page.evaluate(DOM_AUDIT)
        rec["shots"] = {"first_viewport": shot(page, "home-1440x900-reduced-motion")}
    except Exception as exc:
        rec["error"] = str(exc)[:300]
    dump("audit-home-reduced-motion.json", rec)
    ctx.close()
    return rec


def record_walkthrough(browser):
    vdir = os.path.join(OUT, "_video")
    os.makedirs(vdir, exist_ok=True)
    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1, user_agent=UA,
                              record_video_dir=vdir, record_video_size={"width": 1440, "height": 900})
    page = ctx.new_page()
    try:
        page.goto(BASE + "/", wait_until="load", timeout=60000)
        page.wait_for_timeout(4500)
        h = page.evaluate("() => document.documentElement.scrollHeight")
        y = 0
        while y < h and y < 14000:
            y += 540
            page.evaluate("v => window.scrollTo({ top: v, behavior: 'smooth' })", y)
            page.wait_for_timeout(1500)
        page.wait_for_timeout(1200)
        page.evaluate("() => window.scrollTo({ top: 0, behavior: 'smooth' })")
        page.wait_for_timeout(1800)
    except Exception as exc:
        print("video walkthrough error:", str(exc)[:200])
    page.close()
    ctx.close()
    vids = sorted([f for f in os.listdir(vdir) if f.endswith(".webm")], key=lambda f: os.path.getmtime(os.path.join(vdir, f)))
    if vids:
        dst = os.path.join(OUT, "walkthrough-desktop-1440.webm")
        os.replace(os.path.join(vdir, vids[-1]), dst)
        for f in vids[:-1]:
            os.remove(os.path.join(vdir, f))
        return os.path.relpath(dst, ROOT).replace("\\", "/")
    return None


def scan_bundle(url):
    """Technique fingerprint of a same-origin script (no source is stored)."""
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=30) as resp:
            text = resp.read(6000000).decode("utf-8", "replace")
    except Exception as exc:
        return {"url": url, "error": str(exc)[:120]}
    kws = ["three", "ShaderMaterial", "RawShaderMaterial", "GLTFLoader", "DRACOLoader", "MeshoptDecoder", "KTX2Loader", "RGBELoader", "EXRLoader", "InstancedMesh", "Points", "TubeGeometry", "CatmullRomCurve3", "PlaneGeometry", "PostProcessing", "EffectComposer", "UnrealBloom", "gsap", "ScrollTrigger", "lenis", "framer", "motion", "lottie", "split", "barba", "swup", "react", "hydration", "scheduler", "__next", "astro", "svelte", "howler", "curtains", "ogl", "regl", "pixi", "babylon", "shader", "fragment", "vertex", "noise", "fog", "tree", "branch", "leaf", "leaves", "forest", "particle", "diffusion", "wind", "audio"]
    low = text.lower()
    counts = {k: low.count(k.lower()) for k in kws}
    glsl = re.findall(r"(?:void\s+main\s*\(\s*\)|gl_FragColor|gl_Position|uniform\s+\w+\s+\w+)", text)
    return {"url": url[-110:], "kb": round(len(text) / 1024), "keywords": {k: v for k, v in counts.items() if v},
            "glslTokens": len(glsl), "sourcemap": bool(re.search(r"sourceMappingURL", text[-400:]))}


def audit_pages(browser, paths):
    out = []
    for path in paths:
        url = path if path.startswith("http") else BASE + path
        ctx = new_context(browser, 1440, 900)
        ctx.add_init_script(INIT_HOOK)
        page = ctx.new_page()
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)[:200]))
        rec = {"url": url}
        try:
            resp = page.goto(url, wait_until="load", timeout=60000)
            rec["status"] = resp.status if resp else None
            rec["finalUrl"] = page.url
            rec["settle"] = settle(page, 2500)
            rec["dom"] = page.evaluate(DOM_AUDIT)
            rec["shots"] = {"first_viewport": shot(page, "page-%s-first-viewport" % re.sub(r"[^a-z0-9]+", "-", path.lower()).strip("-") or "root")}
            try:
                auto_scroll(page)
                doc_h = page.evaluate("() => document.documentElement.scrollHeight")
                if doc_h < 14000:
                    rec["shots"]["full_page"] = shot(page, "page-%s-full" % re.sub(r"[^a-z0-9]+", "-", path.lower()).strip("-") or "root", full=True)
            except Exception as exc:
                rec["scrollError"] = str(exc)[:200]
            rec["pageErrors"] = errs[:10]
        except Exception as exc:
            rec["error"] = str(exc)[:300]
        out.append(rec)
        ctx.close()
    dump("audit-pages.json", out)
    return out


def fetch_text(url, limit=400000):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    with urllib.request.urlopen(req, timeout=40) as resp:
        return resp.status, resp.read(limit).decode("utf-8", "replace"), dict(resp.headers)


def github_org():
    rec = {"org": "https://github.com/darkwoodsai"}
    try:
        req = urllib.request.Request("https://api.github.com/orgs/darkwoodsai/repos?per_page=100&type=public",
                                     headers={"User-Agent": UA, "Accept": "application/vnd.github+json"})
        with urllib.request.urlopen(req, timeout=40) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        rec["repos"] = [{"name": r.get("name"), "description": r.get("description"), "homepage": r.get("homepage"),
                         "language": r.get("language"), "fork": r.get("fork"), "archived": r.get("archived"),
                         "license": (r.get("license") or {}).get("spdx_id"), "stars": r.get("stargazers_count"),
                         "pushed_at": r.get("pushed_at"), "size_kb": r.get("size"), "default_branch": r.get("default_branch")}
                        for r in data]
    except Exception as exc:
        rec["apiError"] = str(exc)[:240]
        try:
            st, html, _ = fetch_text("https://github.com/darkwoodsai?tab=repositories")
            names = re.findall(r'href="(/darkwoodsai/[A-Za-z0-9_.-]+)"', html)
            rec["htmlRepos"] = sorted(set(n.split("/")[-1] for n in names))[:80]
        except Exception as exc2:
            rec["htmlError"] = str(exc2)[:200]
    dump("github-org.json", rec)
    return rec


def aux_documents():
    out = {}
    for u in ["https://darkwoods.ai/robots.txt", "https://darkwoods.ai/sitemap.xml"]:
        try:
            st, text, headers = fetch_text(u)
            out[u] = {"status": st, "contentType": headers.get("Content-Type"), "length": len(text),
                      "urls": sorted(set(re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", text)))[:300] if "sitemap" in u else None,
                      "text": text[:1500] if "robots" in u else None}
        except Exception as exc:
            out[u] = {"error": str(exc)[:200]}
    dump("robots-and-sitemap.json", out)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--home", action="store_true")
    ap.add_argument("--viewports", action="store_true")
    ap.add_argument("--reduced", action="store_true")
    ap.add_argument("--video", action="store_true")
    ap.add_argument("--pages", nargs="*")
    ap.add_argument("--github", action="store_true")
    ap.add_argument("--aux", action="store_true")
    args = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    if args.github:
        print(json.dumps(github_org(), ensure_ascii=False)[:1500])
    if args.aux:
        print(json.dumps(aux_documents(), ensure_ascii=False)[:2500])
    if args.home or args.viewports or args.reduced or args.video or args.pages is not None:
        with sync_playwright() as p:
            browser = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
            if args.home:
                m = audit_home(browser)
                print("HOME:", json.dumps({k: m.get(k) for k in ["status", "server", "settle", "docHeight", "fps", "goto_error"]}, ensure_ascii=False)[:600])
            if args.viewports:
                v = audit_viewports(browser)
                print("VIEWPORTS:", json.dumps([{k: r.get(k) for k in ["viewport", "doc", "error", "menuButtons"]} for r in v], ensure_ascii=False)[:900])
            if args.reduced:
                r = audit_reduced_motion(browser)
                print("REDUCED:", json.dumps({"settle": r.get("settle"), "animCount": (r.get("dom") or {}).get("animCount"), "error": r.get("error")}, ensure_ascii=False))
            if args.video:
                print("VIDEO:", record_walkthrough(browser))
            if args.pages is not None:
                res = audit_pages(browser, args.pages)
                print("PAGES:", json.dumps([{"url": r["url"], "status": r.get("status"), "final": r.get("finalUrl"), "h1": ((r.get("dom") or {}).get("headings") or [{}])[0].get("text") if (r.get("dom") or {}).get("headings") else None, "canvas": ((r.get("dom") or {}).get("counts") or {}).get("canvas"), "video": ((r.get("dom") or {}).get("counts") or {}).get("video"), "error": r.get("error")} for r in res], ensure_ascii=False)[:1800])
            browser.close()


if __name__ == "__main__":
    main()
