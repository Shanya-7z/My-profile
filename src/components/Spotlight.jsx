import { useEffect, useMemo, useRef } from 'react';

/**
 * Dynamic spotlight for glass surfaces.
 *
 * Tracks the pointer into CSS custom properties (--spot-x / --spot-y) and
 * toggles .is-spotlit so the specular sheen in glass.css can follow the
 * light source and fade naturally. Updates are batched through
 * requestAnimationFrame and never touch React state, so scrolling and
 * touch gestures are never blocked (no preventDefault anywhere).
 *
 * Usage: const spotlight = useSpotlight(); <article {...spotlight} />
 */
export function useSpotlight() {
  const frame = useRef(0);
  const pending = useRef(null);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return useMemo(() => {
    const schedule = (el, clientX, clientY) => {
      pending.current = { el, clientX, clientY };
      if (frame.current) return;
      frame.current = requestAnimationFrame(() => {
        frame.current = 0;
        const next = pending.current;
        pending.current = null;
        if (!next) return;
        const rect = next.el.getBoundingClientRect();
        next.el.style.setProperty('--spot-x', `${next.clientX - rect.left}px`);
        next.el.style.setProperty('--spot-y', `${next.clientY - rect.top}px`);
      });
    };

    const light = (event) => {
      event.currentTarget.classList.add('is-spotlit');
      schedule(event.currentTarget, event.clientX, event.clientY);
    };
    const dim = (event) => {
      event.currentTarget.classList.remove('is-spotlit');
    };

    return {
      onPointerMove: light,
      onPointerEnter: light,
      onPointerDown: light,
      onPointerLeave: dim,
      onPointerUp: dim,
      onPointerCancel: dim,
    };
  }, []);
}
