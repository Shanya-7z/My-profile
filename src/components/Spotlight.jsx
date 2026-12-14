import { useCallback } from 'react';

/**
 * Pointer spotlight: tracks pointer position into CSS custom properties.
 * Works for mouse and touch; pointer-events stay on the card itself so
 * scrolling is never blocked.
 */
export function useSpotlight() {
  return useCallback((event) => {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  }, []);
}
