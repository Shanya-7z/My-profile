import { useEffect, useMemo, useRef } from 'react';

/**
 * HyperOS-style press/pointer tilt for cards.
 *
 * The card tilts in 3D toward the pointer (the pressed side sinks away,
 * like a physical widget), scales down slightly on press, and springs
 * back on release/leave. Motion is a real spring integrator driven by
 * requestAnimationFrame writing CSS custom properties
 * (--tilt-x / --tilt-y / --tilt-scale / --tilt-lift / --press);
 * React state is never touched, nothing is preventDefault-ed, and no
 * pointer capture is taken, so clicks, inner buttons, links, text
 * selection and mobile scrolling all keep working.
 *
 * - Fine pointers (mouse/pen): hover tilt + deeper press.
 * - Touch: press tilt only; moving >14px (scroll intent) or
 *   pointercancel springs the card back and ends the gesture.
 * - prefers-reduced-motion: completely inert.
 *
 * Usage: const tilt = useTilt({ max: 7 }); <article className="tilt" {...tilt} />
 * Combine with the spotlight handlers via mergePointerHandlers().
 */

const SCROLL_CANCEL_PX = 14;

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function mergePointerHandlers(...handlerSets) {
  const merged = {};
  for (const set of handlerSets) {
    if (!set) continue;
    for (const [name, fn] of Object.entries(set)) {
      if (typeof fn !== 'function') continue;
      const prev = merged[name];
      merged[name] = prev
        ? (event) => {
            prev(event);
            fn(event);
          }
        : fn;
    }
  }
  return merged;
}

export function useTilt({
  max = 7, // max tilt in degrees, fine-pointer hover
  touchMax = 4.5, // max tilt in degrees, touch press
  lift = -4, // hover translateY in px (replaces the old CSS hover lift)
  hoverScale = 1.008,
  pressScale = 0.99,
} = {}) {
  const state = useRef(null);
  if (!state.current) {
    state.current = {
      el: null,
      frame: 0,
      lastTime: 0,
      // spring values + velocities
      value: { rx: 0, ry: 0, scale: 1, lift: 0, press: 0 },
      velocity: { rx: 0, ry: 0, scale: 0, lift: 0, press: 0 },
      target: { rx: 0, ry: 0, scale: 1, lift: 0, press: 0 },
      mode: 'idle', // idle | hover | press | returning
      pointerId: null,
      downX: 0,
      downY: 0,
      cancelled: false,
      // cached untransformed geometry (rotation would skew live rects)
      centerX: 0,
      centerY: 0,
      halfW: 1,
      halfH: 1,
      scrollY: 0,
    };
  }

  useEffect(() => {
    const s = state.current;
    return () => cancelAnimationFrame(s.frame);
  }, []);

  return useMemo(() => {
    const s = state.current;

    const applyVars = () => {
      if (!s.el) return;
      const v = s.value;
      s.el.style.setProperty('--tilt-x', `${v.rx.toFixed(3)}deg`);
      s.el.style.setProperty('--tilt-y', `${v.ry.toFixed(3)}deg`);
      s.el.style.setProperty('--tilt-scale', v.scale.toFixed(4));
      s.el.style.setProperty('--tilt-lift', `${v.lift.toFixed(2)}px`);
      s.el.style.setProperty('--press', v.press.toFixed(3));
    };

    const settle = () => {
      s.frame = 0;
      s.mode = 'idle';
      s.pointerId = null;
      s.value = { rx: 0, ry: 0, scale: 1, lift: 0, press: 0 };
      s.velocity = { rx: 0, ry: 0, scale: 0, lift: 0, press: 0 };
      applyVars();
      if (s.el) s.el.classList.remove('is-tilting');
    };

    const tick = (now) => {
      const dt = Math.min((now - s.lastTime) / 1000, 0.032);
      s.lastTime = now;
      // Stiffer while the finger/mouse is driving, softer with a hint of
      // overshoot on the way back — the HyperOS widget feel.
      const returning = s.mode === 'returning';
      const omega = returning ? 11 : 17;
      const zeta = returning ? 0.72 : 0.9;
      const steps = 2;
      const h = dt / steps;
      for (let i = 0; i < steps; i += 1) {
        for (const key of Object.keys(s.value)) {
          const accel =
            omega * omega * (s.target[key] - s.value[key]) -
            2 * zeta * omega * s.velocity[key];
          s.velocity[key] += accel * h;
          s.value[key] += s.velocity[key] * h;
        }
      }
      applyVars();

      const done = Object.keys(s.value).every(
        (key) =>
          Math.abs(s.target[key] - s.value[key]) < 0.01 &&
          Math.abs(s.velocity[key]) < 0.05,
      );
      if (done && s.mode === 'returning') {
        settle();
        return;
      }
      if (done && s.mode === 'idle') {
        s.frame = 0;
        return;
      }
      s.frame = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (s.el) s.el.classList.add('is-tilting');
      if (!s.frame) {
        s.lastTime = performance.now();
        s.frame = requestAnimationFrame(tick);
      }
    };

    const cacheGeometry = (el) => {
      const rect = el.getBoundingClientRect();
      s.centerX = rect.left + rect.width / 2;
      s.centerY = rect.top + rect.height / 2;
      s.halfW = Math.max(rect.width / 2, 1);
      s.halfH = Math.max(rect.height / 2, 1);
      s.scrollY = window.scrollY;
    };

    const aimAt = (clientX, clientY, degrees) => {
      const scrollDelta = window.scrollY - s.scrollY;
      const px = Math.max(-1, Math.min(1, (clientX - s.centerX) / s.halfW));
      const py = Math.max(
        -1,
        Math.min(1, (clientY - (s.centerY - scrollDelta)) / s.halfH),
      );
      s.target.ry = px * degrees;
      s.target.rx = -py * degrees;
    };

    const release = () => {
      s.target = { rx: 0, ry: 0, scale: 1, lift: 0, press: 0 };
      s.mode = 'returning';
      s.pointerId = null;
      startLoop();
    };

    const isTouch = (event) => event.pointerType === 'touch';

    return {
      onPointerEnter: (event) => {
        if (isTouch(event) || prefersReducedMotion()) return;
        s.el = event.currentTarget;
        s.cancelled = false;
        cacheGeometry(s.el);
        s.mode = 'hover';
        aimAt(event.clientX, event.clientY, max);
        s.target.scale = hoverScale;
        s.target.lift = lift;
        s.target.press = 0;
        startLoop();
      },

      onPointerMove: (event) => {
        if (prefersReducedMotion()) return;
        if (isTouch(event)) {
          if (s.mode !== 'press' || event.pointerId !== s.pointerId || s.cancelled) return;
          const moved = Math.hypot(event.clientX - s.downX, event.clientY - s.downY);
          if (moved > SCROLL_CANCEL_PX) {
            // Scroll intent: hand the gesture back to the page.
            s.cancelled = true;
            release();
            return;
          }
          aimAt(event.clientX, event.clientY, touchMax);
          return;
        }
        if (s.mode !== 'hover' && s.mode !== 'press') return;
        if (s.mode === 'press' && event.pointerId !== s.pointerId) return;
        aimAt(event.clientX, event.clientY, s.mode === 'press' ? max * 1.1 : max);
        startLoop();
      },

      onPointerDown: (event) => {
        if (prefersReducedMotion()) return;
        // Only primary button for mouse; touch/pen always count.
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        s.el = event.currentTarget;
        s.cancelled = false;
        s.pointerId = event.pointerId;
        s.downX = event.clientX;
        s.downY = event.clientY;
        cacheGeometry(s.el); // center stays true under rotation; size may have changed (expanding panels)
        s.mode = 'press';
        aimAt(event.clientX, event.clientY, isTouch(event) ? touchMax : max * 1.1);
        s.target.scale = pressScale;
        s.target.lift = 0;
        s.target.press = 1;
        startLoop();
      },

      onPointerUp: (event) => {
        if (s.mode !== 'press' || event.pointerId !== s.pointerId) return;
        if (!isTouch(event) && !s.cancelled) {
          // Mouse still over the card: settle back to hover tilt.
          s.mode = 'hover';
          s.pointerId = null;
          aimAt(event.clientX, event.clientY, max);
          s.target.scale = hoverScale;
          s.target.lift = lift;
          s.target.press = 0;
          startLoop();
          return;
        }
        release();
      },

      onPointerLeave: (event) => {
        if (isTouch(event)) return;
        if (s.mode === 'hover' || s.mode === 'press') release();
      },

      onPointerCancel: () => {
        if (s.mode === 'press' || s.mode === 'hover') release();
      },
    };
  }, [max, touchMax, lift, hoverScale, pressScale]);
}
