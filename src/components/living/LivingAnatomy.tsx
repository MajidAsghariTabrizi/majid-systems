'use client';

import { useState } from 'react';
import Link from 'next/link';
import { LIVING_LAYERS, livingContent, type LivingLayerKey } from '@/content/living-organization';
import type { Locale } from '@/content/i18n';

const anatomyPaths: Record<LivingLayerKey, string> = {
  design: 'M301 386C291 301 263 245 182 197C127 164 99 122 83 72M183 197C183 135 194 97 218 58M125 158L53 122M185 139L142 93',
  workflows: 'M305 370C328 280 367 239 434 197C472 172 499 132 521 75M431 197C416 139 421 102 444 63M475 154L554 130M422 136L386 88',
  runtime: 'M280 492C302 429 291 367 297 304C300 258 306 233 308 202M318 494C308 437 329 380 313 313C300 268 308 246 308 202',
  router: 'M299 360C252 302 201 291 143 267C98 247 81 221 70 196M142 267L62 274M199 291L166 231',
  brain: 'M300 476C259 505 235 526 203 543C147 567 109 561 59 587M277 495C246 552 240 586 206 617M246 519C188 527 152 517 111 534M302 480C302 543 293 591 314 632',
  tools: 'M314 476C352 497 384 516 420 531C471 549 509 544 550 565M341 494C354 550 383 571 401 611M394 522C455 514 484 497 529 507',
  learning: 'M308 304C304 240 299 190 312 146C323 108 330 75 325 35M312 146C280 129 259 102 250 67M321 108C361 94 372 64 381 36M308 213C344 185 375 169 389 128',
};

export function LivingAnatomy({ locale }: { locale: Locale }) {
  const [active, setActive] = useState<LivingLayerKey>('brain');
  const t = livingContent(locale);
  return (
    <div className="lo-anatomy-grid">
      <div className="lo-anatomy-visual">
        <svg viewBox="0 0 600 660" role="img" aria-label={t.anatomyMap}>
          <defs><radialGradient id="lo-tree-haze"><stop stopColor="#627756" stopOpacity=".16" /><stop offset="1" stopColor="#080b09" stopOpacity="0" /></radialGradient></defs>
          <ellipse cx="300" cy="337" rx="293" ry="315" fill="url(#lo-tree-haze)" />
          <g className="lo-tree-filaments" fill="none" strokeLinecap="round">
            <path d="M280 493C266 449 278 411 258 363C231 303 222 247 199 217M319 492C336 433 335 390 356 347C384 288 378 260 397 224M296 485C283 407 318 380 296 312" />
            <path d="M182 197L118 209L77 192M138 170L130 109L106 87M210 218L219 169L251 142M432 197L472 205L519 184M472 171L478 115L496 93M359 270L393 258L435 270M315 182L282 166L272 136M289 536L259 573L276 611M359 528L343 577L361 627M218 552L175 591L126 605M430 536L460 583L503 602" />
            <path d="M82 72L54 43M83 72L90 32M218 58L205 26M218 58L240 23M521 75L544 40M521 75L513 30M444 63L437 25M444 63L465 40M70 196L49 169M70 196L35 194M62 274L34 252M62 274L28 282" />
          </g>
          {(Object.keys(anatomyPaths) as LivingLayerKey[]).map((key) => <path key={key} d={anatomyPaths[key]} className={`lo-tree-limb${active === key ? ' is-active' : ''}`} fill="none" />)}
          <path d="M32 486C132 480 181 485 248 481C348 476 425 489 566 480" className="lo-ground-line" fill="none" />
        </svg>
        <p className="lo-anatomy-caption">{locale === 'fa' ? 'ریشه‌ها، حافظه‌اند. تنه، هماهنگی است. شاخه‌ها، عمل می‌کنند.' : 'Roots remember. The trunk orchestrates. The branches act.'}</p>
      </div>
      <div className="lo-layer-list">
        {LIVING_LAYERS.map((layer, i) => (
          <details className={`lo-layer${active === layer.key ? ' is-active' : ''}`} key={layer.key} open={layer.key === 'brain'} onToggle={(event) => { if (event.currentTarget.open) setActive(layer.key); }}>
            <summary><span className="lo-layer-num" aria-hidden="true">{new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 }).format(i + 1)}</span><h3>{layer.title[locale]}</h3><span className="lo-layer-expand" aria-hidden="true">+</span></summary>
            <div className="lo-layer-detail"><p>{layer.body[locale]}</p><span className="lo-layer-status">{layer.status[locale]}</span><Link href={layer.shared ? layer.href : `/${locale}${layer.href}`}>{t.evidence}{layer.shared && locale === 'fa' ? ` · ${t.english}` : ''}</Link></div>
          </details>
        ))}
      </div>
    </div>
  );
}
