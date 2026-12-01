'use client';

import { useEffect, useRef, useState } from 'react';
import { mountScene, supportsWebGL } from './scene/renderer';
import type { SceneHandle } from './scene/renderer';
import type { Concept, LayerKey } from './scene/geometry';

type Props = {
  concept?: Concept;
  layer: LayerKey | null;
  paused: boolean;
  mirror: boolean;
  reduced: boolean;
  poster: string;
  posterAlt: string;
  className?: string;
  priority?: boolean;
  interactive?: boolean;
  activationId?: number;
  onSignalComplete?: () => void;
  onFallback?: () => void;
};

/**
 * The living-system scene: a static poster (same geometry, rendered offline)
 * sits under a WebGL canvas that draws the same tree live. The poster is the
 * LCP element and the no-JS / no-WebGL / context-loss fallback; the canvas
 * fades in over it once the first frame exists.
 */
export default function LivingScene({ concept = 'strata', layer, paused, mirror, reduced, poster, posterAlt, className = '', priority = false, interactive = false, activationId = 0, onSignalComplete, onFallback }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const handle = useRef<SceneHandle | null>(null);
  const [live, setLive] = useState(false);
  const fallback = useRef(onFallback);
  fallback.current = onFallback;
  const complete = useRef(onSignalComplete);
  complete.current = onSignalComplete;

  useEffect(() => {
    const c = ref.current;
    if (!c || !supportsWebGL()) {
      fallback.current?.();
      return;
    }
    // The symbol is complete from the first frame; motion carries information
    // through it instead of replacing the full poster with an empty growth pass.
    const h = mountScene(c, concept, { layer, paused, mirror, reducedMotion: reduced, growth: false, interactive });
    if (!h) {
      fallback.current?.();
      return;
    }
    handle.current = h;
    setLive(true);
    const fb = () => {
      setLive(false);
      fallback.current?.();
    };
    c.addEventListener('scene-fallback', fb);
    const received = () => complete.current?.();
    c.addEventListener('scene-signal-end', received);
    return () => {
      c.removeEventListener('scene-fallback', fb);
      c.removeEventListener('scene-signal-end', received);
      h.destroy();
      handle.current = null;
      setLive(false);
    };
    // mount once per concept; the other props are pushed through the handle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [concept]);

  useEffect(() => {
    handle.current?.setLayer(layer);
  }, [layer]);
  useEffect(() => {
    handle.current?.setPaused(paused);
  }, [paused]);
  useEffect(() => {
    handle.current?.setMirror(mirror);
  }, [mirror]);
  useEffect(() => {
    handle.current?.setReducedMotion(reduced);
  }, [reduced]);
  useEffect(() => {
    if (activationId && layer) handle.current?.activateLayer(layer);
    // A repeated click on the same layer intentionally replays the signal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activationId]);

  return (
    <div className={'lo-scene' + (live ? ' is-live' : '') + (className ? ' ' + className : '')} data-scene={concept} data-mirror={mirror || undefined}>
      <img className="lo-scene-poster" src={poster} srcSet={'/scene/' + concept + '-poster-600.webp 600w, /scene/' + concept + '-poster-1200.webp 1200w'} alt={posterAlt} width={1200} height={1600} fetchPriority={priority ? 'high' : 'auto'} decoding="async" sizes="(max-width: 1000px) 100vw, 52vw" />
      <canvas ref={ref} className="lo-scene-canvas" aria-hidden="true" />
    </div>
  );
}
