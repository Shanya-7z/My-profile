import { useSpotlight } from './Spotlight.jsx';
import { mergePointerHandlers, useTilt } from '../hooks/useTilt.js';

/**
 * Liquid Glass surface primitives. MD3 tokens own the tint (set
 * --glass-fill / --glass-fallback in the surface's own CSS); these
 * components only attach the material level and, optionally, the
 * dynamic spotlight and HyperOS-style tilt. Levels: 1 subtle,
 * 2 standard, 3 premium, 'tonal' for the blur-free edge treatment
 * used in dense grids.
 *
 * tilt: false | true | { max, touchMax, lift, hoverScale, pressScale }
 */
export function GlassSurface({
  as: Tag = 'div',
  level = 2,
  spotlight = false,
  tilt = false,
  className = '',
  children,
  ...rest
}) {
  const spot = useSpotlight();
  const tiltHandlers = useTilt(tilt && typeof tilt === 'object' ? tilt : undefined);
  const levelClass = level === 'tonal' ? 'glass-tonal' : `glass-${level}`;
  const handlers = mergePointerHandlers(
    spotlight ? spot : null,
    tilt ? tiltHandlers : null,
  );
  return (
    <Tag
      className={`${levelClass}${spotlight ? ' spotlight' : ''}${tilt ? ' tilt' : ''} ${className}`.trim()}
      {...handlers}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function GlassCard(props) {
  return <GlassSurface as="article" level={2} spotlight tilt {...props} />;
}

export function GlassPanel(props) {
  return <GlassSurface level={1} {...props} />;
}

export function GlassButton({ className = '', children, ...rest }) {
  const spot = useSpotlight();
  return (
    <button type="button" className={`btn btn-glass spotlight ${className}`.trim()} {...spot} {...rest}>
      {children}
    </button>
  );
}
